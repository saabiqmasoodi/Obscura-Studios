import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { YouTubeIcon } from "@/components/brand/youtube-icon";
import { ActionLink } from "@/components/ui/action-link";
import { Reveal } from "@/components/ui/reveal";
import { pages } from "@/content/pages";
import { site } from "@/content/site";
import { pageOpenGraph } from "@/lib/metadata";

const copy = pages.about;

export const metadata: Metadata = {
  title: "About",
  description: copy.description,
  alternates: { canonical: "/about" },
  openGraph: pageOpenGraph({
    title: `About — ${site.name}`,
    description: copy.description,
    url: "/about",
  }),
};

interface AboutRowProps {
  index: string;
  label: string;
  children: ReactNode;
}

function AboutRow({ index, label, children }: AboutRowProps) {
  return (
    <div className="border-t border-line py-10 md:py-14">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-3">
          <div className="flex items-baseline gap-4">
            <span className="font-display text-[10px] font-medium tracking-[0.22em] text-crimson-soft">
              {index}
            </span>
            <span className="eyebrow">{label}</span>
          </div>
        </div>
        <Reveal className="md:col-span-8 md:col-start-5">{children}</Reveal>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <section className="pb-14 pt-32 md:pb-20 md:pt-40">
        <div className="container-editorial">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-5">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[10px] font-medium tracking-[0.22em] text-crimson-soft">
                {copy.index}
              </span>
              <span className="eyebrow">{site.name}</span>
            </div>
            <span className="eyebrow">{copy.eyebrow}</span>
          </div>

          <h1 className="mt-8 max-w-5xl text-balance font-display text-[clamp(3rem,8vw,7rem)] font-medium leading-[0.88] tracking-[-0.055em] text-paper">
            {copy.title}
          </h1>

          <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
            {copy.description}
          </p>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-editorial">
          <AboutRow index={copy.identity.index} label={copy.identity.label}>
            <p className="text-balance font-display text-2xl font-medium leading-[1.2] tracking-[-0.03em] text-paper md:text-3xl">
              {copy.identity.headline}
            </p>
            <p className="mt-6 text-base leading-relaxed text-muted">
              {copy.identity.body}
            </p>
          </AboutRow>

          <AboutRow index={copy.philosophy.index} label={copy.philosophy.label}>
            {copy.philosophy.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? "text-base leading-relaxed text-muted"
                    : "mt-6 text-base leading-relaxed text-muted"
                }
              >
                {paragraph}
              </p>
            ))}
          </AboutRow>

          <AboutRow index={copy.approach.index} label={copy.approach.label}>
            {copy.approach.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? "text-base leading-relaxed text-muted"
                    : "mt-6 text-base leading-relaxed text-muted"
                }
              >
                {paragraph}
              </p>
            ))}
          </AboutRow>

          <AboutRow index={copy.whatWeMake.index} label={copy.whatWeMake.label}>
            {copy.whatWeMake.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? "text-base leading-relaxed text-muted"
                    : "mt-6 text-base leading-relaxed text-muted"
                }
              >
                {paragraph}
              </p>
            ))}
            <div className="mt-7 flex flex-wrap gap-3">
              <ActionLink href="/games/not-to-love" variant="secondary">
                {copy.whatWeMake.primaryCtaLabel}
              </ActionLink>
              <ActionLink href={site.itch.profileUrl} external variant="secondary">
                {copy.whatWeMake.secondaryCtaLabel}
              </ActionLink>
            </div>
          </AboutRow>

          <AboutRow index={copy.elsewhere.index} label={copy.elsewhere.label}>
            <p className="text-base leading-relaxed text-muted">
              {copy.elsewhere.body}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={site.youtube.main.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 border border-line-strong px-5 py-4 transition-colors hover:border-paper/40 hover:bg-paper/[0.04]"
              >
                <span className="inline-flex items-center gap-3">
                  <YouTubeIcon className="h-4 w-4 text-muted" />
                  <span className="font-display text-[10px] uppercase tracking-[0.2em] text-paper">
                    {site.youtube.main.label}
                  </span>
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper"
                  aria-hidden="true"
                />
              </a>

              <a
                href={site.itch.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-4 border border-line-strong px-5 py-4 transition-colors hover:border-paper/40 hover:bg-paper/[0.04]"
              >
                <span className="font-display text-[10px] uppercase tracking-[0.2em] text-paper">
                  itch.io
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper"
                  aria-hidden="true"
                />
              </a>
            </div>
          </AboutRow>
        </div>
      </section>
    </>
  );
}
