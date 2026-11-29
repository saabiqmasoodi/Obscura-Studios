"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";

import { clearAdminSession, requireAdmin } from "@/lib/admin/auth";
import type { EditorState } from "@/lib/admin/editor-state";
import {
  AdminStoreError,
  readPosts,
  triggerDeploy,
  uploadImage,
  writePosts,
} from "@/lib/admin/store";
import {
  AdminValidationError,
  parsePostForm,
} from "@/lib/admin/validation";
import type { PostRecord } from "@/types";

function messageOf(error: unknown): string {
  if (
    error instanceof AdminValidationError ||
    error instanceof AdminStoreError
  ) {
    return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong. Please try again.";
}

function errorRedirect(error: unknown): never {
  redirect(`/admin?error=${encodeURIComponent(messageOf(error))}`);
}

function revalidatePosts(slug?: string) {
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/news/${slug}`);
}

export async function savePostAction(
  _previousState: EditorState,
  formData: FormData,
): Promise<EditorState> {
  await requireAdmin();

  let input;
  try {
    input = parsePostForm(formData);
  } catch (error) {
    return { status: "error", message: messageOf(error) };
  }

  let deployed = false;

  try {
    const { posts, sha } = await readPosts();
    const editingSlug = input.originalSlug || input.slug;

    const duplicate = posts.find(
      (post) => post.slug === input.slug && post.slug !== editingSlug,
    );
    if (duplicate) {
      return {
        status: "error",
        message: "Another post already uses that slug. Choose a different one.",
      };
    }

    let coverImage = input.currentCover;
    if (input.coverFile) {
      coverImage = (await uploadImage(input.coverFile, input.slug)).url;
    } else if (input.removeCover) {
      coverImage = undefined;
    }

    const existing = posts.find((post) => post.slug === editingSlug);
    const record: PostRecord = {
      slug: input.slug,
      title: input.title,
      excerpt: input.excerpt,
      date: input.date,
      category: input.category,
      ...(input.gameSlug ? { gameSlug: input.gameSlug } : {}),
      ...(coverImage ? { coverImage } : {}),
      body: input.body,
      published: input.published,
      updatedAt: new Date().toISOString(),
    };

    const nextPosts = existing
      ? posts.map((post) => (post.slug === editingSlug ? record : post))
      : [record, ...posts];

    const action = existing
      ? input.published
        ? "Update post"
        : "Update draft"
      : input.published
        ? "Publish post"
        : "Add draft";

    await writePosts(nextPosts, `${action}: ${input.title}`, sha);
    deployed = await triggerDeploy();
    revalidatePosts(input.slug);
    if (editingSlug !== input.slug) revalidatePosts(editingSlug);
  } catch (error) {
    return { status: "error", message: messageOf(error) };
  }

  redirect(
    `/admin?saved=${encodeURIComponent(input.slug)}${deployed ? "&deployed=1" : ""}`,
  );
}

export async function deletePostAction(formData: FormData): Promise<void> {
  await requireAdmin();

  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) errorRedirect(new AdminValidationError("No post was selected."));

  let data;
  try {
    data = await readPosts();
  } catch (error) {
    errorRedirect(error);
  }

  const target = data.posts.find((post) => post.slug === slug);
  if (!target) {
    errorRedirect(new AdminValidationError("That post no longer exists."));
  }

  try {
    await writePosts(
      data.posts.filter((post) => post.slug !== slug),
      `Delete post: ${target.title}`,
      data.sha,
    );
    await triggerDeploy();
    revalidatePosts(slug);
  } catch (error) {
    errorRedirect(error);
  }

  redirect("/admin?deleted=1");
}

export async function lockAction(): Promise<void> {
  await clearAdminSession();
  redirect("/");
}

export async function refreshYouTubeAction(): Promise<void> {
  await requireAdmin();
  revalidateTag("youtube", "max");
  revalidatePath("/");
  redirect("/admin?refreshed=1");
}
