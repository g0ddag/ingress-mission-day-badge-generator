import { create } from "zustand";
import type { Assets } from "./assets";
import { decodeImage } from "./decode";
import { fillTransform } from "./geometry";
import { Picture } from "./render";
import type { TemplateDef, TextStyle, Transform } from "./types";
import { t } from "../i18n";

export type Item = {
  id: string;
  name: string;
  bytes: number;
  status: "loading" | "ready" | "error";
  error?: string;
  via?: string;
  width: number;
  height: number;
  transform: Transform;
  canUndo: boolean;
  canRedo: boolean;
};

type Settings = {
  templateId: string;
  text: TextStyle;
  background: string;
  ghost: boolean;
  guides: boolean;
  snap: boolean;
};

export type Toast = {
  id: number;
  kind: "info" | "error" | "success";
  text: string;
  action?: { label: string; run: () => void };
};

export type State = Settings & {
  assets: Assets | null;
  items: Item[];
  activeId: string | null;
  /** Multi-selection in the image list (contains the active image when non-empty). */
  selected: string[];
  rights: boolean;
  /** Bumped when decoded pictures change (they live outside the store). */
  pictureVersion: number;
  toasts: Toast[];
  busy: boolean;
  consentNudge: number;
};

/** Calibrated against Niantic Spatial's sample medal (pixel fit of "TOKYO 2019"): Bold, 38.75px, 6.5px tracking. */
export const TEXT_DEFAULTS = { size: 38.75, letterSpacing: 6.5, weight: 700 } as const;

const STORAGE_KEY = "md-badge-studio:v2";

export const defaultText = (tpl?: TemplateDef): TextStyle => ({
  content: "",
  uppercase: true,
  ...TEXT_DEFAULTS,
  centerY: tpl?.text.centerY ?? 516.5,
  color: "#ffffff",
});

function loadSettings(): Partial<Settings> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}
const saved = loadSettings();

export const useStore = create<State>(() => ({
  templateId: saved.templateId ?? "md-without-partner",
  text: { ...defaultText(), ...saved.text },
  background: saved.background ?? "#000000",
  ghost: saved.ghost ?? true,
  guides: saved.guides ?? true,
  snap: saved.snap ?? true,
  assets: null,
  items: [],
  activeId: null,
  selected: [],
  rights: false,
  pictureVersion: 0,
  toasts: [],
  busy: false,
  consentNudge: 0,
}));

const get = useStore.getState;
const set = useStore.setState;

// Persist settings (not images) whenever they change.
useStore.subscribe((s, prev) => {
  if (s.text === prev.text && s.background === prev.background && s.ghost === prev.ghost && s.guides === prev.guides && s.snap === prev.snap && s.templateId === prev.templateId)
    return;
  const out: Settings = { templateId: s.templateId, text: s.text, background: s.background, ghost: s.ghost, guides: s.guides, snap: s.snap };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
  } catch {
    /* private mode */
  }
});

/** Decoded pictures live outside the store: they are not plain data. */
export const pictures = new Map<string, Picture>();
const bumpPictures = () => set((s) => ({ pictureVersion: s.pictureVersion + 1 }));

// ---- selectors ----------------------------------------------------------------

export const selectTemplate = (s: State): TemplateDef | undefined =>
  s.assets?.templates.find((t) => t.id === s.templateId) ?? s.assets?.templates[0];
export const selectActive = (s: State): Item | undefined => s.items.find((i) => i.id === s.activeId);
export const template = () => selectTemplate(get());
export const activeItem = () => selectActive(get());

// ---- toasts ---------------------------------------------------------------------

let toastSeq = 0;
export function toast(text: string, kind: Toast["kind"] = "info", ms = 4500, action?: Toast["action"]) {
  const id = ++toastSeq;
  set((s) => ({ toasts: [...s.toasts, { id, kind, text, action }] }));
  setTimeout(() => dismissToast(id), ms);
  return id;
}
export function dismissToast(id: number) {
  set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
}

