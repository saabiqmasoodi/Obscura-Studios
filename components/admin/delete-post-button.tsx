"use client";

import { Trash2 } from "lucide-react";

interface DeletePostButtonProps {
  title: string;
}

export function DeletePostButton({ title }: DeletePostButtonProps) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        const confirmed = window.confirm(
          `Delete “${title}”? This cannot be undone.`,
        );
        if (!confirmed) event.preventDefault();
      }}
      className="inline-flex min-h-9 items-center gap-1.5 px-2 font-display text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-crimson-soft"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      Delete
    </button>
  );
}
