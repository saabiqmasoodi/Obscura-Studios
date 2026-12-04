import postsData from "@/content/posts.json";

import type { NewsBlock, NewsEntry, PostRecord } from "@/types";

const records = (postsData as { posts: PostRecord[] }).posts;

/**
 * Converts the small Markdown subset used by the studio editor into the
 * structured blocks rendered by the public news pages.
 *
 * Supported:
 *   ## Heading
 *   > Quote
 *   [Label](https://example.com)
 *   Everything else becomes a paragraph.
 */
export function parsePostBody(markdown: string): NewsBlock[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const blocks: NewsBlock[] = [];
  let paragraph: string[] = [];
  let quote: string[] = [];

  const flushParagraph = () => {
    const text = paragraph.join(" ").trim();
    if (text) blocks.push({ type: "paragraph", text });
    paragraph = [];
  };

  const flushQuote = () => {
    const text = quote.join(" ").trim();
    if (text) blocks.push({ type: "quote", text });
    quote = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushQuote();
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      flushQuote();
      const text = line.slice(3).trim();
      if (text) blocks.push({ type: "heading", text });
      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      quote.push(line.slice(2).trim());
      continue;
    }

    flushQuote();

    const link = line.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      flushParagraph();
      const label = link[1].trim();
      const href = link[2].trim();
      if (label && href) {
        blocks.push({
          type: "link",
          label,
          href,
          external: /^https?:\/\//i.test(href) || undefined,
        });
      }
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  flushQuote();

  return blocks;
}

function toEntry(record: PostRecord): NewsEntry {
  return {
    slug: record.slug,
    title: record.title,
    excerpt: record.excerpt,
    date: record.date,
    category: record.category,
    gameSlug: record.gameSlug,
    coverImage: record.coverImage,
    images: record.images,
    body: parsePostBody(record.body),
  };
}

function sortPosts(a: PostRecord, b: PostRecord): number {
  return b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
}

export function getPublishedPosts(): NewsEntry[] {
  return records
    .filter((post) => post.published)
    .sort(sortPosts)
    .map(toEntry);
}

export function getPublishedPost(slug: string): NewsEntry | undefined {
  const record = records.find((post) => post.published && post.slug === slug);
  return record ? toEntry(record) : undefined;
}

export function getLatestPosts(limit = 3): NewsEntry[] {
  return getPublishedPosts().slice(0, limit);
}
