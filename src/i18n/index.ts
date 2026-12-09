import { useCallback } from "react";
import { create } from "zustand";
import { loadFonts } from "../fonts";
import { en, type Dict, type Key } from "./en";
import { ja } from "./ja";
import { zhHans } from "./zh-Hans";
import { zhHant } from "./zh-Hant";

export type Lang = "en" | "zh-Hans" | "zh-Hant" | "ja";

/**
 * Shown in the language menu, each in its own language. English is the default.
 * `tag` is the BCP 47 tag put on the page: Traditional Chinese follows Hong Kong usage and glyph forms.
 */
export const LANGS: { value: Lang; tag: string; label: string; short: string }[] = [
  { value: "en", tag: "en", label: "English", short: "EN" },
  { value: "zh-Hans", tag: "zh-Hans", label: "简体中文", short: "简" },
  { value: "zh-Hant", tag: "zh-Hant-HK", label: "繁體中文", short: "繁" },
  { value: "ja", tag: "ja", label: "日本語", short: "日" },
];

const DICTS: Record<Lang, Dict> = { en, "zh-Hans": zhHans, "zh-Hant": zhHant, ja };
export const LANG_KEY = "md-lang";
export const langTag = (lang: Lang) => LANGS.find((l) => l.value === lang)!.tag;
const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.value === v);

/** ?lang=ja in the URL wins, then the saved choice, then English. The browser language is not used. */
function initialLang(): Lang {
  try {
    const fromUrl = new URL(location.href).searchParams.get("lang");
    if (isLang(fromUrl)) return fromUrl;
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch {
    /* private mode or no DOM */
  }
  return "en";
}

export const useLang = create<{ lang: Lang }>(() => ({ lang: initialLang() }));

function apply(lang: Lang) {
  document.documentElement.lang = langTag(lang);
  loadFonts(lang);
}
apply(useLang.getState().lang);

export function setLang(lang: Lang) {
  useLang.setState({ lang });
  apply(lang);
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

type Vars = Record<string, string | number>;

function translate(lang: Lang, key: Key, vars?: Vars): string {
  let k = key;
  // Plurals: "x_one" / "x_other", chosen by vars.n.
  if (vars && typeof vars.n === "number" && key.endsWith("_other") && vars.n === 1) k = key.replace(/_other$/, "_one") as Key;
  const s = DICTS[lang][k] ?? en[k] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m)) : s;
}

/** For code outside React (toasts, checks, decoder errors). Uses the current language. */
export const t = (key: Key, vars?: Vars) => translate(useLang.getState().lang, key, vars);

/** For components: re-renders when the language changes. */
export function useT() {
  const lang = useLang((s) => s.lang);
  return useCallback((key: Key, vars?: Vars) => translate(lang, key, vars), [lang]);
}

export type { Key };
