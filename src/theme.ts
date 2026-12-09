import { createTheme } from "@mui/material/styles";

/**
 * Soft journal-app style: elevated panels with big rounded corners and pill buttons and chips, set in each
 * platform's own UI fonts (no web fonts: nothing to download, no font flash). Orbitron is reserved for the badge.
 *
 * Latin: SF Pro (macOS / iOS), Segoe UI (Windows), Roboto (Android, ChromeOS), Noto Sans / Ubuntu / Cantarell
 * (Linux desktops). None of these has CJK glyphs, so CJK text falls through to --cjk, which is ordered per
 * language: Hiragino first would show Chinese in Japanese glyph forms, PingFang SC first would show Japanese in
 * Chinese ones. Each list names the macOS, Windows and Linux / Android font. zh-Hant follows Hong Kong.
 * --cjk is set on html[lang], and on any element with its own lang (the language menu).
 */
const CJK = {
  ja: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo UI", Meiryo, "Noto Sans JP", "Noto Sans CJK JP"',
  "zh-Hant": '"PingFang HK", "PingFang TC", "Microsoft JhengHei UI", "Microsoft JhengHei", "Noto Sans HK", "Noto Sans CJK HK", "Noto Sans TC", "Noto Sans CJK TC"',
  "zh-Hans": '"PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC"',
} as const;
const CJK_EN = `${CJK.ja}, ${CJK["zh-Hant"]}, ${CJK["zh-Hans"]}`; // English pages show no CJK except the language menu, which sets its own lang.
export const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Noto Sans", Ubuntu, Cantarell, "Helvetica Neue", Arial, var(--cjk), sans-serif';
const forLang = (l: string) => `html:lang(${l}), body [lang]:lang(${l})`;

/**
 * One size scale for controls, so rows line up and nothing jumps between states:
 * header controls and medium buttons 44, pills / toolbar buttons / swatches 36 (40 on touch screens).
 */
export const SIZE = { control: 44, pill: 36, touch: 40 } as const;
export const TOUCH = "@media (pointer: coarse)";

/**
 * Palette, following Google's Material 3 tonal approach:
 *   - one strong color only for the main action (filled buttons, slider, switches);
 *   - selected tabs, toggles and chips use a soft tonal "container" with dark-on-light (or light-on-dark) text.
 * Light uses Google green (GM3 green 40 / 90), dark uses Google's dark-theme blue (GM3 blue 80 / 30).
 * Surfaces: light #EDEFF1 page, white panels, #F7F7F9 header strip; dark #131314 page, #1E1F20 panels.
 */
export const COLORS = {
  light: {
    base: "#EDEFF1", elevated: "#FFFFFF", strip: "#F7F7F9", surface: "#F1F3F4", text: "#1F1F1F", text2: "#5F6368", border: "#E1E3E6", outline: "#747775",
    brand: "#146C2E", brandHover: "#0F5223", onBrand: "#FFFFFF", brandRgb: "20,108,46",
    container: "#C4EED0", onContainer: "#0F5223",
    success: "#188038", warning: "#B06000", error: "#D93025", disabled: "#ADB1B5",
  },
  dark: {
    base: "#131314", elevated: "#1E1F20", strip: "#1A1B1C", surface: "#282A2C", text: "#E3E3E3", text2: "#9AA0A6", border: "#333537", outline: "#8E918F",
    brand: "#A8C7FA", brandHover: "#D3E3FD", onBrand: "#062E6F", brandRgb: "168,199,250",
    container: "#004A77", onContainer: "#C2E7FF",
    success: "#81C995", warning: "#FDD663", error: "#F28B82", disabled: "#5F6368",
  },
} as const;

