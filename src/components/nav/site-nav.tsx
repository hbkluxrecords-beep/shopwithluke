"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { Magnetic } from "@/components/motion/magnetic";

const LINKS = [
  { href: "#results", label: "Receipts" },
  { href: "#work", label: "Now showing" },
  { href: "#case-study", label: "Case study" },
  { href: "#services", label: "Formats" },
  { href: "#about", label: "Four sides" },
];

function subscribe(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  window.addEventListener("resize", callback);
  return () => {
    window.removeEventListener("scroll", callback);
    window.removeEventListener("resize", callback);
  };
}

export function SiteNav({
  brand,
  handle,
  tiktokUrl,
}: {
  brand: string;
  handle: string;
  tiktokUrl: string;
}) {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > window.innerHeight * 0.55,
    () => false,
  );
  const menuRef = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const openMenu = () => {
    menuRef.current?.showModal();
    setMenuOpen(true);
  };
  const closeMenu = () => menuRef.current?.close();

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,box-shadow] duration-500 ${
          scrolled
            ? "bg-set/75 shadow-[0_1px_0_rgb(244_237_225/0.08)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-4 safe-x lg:h-16 lg:px-14">
          <a
            href="#top"
            className="text-[1.3rem] font-[820] leading-none tracking-[-0.01em] text-ivory [font-variation-settings:'wdth'_68]"
          >
            {brand}
          </a>
          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="glass flex items-center gap-1 rounded-full p-1">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="block rounded-full px-4 py-2 text-label font-medium text-ivory/80 transition-colors hover:bg-ivory/10 hover:text-ivory"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Magnetic className="hidden lg:block">
              <a
                href="#contact"
                className="flex h-11 items-center bg-signal px-5 text-ui font-semibold text-set shadow-[0_8px_30px_-10px_rgb(255_74_28/0.9)]"
              >
                Work with me
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={openMenu}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              className="glass flex h-11 items-center gap-2 rounded-full pl-4 pr-3 text-label font-semibold lg:hidden"
            >
              Menu <MenuIcon width={18} height={18} />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClose={() => setMenuOpen(false)}
        className="fixed inset-0 m-0 h-dvh w-screen overflow-y-auto bg-set p-0 text-ivory backdrop:bg-black"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_50%_at_100%_0%,rgb(255_74_28/0.22),transparent_70%)]"
        />
        <div className="relative flex min-h-full flex-col safe-x pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
          <div className="flex h-14 items-center justify-between">
            <span className="text-[1.3rem] font-[820] leading-none [font-variation-settings:'wdth'_68]">
              {brand}
            </span>
            <button
              type="button"
              onClick={closeMenu}
              className="glass flex size-11 items-center justify-center rounded-full"
              aria-label="Close menu"
              autoFocus
            >
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Sections" className="mt-10 flex-1">
            <AnimatePresence>
              {menuOpen ? (
                <motion.ul
                  initial="hidden"
                  animate="shown"
                  transition={{ staggerChildren: 0.05, delayChildren: 0.05 }}
                  className="flex flex-col"
                >
                  {LINKS.map((link) => (
                    <motion.li
                      key={link.href}
                      variants={{ hidden: { opacity: 0, y: 26 }, shown: { opacity: 1, y: 0 } }}
                      transition={{ type: "spring", stiffness: 300, damping: 26 }}
                      className="border-b border-ivory/10"
                    >
                      <a
                        href={link.href}
                        onClick={closeMenu}
                        className="flex items-center justify-between py-4 text-[2.6rem] font-[800] leading-none [font-variation-settings:'wdth'_66] active:text-signal"
                      >
                        {link.label}
                        <ArrowUpRightIcon width={22} height={22} className="text-ash" />
                      </a>
                    </motion.li>
                  ))}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </nav>
          <div className="mt-10 flex flex-col gap-3">
            <a
              href="#contact"
              onClick={closeMenu}
              className="flex h-14 items-center justify-center bg-signal text-lede font-bold text-set"
            >
              Work with me
            </a>
            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass flex h-14 items-center justify-center gap-2 text-ui font-semibold"
            >
              {handle} on TikTok <ArrowUpRightIcon width={16} height={16} />
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
