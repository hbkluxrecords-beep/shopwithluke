import { Counter } from "@/components/counter";
import { EvidenceButton } from "@/components/evidence/evidence-context";
import { EvidenceGallery } from "@/components/evidence/evidence-gallery";
import type { Figure, SiteConfig } from "@/content/types";

function Supporting({ figures }: { figures: Figure[] }) {
  return (
    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:max-w-md">
      {figures.map((figure) => (
        <div key={figure.label}>
          <dt className="sr-only">{figure.label}</dt>
          <dd className="condensed text-figure font-[700] tabular-nums text-bounce">
            <Counter figure={figure} />
          </dd>
          <dd className="mt-1 text-label text-scrim">{figure.label}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ResultsSection({
  results,
  followers,
}: {
  results: SiteConfig["results"];
  followers: SiteConfig["creator"]["followers"];
}) {
  return (
    <section id="results" aria-labelledby="results-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <header className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <h2 id="results-title" className="type-section">
              {results.title}
            </h2>
            <p className="mt-6 max-w-[42ch] font-serif text-read text-scrim">
              {results.standfirst}
            </p>
          </header>

          <div className="lg:col-span-8">
            <h3 className="text-ui font-medium text-scrim">{results.nowHeading}</h3>
            <div className="mt-4 grid gap-x-10 gap-y-3 border-t border-grip pb-12 pt-7 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] sm:items-end">
              <p className="type-figure text-bounce">
                <Counter figure={followers} />
              </p>
              <p className="font-serif text-lede text-bounce/90">
                {followers.label}
                {followers.asOf ? (
                  <span className="block text-ui italic text-scrim">As of {followers.asOf}</span>
                ) : null}
              </p>
            </div>

            <h3 className="text-ui font-medium text-scrim">{results.pastHeading}</h3>
            <ul className="mt-4">
              {results.items.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-x-10 gap-y-3 border-t border-grip py-9 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
                >
                  <p className="type-figure text-bounce">
                    <Counter figure={item.primary} />
                  </p>
                  <div>
                    <p className="font-serif text-lede text-bounce/90">{item.primary.label}</p>
                    {item.period ? (
                      <p className="mt-1 text-ui text-scrim">Reporting period: {item.period}</p>
                    ) : null}
                    {item.supporting?.length ? <Supporting figures={item.supporting} /> : null}
                    <p className="mt-5 max-w-[46ch] font-serif text-ui italic text-scrim">
                      {item.context}
                    </p>
                    {item.evidenceId ? (
                      <p className="mt-4">
                        <EvidenceButton id={item.evidenceId}>See the screenshot</EvidenceButton>
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            <EvidenceGallery note={results.galleryNote} />
          </div>
        </div>
      </div>
    </section>
  );
}
