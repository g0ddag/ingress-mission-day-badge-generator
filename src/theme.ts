import { createTheme } from "@mui/material/styles";

/**
 * Plain black and white, as on ngaic.de: flat panels, one hairline, type in Inter with tight spacing, and color left
 * to the photo. Controls that choose or act are Liquid Glass UI (src/components/liquid-glass); MUI draws the rest.
 * Inter is for Latin, Noto Sans JP / HK / SC for Japanese and Chinese (src/fonts.ts). Orbitron is reserved for the badge.
 *
 * --cjk is ordered per language (Japanese text in Chinese glyph forms, or the reverse, looks wrong) and comes
 * before the system Latin fonts, because Safari's -apple-system would otherwise draw CJK in its own font. Each list
 * ends with the macOS, Windows and Linux system fonts, used while Noto loads or if Google Fonts is unreachable.
 * --cjk is set on html[lang], and on any element with its own lang (the language menu). zh-Hant follows Hong Kong.
 */
const CJK = {
  ja: '"Noto Sans JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic UI", "Meiryo UI", Meiryo, "Noto Sans CJK JP"',
  "zh-Hant": '"Noto Sans HK", "PingFang HK", "PingFang TC", "Microsoft JhengHei UI", "Microsoft JhengHei", "Noto Sans CJK HK", "Noto Sans TC"',
  "zh-Hans": '"Noto Sans SC", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC"',
} as const;
const CJK_EN = `${CJK.ja}, ${CJK["zh-Hant"]}, ${CJK["zh-Hans"]}`; // English pages show no CJK except the language menu, which sets its own lang.
export const SANS = '"Inter", var(--cjk), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Ubuntu, Cantarell, "Helvetica Neue", Arial, sans-serif';
const forLang = (l: string) => `html:lang(${l}), body [lang]:lang(${l})`;

/**
 * One size scale for controls, so rows line up and nothing jumps between states:
 * header controls and medium buttons 40, pills / toolbar buttons / swatches 36 (40 on touch screens).
 */
export const SIZE = { control: 40, pill: 36, touch: 40 } as const;
export const TOUCH = "@media (pointer: coarse)";

/**
 * Palette. The main action is ink on paper, and what is selected is a step of grey. Blue is only for the guides over
 * the photo, where black or white would be lost.
 */
export const COLORS = {
  light: {
    base: "#FFFFFF", elevated: "#FAFAFA", strip: "transparent", surface: "#F0F0F1", text: "#000000", text2: "#6E6E73", border: "#EBEBED", outline: "#C7C7CC",
    brand: "#000000", brandHover: "#333336", onBrand: "#FFFFFF", brandRgb: "0,0,0",
    container: "#E5E5E8", onContainer: "#000000",
    success: "#1C7C3A", warning: "#9A5B00", error: "#CF2318", disabled: "#AEAEB2",
  },
  dark: {
    base: "#0A0A0A", elevated: "#141414", strip: "transparent", surface: "#202022", text: "#FFFFFF", text2: "#A1A1A8", border: "#262628", outline: "#48484C",
    brand: "#FFFFFF", brandHover: "#D8D8DC", onBrand: "#000000", brandRgb: "255,255,255",
    container: "#343437", onContainer: "#FFFFFF",
    success: "#3DDC66", warning: "#FFB340", error: "#FF6A60", disabled: "#5C5C61",
  },
} as const;
export const GUIDE_RGB = "10,132,255";

const HEADING = { fontWeight: 400, letterSpacing: "-0.03em" };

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
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: SANS,
    fontSize: 14,
    h1: { ...HEADING },
    h2: { ...HEADING },
    h3: { ...HEADING },
    h4: { ...HEADING },
    h5: { ...HEADING },
    h6: { ...HEADING, fontSize: 22 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 600 },
    body1: { letterSpacing: "-0.011em" },
    body2: { letterSpacing: "-0.011em" },
    button: { textTransform: "none", fontWeight: 500, fontSize: 14, letterSpacing: "-0.011em" },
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
        // Secondary actions: a quiet fill. The dashed "add" tile brings its own edge.
        outlined: ({ theme: t }) => ({
          border: "1px solid transparent",
          color: (t.vars ?? t).palette.text.primary,
          backgroundColor: "var(--surface)",
          "&:hover": { borderColor: "transparent", backgroundColor: "var(--container)" },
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
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12, alignItems: "center", fontSize: 13, fontWeight: 500 },
        outlined: { border: "none", backgroundColor: "var(--surface)" },
      },
    },
    MuiSlider: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: ({ theme: t }) => ({ color: (t.vars ?? t).palette.primary.main, height: 4 }),
        rail: { backgroundColor: "var(--container)", opacity: 1, height: 4 },
        track: { height: 4, border: "none" },
        thumb: ({ theme: t }) => ({
          width: 20,
          height: 20,
          backgroundColor: "#ffffff",
          boxShadow: "0 0 0 .5px rgba(0,0,0,.12), 0 2px 6px rgba(0,0,0,.22)",
          "&:hover": { boxShadow: "0 0 0 .5px rgba(0,0,0,.12), 0 2px 8px rgba(0,0,0,.3)" },
          "&.Mui-focusVisible": { boxShadow: `0 0 0 2px ${(t.vars ?? t).palette.background.paper}, 0 0 0 4px ${(t.vars ?? t).palette.primary.main}` },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          borderRadius: 12,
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
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 14 } } },
    MuiDivider: { styleOverrides: { root: ({ theme: t }) => ({ borderColor: (t.vars ?? t).palette.divider }) } },
    MuiAccordion: {
      styleOverrides: { root: { borderRadius: "12px !important", border: "none", backgroundColor: "var(--surface)", boxShadow: "none", "&:before": { display: "none" } } },
    },
  },
});
