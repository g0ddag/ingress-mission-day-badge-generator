export type Rect = { x: number; y: number; w: number; h: number };
export type Point = { x: number; y: number };

export type TemplateDef = {
  id: string;
  name: string;
  file: string;
  /** Where the user's photo shows through, in template (800px) space. */
  imageArea: Rect;
  text: { centerX: number; centerY: number; minY: number; maxY: number; maxWidth: number };
};

export type TemplatesFile = { canvas: number; output: number; templates: TemplateDef[] };

export type FontDef = { weight: number; name: string; file: string; capHeight: number };
export type FontsFile = { family: string; fonts: FontDef[]; charset: string };

/** Placement of the photo in template space: its center, scale (template px per source px), rotation in degrees. */
export type Transform = {
  cx: number;
  cy: number;
  scale: number;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
};

export type TextStyle = {
  content: string;
  uppercase: boolean;
  size: number;
  weight: number;
  letterSpacing: number;
  centerY: number;
  color: string;
};

export type Size = { width: number; height: number };
