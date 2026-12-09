import { FONT_FAMILY } from "./assets";
import type { Rect, TemplateDef, TextStyle, Transform } from "./types";

/**
 * A decoded photo plus a lazily built mip pyramid. Canvas drawImage downsamples
 * poorly beyond ~2x, so big reductions start from a pre-halved level instead.
 */
export class Picture {
  readonly width: number;
  readonly height: number;
  private levels: CanvasImageSource[];

  constructor(readonly bitmap: ImageBitmap) {
    this.width = bitmap.width;
    this.height = bitmap.height;
    this.levels = [bitmap];
  }

  /** Best source for drawing at `pixelScale` device px per source px; returns it and its downscale factor. */
  levelFor(pixelScale: number): { img: CanvasImageSource; factor: number } {
    let level = 0;
    let s = pixelScale;
    while (s < 0.5 && level < 8) {
      s *= 2;
      level++;
    }
    while (this.levels.length <= level) {
      const prev = this.levels[this.levels.length - 1];
      const factor = 2 ** this.levels.length;
      const w = Math.max(1, Math.round(this.width / factor));
      const h = Math.max(1, Math.round(this.height / factor));
      if (w < 8 || h < 8) break;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d")!;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(prev, 0, 0, w, h);
      this.levels.push(c);
    }
    level = Math.min(level, this.levels.length - 1);
    return { img: this.levels[level], factor: 2 ** level };
  }

  dispose() {
    this.bitmap.close();
    this.levels = [];
  }
}

export type Scene = {
  template: TemplateDef;
  overlay: CanvasImageSource;
  size: number; // template space (800)
  background: string;
  picture?: Picture;
  transform?: Transform;
  text: TextStyle;
  capHeight: number; // em fraction
};

/** Draws the photo with its transform. ctx must already map template space; `devicePerUnit` is device px per template px. */
export function drawPicture(ctx: CanvasRenderingContext2D, pic: Picture, t: Transform, devicePerUnit: number) {
  const { img } = pic.levelFor(t.scale * devicePerUnit);
  ctx.save();
  ctx.translate(t.cx, t.cy);
  ctx.rotate((t.rotation * Math.PI) / 180);
  ctx.scale(t.scale * (t.flipH ? -1 : 1), t.scale * (t.flipV ? -1 : 1));
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // A mip level is drawn into the full-resolution rectangle, so geometry is unchanged.
  ctx.drawImage(img, -pic.width / 2, -pic.height / 2, pic.width, pic.height);
  ctx.restore();
}

export function clipRect(ctx: CanvasRenderingContext2D, r: Rect) {
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();
}

export function displayText(style: TextStyle): string {
  const s = style.content.trim();
  return style.uppercase ? s.toUpperCase() : s;
}

function font(style: TextStyle) {
  return `${style.weight} ${style.size}px "${FONT_FAMILY}"`;
}

/** Per-character layout with uniform tracking, so the result does not depend on canvas letterSpacing support. */
function layout(ctx: CanvasRenderingContext2D, style: TextStyle) {
  ctx.font = font(style);
  const chars = Array.from(displayText(style));
  const advances = chars.map((c) => ctx.measureText(c).width);
  const width = advances.reduce((a, b) => a + b, 0) + style.letterSpacing * Math.max(0, chars.length - 1);
  return { chars, advances, width };
}

let measureCtx: CanvasRenderingContext2D | null = null;
export function measureTextWidth(style: TextStyle): number {
  measureCtx ??= document.createElement("canvas").getContext("2d")!;
  return layout(measureCtx, style).width;
}

export function drawText(ctx: CanvasRenderingContext2D, tpl: TemplateDef, style: TextStyle, capHeight: number) {
  const { chars, advances, width } = layout(ctx, style);
  if (!chars.length) return;
  ctx.save();
  ctx.fillStyle = style.color;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  let x = tpl.text.centerX - width / 2;
  const y = style.centerY + (capHeight * style.size) / 2;
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += advances[i] + style.letterSpacing;
  });
  ctx.restore();
}

/** Draws the full badge. ctx must already map template space (0..size); `devicePerUnit` picks the photo mip level. */
export function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, devicePerUnit: number) {
  const { template: tpl, size } = scene;
  ctx.save();
  ctx.fillStyle = scene.background;
  ctx.fillRect(0, 0, size, size);

  if (scene.picture && scene.transform) {
    ctx.save();
    clipRect(ctx, tpl.imageArea);
    drawPicture(ctx, scene.picture, scene.transform, devicePerUnit);
    ctx.restore();
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(scene.overlay, 0, 0, size, size);
  drawText(ctx, tpl, scene.text, scene.capHeight);
  ctx.restore();
}

/** Renders the badge onto `canvas` at `px` x `px` device pixels. */
export function renderToCanvas(canvas: HTMLCanvasElement, px: number, scene: Scene) {
  if (canvas.width !== px) canvas.width = px;
  if (canvas.height !== px) canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  const k = px / scene.size;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  drawScene(ctx, scene, k);
}

/** The deliverable: an opaque 512x512 PNG. */
export async function renderPng(scene: Scene, output: number): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  renderToCanvas(canvas, output, scene);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
  if (!blob) throw new Error("PNG encoding failed");
  return blob;
}
