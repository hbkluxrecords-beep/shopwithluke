"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useMemo, useState } from "react";
import { VerticalPlayer } from "@/components/media/vertical-player";
import type { Category, CategoryId, Project } from "@/content/types";

type Filter = CategoryId | "all";

const itemMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.98 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
};

function inCategory(project: Project, filter: Filter) {
  return (
    filter === "all" || project.category === filter || Boolean(project.alsoIn?.includes(filter))
  );
}

function ProjectMeta({ project, large }: { project: Project; large: boolean }) {
  return (
    <>
      <h3
        className={`condensed font-[720] leading-[0.95] text-bounce ${
          large ? "text-[2rem] sm:text-[2.25rem]" : "text-[1.5rem]"
        }`}
      >
        {project.title}
      </h3>
      <p className="mt-2 text-label text-scrim">
        {project.roles}
        {project.status ? <span className="text-bounce/80">. {project.status}</span> : null}
      </p>
      <p
        className={`mt-3 max-w-[46ch] font-serif text-bounce/85 ${large ? "text-read" : "text-ui"}`}
      >
        {project.approach}
      </p>
      {project.caseStudy ? (
        <a
          href="#case-study"
          className="mt-3 inline-block text-ui text-bounce underline decoration-bounce/35 underline-offset-[5px] hover:decoration-bounce"
        >
          Read the case study
        </a>
      ) : null}
    </>
  );
}

export function WorkSection({
  title,
  standfirst,
  categories,
  projects,
}: {
  title: string;
  standfirst: string;
  categories: Category[];
  projects: Project[];
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const filters = useMemo(
    () => [
      { id: "all" as const, label: "All work", count: projects.length },
      ...categories
        .map((category) => ({
          id: category.id,
          label: category.label,
          count: projects.filter((project) => inCategory(project, category.id)).length,
        }))
        .filter((category) => category.count > 0),
    ],
    [categories, projects],
  );

  const visible = projects.filter((project) => inCategory(project, filter));
  const featured = visible.filter((project) => project.featured);
  const more = visible.filter((project) => !project.featured);

  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-x-14 gap-y-6 lg:grid-cols-12 lg:items-end">
          <h2 id="work-title" className="type-section lg:col-span-7">
            {title}
          </h2>
          <p className="max-w-[44ch] font-serif text-read text-scrim lg:col-span-5 lg:pb-2">
            {standfirst}
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter work by category"
          className="-mx-5 mt-10 flex overflow-x-auto border-b border-grip px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {filters.map((item) => {
            const active = item.id === filter;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`relative flex h-12 shrink-0 items-center gap-1.5 pr-6 text-ui transition-colors ${
                  active ? "text-bounce" : "text-scrim hover:text-bounce"
                }`}
              >
                {item.label}
                <span className="text-label tabular-nums text-smoke">{item.count}</span>
                {active ? (
                  <motion.span
                    layoutId="work-filter"
                    className="absolute bottom-0 left-0 right-6 h-0.5 bg-bounce"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <LayoutGroup>
          {featured.length ? (
            <ul className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-3 lg:gap-x-10">
              <AnimatePresence mode="popLayout" initial={false}>
                {featured.map((project) => (
                  <motion.li
                    key={project.id}
                    id={`work-${project.id}`}
                    {...itemMotion}
                    className="scroll-mt-24"
                  >
                    <div className="mx-auto w-full max-w-[24rem] md:mx-0">
                      <VerticalPlayer
                        project={project}
                        size="feature"
                        sizes="(min-width: 1440px) 24rem, (min-width: 768px) 30vw, 92vw"
                      />
                    </div>
                    <div className="mt-6">
                      <ProjectMeta project={project} large />
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          ) : null}

          {more.length ? (
            <motion.div layout="position" className={featured.length ? "mt-24" : "mt-12"}>
              {featured.length ? (
                <h3 className="border-t border-grip pt-6 text-ui font-medium text-scrim">
                  More work
                </h3>
              ) : null}
              <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                <AnimatePresence mode="popLayout" initial={false}>
                  {more.map((project) => (
                    <motion.li
                      key={project.id}
                      id={`work-${project.id}`}
                      {...itemMotion}
                      className="grid scroll-mt-24 grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] gap-4 sm:block"
                    >
                      <VerticalPlayer
                        project={project}
                        size="compact"
                        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 40vw"
                      />
                      <div className="sm:mt-5">
                        <ProjectMeta project={project} large={false} />
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </motion.div>
          ) : null}

          {!visible.length ? (
            <p className="mt-12 font-serif text-read text-scrim">Nothing in this category yet.</p>
          ) : null}
        </LayoutGroup>
      </div>
    </section>
  );
}
