/** Shortcut labels for the visitor's platform: ⌘ ⇧ on Apple devices, Ctrl / Shift elsewhere. */
const nav = typeof navigator === "undefined" ? undefined : navigator;
const platform = (nav as Navigator & { userAgentData?: { platform?: string } })?.userAgentData?.platform || nav?.platform || nav?.userAgent || "";
export const IS_MAC = /mac|iphone|ipad|ipod/i.test(platform);

export const MOD = IS_MAC ? "⌘" : "Ctrl";
export const SHIFT = IS_MAC ? "⇧" : "Shift";

/** Joins keys the platform's way: "⇧⌘Z" on Mac, "Ctrl+Shift+Z" elsewhere. */
export const combo = (...keys: string[]) => (IS_MAC ? keys.join("") : keys.join("+"));
