import { download, fileNameFor, renderItem, renderZip } from "./scene";
import { selectActive, toast, useStore, type Item, type State } from "./store";
import { t } from "../i18n";

const set = useStore.setState;
const get = useStore.getState;

export const readyItems = (s: State) => s.items.filter((i) => i.status === "ready");
export const readySelected = (s: State) => readyItems(s).filter((i) => s.selected.includes(i.id));

/** Returns false (and nudges the consent box) when export is not allowed yet. */
function allowed(): boolean {
  if (get().rights) return true;
  set((s) => ({ consentNudge: s.consentNudge + 1 }));
  toast(t("toast.needPermission"), "info");
  return false;
}

/** Returns whether the task went through; a failure is told in a toast. */
async function run(task: () => Promise<void>): Promise<boolean> {
  set({ busy: true });
  try {
    await task();
    return true;
  } catch (e) {
    toast(t("toast.exportFailed", { error: e instanceof Error ? e.message : String(e) }), "error");
    return false;
  } finally {
    set({ busy: false });
  }
}

/** Returns whether a file was saved. */
export async function exportActive(): Promise<boolean> {
  const item = selectActive(get());
  if (!item || item.status !== "ready") {
    toast(t("toast.addPhotoFirst"), "info");
    return false;
  }
  if (!allowed() || get().busy) return false;
  return run(async () => {
    download(await renderItem(item), fileNameFor(get(), item));
    toast(t("toast.saved"), "success");
  });
}

export async function exportZip(items: Item[]) {
  if (items.length < 2 || !allowed() || get().busy) return;
  await run(async () => {
    const city = (get().text.content || "badges").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
    download(await renderZip(items), `MD-${city || "badges"}.zip`);
    toast(t("toast.savedMany", { n: items.length }), "success");
  });
}
