import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import type { Lang } from "./i18n";

/**
 * IBM Plex Sans for Latin text in every language. The JP / TC / SC companions load only when that
 * language is picked (the menu also shows each language's name, which falls back to the system font
 * until then). All are self-hosted (the CSP allows fonts from 'self' only) and split by unicode-range.
 */
const CJK: Partial<Record<Lang, () => Promise<unknown>>> = {
  ja: () =>
    Promise.all([
      import("@fontsource/ibm-plex-sans-jp/400.css"),
      import("@fontsource/ibm-plex-sans-jp/500.css"),
      import("@fontsource/ibm-plex-sans-jp/600.css"),
      import("@fontsource/ibm-plex-sans-jp/700.css"),
    ]),
  "zh-Hant": () => import("./fonts/plex-sans-tc.css"),
  "zh-Hans": () => import("./fonts/plex-sans-sc.css"),
};

const loaded = new Set<Lang>();
export function loadFonts(lang: Lang) {
  if (loaded.has(lang)) return;
  loaded.add(lang);
  void CJK[lang]?.().catch(() => loaded.delete(lang));
}
