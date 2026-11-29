import { slugify } from "@/lib/slug";
import type { NewsCategory } from "@/types";

const CATEGORIES: NewsCategory[] = ["Release", "Trailer", "Studio"];

export interface PostInput {
  originalSlug: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: NewsCategory;
  gameSlug?: string;
  body: string;
  published: boolean;
  currentCover?: string;
  removeCover: boolean;
  coverFile: File | null;
}

export class AdminValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminValidationError";
  }
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export function parsePostForm(formData: FormData): PostInput {
  const title = text(formData, "title");
  const excerpt = text(formData, "excerpt");
  const body = text(formData, "body");
  const date = text(formData, "date");
  const rawSlug = text(formData, "slug");
  const originalSlug = text(formData, "originalSlug");
  const category = text(formData, "category") as NewsCategory;
  const gameSlug = text(formData, "gameSlug");
  const currentCover = text(formData, "currentCover");
  const cover = formData.get("cover");

  if (title.length < 3 || title.length > 140) {
    throw new AdminValidationError("The title must be between 3 and 140 characters.");
  }
  if (excerpt.length < 10 || excerpt.length > 300) {
    throw new AdminValidationError(
      "The excerpt must be between 10 and 300 characters.",
    );
  }
  if (!body) {
    throw new AdminValidationError("The post body cannot be empty.");
  }
  if (body.length > 50_000) {
    throw new AdminValidationError("The post body is too long.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AdminValidationError("Use a date in YYYY-MM-DD format.");
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AdminValidationError("That date is not valid.");
  }
  if (!CATEGORIES.includes(category)) {
    throw new AdminValidationError("Choose a valid category.");
  }

  const slug = slugify(rawSlug || title);
  if (!slug || slug.length > 80) {
    throw new AdminValidationError(
      "The slug must use letters, numbers, and hyphens.",
    );
  }
  if (gameSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(gameSlug)) {
    throw new AdminValidationError("The related game slug is not valid.");
  }

  return {
    originalSlug,
    slug,
    title,
    excerpt,
    date,
    category,
    gameSlug: gameSlug || undefined,
    body,
    published: formData.get("published") === "on",
    currentCover: currentCover || undefined,
    removeCover: formData.get("removeCover") === "on",
    coverFile: cover instanceof File && cover.size > 0 ? cover : null,
  };
}
