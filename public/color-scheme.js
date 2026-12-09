// Applies the saved Light/Dark/System choice and language before the app loads (no flash of the wrong theme or font).
// Mirrors MUI's storage keys and the "class" color-scheme selector.
(function () {
  try {
    var mode = localStorage.getItem("mui-mode") || "system";
    if (mode === "system") mode = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.classList.add(mode);
    document.documentElement.style.colorScheme = mode;
  } catch (e) {}
  // Language (src/i18n): ?lang= in the URL, else the saved choice, else English. Set early so fonts match on first paint.
  try {
    var langs = ["en", "zh-Hans", "zh-Hant", "ja"];
    var lang = new URL(location.href).searchParams.get("lang");
    if (langs.indexOf(lang) < 0) lang = localStorage.getItem("md-lang");
    // Same BCP 47 tags as LANGS in src/i18n: Traditional Chinese follows Hong Kong.
    if (langs.indexOf(lang) >= 0) document.documentElement.lang = lang === "zh-Hant" ? "zh-Hant-HK" : lang;
  } catch (e) {}
})();