// ---- settings -------------------------------------------------------------------

export const setText = (patch: Partial<TextStyle>) => set((s) => ({ text: { ...s.text, ...patch } }));
/** Clears the city / event name and restores the template's default text style, with Undo. */
export function resetText() {
  const before = get().text;
  set((s) => ({ text: defaultText(selectTemplate(s)) }));
  toast(t("toast.textReset"), "info", 6000, { label: t("toast.undo"), run: () => set({ text: before }) });
}

// ---- history (per image) --------------------------------------------------------

type History = { past: Transform[]; future: Transform[]; committed: Transform };
const histories = new Map<string, History>();
const LIMIT = 100;

const same = (a: Transform, b: Transform) =>
  a.cx === b.cx && a.cy === b.cy && a.scale === b.scale && a.rotation === b.rotation && a.flipH === b.flipH && a.flipV === b.flipV;

function patchItem(id: string, patch: Partial<Item> | ((i: Item) => Partial<Item>)) {
  set((s) => ({ items: s.items.map((i) => (i.id === id ? { ...i, ...(typeof patch === "function" ? patch(i) : patch) } : i)) }));
}

function syncFlags(id: string) {
  const h = histories.get(id);
  patchItem(id, { canUndo: !!h?.past.length, canRedo: !!h?.future.length });
}

/** Live update (drag, slider): no history entry until commit(). */
export function setTransform(id: string, t: Partial<Transform>) {
  patchItem(id, (i) => ({ transform: { ...i.transform, ...t } }));
}

/** Records the current transform as an undo step if it changed since the last commit. */
export function commit(id: string) {
  const h = histories.get(id);
  const item = get().items.find((i) => i.id === id);
  if (!h || !item) return;
  const now = { ...item.transform };
  if (same(now, h.committed)) return;
  h.past.push(h.committed);
  if (h.past.length > LIMIT) h.past.shift();
  h.future = [];
  h.committed = now;
  syncFlags(id);
}

export function applyTransform(id: string, t: Partial<Transform>) {
  setTransform(id, t);
  commit(id);
}

export function undo(id: string) {
  const h = histories.get(id);
  if (!h?.past.length) return;
  commit(id);
  const prev = h.past.pop()!;
  h.future.push(h.committed);
  h.committed = prev;
  setTransform(id, prev);
  syncFlags(id);
}

export function redo(id: string) {
  const h = histories.get(id);
  if (!h?.future.length) return;
  const next = h.future.pop()!;
  h.past.push(h.committed);
  h.committed = next;
  setTransform(id, next);
  syncFlags(id);
}

// ---- images -----------------------------------------------------------------------

let seq = 0;
const placeholder = (): Transform => ({ cx: 400, cy: 230, scale: 1, rotation: 0, flipH: false, flipV: false });

export async function addFiles(files: Iterable<File>) {
  const list = Array.from(files).filter((f) => f.size > 0);
  if (!list.length) return;
  const created: Item[] = list.map((f) => ({
    id: `img-${Date.now().toString(36)}-${++seq}`,
    name: f.name || "pasted-image",
    bytes: f.size,
    status: "loading",
    width: 0,
    height: 0,
    transform: placeholder(),
    canUndo: false,
    canRedo: false,
  }));
  set((s) => {
    const hasActive = s.items.some((i) => i.id === s.activeId);
    return {
      items: [...s.items, ...created],
      ...(hasActive ? {} : { activeId: created[0].id, selected: [created[0].id] }),
    };
  });

  await Promise.all(
    list.map(async (file, i) => {
      const { id } = created[i];
      try {
        const { bitmap, via } = await decodeImage(file);
        if (!get().items.some((x) => x.id === id)) return bitmap.close();
        const pic = new Picture(bitmap);
        pictures.set(id, pic);
        const tpl = template();
        const transform = tpl ? fillTransform(pic, tpl.imageArea) : placeholder();
        histories.set(id, { past: [], future: [], committed: { ...transform } });
        patchItem(id, { status: "ready", width: pic.width, height: pic.height, via, transform });
        bumpPictures();
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        patchItem(id, { status: "error", error: msg });
        toast(`${file.name}: ${msg}`, "error", 7000);
      }
    }),
  );
}

