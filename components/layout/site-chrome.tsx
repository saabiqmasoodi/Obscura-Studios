"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface SiteChromeProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

/**
 * The public header and footer are hidden inside the admin panel so the
 * private tools feel separate from the site visitors see.
 */
export function SiteChrome({ header, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdmin =
    pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <>
      {isAdmin ? null : header}
      <main id="main" className="flex-1">
        {children}
      </main>
      {isAdmin ? null : footer}
    </>
  );
}
