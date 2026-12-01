import type { Metadata } from "next";
import {
  ArrowUpRight,
  FileText,
  Plus,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";

import { DeletePostButton } from "@/components/admin/delete-post-button";
import { formatDate } from "@/lib/format";
import { getStoreMode, readPosts } from "@/lib/admin/store";
import type { PostRecord } from "@/types";

import { deletePostAction, refreshYouTubeAction } from "./actions";

export const metadata: Metadata = {
  title: "Posts",
};

interface AdminPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const secondaryButton =
  "inline-flex min-h-10 items-center justify-center gap-2 border border-line-strong px-4 font-display text-[9px] uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper/40 hover:bg-paper/[0.04]";

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const saved = first(params.saved);
  const deleted = first(params.deleted);
  const refreshed = first(params.refreshed);
  const deployed = first(params.deployed);
  const error = first(params.error);

  const mode = getStoreMode();

  let posts: PostRecord[] = [];
  let loadError: string | null = null;

  try {
    posts = (await readPosts()).posts;
  } catch (caught) {
    loadError =
      caught instanceof Error
        ? caught.message
        : "Posts could not be loaded from storage.";
  }

  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const published = sorted.filter((post) => post.published).length;
  const drafts = sorted.length - published;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="eyebrow">Studio admin</p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[0.9] tracking-[-0.05em] text-paper">
            Posts.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            This is the private studio dashboard. Create, edit, publish, or
            delete news posts here — every published post appears on the public
            News page. Access lasts only for this browser session; use{" "}
            <span className="text-paper">Lock</span> when you are finished.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="inline-flex min-h-10 items-center gap-2 border border-crimson bg-crimson px-4 font-display text-[9px] uppercase tracking-[0.18em] text-white transition-colors hover:border-crimson-bright hover:bg-crimson-bright"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New post
        </Link>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 border border-crimson/60 bg-crimson/10 px-4 py-3 text-sm leading-relaxed text-crimson-soft"
        >
          {error}
        </p>
      ) : null}

      {saved ? (
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 text-sm leading-relaxed text-paper">
          Saved <span className="font-mono text-xs text-crimson-soft">{saved}</span>.
          {deployed
            ? " A deploy was triggered, so the live site should update in a minute or two."
            : " If this deployment is connected to GitHub, the live site rebuilds automatically."}
        </p>
      ) : null}

      {deleted ? (
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 text-sm leading-relaxed text-paper">
          Post deleted. The live site updates on the next deploy.
        </p>
      ) : null}

      {refreshed ? (
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 text-sm leading-relaxed text-paper">
          YouTube data refreshed. New uploads and thumbnails should appear on
          the home page now.
        </p>
      ) : null}

      {loadError ? (
        <div className="mt-6 border border-crimson/60 bg-crimson/10 px-4 py-4 text-sm leading-relaxed text-crimson-soft">
          <p className="font-medium">Storage is not available.</p>
          <p className="mt-2 text-crimson-soft/80">{loadError}</p>
          <p className="mt-2 text-crimson-soft/80">
            On a deployment, set <code>GITHUB_TOKEN</code> and{" "}
            <code>GITHUB_REPO</code>. Locally, leave <code>GITHUB_TOKEN</code>{" "}
            unset so changes are written to this machine.
          </p>
        </div>
      ) : null}

      {!loadError && mode === null ? (
        <p className="mt-6 border border-crimson/60 bg-crimson/10 px-4 py-3 text-sm leading-relaxed text-crimson-soft">
          GitHub storage is not configured, so saving is disabled. Add{" "}
          <code>GITHUB_TOKEN</code> and <code>GITHUB_REPO</code> to the
          deployment environment.
        </p>
      ) : null}

      {!loadError && mode === "local" ? (
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
          <span className="text-paper">Local storage.</span> Posts and images
          are written to this machine. In production, set{" "}
          <code>GITHUB_TOKEN</code> and <code>GITHUB_REPO</code> so every save
          commits to GitHub and triggers a deploy.
        </p>
      ) : null}

      {!loadError && mode === "github" ? (
        <p className="mt-6 border border-line-strong bg-surface px-4 py-3 text-sm leading-relaxed text-muted">
          <span className="text-paper">GitHub storage.</span> Every save
          commits to <code>{process.env.GITHUB_REPO}</code> and triggers a new
          deploy.
        </p>
      ) : null}

      <div className="mt-10 grid grid-cols-3 gap-px border border-line bg-line">
        <Stat label="Total" value={sorted.length} />
        <Stat label="Published" value={published} />
        <Stat label="Drafts" value={drafts} />
      </div>

      {sorted.length > 0 ? (
        <ol className="mt-10 border-t border-line">
          {sorted.map((post) => (
            <li
              key={post.slug}
              className="grid gap-4 border-b border-line py-5 md:grid-cols-12 md:items-center md:gap-6"
            >
              <div className="md:col-span-2">
                <span
                  className={
                    post.published
                      ? "inline-flex items-center border border-line-strong px-2.5 py-1 font-display text-[8px] uppercase tracking-[0.18em] text-paper"
                      : "inline-flex items-center border border-crimson/60 px-2.5 py-1 font-display text-[8px] uppercase tracking-[0.18em] text-crimson-soft"
                  }
                >
                  {post.published ? "Published" : "Draft"}
                </span>
              </div>

              <div className="md:col-span-6">
                <Link
                  href={`/admin/posts/${post.slug}`}
                  className="font-display text-lg font-medium leading-snug text-paper transition-colors hover:text-crimson-soft md:text-xl"
                >
                  {post.title}
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                  {post.excerpt}
                </p>
              </div>

              <div className="font-display text-[9px] uppercase tracking-[0.16em] text-muted md:col-span-2">
                {formatDate(post.date, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
                <span className="mt-1 block text-crimson-soft/80">
                  {post.category}
                </span>
              </div>

              <div className="flex items-center gap-1 md:col-span-2 md:justify-end">
                <Link
                  href={`/admin/posts/${post.slug}`}
                  className="inline-flex min-h-9 items-center px-2 font-display text-[9px] uppercase tracking-[0.18em] text-paper transition-colors hover:text-crimson-soft"
                >
                  Edit
                </Link>

                {post.published ? (
                  <Link
                    href={`/news/${post.slug}`}
                    target="_blank"
                    className="inline-flex min-h-9 items-center gap-1 px-2 font-display text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-paper"
                  >
                    View
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ) : null}

                <form action={deletePostAction}>
                  <input type="hidden" name="slug" value={post.slug} />
                  <DeletePostButton title={post.title} />
                </form>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-10 border border-dashed border-line-strong px-6 py-16 text-center">
          <FileText
            className="mx-auto h-6 w-6 text-muted"
            aria-hidden="true"
          />
          <p className="mt-4 font-display text-lg text-paper">
            {loadError ? "Posts are unavailable." : "No posts yet."}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
            {loadError
              ? "Fix the storage configuration above, then reload this page."
              : "Write the first studio update and it will appear on the news page."}
          </p>
          {!loadError ? (
            <Link
              href="/admin/posts/new"
              className={`${secondaryButton} mt-6`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New post
            </Link>
          ) : null}
        </div>
      )}

      <section className="mt-16 border border-line p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="eyebrow">YouTube</p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-paper">
              Videos and thumbnails
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              New uploads appear automatically from the channel feed, and
              changed thumbnails refresh every few minutes. Refresh now to skip
              the short cache window.
            </p>
          </div>

          <form action={refreshYouTubeAction}>
            <button type="submit" className={secondaryButton}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh YouTube
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-ink px-4 py-5">
      <p className="font-display text-[9px] uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-paper">
        {value}
      </p>
    </div>
  );
}
