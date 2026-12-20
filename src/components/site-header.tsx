"use client";

import { useSyncExternalStore } from "react";

const NAV = [
  { href: "#results", label: "Results" },
  { href: "#work", label: "Work" },
  { href: "#case-study", label: "Case study" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
];

function subscribe(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

export function SiteHeader({ brand }: { brand: string }) {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 24,
    () => false,
  );

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled ? "border-grip bg-duvetyne" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-14">
        <a
          href="#top"
          className="condensed text-[1.375rem] font-[760] leading-none tracking-[-0.01em] text-bounce"
        >
          {brand}
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-7 text-ui text-scrim">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="transition-colors hover:text-bounce">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          href="#contact"
          className="inline-flex h-10 items-center bg-bounce px-4 text-ui font-medium text-duvetyne transition-colors hover:bg-white"
        >
          Work with me
        </a>
      </div>
    </header>
  );
}
