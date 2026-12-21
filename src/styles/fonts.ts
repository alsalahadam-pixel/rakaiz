import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";

/** Body text: calm, highly readable Arabic and Latin. */
export const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

/** Headings and the wordmark: Cairo, the typeface of the brand board's lockup. */
export const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

export const fontVariables = `${plex.variable} ${cairo.variable}`;
