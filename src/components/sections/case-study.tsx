import { Counter } from "@/components/counter";
import { EvidenceButton } from "@/components/evidence/evidence-context";
import { VerticalPlayer } from "@/components/media/vertical-player";
import type { CaseStudy, Project } from "@/content/types";

export function CaseStudySection({
  caseStudy,
  project,
}: {
  caseStudy: CaseStudy;
  project?: Project;
}) {
  return (
    <section id="case-study" aria-labelledby="case-study-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="case-study-title" className="type-section max-w-[13ch]">
              {caseStudy.title}
            </h2>
            <p className="mt-6 max-w-[52ch] font-serif text-read text-bounce/85 sm:text-lede">
              {caseStudy.lede}
            </p>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:pt-3">
            <h3 className="text-ui font-medium text-scrim">{caseStudy.resultsLabel}</h3>
            <dl className="mt-4 border-t border-grip">
              {caseStudy.results.map((figure) => (
                <div
                  key={figure.label}
                  className="flex items-baseline justify-between gap-4 border-b border-grip py-5"
                >
                  <dt className="order-2 font-serif text-read text-bounce/85">{figure.label}</dt>
                  <dd className="order-1 condensed text-[clamp(2.75rem,2rem+3vw,4.5rem)] font-[700] leading-none tabular-nums text-bounce">
                    <Counter figure={figure} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 font-serif text-ui italic text-scrim">{caseStudy.attribution}</p>
            {caseStudy.evidenceId ? (
              <p className="mt-4">
                <EvidenceButton id={caseStudy.evidenceId}>See the screenshot</EvidenceButton>
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-16 grid gap-x-14 gap-y-12 lg:mt-24 lg:grid-cols-12">
          {project ? (
            <div className="mx-auto w-full max-w-[17rem] lg:col-span-3 lg:mx-0 lg:max-w-none">
              <VerticalPlayer
                project={project}
                instance="case-study"
                size="compact"
                sizes="(min-width: 1024px) 18vw, 17rem"
              />
            </div>
          ) : null}

          <div className={project ? "lg:col-span-9" : "lg:col-span-12"}>
            <h3 className="sr-only">How the campaign worked</h3>
            <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
              {caseStudy.steps.map((step, i) => (
                <li key={step.title} className="border-t border-grip pt-5">
                  <span
                    aria-hidden="true"
                    className="condensed block text-[3rem] font-[700] leading-none text-bounce/30"
                  >
                    {i + 1}
                  </span>
                  <p className="mt-4 text-lede font-medium leading-snug text-bounce">
                    {step.title}
                  </p>
                  <p className="mt-2 font-serif text-ui text-bounce/80">{step.body}</p>
                </li>
              ))}
            </ol>

            {/* The return path from step four to step one. */}
            <div
              aria-hidden="true"
              className="relative mx-[12.5%] mt-8 hidden h-8 border-x border-b border-bounce/25 xl:block"
            >
              <span className="absolute -left-[5px] -top-[7px] block size-0 border-x-[5px] border-b-[7px] border-x-transparent border-b-bounce/40" />
              <span className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 bg-duvetyne px-3 font-serif text-label italic text-scrim">
                {caseStudy.loopNote}
              </span>
            </div>
            <p className="mt-8 font-serif text-ui italic text-scrim xl:sr-only">
              {caseStudy.loopNote}, back to step one.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
