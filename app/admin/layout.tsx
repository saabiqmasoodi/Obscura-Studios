import type { Metadata } from "next";
import { Lock } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { EclipseMark } from "@/components/brand/eclipse-mark";
import { site } from "@/content/site";
import { requireAdmin } from "@/lib/admin/auth";
import { lockAction } from "./actions";

export const metadata: Metadata = {
  title: "Studio admin",
  robots: { index: false, follow: false, nocache: true },
};

export const instant = false;

const navLink =
  "inline-flex min-h-9 items-center px-3 font-display text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-paper";

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  await connection();
  await requireAdmin();

  return (
    <div className="min-h-dvh bg-ink">
      <header className="sticky top-0 z-50 border-b border-line bg-ink/90 backdrop-blur">
        <div className="container-editorial flex flex-wrap items-center justify-between gap-3 py-3.5">
          <Link
            href="/admin"
            className="group flex items-center gap-3"
            aria-label={`${site.name} admin`}
          >
            <EclipseMark className="h-6 w-6 text-paper transition-transform duration-700 ease-cinema group-hover:rotate-[-10deg]" />
            <span className="font-display text-[11px] font-medium uppercase tracking-[0.28em] text-paper">
              Obscura
            </span>
            <span className="font-display text-[9px] uppercase tracking-[0.22em] text-crimson-soft">
              Studios™ admin
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-0.5" aria-label="Admin">
            <Link href="/admin" className={navLink}>
              Posts
            </Link>
            <Link href="/admin/posts/new" className={navLink}>
              New post
            </Link>
            <Link href="/" className={navLink} target="_blank">
              View site
            </Link>
            <form action={lockAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 items-center gap-1.5 px-3 font-display text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-crimson-soft"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                Lock
              </button>
            </form>
          </nav>
        </div>
      </header>

      <div className="container-editorial py-10 md:py-14">{children}</div>
    </div>
  );
}

function AdminShellSkeleton() {
  return (
    <div className="min-h-dvh bg-ink">
      <div className="container-editorial py-16">
        <div className="h-3 w-32 animate-pulse bg-elevated" />
        <div className="mt-6 h-10 w-72 animate-pulse bg-elevated" />
        <div className="mt-10 h-24 w-full animate-pulse bg-elevated" />
      </div>
    </div>
  );
}
