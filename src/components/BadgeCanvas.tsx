import { useEffect, useRef } from "react";
import { renderToCanvas } from "../lib/render";
import { sceneFor } from "../lib/scene";
import { useStore, type Item } from "../lib/store";
import { useT } from "../i18n";

/** A static render of an item's badge at `size` CSS px (sharp on high-DPI screens). */
export function BadgeCanvas({ item, size, radius = 8, label }: { item?: Item; size: number; radius?: number; label?: string }) {
  const tr = useT();
  const ref = useRef<HTMLCanvasElement>(null);
  const assets = useStore((s) => s.assets);
  const text = useStore((s) => s.text);
  const background = useStore((s) => s.background);
  const templateId = useStore((s) => s.templateId);
  const pictureVersion = useStore((s) => s.pictureVersion);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const scene = sceneFor(useStore.getState(), item);
      if (scene && ref.current) renderToCanvas(ref.current, Math.round(size * Math.min(2, window.devicePixelRatio || 1)), scene);
    });
    return () => cancelAnimationFrame(frame);
  }, [item, size, assets, text, background, templateId, pictureVersion]);

  return (
    <canvas
      ref={ref}
      className="badge-canvas"
      style={{ width: size, height: size, borderRadius: radius }}
      role="img"
      aria-label={label ?? tr("preview.badge")}
    />
  );
}
