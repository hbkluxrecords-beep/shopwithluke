import localFont from "next/font/local";

/**
 * Self-hosted fonts (SIL Open Font License, see src/fonts/OFL-*.txt).
 *
 * Archivo: display and interface. A variable font with a width axis, so
 *   headlines run condensed and interface text runs at normal width.
 * Newsreader: reading voice for longer copy. Optical sizes adjust automatically.
 */
export const archivo = localFont({
  src: "../fonts/archivo-latin-wdth-normal.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  style: "normal",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  adjustFontFallback: "Arial",
});

export const newsreader = localFont({
  src: [
    { path: "../fonts/newsreader-latin-opsz-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../fonts/newsreader-latin-opsz-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});
