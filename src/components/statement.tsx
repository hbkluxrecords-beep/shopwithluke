import { formatFigure } from "@/lib/format";
import type { SiteConfig } from "@/content/types";

/** The breath between the loud hero and the receipts: who you're dealing with, in his own words. */
export function Statement({
  statement,
  creator,
}: {
  statement: string;
  creator: SiteConfig["creator"];
}) {
  return (
    <section aria-label="Introduction" className="relative pb-10 pt-16 lg:py-32">
      <div className="mx-auto max-w-[90rem] safe-x lg:px-14">
        <p className="max-w-[24ch] font-serif text-[clamp(1.85rem,7.6vw,4.4rem)] italic leading-[1.06] text-ivory lg:max-w-[30ch]">
          {statement}
        </p>
        <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-ui text-ash">
          <span aria-hidden="true" className="h-px w-10 bg-signal" />
          <a
            href={creator.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-ivory underline decoration-signal/60 underline-offset-4 hover:decoration-signal"
          >
            {creator.handle}
          </a>
          <span>
            {formatFigure(creator.followers)} {creator.followers.label}, based in{" "}
            {creator.location.split(",")[0]}
          </span>
        </p>
      </div>
    </section>
  );
}
