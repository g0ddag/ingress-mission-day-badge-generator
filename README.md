<div align="center">

<img src="public/brand/icon-512.png" width="160" alt="Ingress Mission Day Badge Generator logo">

# Ingress Mission Day Badge Generator

**Create submission-ready 512 × 512 PNG Ingress Mission Day badges from any photo, completely client-side.**

[![Live App](https://img.shields.io/badge/live_app-md.ingress.observer-146c2e?style=flat-square&logo=googlechrome&logoColor=white)](https://md.ingress.observer/?sample)
[![Release](https://img.shields.io/badge/release-v1.1.0-0ea5e9?style=flat-square)](CHANGELOG.md)
[![Bun](https://img.shields.io/badge/Bun-1.4.4-f472b6?style=flat-square&logo=bun&logoColor=white)](https://bun.sh)
[![React & MUI](https://img.shields.io/badge/React_19_·_MUI_9-007fff?style=flat-square&logo=mui&logoColor=white)](https://mui.com)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](wrangler.toml)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)

[Preview](#preview) · [Quick Guide](#quick-guide) · [Features](#features) · [Editor & Shortcuts](#editor--shortcuts) · [How It Works](#how-it-works) · [Development](#development) · [Deployment](#deployment) · [Architecture](#architecture) · [Privacy & Security](#privacy--security)

</div>

---

An open-source web editor that frames photos inside the official **Ingress Mission Day** template (without partner logo), typesets the city or event name in **Orbitron**, runs pre-export checks, and outputs the **512 × 512 opaque PNG** required by Niantic Spatial.

Everything (image decoding, canvas compositing, quality checks, and ZIP packaging) runs locally in the browser on static assets with no upload server.

> [!TIP]
> **Use it online at [md.ingress.observer](https://md.ingress.observer)** with no install or sign-in required.
> Open **[md.ingress.observer/?sample](https://md.ingress.observer/?sample)** (or click **Try a sample photo** inside the empty editor) to explore with bundled sample artwork preloaded.

---

## Preview

<div align="center">
<table>
  <tr>
    <th align="center">Editor · Light</th>
    <th align="center">Text Controls · Dark</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/editor-light.png" width="420" alt="Editor in light mode showing the Beijing sample photo on the Mission Day template"></td>
    <td align="center"><img src="docs/screenshots/editor-dark.png" width="420" alt="Editor in dark mode showing the Text tab controls"></td>
  </tr>
</table>
<table>
  <tr>
    <th align="center">繁體中文 · Light</th>
    <th align="center">Mobile · Dark</th>
    <th align="center">Exported 512 × 512 PNG</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/editor-zh-hant.png" width="420" alt="Editor in Traditional Chinese in light mode"></td>
    <td align="center"><img src="docs/screenshots/mobile-dark.png" width="160" alt="Mobile single-column layout in dark mode"></td>
    <td align="center"><img src="docs/screenshots/badge-sample.png" width="200" alt="Exported 512×512 PNG badge for BEIJING 2027"></td>
  </tr>
</table>
<sub>Sample Beijing skyline artwork (<code>public/samples/beijing-skyline.svg</code>) is original artwork bundled under the MIT License.</sub>
</div>

---

## Quick Guide

1. **Open the app** at **<https://md.ingress.observer>** on desktop or mobile.
2. **Add one or more photos:** Drag and drop anywhere on the page, click the badge canvas or **Add images**, paste from your clipboard (<kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>V</kbd>), or load the sample scene.
3. **Frame the photo:** Drag to reposition, scroll or pinch to zoom, and use <kbd>⌥ Option</kbd>/<kbd>Alt</kbd>+scroll or two-finger twist to rotate.
4. **Set the title:** Open the **Text** tab and enter the city or event name (e.g., `BEIJING 2027`), adjusting weight, size, tracking, vertical offset, or color if needed.
5. **Export:** Open the **Export** tab, confirm commercial-use rights for the imagery, and download either the active **512 × 512 PNG** or a numbered **ZIP** archive for multiple badges.

---

## Features

- **Broad Format Support:** Decodes JPEG, PNG, WebP, AVIF, GIF, BMP, ICO, and SVG (rasterized up to 2048 px) natively in the browser, with lazy-loaded fallbacks for **TIFF/DNG** ([`utif2`](https://github.com/photopea/UTIF.js)) and **PSD** composites ([`ag-psd`](https://github.com/Agamnentzar/ag-psd)). Formats are detected via magic bytes rather than file extensions, EXIF orientation is honored, and inputs are capped at 4096 px on the long edge (120 MP guard). **HEIC/HEIF** is recognized and rejected with a hint to convert to JPEG (on iPhone: *Settings › Camera › Formats › Most Compatible*).
- **Direct Manipulation:** Pan, zoom (10%–1200% of cover scale), rotate, and flip horizontally or vertically using mouse, touch gestures, sliders, toolbar buttons, or keyboard shortcuts. Dragging magnetically snaps to edges and center; hold <kbd>⌥ Option</kbd>/<kbd>Alt</kbd> to bypass snapping.
- **Template-Calibrated Typography:** Bundled **Orbitron** (`Regular`, `Medium`, `Bold`, `Black`), calibrated to Niantic Spatial's reference badge (`Bold`, `38.75 px`, `6.5 px` letter spacing, `ALL CAPS` in 800 × 800 template space). Custom per-character canvas layout guarantees identical tracking across browsers, with an **Auto-fit size** button whenever a title overflows.
- **Pre-Export Checks & Live Previews:** Real-time checks warn about uncovered gaps, upscaling above `1.3×`, missing or overflowing text, and characters unsupported by Orbitron. Live previews render at `200 px`, `84 px`, and `42 px` alongside the editor.
- **Batch Queue & Per-Image History:** Manage multiple images with drag or keyboard reordering, `Shift`/`⌘`/`Ctrl` multi-select, up to 100 undo/redo steps per photo, undoable deletions (8 s toast) and text resets (6 s toast), and numbered ZIP export (`01-MD-<city>-<image>.png`).
- **Four Languages & Adaptive Theme:** Switch between **English** (default), **简体中文**, **繁體中文**, and **日本語** via the header menu or `?lang=` (`en`, `zh-Hans`, `zh-Hant`, `ja`). Supports Light, Dark, and System themes applied before first paint via [`public/color-scheme.js`](public/color-scheme.js) to prevent theme flashing.

---

## Editor & Shortcuts

### Responsive Workspace

| Breakpoint | Layout |
| --- | --- |
| **Desktop (`≥ 1200 px`)** | Three columns: **Images** list, interactive **Editor** canvas, and **Photo / Text / Export** inspector |
| **Tablet (`900–1199 px`)** | Horizontal image strip above the editor, inspector docked on the right |
| **Mobile (`< 900 px`)** | Single-column flow with compact 2-row floating toolbar |

- **Images**: Numbered in ZIP order; click to edit, `Shift`-click or `⌘`/`Ctrl`-click to multi-select, drag to reorder, remove with **×** or <kbd>Delete</kbd> (undoable).
- **Editor**: Live canvas with floating toolbar for zoom, 90° rotation, flip, Fill / Fit / Center, Undo / Redo, and toggles for *show outside frame*, *guides*, and *snap*.
- **Inspector**:
  - **Photo:** Zoom, rotation, X/Y sliders, Fill / Fit / Center / Reset, placement checks, and background fill color.
  - **Text:** City/event name, Reset (with Undo), ALL CAPS, weight, size, letter spacing, vertical position, color, text checks, and multi-size previews.
  - **Export:** Output summary (`512 × 512 px · PNG`), commercial-use confirmation, single PNG download, selected/all ZIP downloads, ZIP filename preview list, and multi-size previews.

### Keyboard Shortcuts

Shortcut hints adapt automatically to your OS (`⌘ ⌥ ⇧` on macOS/iPadOS; `Ctrl / Alt / Shift` on Windows/Linux) and are ignored while typing in text inputs.

| Action | macOS | Windows / Linux |
| --- | --- | --- |
| Add images | <kbd>⌘</kbd> <kbd>O</kbd> | <kbd>Ctrl</kbd>+<kbd>O</kbd> |
| Download active badge (PNG) | <kbd>⌘</kbd> <kbd>S</kbd> | <kbd>Ctrl</kbd>+<kbd>S</kbd> |
| Paste image(s) | <kbd>⌘</kbd> <kbd>V</kbd> | <kbd>Ctrl</kbd>+<kbd>V</kbd> |
| Undo | <kbd>⌘</kbd> <kbd>Z</kbd> | <kbd>Ctrl</kbd>+<kbd>Z</kbd> |
| Redo | <kbd>⇧</kbd> <kbd>⌘</kbd> <kbd>Z</kbd> or <kbd>⌘</kbd> <kbd>Y</kbd> | <kbd>Ctrl</kbd>+<kbd>Y</kbd> or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> |
| Select all images | <kbd>⌘</kbd> <kbd>A</kbd> | <kbd>Ctrl</kbd>+<kbd>A</kbd> |
| Toggle / range select in list | <kbd>⌘</kbd>-click / <kbd>⇧</kbd>-click | <kbd>Ctrl</kbd>-click / <kbd>Shift</kbd>-click |
| Delete selected images | <kbd>Delete</kbd> or <kbd>⌫</kbd> | <kbd>Delete</kbd> or <kbd>Backspace</kbd> |
| Reorder active image up / down | <kbd>⌥</kbd> <kbd>↑</kbd> / <kbd>↓</kbd> | <kbd>Alt</kbd>+<kbd>↑</kbd> / <kbd>↓</kbd> |
| Nudge photo 1 px (10 px with Shift) | <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> (+ <kbd>⇧</kbd>) | <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> (+ <kbd>Shift</kbd>) |
| Zoom in / out | <kbd>+</kbd> / <kbd>−</kbd> | <kbd>+</kbd> / <kbd>−</kbd> |
| Rotate 1° (90° with Shift) | <kbd>[</kbd> / <kbd>]</kbd> (+ <kbd>⇧</kbd>) | <kbd>[</kbd> / <kbd>]</kbd> (+ <kbd>Shift</kbd>) |
| Rotate with scroll wheel | <kbd>⌥</kbd>+scroll | <kbd>Alt</kbd>+scroll |
| Drag without snapping | Hold <kbd>⌥</kbd> | Hold <kbd>Alt</kbd> |
| Fill · Fit · Center | <kbd>F</kbd> · <kbd>G</kbd> · <kbd>C</kbd> | <kbd>F</kbd> · <kbd>G</kbd> · <kbd>C</kbd> |
| Flip horizontal · vertical | <kbd>H</kbd> · <kbd>V</kbd> | <kbd>H</kbd> · <kbd>V</kbd> |

> [!TIP]
> Double-click any slider label to reset that control to its default value, and double-click the badge canvas to fill the image frame.

---

## How It Works

```mermaid
flowchart LR
    A["Image File"] --> B{"Magic-Byte Sniff"}
    B -->|"JPEG · PNG · WebP · AVIF · GIF · BMP · ICO"| C["createImageBitmap"]
    B -->|"SVG"| D["Rasterize via img (2048 px)"]
    B -->|"TIFF / DNG"| E["utif2 (lazy)"]
    B -->|"PSD"| F["ag-psd composite (lazy)"]
    B -->|"HEIC / HEIF"| X["Rejected with JPEG hint"]
    C --> G["Picture + Mip Pyramid"]
    D --> G
    E --> G
    F --> G
    G --> H["drawScene<br/>800 × 800 template space"]
    H -->|"Stage · thumbnails · previews"| I["Canvas Display"]
    H -->|"renderPng"| J["512 × 512 Opaque PNG"]
    J -->|"fflate zipSync"| K["Numbered ZIP"]
```

Every surface (the main canvas, queue thumbnails, 200 / 84 / 42 px previews, and the exported PNG) renders through the exact same `drawScene` function, ensuring WYSIWYG parity.

### Niantic Spatial Submission Alignment

| Requirement | Implementation |
| --- | --- |
| **512 × 512 px dimensions** | Composited in `800 × 800` template coordinates and exported at `output: 512` from [`public/templates/templates.json`](public/templates/templates.json) |
| **Opaque PNG output** | Exported as `image/png`; any uncovered edges inside the image frame fill with the chosen background color |
| **Commercial-use rights** | Download buttons prompt and require confirming the commercial-use permission checkbox on the **Export** tab |
| **Final approval** | Badges still go through Niantic Spatial's official Mission Day review process |

---

## Development

### Prerequisites

- **[Bun](https://bun.sh) `1.4.4`** (tested runtime)

### Setup & Commands

```sh
git clone https://github.com/ngaicde/ingress-mission-day-badge-generator.git
cd ingress-mission-day-badge-generator
bun install --frozen-lockfile
```

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Vite development server |
| `bun run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `bun run build` | Build the static bundle into `dist/` |
| `bun run serve` | Build `dist/` and serve locally via `server.ts` (`PORT`, default `3000`) |
| `bun run start` | Serve an existing `dist/` build via `server.ts` |
| `bun run deploy` | Build and deploy to Cloudflare Workers (`wrangler deploy`) |

---

## Deployment

The build output in `dist/` is purely static and can be hosted on any static host or CDN.

### Cloudflare Workers (Static Assets)

Production is deployed to **[md.ingress.observer](https://md.ingress.observer)** via [`wrangler.toml`](wrangler.toml) with single-page-app fallback enabled and response headers defined in [`public/_headers`](public/_headers).

Deploy manually:

```sh
bun run deploy
```

Or automatically via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which installs, typechecks, and builds on every push/PR and deploys `master` when configured with:

| Name | Type | Description |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Repository Secret | API token using the **Edit Cloudflare Workers** template |
| `CLOUDFLARE_ACCOUNT_ID` | Repository Variable | Target Cloudflare account ID |

If `CLOUDFLARE_API_TOKEN` is unset, CI still runs typecheck and build and skips deployment with a warning.

### Self-Hosting

Run the included Bun server:

```sh
bun run build && PORT=3000 bun run start
```

[`server.ts`](server.ts) guards against path traversal, handles SPA fallback to `index.html`, caches `assets/*` immutably, and sends strict security headers. Alternatively, serve `dist/` directly from Caddy, nginx, or any static file server with the same CSP headers.

> [!NOTE]
> The app enforces a strict CSP (`script-src 'self'`, `worker-src 'none'`, no `'unsafe-eval'`, no `'wasm-unsafe-eval'`, and no inline scripts). Preserve these headers when hosting behind a custom proxy or web server.

---

## Architecture

```text
ingress-mission-day-badge-generator/
├── public/
│   ├── templates/            # md-without-partner.png (800×800) & templates.json
│   ├── fonts/                # Orbitron TTF weights (SIL OFL) & fonts.json metrics/charset
│   ├── samples/              # Bundled Beijing skyline SVG for ?sample / "Try a sample photo"
│   ├── brand/                # App icons, logo, favicon-48, apple-touch-icon
│   ├── color-scheme.js       # Pre-paint theme & language initializer
│   └── _headers              # Cloudflare security & cache headers
├── src/
│   ├── lib/
│   │   ├── decode.ts         # Magic-byte sniffing, native decode, lazy utif2/ag-psd, limits
│   │   ├── render.ts         # Picture mip pyramid, drawScene, per-char Orbitron text, renderPng
│   │   ├── geometry.ts       # Cover/fit math, area coverage check, focal zoom/rotate
│   │   ├── store.ts          # Zustand store: items, per-image history, selection, toasts, prefs
│   │   ├── scene.ts          # Validation checks, auto-fit sizing, slugged filenames, fflate ZIP
│   │   ├── exporting.ts      # Permission gate & single/batch download orchestration
│   │   ├── actions.ts        # Shared transform commands for toolbar, inspector, and shortcuts
│   │   ├── assets.ts         # Template, overlay, and Orbitron font loader
│   │   ├── keys.ts           # Platform-aware modifier formatting (macOS vs Windows/Linux)
│   │   └── types.ts          # Core geometry, template, and style types
│   ├── components/           # Stage, EditorToolbar, ImageList, Inspector, Checks, switches, …
│   │   └── liquid-glass/     # Liquid Glass UI controls, copied verbatim: do not edit, copy again to update
│   ├── i18n/                 # en · zh-Hans · zh-Hant · ja dictionaries & language store
│   ├── fonts.ts              # Dynamic Google Fonts loader for Noto Sans JP / HK / SC
│   ├── styles.css            # Tailwind, for the classes of the Liquid Glass UI controls alone
│   ├── theme.ts              # MUI 9 theme, light/dark palettes, per-language CJK font stacks
│   └── App.tsx               # Responsive shell, drag-and-drop, clipboard paste, shortcuts
├── server.ts                 # Optional Bun static server with SPA fallback & CSP headers
└── wrangler.toml             # Cloudflare Workers static assets & custom domains
```

**Key design choices:**
- **Single-Source Renderer:** `drawScene` always draws in `800 × 800` template coordinates and scales cleanly to high-DPI displays, thumbnails, previews, and the `512 × 512` export.
- **Mip-Mapped Downscaling:** `Picture` lazily generates halved mip levels so high-resolution photos downscale smoothly without aliasing shimmer.
- **Code-Split Decoders:** `utif2` and `ag-psd` are dynamically imported only when a TIFF/DNG or PSD file is opened.
- **Transaction-Based History:** Continuous drags and slider changes update smoothly at frame rate and commit a single undo snapshot on release.

---

## Privacy & Security

- **Zero Image Uploads:** Photos stay strictly on your device; there is no backend API or image telemetry.
- **External Requests:** The app code contains no analytics. The CSP allows only two external origins:
  1. **Google Fonts** (`fonts.googleapis.com` and `fonts.gstatic.com`) for the UI font family (**Inter** + per-language **Noto Sans JP / HK / SC**).
  2. **Cloudflare Web Analytics** (`static.cloudflareinsights.com` / `cloudflareinsights.com`), injected only if enabled on the Cloudflare zone.
- **Local Storage:** Only preferences are persisted in `localStorage`: editor settings (`md-badge-studio:v2`), theme mode (`mui-mode`), and UI language (`md-lang`).
- **Hardened Headers:** [`public/_headers`](public/_headers) and [`server.ts`](server.ts) enforce `default-src 'self'`, `worker-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, and strict `Referrer-Policy`.

---

## License & Disclaimer

- Source code and bundled sample artwork are licensed under the **[MIT License](LICENSE)**.
- **Orbitron** (`public/fonts/Orbitron-*.ttf`), **Inter** and **Noto Sans** are licensed under the **[SIL Open Font License 1.1](public/fonts/OFL.txt)**.
- The segmented controls and main buttons are **[Liquid Glass UI](https://github.com/bilalgursen/liquid-glass)** (MIT, see [its license](src/components/liquid-glass/LICENSE)), built on UI SDK (`@ui-sdk/core` and `@ui-sdk/react`, Apache-2.0).
- The Ingress Mission Day badge template (`public/templates/md-without-partner.png`) belongs to **Niantic Spatial, Inc.** and is excluded from the MIT License (see **[NOTICE](NOTICE)**).

**Ingress Mission Day Badge Generator** is an unofficial community tool and is not affiliated with, endorsed by, or sponsored by Niantic Spatial, Inc. *Ingress*, *Ingress Mission Day*, and associated artwork are trademarks and property of Niantic Spatial, Inc.
