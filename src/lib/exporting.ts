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

async function run(task: () => Promise<void>) {
  set({ busy: true });
  try {
    await task();
  } catch (e) {
    toast(t("toast.exportFailed", { error: e instanceof Error ? e.message : String(e) }), "error");
  } finally {
    set({ busy: false });
  }
}

export async function exportActive() {
  const item = selectActive(get());
  if (!item || item.status !== "ready") return void toast(t("toast.addPhotoFirst"), "info");
  if (!allowed() || get().busy) return;
  await run(async () => {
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
