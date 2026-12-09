import { areaCenter, clamp, coverScale, fillTransform, fitTransform, normalizeAngle, zoomAt } from "./geometry";
import { activeItem, applyTransform, redo, template, undo } from "./store";

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 12;

const ready = () => {
  const item = activeItem();
  const tpl = template();
  return item && tpl && item.status === "ready" ? { item, tpl } : null;
};

/** Editor commands shared by the toolbar, panels and keyboard shortcuts. */
export const actions = {
  zoom(factor: number) {
    const r = ready();
    if (!r) return;
    const base = coverScale(r.item, r.tpl.imageArea, 0);
    const target = clamp(r.item.transform.scale * factor, base * MIN_ZOOM, base * MAX_ZOOM);
    applyTransform(r.item.id, zoomAt(r.item.transform, areaCenter(r.tpl.imageArea), target / r.item.transform.scale));
  },
  rotate(delta: number) {
    const r = ready();
    if (r) applyTransform(r.item.id, { rotation: normalizeAngle(r.item.transform.rotation + delta) });
  },
  flip(axis: "h" | "v") {
    const r = ready();
    if (r) applyTransform(r.item.id, axis === "h" ? { flipH: !r.item.transform.flipH } : { flipV: !r.item.transform.flipV });
  },
  fill() {
    const r = ready();
    if (r) applyTransform(r.item.id, fillTransform(r.item, r.tpl.imageArea, r.item.transform));
  },
  fit() {
    const r = ready();
    if (r) applyTransform(r.item.id, fitTransform(r.item, r.tpl.imageArea, r.item.transform));
  },
  center() {
    const r = ready();
    if (!r) return;
    const c = areaCenter(r.tpl.imageArea);
    applyTransform(r.item.id, { cx: c.x, cy: c.y });
  },
  reset() {
    const r = ready();
    if (r) applyTransform(r.item.id, fillTransform(r.item, r.tpl.imageArea));
  },
  move(dx: number, dy: number) {
    const r = ready();
    if (r) applyTransform(r.item.id, { cx: r.item.transform.cx + dx, cy: r.item.transform.cy + dy });
  },
  undo() {
    const item = activeItem();
    if (item) undo(item.id);
  },
  redo() {
    const item = activeItem();
    if (item) redo(item.id);
  },
};
