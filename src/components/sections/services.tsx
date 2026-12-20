"use client";

import { useInquiryIntent } from "@/components/inquiry-context";
import type { SiteConfig } from "@/content/types";

export function ServicesSection({ services }: { services: SiteConfig["services"] }) {
  const { setCollaborationType } = useInquiryIntent();

  return (
    <section id="services" aria-labelledby="services-title" className="border-t border-grip">
      <div className="mx-auto max-w-[90rem] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-12 lg:items-end">
          <h2 id="services-title" className="type-section lg:col-span-7">
            {services.title}
          </h2>
          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[40ch] font-serif text-read text-scrim">{services.standfirst}</p>
            <a
              href="#contact"
              className="mt-6 inline-flex h-12 items-center bg-bounce px-5 text-ui font-medium text-duvetyne transition-colors hover:bg-white"
            >
              Request a quote
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-x-10 gap-y-14 md:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-x-14">
          {services.groups.map((group) => (
            <div key={group.title}>
              <h3 className="text-ui font-medium text-bounce">{group.title}</h3>
              <p className="mt-1 font-serif text-ui italic text-scrim">{group.description}</p>
              <ul className="mt-5 border-t border-grip">
                {group.services.map((service) => (
                  <li key={service.name} className="border-b border-grip">
                    <a
                      href="#contact"
                      onClick={() => setCollaborationType(service.inquiryType)}
                      className="group flex items-start justify-between gap-4 py-4"
                    >
                      <span>
                        <span className="semicondensed block text-[1.375rem] font-[640] leading-tight text-bounce">
                          {service.name}
                        </span>
                        <span className="mt-1 block font-serif text-ui text-scrim">
                          {service.description}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-1.5 hidden shrink-0 text-label text-bounce opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                      >
                        Ask
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
