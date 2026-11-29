import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { PostRecord } from "@/types";

export type StoreMode = "github" | "local";

export class AdminStoreError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminStoreError";
  }
}

const POSTS_PATH = "content/posts.json";
const UPLOADS_DIR = "public/uploads";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

function storeMode(): StoreMode | null {
  if (process.env.GITHUB_TOKEN) return "github";
  if (process.env.VERCEL === "1") return null;
  return "local";
}

export function getStoreMode(): StoreMode | null {
  return storeMode();
}

function requireMode(): StoreMode {
  const mode = storeMode();
  if (!mode) {
    throw new AdminStoreError(
      "GitHub storage is not configured. Add GITHUB_TOKEN and GITHUB_REPO to the deployment environment.",
    );
  }
  return mode;
}

function githubConfig() {
  const repo = process.env.GITHUB_REPO;
  if (!repo) {
    throw new AdminStoreError(
      "GITHUB_REPO is not set. Use the owner/repository format.",
    );
  }

  return {
    repo,
    branch: process.env.GITHUB_BRANCH || "main",
    token: process.env.GITHUB_TOKEN as string,
  };
}

async function githubRequest(
  requestPath: string,
  init: RequestInit = {},
): Promise<Response> {
  const { repo, token } = githubConfig();

  return fetch(`https://api.github.com/repos/${repo}/contents/${requestPath}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "ObscuraStudiosAdmin",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
}

function parsePosts(raw: string): PostRecord[] {
  const parsed = JSON.parse(raw) as { posts?: unknown };
  if (!Array.isArray(parsed.posts)) {
    throw new AdminStoreError("content/posts.json is not in the expected format.");
  }
  return parsed.posts as PostRecord[];
}

async function readGithubPosts(): Promise<{
  posts: PostRecord[];
  sha?: string;
}> {
  const { branch } = githubConfig();
  const response = await githubRequest(
    `${POSTS_PATH}?ref=${encodeURIComponent(branch)}`,
  );

  if (response.status === 404) return { posts: [] };
  if (!response.ok) {
    throw new AdminStoreError(
      `GitHub could not read the posts file (${response.status}).`,
    );
  }

  const data = (await response.json()) as {
    content?: string;
    encoding?: string;
    sha?: string;
  };

  if (!data.content || data.encoding !== "base64") {
    throw new AdminStoreError("GitHub returned an unexpected posts payload.");
  }

  return {
    posts: parsePosts(Buffer.from(data.content, "base64").toString("utf8")),
    sha: data.sha,
  };
}

async function readLocalPosts(): Promise<{
  posts: PostRecord[];
  sha?: string;
}> {
  const file = path.join(process.cwd(), POSTS_PATH);
  try {
    return { posts: parsePosts(await readFile(file, "utf8")) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return { posts: [] };
    }
    throw error;
  }
}

export async function readPosts(): Promise<{
  posts: PostRecord[];
  sha?: string;
  mode: StoreMode;
}> {
  const mode = requireMode();
  const data = mode === "github" ? await readGithubPosts() : await readLocalPosts();
  return { ...data, mode };
}

export async function writePosts(
  posts: PostRecord[],
  message: string,
  sha?: string,
): Promise<StoreMode> {
  const mode = requireMode();
  const body = `${JSON.stringify({ posts }, null, 2)}\n`;

  if (mode === "local") {
    await writeFile(path.join(process.cwd(), POSTS_PATH), body, "utf8");
    return mode;
  }

  const { branch } = githubConfig();
  const response = await githubRequest(POSTS_PATH, {
    method: "PUT",
    body: JSON.stringify({
      message,
      content: Buffer.from(body).toString("base64"),
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!response.ok) {
    if (response.status === 409) {
      throw new AdminStoreError(
        "The posts file changed while you were editing. Reload the admin and try again.",
      );
    }
    throw new AdminStoreError(
      `GitHub could not save the posts file (${response.status}).`,
    );
  }

  return mode;
}

export async function uploadImage(
  file: File,
  slug: string,
): Promise<{ url: string; mode: StoreMode }> {
  const mode = requireMode();

  if (file.size === 0) {
    throw new AdminStoreError("The selected image is empty.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new AdminStoreError("Cover images must be 5 MB or smaller.");
  }

  const extension = IMAGE_TYPES[file.type];
  if (!extension) {
    throw new AdminStoreError("Use a JPG, PNG, WebP, or AVIF cover image.");
  }

  const safeSlug = slug || "post";
  const filename = `${safeSlug}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extension}`;
  const repoPath = `${UPLOADS_DIR}/${filename}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (mode === "local") {
    const directory = path.join(process.cwd(), UPLOADS_DIR);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes);
    return { url: `/uploads/${filename}`, mode };
  }

  const { branch } = githubConfig();
  const response = await githubRequest(repoPath, {
    method: "PUT",
    body: JSON.stringify({
      message: `Add cover image for ${safeSlug}`,
      content: bytes.toString("base64"),
      branch,
    }),
  });

  if (!response.ok) {
    throw new AdminStoreError(
      `GitHub could not upload the cover image (${response.status}).`,
    );
  }

  return { url: `/uploads/${filename}`, mode };
}

export async function triggerDeploy(): Promise<boolean> {
  const hook = process.env.DEPLOY_HOOK_URL;
  if (!hook) return false;

  try {
    const response = await fetch(hook, { method: "POST" });
    return response.ok;
  } catch {
    return false;
  }
}
