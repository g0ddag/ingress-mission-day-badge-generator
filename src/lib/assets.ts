import type { FontsFile, TemplateDef, TemplatesFile } from "./types";

/** A private family name so a locally installed "Orbitron" can never change the output. */
export const FONT_FAMILY = "MD Orbitron";

export type Assets = {
  canvas: number;
  output: number;
  templates: TemplateDef[];
  overlays: Map<string, HTMLImageElement>;
  fonts: FontsFile;
  charset: Set<string>;
};

const url = (path: string) => `${import.meta.env.BASE_URL}${path}`;

async function json<T>(path: string): Promise<T> {
  const res = await fetch(url(path));
  if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
  return res.json() as Promise<T>;
}

function image(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${path}`));
    img.src = url(path);
  });
}

export async function loadAssets(): Promise<Assets> {
  const [tpl, fonts] = await Promise.all([
    json<TemplatesFile>("templates/templates.json"),
    json<FontsFile>("fonts/fonts.json"),
  ]);

  const overlayList = await Promise.all(tpl.templates.map((t) => image(t.file)));
  const overlays = new Map(tpl.templates.map((t, i) => [t.id, overlayList[i]]));

  await Promise.all(
    fonts.fonts.map(async (f) => {
      const face = new FontFace(FONT_FAMILY, `url(${url(f.file)})`, { weight: String(f.weight), style: "normal" });
      await face.load();
      document.fonts.add(face);
    }),
  );

  return {
    canvas: tpl.canvas,
    output: tpl.output,
    templates: tpl.templates,
    overlays,
    fonts,
    charset: new Set(Array.from(fonts.charset)),
  };
}
