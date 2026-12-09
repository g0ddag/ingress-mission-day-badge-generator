import type { Point, Rect, Size, Transform } from "./types";

const rad = (deg: number) => (deg * Math.PI) / 180;

export const areaCenter = (a: Rect): Point => ({ x: a.x + a.w / 2, y: a.y + a.h / 2 });

/** Smallest scale at which the rotated image fully covers the area (centered). */
export function coverScale(src: Size, area: Rect, rotation = 0): number {
  const c = Math.abs(Math.cos(rad(rotation)));
  const s = Math.abs(Math.sin(rad(rotation)));
  return Math.max((area.w * c + area.h * s) / src.width, (area.w * s + area.h * c) / src.height);
}

/** Largest scale at which the whole rotated image fits inside the area. */
export function containScale(src: Size, area: Rect, rotation = 0): number {
  const c = Math.abs(Math.cos(rad(rotation)));
  const s = Math.abs(Math.sin(rad(rotation)));
  return Math.min(area.w / (src.width * c + src.height * s), area.h / (src.width * s + src.height * c));
}

export function fillTransform(src: Size, area: Rect, base?: Partial<Transform>): Transform {
  const rotation = base?.rotation ?? 0;
  const c = areaCenter(area);
  return {
    cx: c.x,
    cy: c.y,
    scale: coverScale(src, area, rotation),
    rotation,
    flipH: base?.flipH ?? false,
    flipV: base?.flipV ?? false,
  };
}

export function fitTransform(src: Size, area: Rect, base?: Partial<Transform>): Transform {
  const t = fillTransform(src, area, base);
  return { ...t, scale: containScale(src, area, t.rotation) };
}

/** Map a template-space point into the image's own centered coordinates (unscaled source px). */
function toSource(p: Point, t: Transform): Point {
  const dx = p.x - t.cx;
  const dy = p.y - t.cy;
  const a = -rad(t.rotation);
  const x = (dx * Math.cos(a) - dy * Math.sin(a)) / t.scale;
  const y = (dx * Math.sin(a) + dy * Math.cos(a)) / t.scale;
  return { x, y };
}

/** True when the transformed image leaves no gaps in the area. */
export function coversArea(src: Size, t: Transform, area: Rect): boolean {
  const eps = 0.5 / t.scale;
  const corners: Point[] = [
    { x: area.x, y: area.y },
    { x: area.x + area.w, y: area.y },
    { x: area.x, y: area.y + area.h },
    { x: area.x + area.w, y: area.y + area.h },
  ];
  return corners.every((p) => {
    const s = toSource(p, t);
    return Math.abs(s.x) <= src.width / 2 + eps && Math.abs(s.y) <= src.height / 2 + eps;
  });
}

/** Scale about an anchor point so the pixel under it stays put. */
export function zoomAt(t: Transform, anchor: Point, factor: number): Transform {
  return {
    ...t,
    scale: t.scale * factor,
    cx: anchor.x + (t.cx - anchor.x) * factor,
    cy: anchor.y + (t.cy - anchor.y) * factor,
  };
}

/** Rotate about an anchor point. */
export function rotateAt(t: Transform, anchor: Point, deltaDeg: number): Transform {
  const a = rad(deltaDeg);
  const dx = t.cx - anchor.x;
  const dy = t.cy - anchor.y;
  return {
    ...t,
    rotation: normalizeAngle(t.rotation + deltaDeg),
    cx: anchor.x + dx * Math.cos(a) - dy * Math.sin(a),
    cy: anchor.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

export function normalizeAngle(deg: number): number {
  let d = ((deg + 180) % 360 + 360) % 360 - 180;
  if (Object.is(d, -0)) d = 0;
  return Math.round(d * 100) / 100;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