// ---- selection & order ---------------------------------------------------------------

export const activate = (id: string) => set({ activeId: id, selected: [id] });

/** List click semantics: plain = only this; toggle = Cmd/Ctrl-click; range = Shift-click from the active image. */
export function select(id: string, mode: "single" | "toggle" | "range" = "single") {
  const s = get();
  if (mode === "single") return activate(id);
  if (mode === "toggle") {
    const on = s.selected.includes(id);
    const next = on ? s.selected.filter((x) => x !== id) : [...s.selected, id];
    return set({
      selected: next,
      activeId: !on ? id : s.activeId === id ? (next[next.length - 1] ?? id) : s.activeId,
    });
  }
  const ids = s.items.map((i) => i.id);
  const a = ids.indexOf(s.activeId ?? id);
  const b = ids.indexOf(id);
  const [lo, hi] = a < b ? [a, b] : [b, a];
  set({ selected: ids.slice(lo, hi + 1) });
}

export function selectAll(on: boolean) {
  const s = get();
  set({ selected: on ? s.items.map((i) => i.id) : s.activeId ? [s.activeId] : [] });
}

export function moveItem(from: number, to: number) {
  const items = get().items;
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) return;
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  set({ items: next });
}

export function moveActive(delta: number) {
  const s = get();
  const i = s.items.findIndex((x) => x.id === s.activeId);
  if (i >= 0) moveItem(i, Math.max(0, Math.min(s.items.length - 1, i + delta)));
}

/** Removes images with an Undo toast; decoded pictures are freed only once undo is no longer possible. */
export function removeItems(ids: string[]) {
  const s = get();
  const drop = new Set(ids);
  const removed = s.items.flatMap((item, index) => (drop.has(item.id) ? [{ item, index, history: histories.get(item.id) }] : []));
  if (!removed.length) return;

  const rest = s.items.filter((i) => !drop.has(i.id));
  const next = rest[Math.min(removed[0].index, rest.length - 1)];
  set({ items: rest, activeId: next?.id ?? null, selected: next ? [next.id] : [] });
  bumpPictures();

  let restored = false;
  const undoMs = 8000;
  toast(removed.length === 1 ? t("toast.deletedOne", { name: removed[0].item.name }) : t("toast.deletedMany", { n: removed.length }), "info", undoMs, {
    label: t("toast.undo"),
    run: () => {
      if (restored) return;
      restored = true;
      const items = get().items.slice();
      for (const r of removed) items.splice(Math.min(r.index, items.length), 0, r.item);
      for (const r of removed) if (r.history) histories.set(r.item.id, r.history);
      set({ items, activeId: removed[0].item.id, selected: removed.map((r) => r.item.id) });
      bumpPictures();
    },
  });
  setTimeout(() => {
    if (restored) return;
    for (const r of removed) {
      pictures.get(r.item.id)?.dispose();
      pictures.delete(r.item.id);
      histories.delete(r.item.id);
    }
  }, undoMs + 500);
}

/** Loads the bundled sample photo (original artwork) so first-time visitors can try the editor. */
export async function loadSample() {
  const res = await fetch(`${import.meta.env.BASE_URL}samples/beijing-skyline.svg`);
  if (!res.ok) return toast(t("toast.sampleFailed"), "error");
  const blob = await res.blob();
  if (!useStore.getState().text.content.trim()) setText({ content: "Beijing 2027" });
  await addFiles([new File([blob], "beijing-skyline.svg", { type: "image/svg+xml" })]);
}
