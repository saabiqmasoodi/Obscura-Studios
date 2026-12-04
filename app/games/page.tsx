import type { Metadata } from "next";

import { GameCard } from "@/components/games/game-card";
import { ActionLink } from "@/components/ui/action-link";
import { pages } from "@/content/pages";
import { site } from "@/content/site";
import { getGames } from "@/lib/itch";
import { pageOpenGraph } from "@/lib/metadata";

export const metadata: Metadata = {
  title: "Games",
  description: pages.games.description,
  alternates: { canonical: "/games" },
  openGraph: pageOpenGraph({
    title: `Games — ${site.name}`,
    description: pages.games.description,
    url: "/games",
  }),
};

export default async function GamesPage() {
  const games = await getGames();
  const count = games.length;

  return (
    <>
      <section className="pb-10 pt-32 md:pb-14 md:pt-40">
        <div className="container-editorial">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-5">
            <div className="flex items-baseline gap-4">
              <span className="font-display text-[10px] font-medium tracking-[0.22em] text-crimson-soft">
                {pages.games.index}
              </span>
              <span className="eyebrow">{pages.games.eyebrow}</span>
            </div>
            <span className="eyebrow">
              {count} {count === 1 ? "release" : "releases"}
            </span>
          </div>

          <h1 className="mt-8 text-balance font-display text-[clamp(4rem,12vw,9rem)] font-medium leading-[0.84] tracking-[-0.055em] text-paper">
            {pages.games.title}
          </h1>

          <p className="mt-8 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {pages.games.description}
          </p>
        </div>
      </section>

      <section className="pb-24 md:pb-32">
        <div className="container-editorial">
          {games.length > 0 ? (
            games.map((game, index) => (
              <GameCard key={game.slug} game={game} index={index} />
            ))
          ) : (
            <div className="border-t border-line pt-8">
              <p className="max-w-lg text-base leading-relaxed text-muted">
                The catalogue is being prepared. Follow the studio on YouTube
                for the first look at what comes next.
              </p>
            </div>
          )}

          <div className="mt-16 flex flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-sm leading-relaxed text-muted">
              New releases are published on itch.io first and appear here
              automatically.
            </p>
            <div className="flex flex-wrap gap-3">
              <ActionLink href={site.itch.profileUrl} external variant="secondary">
                Obscura Studios™ on itch.io
              </ActionLink>
              <ActionLink href={site.youtube.main.url} external variant="secondary">
                YouTube
              </ActionLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
