<div align="center">

<img src="public/brand/icon-512.png" width="180" alt="Ingress Mission Day Badge Generator logo">

# Ingress Mission Day Badge Generator

**Turn any photo into an Ingress Mission Day badge (a 512 × 512 PNG), entirely in your browser.**

[![Try it](https://img.shields.io/badge/try_it-md.ingress.observer-146c2e?style=flat-square&logo=googlechrome&logoColor=white)](https://md.ingress.observer/?sample)
[![Runtime](https://img.shields.io/badge/Bun-1.4.4-f472b6?style=flat-square&logo=bun&logoColor=white)](https://bun.sh)
[![UI](https://img.shields.io/badge/React_19_·_MUI_9-007fff?style=flat-square&logo=mui&logoColor=white)](https://mui.com)
[![Build](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![Hosting](https://img.shields.io/badge/Cloudflare-Workers-f38020?style=flat-square&logo=cloudflare&logoColor=white)](wrangler.toml)
[![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)

[Try It](#try-it) · [Features](#features) · [Preview](#preview) · [How It Works](#how-it-works) · [Using the Editor](#using-the-editor) · [Quick Start](#quick-start) · [Deployment](#deployment) · [Architecture](#architecture)

</div>

---

The generator places your photo in the image area of the official **Ingress Mission Day template** (the version without a partner logo), sets the city or event name in **Orbitron**, and exports the **512 × 512 PNG** that Niantic Spatial asks for. Every photo gets its own crop and undo history, and a whole set can be exported as one numbered ZIP.

Decoding, editing and export all happen **in the browser**. The site is static files only, with no upload endpoint.

> [!TIP]
> **Try it at [md.ingress.observer](https://md.ingress.observer).** No account or install needed. [md.ingress.observer/?sample](https://md.ingress.observer/?sample) opens with a sample photo already loaded, or click **Try a sample photo** in the empty editor.

---

## Try It

1. Open **<https://md.ingress.observer>** on a desktop or phone.
2. Add a photo: drop it anywhere on the page, click the empty badge or **Choose photos** to browse, paste with <kbd>⌘</kbd>/<kbd>Ctrl</kbd>+<kbd>V</kbd>, or press **Try a sample photo** (an original Beijing scene).
3. Frame it on the badge: drag to move, scroll or pinch to zoom, <kbd>⌥ Option</kbd> / <kbd>Alt</kbd>+scroll or twist to rotate.
4. On the **Text** tab, type the city or event name (for example `BEIJING 2027`).
5. On the **Export** tab, confirm you have commercial-use permission, then press **Download PNG**, or download several badges as a ZIP.

---

## Features

- **Many Input Formats** — Reads JPEG, PNG, WebP, AVIF, GIF, BMP, ICO and SVG with the browser's own decoders, and falls back to lazy-loaded decoders for **TIFF/DNG** ([`utif2`](https://github.com/photopea/UTIF.js)) and **PSD** ([`ag-psd`](https://github.com/Agamnentzar/ag-psd)). The file type is detected from its first bytes, not its name. EXIF orientation is applied, and images are capped at 4096 px on the long side. **HEIC/HEIF is not supported:** such files are recognised and rejected with a hint to convert them to JPEG (on iPhone: *Settings › Camera › Formats › Most Compatible*).
- **Edit Directly on the Badge** — Pan, zoom (10 %–1200 % of the size that just covers the area), rotate and flip, using the pointer, touch gestures, sliders or the keyboard. While dragging, the photo snaps to the center and edges of the image area; hold <kbd>⌥ Option</kbd> / <kbd>Alt</kbd> to drag without snapping.
- **Template-Accurate Text** — Orbitron Regular, Medium, Bold or Black. The defaults are Bold, 38.75 px, 6.5 px letter spacing and ALL CAPS, in the template's 800 px coordinate space. You can change the size, letter spacing, vertical position and color.
- **Checks Before Export** — Warnings for gaps in the image area, photos enlarged beyond 1.3× (likely blurry), text that runs off the edges, missing text, and characters Orbitron cannot draw. When text is too wide, an **Auto-fit size** button shrinks it to fit.
- **Batch Workflow** — Add many images, drag (or <kbd>⌥ Option</kbd> / <kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd>) to reorder them, multi-select with Shift-click or ⌘ / Ctrl-click, and export the selection or everything as a ZIP. Files are numbered in list order: `01-MD-<city>-<image>.png`.
- **Undo That Sticks** — Each image keeps its own undo/redo history (up to 100 steps). Deleting images shows an **Undo** button for 8 seconds.
- **Light, Dark or System Theme** — Follows the OS by default. The choice is remembered and applied before the first paint, so the page never flashes the wrong theme.
- **Four Languages** — English (default), 简体中文, 繁體中文 and 日本語, picked from the language menu in the header or with `?lang=` (`en`, `zh-Hans`, `zh-Hant`, `ja`). The choice is remembered. Wording follows the official Apple, Google and Microsoft terms in each language; *Ingress*, *Ingress Mission Day* and *Niantic Spatial* stay in English, and the badge text is always Orbitron.
- **Private by Design** — Images never leave the device. Only settings (text style, background color, view toggles) are saved, in `localStorage`. A strict Content Security Policy allows only the site's own scripts.

---

## Preview

<div align="center">
<table>
  <tr>
    <th align="center">Editor · Light</th>
    <th align="center">Text Settings · Dark</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/editor-light.png" width="420" alt="Editor in light mode with the Beijing sample photo on the Mission Day template"></td>
    <td align="center"><img src="docs/screenshots/editor-dark.png" width="420" alt="Editor in dark mode showing the text settings"></td>
  </tr>
</table>
<table>
  <tr>
    <th align="center">繁體中文 · Light</th>
    <th align="center">Phone · Dark</th>
    <th align="center">Exported Badge · 512 × 512 PNG</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/editor-zh-hant.png" width="420" alt="Editor in Traditional Chinese, light mode, showing the text settings"></td>
    <td align="center"><img src="docs/screenshots/mobile-dark.png" width="160" alt="Phone layout in dark mode"></td>
    <td align="center"><img src="docs/screenshots/badge-sample.png" width="200" alt="Exported BEIJING 2027 badge"></td>
  </tr>
</table>
<sub>The Beijing scene (Temple of Heaven, CBD towers and the Great Wall at dusk) is original sample artwork in <code>public/samples/</code>.</sub>
</div>

---

## How It Works

```mermaid
flowchart LR
    A["Image File"] --> B{"Sniff First Bytes"}
    B -->|"JPEG · PNG · WebP · AVIF · GIF · BMP"| C["createImageBitmap"]
    B -->|"SVG"| D["Rasterise via img (2048 px)"]
    B -->|"HEIC / HEIF"| X["Rejected: convert to JPEG"]
    B -->|"TIFF / DNG"| F["utif2 (lazy)"]
    B -->|"PSD"| G["ag-psd composite (lazy)"]
    C --> H["Picture + Mip Levels"]
    D --> H
    F --> H
    G --> H
    H --> I["drawScene<br/>800 × 800 template space"]
    I -->|"Editor · thumbnails · previews"| J["Screen"]
    I -->|"renderPng"| K["512 × 512 PNG"]
    K -->|"fflate zipSync"| L["Numbered ZIP"]
```

Every view, from the editor and list thumbnails to the 84 px and 42 px previews and the export itself, draws through the same `drawScene` function, so the PNG you download matches what you see.

### Niantic Spatial Requirements

| Requirement | How the generator handles it |
| --- | --- |
| **Size:** 512 × 512 px | Template space (800 × 800) is rendered at the `output` size in `templates.json`, which is 512 |
| **Format:** PNG | Opaque PNG; gaps in the image area are filled with the chosen background color |
| **Permission for commercial use** | Downloads stay disabled until the permission box on the **Export** tab is ticked |
| **Review by Niantic Spatial** | Niantic Spatial reviews and approves the final badge; submit the PNG as usual |

---

## Using the Editor

### Layout

Wide screens (1200 px and up) show three columns: Images, Editor, and the Photo / Text / Export panel. Between 900 and 1199 px the images become a strip above the editor with the panel on the right, and phones stack everything in one column.

| Area | What it holds |
| --- | --- |
| **Images** | Every image you added, numbered in ZIP order. Click to edit; Shift-click or ⌘ / Ctrl-click to multi-select; drag to reorder; **×** or <kbd>Delete</kbd> to remove (undoable) |
| **Editor** | The badge with the live photo. The floating toolbar has zoom, rotate 90°, flip, fill / fit / center, undo / redo, and toggles for *show outside the frame*, *guides* and *snap* |
| **Photo** tab | Zoom, rotation and X/Y sliders, Fill · Fit · Center · Reset, placement checks, and the background color |
| **Text** tab | City / event name, **Reset** (clears the name and restores default styling, with Undo), ALL CAPS, weight, size, letter spacing, vertical position, color, text checks, and previews |
| **Export** tab | Permission checkbox, **Download PNG**, ZIP of the selection or of all images, the list of ZIP file names, and previews |

### Keyboard Shortcuts

Labels in the app follow your device: ⌘ ⌥ ⇧ on a Mac or iPad, Ctrl / Alt / Shift on Windows and Linux.

| Action | macOS | Windows / Linux |
| --- | --- | --- |
| Add images | <kbd>⌘</kbd> <kbd>O</kbd> | <kbd>Ctrl</kbd> + <kbd>O</kbd> |
| Download the current badge as PNG | <kbd>⌘</kbd> <kbd>S</kbd> | <kbd>Ctrl</kbd> + <kbd>S</kbd> |
| Paste an image | <kbd>⌘</kbd> <kbd>V</kbd> | <kbd>Ctrl</kbd> + <kbd>V</kbd> |
| Undo | <kbd>⌘</kbd> <kbd>Z</kbd> | <kbd>Ctrl</kbd> + <kbd>Z</kbd> |
| Redo | <kbd>⇧</kbd> <kbd>⌘</kbd> <kbd>Z</kbd> or <kbd>⌘</kbd> <kbd>Y</kbd> | <kbd>Ctrl</kbd> + <kbd>Y</kbd> or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> |
| Select all images | <kbd>⌘</kbd> <kbd>A</kbd> | <kbd>Ctrl</kbd> + <kbd>A</kbd> |
| Add / remove one image from the selection | <kbd>⌘</kbd>-click | <kbd>Ctrl</kbd>-click |
| Select a range of images | <kbd>⇧</kbd>-click | <kbd>Shift</kbd>-click |
| Delete the selected images | <kbd>Delete</kbd> or <kbd>⌫</kbd> | <kbd>Delete</kbd> or <kbd>Backspace</kbd> |
| Move the current image up / down the list | <kbd>⌥</kbd> <kbd>↑</kbd> / <kbd>↓</kbd> | <kbd>Alt</kbd> + <kbd>↑</kbd> / <kbd>↓</kbd> |
| Nudge the photo 1 unit (10 with Shift) | <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> (+ <kbd>⇧</kbd>) | <kbd>←</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>↓</kbd> (+ <kbd>Shift</kbd>) |
| Zoom in / out | <kbd>+</kbd> / <kbd>−</kbd> | <kbd>+</kbd> / <kbd>−</kbd> |
| Rotate 1° (90° with Shift) | <kbd>[</kbd> / <kbd>]</kbd> (+ <kbd>⇧</kbd>) | <kbd>[</kbd> / <kbd>]</kbd> (+ <kbd>Shift</kbd>) |
| Rotate with the mouse | <kbd>⌥</kbd> + scroll | <kbd>Alt</kbd> + scroll |
| Drag without snapping | hold <kbd>⌥</kbd> | hold <kbd>Alt</kbd> |
| Fill · Fit · Center | <kbd>F</kbd> · <kbd>G</kbd> · <kbd>C</kbd> | <kbd>F</kbd> · <kbd>G</kbd> · <kbd>C</kbd> |
| Flip horizontally · vertically | <kbd>H</kbd> · <kbd>V</kbd> | <kbd>H</kbd> · <kbd>V</kbd> |

> [!TIP]
> Shortcuts are ignored while you type in a text field. Double-click a slider's label to reset it, and double-click the badge to fill the image area.

---

## Quick Start

### Prerequisites

- **[Bun](https://bun.sh) `1.4.4`** (tested runtime)

### Develop

```sh
git clone https://github.com/g0ddag/ingress-mission-day-badge-generator.git
cd ingress-mission-day-badge-generator

bun install --frozen-lockfile
bun run dev            # Vite dev server
```

### Check & Build

```sh
bun run typecheck      # tsc --noEmit
bun run build          # static site → dist/
bun run serve          # build, then serve dist/ with server.ts (PORT, default 3000)
```

---

## Deployment

`dist/` is a static site, so any static host works. All rendering happens on each visitor's device, so the server does no per-user work.

### Cloudflare Workers (static assets)

Production runs at **[md.ingress.observer](https://md.ingress.observer)**. The custom domain and the single-page-app fallback are configured in [`wrangler.toml`](wrangler.toml).

```sh
bun run deploy         # vite build && wrangler deploy
```

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) installs, typechecks and builds every push and pull request, and deploys `main` when these repository settings exist:

| Setting | Kind | Value |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | Secret | API token from the **Edit Cloudflare Workers** template |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | Your Cloudflare account ID |

If the token is missing, the workflow still builds and skips the deploy with a warning. Response headers (CSP, `nosniff`, `Permissions-Policy`, caching) are in [`public/_headers`](public/_headers).

### Self-Hosting

```sh
bun run build && PORT=3000 bun run start
```

[`server.ts`](server.ts) is a small Bun static server. It blocks path traversal, falls back to `index.html` for client-side routes, serves `assets/*` with immutable caching, and sends the same Content Security Policy. Caddy or nginx serving `dist/` works just as well.

> [!NOTE]
> The app runs under a strict CSP: `script-src 'self'`, `worker-src 'none'`, no `'unsafe-eval'`, no `'wasm-unsafe-eval'`, no inline scripts. If you put it behind another server, send the same policy as [`server.ts`](server.ts).

---

## Architecture

```text
ingress-mission-day-badge-generator/
├── public/
│   ├── templates/          # md-without-partner.png (800 × 800) + templates.json (image area, text box, output size)
│   ├── fonts/              # Orbitron Regular/Medium/Bold/Black (SIL OFL) + fonts.json (cap height, charset)
│   ├── samples/            # Original sample artwork for "Try a sample photo" and ?sample
│   ├── brand/              # Logo, app icons; favicon.ico lives at the root
│   ├── color-scheme.js     # Applies the saved light/dark choice and language before first paint
│   └── _headers            # Security headers & caching for Cloudflare
├── src/
│   ├── lib/
│   │   ├── decode.ts       # Byte sniffing, native decode, lazy TIFF / PSD fallbacks, HEIC rejection, size limits
│   │   ├── render.ts       # Picture mip levels, drawScene, Orbitron text layout, renderPng
│   │   ├── geometry.ts     # Cover / fit scale, coverage test, zoom & rotate about a point
│   │   ├── store.ts        # Zustand state: images, per-image history, selection, toasts, saved settings
│   │   ├── scene.ts        # Pre-export checks, auto-fit, file naming, ZIP via fflate
│   │   ├── exporting.ts    # Permission gate and PNG / ZIP downloads
│   │   └── actions.ts      # Zoom / rotate / flip / fill / fit / center shared by toolbar and keys
│   ├── components/         # Stage (pointer & wheel gestures, snapping), ImageList, Inspector, EditorToolbar, …
│   ├── i18n/               # en (default) · zh-Hans · zh-Hant · ja dictionaries, t() / useT(), language store
│   ├── theme.ts            # MUI theme: light & dark palettes, Noto Sans + Noto Sans JP / HK / SC, per-language CJK order
│   └── App.tsx             # Layout, drag-and-drop, paste, keyboard shortcuts
├── server.ts               # Optional Bun static server with SPA fallback & security headers
└── wrangler.toml           # Cloudflare Workers static assets & custom domain
```

**Design highlights:**
- **One Renderer** — `drawScene` works in the template's 800 × 800 space and is scaled to whatever it draws into, whether that's the editor canvas at the screen's pixel density, a thumbnail or the 512 px export.
- **Mip-mapped Downscaling** — A `Picture` keeps half-size levels of each image, and drawing picks the level nearest the target scale. This avoids the shimmer of a single large downscale.
- **Lazy Decoders** — `utif2` and `ag-psd` are dynamic imports, so their code downloads only when such a file is added.
- **Live vs. Committed Edits** — Drags and slider moves update the transform live; one history entry is written when the gesture ends.

---

## Security & Privacy

- No image data leaves the browser: no uploads and no analytics in the app code. The CSP allows two outside services. Google Fonts serves the UI font, Noto Sans: CSS from `fonts.googleapis.com` and font files from `fonts.gstatic.com`, so Google sees the visitor's IP address and the page that asked. Cloudflare Web Analytics (`static.cloudflareinsights.com`) is the other, and Cloudflare injects it only if Web Analytics is turned on for the site.
- Saved state is limited to settings in `localStorage` (key `md-badge-studio:v2`), the theme choice (`mui-mode`) and the language (`md-lang`).
- The CSP in `public/_headers` and `server.ts` sets `default-src 'self'`, disallows inline scripts, `eval` and WebAssembly, blocks web workers (`worker-src 'none'`), and blocks framing (`frame-ancestors 'none'`).

---

## License & Disclaimer

The source code and the sample artwork are licensed under the [MIT License](LICENSE). Orbitron is under the [SIL Open Font License](public/fonts/OFL.txt). Noto Sans, loaded from Google Fonts, is under the SIL Open Font License too. The Mission Day template belongs to Niantic Spatial, Inc. and is not covered by the MIT License; see [NOTICE](NOTICE).

**Ingress Mission Day Badge Generator** is an unofficial community project and is not affiliated with, endorsed by, or sponsored by Niantic Spatial. *Ingress*, *Ingress Mission Day* and the associated artwork are trademarks and property of Niantic Spatial, Inc.
