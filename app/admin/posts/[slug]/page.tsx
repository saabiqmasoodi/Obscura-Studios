import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeletePostButton } from "@/components/admin/delete-post-button";
import { PostEditor } from "@/components/admin/post-editor";
import { readPosts } from "@/lib/admin/store";

import { deletePostAction } from "../../actions";

interface EditPostPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Edit post",
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { slug } = await params;

  let posts;
  try {
    ({ posts } = await readPosts());
  } catch (error) {
    return (
      <div className="border border-crimson/60 bg-crimson/10 px-4 py-4 text-sm leading-relaxed text-crimson-soft">
        <p className="font-medium">Storage is not available.</p>
        <p className="mt-2">
          {error instanceof Error
            ? error.message
            : "Posts could not be loaded."}
        </p>
        <Link
          href="/admin"
          className="mt-3 inline-block text-paper underline underline-offset-4"
        >
          Back to posts
        </Link>
      </div>
    );
  }

  const post = posts.find((entry) => entry.slug === slug);
  if (!post) notFound();

  return (
    <div>
      <PostEditor post={post} />

      <section className="mt-6 border border-crimson/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Delete post</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Removing this post takes it off the site on the next deploy. This
              cannot be undone.
            </p>
          </div>

          <form action={deletePostAction}>
            <input type="hidden" name="slug" value={post.slug} />
            <DeletePostButton title={post.title} />
          </form>
        </div>
      </section>
    </div>
  );
}
