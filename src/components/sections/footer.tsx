import type { SiteConfig } from "@/content/types";

export function SiteFooter({ creator, email }: { creator: SiteConfig["creator"]; email: string }) {
  return (
    <footer className="border-t border-grip">
      <div className="mx-auto grid max-w-[90rem] gap-8 px-5 py-12 sm:px-8 md:grid-cols-12 lg:px-14">
        <div className="md:col-span-5">
          <p className="condensed text-[1.375rem] font-[760] leading-none text-bounce">
            {creator.brand}
          </p>
          <p className="mt-2 text-label text-scrim">
            {creator.name}, {creator.location}
          </p>
        </div>
        <p className="max-w-[44ch] font-serif text-label italic text-scrim md:col-span-4">
          Figures on this site are historical and documented. The screenshots behind them are in the
          results section.
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ui md:col-span-3 md:justify-end">
          <li>
            <a
              href={creator.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-bounce hover:underline hover:underline-offset-4"
            >
              TikTok
            </a>
          </li>
          {email ? (
            <li>
              <a
                href={`mailto:${email}`}
                className="text-bounce hover:underline hover:underline-offset-4"
              >
                Email
              </a>
            </li>
          ) : null}
          <li>
            <a href="#top" className="text-scrim hover:text-bounce">
              Back to top
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
