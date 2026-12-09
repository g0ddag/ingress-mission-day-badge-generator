import { zipSync } from "fflate";
import { coversArea } from "./geometry";
import { measureTextWidth, renderPng, type Scene } from "./render";
import { pictures, selectTemplate, useStore, type Item, type State } from "./store";
import { t } from "../i18n";

/** Scene for an item (or the bare template when item is undefined). */
export function sceneFor(s: State, item?: Item): Scene | null {
  const a = s.assets;
  const tpl = selectTemplate(s);
  if (!a || !tpl) return null;
  const pic = item && item.status === "ready" ? pictures.get(item.id) : undefined;
  const font = a.fonts.fonts.find((f) => f.weight === s.text.weight) ?? a.fonts.fonts[0];
  return {
    template: tpl,
    overlay: a.overlays.get(tpl.id)!,
    size: a.canvas,
    background: s.background,
    picture: pic,
    transform: pic ? item!.transform : undefined,
    text: s.text,
    capHeight: font.capHeight,
  };
}

export type Check = { id: string; ok: boolean; level: "ok" | "warn" | "error"; label: string; detail?: string };

export function itemChecks(s: State, item: Item): Check[] {
  const a = s.assets;
  const tpl = selectTemplate(s);
  if (!a || !tpl || item.status !== "ready") return [];
  const checks: Check[] = [];
  checks.push(
    coversArea(item, item.transform, tpl.imageArea)
      ? { id: "fills", ok: true, level: "ok", label: t("check.fills") }
      : { id: "gaps", ok: false, level: "warn", label: t("check.gaps"), detail: t("check.gapsDetail") },
  );
  // Output px per source px. Above ~1.3 the photo is being enlarged and will look soft.
  const upscale = (item.transform.scale * a.output) / a.canvas;
  if (upscale > 1.3)
    checks.push({
      id: "enlarged",
      ok: false,
      level: "warn",
      label: t("check.enlarged", { x: upscale.toFixed(1) }),
      detail: t("check.enlargedDetail"),
    });
  return checks;
}

export function textChecks(s: State): Check[] {
  const a = s.assets;
  const tpl = selectTemplate(s);
  if (!a || !tpl) return [];
  const checks: Check[] = [];
  const text = s.text.uppercase ? s.text.content.toUpperCase() : s.text.content;
  const missing = [...new Set(Array.from(text).filter((c) => !a.charset.has(c)))];
  if (missing.length)
    checks.push({
      id: "glyphs",
      ok: false,
      level: "error",
      label: t("check.glyphs", { chars: missing.join(" ") }),
      detail: t("check.glyphsDetail"),
    });
  if (!text.trim()) checks.push({ id: "noText", ok: false, level: "warn", label: t("check.noText") });
  else if (measureTextWidth(s.text) > tpl.text.maxWidth)
    checks.push({ id: "overflow", ok: false, level: "warn", label: t("check.overflow"), detail: t("check.overflowDetail") });
  return checks;
}

/** Largest size (≤ current) at which the text fits the template's max width. */
export function fitTextSize(s: State): number {
  const tpl = selectTemplate(s);
  if (!tpl) return s.text.size;
  let size = s.text.size;
  while (size > 12 && measureTextWidth({ ...s.text, size }) > tpl.text.maxWidth) size -= 0.25;
  return size;
}

const slug = (v: string) =>
  v
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

export function fileNameFor(s: State, item: Item, order?: number, total = 0): string {
  const city = slug(s.text.content) || "badge";
  const src = slug(item.name) || "image";
  const prefix = order === undefined ? "" : `${String(order + 1).padStart(Math.max(2, String(total).length), "0")}-`;
  return `${prefix}MD-${city}-${src}.png`;
}

export async function renderItem(item: Item): Promise<Blob> {
  const s = useStore.getState();
  const scene = sceneFor(s, item);
  if (!scene || !s.assets) throw new Error("Assets are still loading");
  return renderPng(scene, s.assets.output);
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** ZIP of badges, numbered in list order so the sequence survives unzipping. */
export async function renderZip(items: Item[]): Promise<Blob> {
  const s = useStore.getState();
  const files: Record<string, Uint8Array> = {};
  for (const [i, item] of items.entries()) {
    let name = fileNameFor(s, item, i, items.length);
    while (files[name]) name = name.replace(/\.png$/, "-dup.png");
    files[name] = new Uint8Array(await (await renderItem(item)).arrayBuffer());
  }
  // PNGs are already compressed: store them.
  return new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" });
}