const HEADING = { fontWeight: 600 };

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: COLORS.light.brand, dark: COLORS.light.brandHover, contrastText: COLORS.light.onBrand },
        secondary: { main: COLORS.light.text2, contrastText: "#FFFFFF" },
        info: { main: COLORS.light.brand },
        success: { main: COLORS.light.success },
        warning: { main: COLORS.light.warning },
        error: { main: COLORS.light.error },
        background: { default: COLORS.light.base, paper: COLORS.light.elevated },
        text: { primary: COLORS.light.text, secondary: COLORS.light.text2, disabled: COLORS.light.disabled },
        divider: COLORS.light.border,
        action: { hover: COLORS.light.surface, selected: `rgba(${COLORS.light.brandRgb},.08)` },
      },
    },
    dark: {
      palette: {
        primary: { main: COLORS.dark.brand, dark: COLORS.dark.brandHover, contrastText: COLORS.dark.onBrand },
        secondary: { main: COLORS.dark.text2, contrastText: COLORS.dark.base },
        info: { main: COLORS.dark.brand },
        success: { main: COLORS.dark.success },
        warning: { main: COLORS.dark.warning },
        error: { main: COLORS.dark.error },
        background: { default: COLORS.dark.base, paper: COLORS.dark.elevated },
        text: { primary: COLORS.dark.text, secondary: COLORS.dark.text2, disabled: COLORS.dark.disabled },
        divider: COLORS.dark.border,
        action: { hover: COLORS.dark.surface, selected: `rgba(${COLORS.dark.brandRgb},.14)` },
      },
    },
  },
  shape: { borderRadius: 16 },
  typography: {
    fontFamily: SANS,
    fontSize: 14,
    h1: { ...HEADING, letterSpacing: "-0.01em" },
    h2: { ...HEADING, letterSpacing: "-0.01em" },
    h3: { ...HEADING, letterSpacing: "-0.01em" },
    h4: { ...HEADING, letterSpacing: "-0.005em" },
    h5: { ...HEADING },
    h6: { ...HEADING, fontSize: 22 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 500, fontSize: 14 },
    overline: { textTransform: "none", fontWeight: 500, fontSize: 13, letterSpacing: 0, lineHeight: 1.5 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: () => ({
        // English falls back to the system sans; the CJK stacks only kick in for those languages.
        html: { "--cjk": CJK_EN },
        [forLang("en")]: { "--cjk": CJK_EN },
        ...Object.fromEntries(Object.entries(CJK).map(([l, stack]) => [forLang(l), { "--cjk": stack }])),
        // An element with its own lang (the language menu) re-resolves the font stack with its own --cjk.
        "body [lang]": { fontFamily: SANS },
        ":root": { "--surface": COLORS.light.surface, "--strip": COLORS.light.strip, "--border": COLORS.light.border, "--outline": COLORS.light.outline, "--hover": "rgba(31,31,31,.06)", "--accent": COLORS.light.brand, "--accent-rgb": COLORS.light.brandRgb, "--container": COLORS.light.container, "--on-container": COLORS.light.onContainer },
        ".dark": { "--surface": COLORS.dark.surface, "--strip": COLORS.dark.strip, "--border": COLORS.dark.border, "--outline": COLORS.dark.outline, "--hover": "rgba(227,227,227,.08)", "--accent": COLORS.dark.brand, "--accent-rgb": COLORS.dark.brandRgb, "--container": COLORS.dark.container, "--on-container": COLORS.dark.onContainer },
        body: { WebkitFontSmoothing: "antialiased", MozOsxFontSmoothing: "grayscale" },
        "::selection": { background: "rgba(var(--accent-rgb),.25)" },
      }),
    },
    MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 22, minHeight: SIZE.control, transition: "background-color .15s, border-color .15s, transform .1s", "&:active": { transform: "scale(.98)" } },
        contained: ({ theme: t }) => ({ "&:hover": { backgroundColor: (t.vars ?? t).palette.primary.dark } }),
        // Secondary actions: outline only, no fill, so they read as the same size as a filled button on any
        // background. M3 "outline" color keeps the edge at 3:1+ against panels and the grey drop area.
        outlined: ({ theme: t }) => ({
          border: "1.5px solid var(--outline)",
          color: (t.vars ?? t).palette.text.primary,
          backgroundColor: "transparent",
          "&:hover": { borderColor: (t.vars ?? t).palette.text.secondary, backgroundColor: "var(--hover)" },
        }),
        text: ({ theme: t }) => ({ color: (t.vars ?? t).palette.text.primary }),
        sizeLarge: { minHeight: 52, fontSize: 15 },
        sizeSmall: { minHeight: SIZE.pill, paddingInline: 14, fontSize: 13 },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({ borderRadius: 14, color: (t.vars ?? t).palette.text.secondary, "&:hover": { color: (t.vars ?? t).palette.text.primary } }),
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { gap: 8, flexWrap: "wrap" },
        grouped: { borderRadius: "999px !important", margin: "0 !important" },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          textTransform: "none",
          fontWeight: 500,
          fontSize: 13,
          borderRadius: 999,
          padding: "0 16px",
          minHeight: SIZE.pill,
          border: "1.5px solid var(--outline) !important",
          color: (t.vars ?? t).palette.text.primary,
          "&.Mui-selected, &.Mui-selected:hover": {
            backgroundColor: "var(--container)",
            color: "var(--on-container)",
            borderColor: "var(--container) !important",
          },
        }),
      },
    },
    MuiTooltip: {
      defaultProps: { enterDelay: 400 },
      styleOverrides: {
        tooltip: ({ theme: t }) => ({
          fontSize: 12,
          fontWeight: 500,
          borderRadius: 999,
          padding: "6px 12px",
          backgroundColor: COLORS.light.text,
          color: "#FFFFFF",
          ...t.applyStyles("dark", { backgroundColor: COLORS.dark.text, color: COLORS.dark.base }),
        }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: { display: "none" },
        list: { gap: 8 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          textTransform: "none",
          fontWeight: 500,
          fontSize: 14,
          minHeight: 44,
          minWidth: 0,
          paddingInline: 12,
          whiteSpace: "nowrap",
          borderRadius: 999,
          backgroundColor: "var(--surface)",
          color: (t.vars ?? t).palette.text.secondary,
          "&.Mui-selected": { backgroundColor: "var(--container)", color: "var(--on-container)", fontWeight: 600 },
        }),
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 16, alignItems: "center", fontSize: 13, fontWeight: 500 },
        outlined: { border: "none", backgroundColor: "var(--surface)" },
      },
    },
    MuiSlider: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: ({ theme: t }) => ({ color: (t.vars ?? t).palette.primary.main, height: 4 }),
        rail: { backgroundColor: "var(--surface)", opacity: 1, height: 6 },
        track: { height: 6, border: "none" },
        thumb: ({ theme: t }) => ({
          width: 18,
          height: 18,
          backgroundColor: "#ffffff",
          border: `3px solid ${(t.vars ?? t).palette.primary.main}`,
          boxShadow: "0 1px 4px rgba(0,0,0,.2)",
          "&:hover, &.Mui-focusVisible": { boxShadow: "0 0 0 8px rgba(var(--accent-rgb),.16)" },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 16,
          backgroundColor: "var(--surface)",
          "& .MuiOutlinedInput-notchedOutline": { borderColor: "transparent" },
          "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "var(--border)" },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: (t.vars ?? t).palette.primary.main, borderWidth: 1.5 },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: ({ theme: t }) => ({ fontWeight: 500, "&.Mui-focused": { color: (t.vars ?? t).palette.primary.main } }) },
    },
    MuiCheckbox: {
      styleOverrides: { root: ({ theme: t }) => ({ color: (t.vars ?? t).palette.text.disabled, "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "var(--accent)" } }) },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: ({ theme: t }) => ({ "&.Mui-checked": { color: (t.vars ?? t).palette.primary.contrastText }, "&.Mui-checked + .MuiSwitch-track": { backgroundColor: "var(--accent)", opacity: 1 } }),
        track: { backgroundColor: "var(--border)", opacity: 1 },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 500 } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 20 } } },
    MuiDivider: { styleOverrides: { root: ({ theme: t }) => ({ borderColor: (t.vars ?? t).palette.divider }) } },
    MuiAccordion: {
      styleOverrides: { root: { borderRadius: "16px !important", border: "none", backgroundColor: "var(--surface)", boxShadow: "none", "&:before": { display: "none" } } },
    },
  },
});
