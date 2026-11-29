"use client";

import { useActionState, useState } from "react";
import { ArrowUpRight, ImagePlus, Loader2, Save } from "lucide-react";
import Link from "next/link";

import { savePostAction } from "@/app/admin/actions";
import { initialEditorState } from "@/lib/admin/editor-state";
import type { NewsCategory, PostRecord } from "@/types";

const categories: NewsCategory[] = ["Release", "Trailer", "Studio"];

const labelClass =
  "block font-display text-[9px] font-medium uppercase tracking-[0.2em] text-muted";

const fieldClass =
  "mt-2 w-full border border-line bg-surface px-3.5 py-2.5 text-sm text-paper outline-none transition-colors placeholder:text-muted/50 focus:border-crimson-soft";

const hintClass = "mt-2 text-xs leading-relaxed text-muted";

interface PostEditorProps {
  post?: PostRecord;
}

export function PostEditor({ post }: PostEditorProps) {
  const [state, formAction, pending] = useActionState(
    savePostAction,
    initialEditorState,
  );
  const [preview, setPreview] = useState<string | null>(
    post?.coverImage ?? null,
  );
  const [coverName, setCoverName] = useState<string | null>(null);

  const editing = Boolean(post);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="pb-10">
      <input type="hidden" name="originalSlug" value={post?.slug ?? ""} />
      <input
        type="hidden"
        name="currentCover"
        value={post?.coverImage ?? ""}
      />

      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
        <div>
          <p className="eyebrow">{editing ? "Edit post" : "New post"}</p>
          <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[0.95] tracking-[-0.04em] text-paper">
            {editing ? "Edit the story." : "Write something worth reading."}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="inline-flex min-h-10 items-center border border-line-strong px-4 font-display text-[9px] uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper/40 hover:bg-paper/[0.04]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-10 items-center gap-2 border border-crimson bg-crimson px-4 font-display text-[9px] uppercase tracking-[0.18em] text-white transition-colors hover:border-crimson-bright hover:bg-crimson-bright disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {pending ? "Saving…" : "Save post"}
          </button>
        </div>
      </div>

      {state.status === "error" ? (
        <p
          role="alert"
          className="mt-6 border border-crimson/60 bg-crimson/10 px-4 py-3 text-sm leading-relaxed text-crimson-soft"
        >
          {state.message}
        </p>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div>
            <label htmlFor="title" className={labelClass}>
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              minLength={3}
              maxLength={140}
              defaultValue={post?.title ?? ""}
              placeholder="NOT TO LOVE is out now"
              className={`${fieldClass} font-display text-lg`}
            />
          </div>

          <div>
            <label htmlFor="excerpt" className={labelClass}>
              Excerpt
            </label>
            <textarea
              id="excerpt"
              name="excerpt"
              required
              minLength={10}
              maxLength={300}
              rows={3}
              defaultValue={post?.excerpt ?? ""}
              placeholder="One or two sentences shown on the news list and in search results."
              className={fieldClass}
            />
            <p className={hintClass}>
              10–300 characters. This is the summary visitors see before they
              open the post.
            </p>
          </div>

          <div>
            <label htmlFor="body" className={labelClass}>
              Body
            </label>
            <textarea
              id="body"
              name="body"
              required
              rows={20}
              defaultValue={post?.body ?? ""}
              placeholder={
                "Write the post here.\n\n## A heading\n\nA normal paragraph.\n\n> A pull quote.\n\n[Button label](https://example.com)"
              }
              className={`${fieldClass} font-mono text-[13px] leading-relaxed`}
            />
            <div className={`${hintClass} space-y-1`}>
              <p>
                Leave a blank line between paragraphs. Supported formatting:
              </p>
              <p className="font-mono text-[11px] text-paper/70">
                ## Heading · &gt; Quote · [Label](url)
              </p>
              <p>
                A line that is only a link becomes a button. Links starting
                with http open in a new tab.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-line p-5">
            <p className="eyebrow">Publishing</p>

            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                name="published"
                defaultChecked={post?.published ?? false}
                className="mt-0.5 h-4 w-4 accent-crimson"
              />
              <span>
                <span className="block text-sm text-paper">Published</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                  Unchecked saves the post as a draft. Drafts are invisible on
                  the public site.
                </span>
              </span>
            </label>

            <div className="mt-5">
              <label htmlFor="date" className={labelClass}>
                Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                required
                defaultValue={post?.date ?? today}
                className={`${fieldClass} [color-scheme:dark]`}
              />
            </div>

            <div className="mt-4">
              <label htmlFor="category" className={labelClass}>
                Category
              </label>
              <select
                id="category"
                name="category"
                defaultValue={post?.category ?? "Studio"}
                className={fieldClass}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label htmlFor="slug" className={labelClass}>
                Slug
              </label>
              <input
                id="slug"
                name="slug"
                type="text"
                defaultValue={post?.slug ?? ""}
                placeholder="generated-from-the-title"
                className={`${fieldClass} font-mono text-xs`}
              />
              <p className={hintClass}>
                Used in the URL: /news/your-slug. Leave blank to generate it
                from the title.
                {editing
                  ? " Changing it creates a new URL and breaks the old link."
                  : ""}
              </p>
            </div>

            <div className="mt-4">
              <label htmlFor="gameSlug" className={labelClass}>
                Related game slug
              </label>
              <input
                id="gameSlug"
                name="gameSlug"
                type="text"
                defaultValue={post?.gameSlug ?? ""}
                placeholder="not-to-love"
                className={`${fieldClass} font-mono text-xs`}
              />
              <p className={hintClass}>
                Optional. Adds a link to a game page at the end of the post.
              </p>
            </div>
          </div>

          <div className="border border-line p-5">
            <p className="eyebrow">Cover image</p>

            {preview ? (
              <div className="mt-4 overflow-hidden border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Cover preview"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
            ) : (
              <div className="mt-4 flex aspect-[16/9] items-center justify-center border border-dashed border-line-strong text-muted">
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              </div>
            )}

            <label
              htmlFor="cover"
              className="mt-4 flex cursor-pointer items-center justify-center gap-2 border border-line-strong px-3 py-2.5 font-display text-[9px] uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper/40 hover:bg-paper/[0.04]"
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              {coverName ?? (preview ? "Replace image" : "Choose image")}
            </label>
            <input
              id="cover"
              name="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setCoverName(file.name);
                setPreview(URL.createObjectURL(file));
              }}
            />
            <p className={hintClass}>
              JPG, PNG, WebP, or AVIF. 5 MB maximum. Wide images work best.
            </p>

            {post?.coverImage ? (
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  name="removeCover"
                  className="h-3.5 w-3.5 accent-crimson"
                />
                Remove the current cover image
              </label>
            ) : null}
          </div>

          {post?.published ? (
            <Link
              href={`/news/${post.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 font-display text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-paper"
            >
              View the live post
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </aside>
      </div>
    </form>
  );
}
