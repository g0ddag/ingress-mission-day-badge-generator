/**
 * Turns any image file into an ImageBitmap, in the browser:
 * - natively: JPEG, PNG, GIF, WebP, AVIF, BMP, ICO, SVG (and TIFF/JXL on Safari)
 * - lazily loaded decoders: TIFF/DNG (UTIF), PSD (ag-psd)
 * HEIC/HEIF is not supported in any browser: it is recognised by its bytes and rejected with a hint.
 * EXIF orientation is applied. Very large images are reduced to MAX_SIDE.
 */
import { t } from "../i18n";

export const MAX_SIDE = 4096;
const MAX_PIXELS = 120_000_000;

export type Kind = "heic" | "avif" | "tiff" | "psd" | "svg" | "jxl" | "raster" | "unknown";

export type Decoded = { bitmap: ImageBitmap; kind: Kind; via: "browser" | "tiff" | "psd" };

export const ACCEPT =
  "image/*,.avif,.tif,.tiff,.dng,.psd,.svg,.jxl,.webp,.bmp,.ico,.gif";

const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs", "mif1", "msf1"]);

export async function sniff(file: Blob): Promise<Kind> {
  const b = new Uint8Array(await file.slice(0, 512).arrayBuffer());
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));

  if (ascii(4, 8) === "ftyp") {
    const major = ascii(8, 12);
    const brands = [major];
    for (let i = 16; i + 4 <= Math.min(b.length, 64); i += 4) brands.push(ascii(i, i + 4));
    if (brands.includes("avif") || brands.includes("avis")) return "avif";
    if (brands.some((x) => HEIC_BRANDS.has(x))) return "heic";
  }
  if ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0 && b[3] === 0x2a))
    return "tiff";
  if (ascii(0, 4) === "8BPS") return "psd";
  if ((b[0] === 0xff && b[1] === 0x0a) || ascii(4, 8) === "JXL ") return "jxl";
  if (b[0] === 0xff && b[1] === 0xd8) return "raster"; // JPEG
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return "raster";
  if (ascii(0, 3) === "GIF" || ascii(0, 2) === "BM" || (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP")) return "raster";
  if (b[0] === 0 && b[1] === 0 && b[2] === 1 && b[3] === 0) return "raster"; // ICO
  const head = new TextDecoder().decode(b).trimStart().toLowerCase();
  if ((file.type === "image/svg+xml" || head.startsWith("<")) && head.includes("<svg")) return "svg";
  if (head.startsWith("<?xml") || file.type === "image/svg+xml") return "svg";
  return "unknown";
}

async function native(file: Blob): Promise<ImageBitmap> {
  return createImageBitmap(file, { imageOrientation: "from-image" });
}

/** <img> decoding: handles SVG (which createImageBitmap rejects in some browsers). */
async function viaImage(file: Blob, svg: boolean): Promise<ImageBitmap> {
  const src = URL.createObjectURL(svg ? new Blob([await file.arrayBuffer()], { type: "image/svg+xml" }) : file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    await img.decode();
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (svg) {
      // Rasterize vectors generously; an SVG without intrinsic size becomes 2048px.
      if (!w || !h) [w, h] = [2048, 2048];
      const k = 2048 / Math.max(w, h);
      w = Math.round(w * k);
      h = Math.round(h * k);
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d")!.drawImage(img, 0, 0, w, h);
    return createImageBitmap(c);
  } finally {
    URL.revokeObjectURL(src);
  }
}


async function tiff(file: Blob): Promise<ImageBitmap> {
  const mod = (await import("utif2")) as typeof import("utif2") & { default?: typeof import("utif2") };
  const UTIF = mod.default ?? mod;
  const buf = await file.arrayBuffer();
  const ifds = UTIF.decode(buf);
  // Pick the largest page (DNG/TIFF often carry a small preview first).
  const best = ifds
    .map((ifd) => ({ ifd, area: tag(ifd.t256) * tag(ifd.t257) }))
    .sort((a, b) => b.area - a.area)[0]?.ifd;
  if (!best) throw new Error(t("decode.tiffNoImage"));
  UTIF.decodeImage(buf, best);
  const w = Number(best.width);
  const h = Number(best.height);
  if (!w || !h) throw new Error(t("decode.tiffEncoding"));
  guard(w, h);
  const rgba = UTIF.toRGBA8(best);
  return createImageBitmap(new ImageData(new Uint8ClampedArray(rgba.subarray(0, w * h * 4)), w, h));
}

const tag = (v: unknown) => Number((v as ArrayLike<number> | undefined)?.[0] ?? 0);

async function psd(file: Blob): Promise<ImageBitmap> {
  const { readPsd } = await import("ag-psd");
  const doc = readPsd(await file.arrayBuffer(), {
    skipLayerImageData: true,
    skipThumbnail: true,
    useImageData: true,
  });
  const data = doc.imageData;
  if (!data) throw new Error(t("decode.psdNoComposite"));
  guard(data.width, data.height);
  if (!(data.data instanceof Uint8ClampedArray || data.data instanceof Uint8Array))
    throw new Error(t("decode.psdDepth"));
  return createImageBitmap(new ImageData(new Uint8ClampedArray(data.data), data.width, data.height));
}

function guard(w: number, h: number) {
  if (w * h > MAX_PIXELS) throw new Error(t("decode.tooLarge", { w, h }));
}

async function shrink(bmp: ImageBitmap): Promise<ImageBitmap> {
  const long = Math.max(bmp.width, bmp.height);
  if (long <= MAX_SIDE) return bmp;
  const k = MAX_SIDE / long;
  const w = Math.round(bmp.width * k);
  const h = Math.round(bmp.height * k);
  // Halve step by step for quality, then land on the final size.
  let src: CanvasImageSource = bmp;
  let sw = bmp.width;
  let sh = bmp.height;
  while (sw / 2 >= w) {
    const c = document.createElement("canvas");
    c.width = Math.round(sw / 2);
    c.height = Math.round(sh / 2);
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, 0, 0, c.width, c.height);
    src = c;
    sw = c.width;
    sh = c.height;
  }
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(src, 0, 0, w, h);
  bmp.close();
  return createImageBitmap(c);
}

export async function decodeImage(file: File): Promise<Decoded> {
  const kind = await sniff(file);
  const attempts: Array<[Decoded["via"], () => Promise<ImageBitmap>]> = [];

  switch (kind) {
    case "heic":
      throw new Error(t("decode.heic"));
    case "tiff":
      attempts.push(["browser", () => native(file)], ["tiff", () => tiff(file)]);
      break;
    case "psd":
      attempts.push(["psd", () => psd(file)]);
      break;
    case "svg":
      attempts.push(["browser", () => viaImage(file, true)]);
      break;
    default:
      attempts.push(["browser", () => native(file)], ["browser", () => viaImage(file, false)]);
      // Unknown containers: give the specialised decoders a chance too.
      if (kind === "unknown") attempts.push(["tiff", () => tiff(file)]);
  }

  let lastError: unknown;
  for (const [via, run] of attempts) {
    try {
      const bmp = await run();
      if (!bmp.width || !bmp.height) throw new Error(t("decode.empty"));
      guard(bmp.width, bmp.height);
      return { bitmap: await shrink(bmp), kind, via };
    } catch (e) {
      lastError = e;
    }
  }
  const hint =
    kind === "jxl"
      ? t("decode.jxl")
      : kind === "unknown"
        ? t("decode.unsupported")
        : lastError instanceof Error
          ? lastError.message
          : t("decode.failed");
  throw new Error(hint);
}
