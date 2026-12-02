/** Postcard types and design tokens, safe to import in the browser. */

export const MOTIFS = [
  "sun", "moon", "mountain", "wave", "plant", "coffee",
  "rocket", "bird", "city", "heart", "star", "book",
] as const;
export type Motif = (typeof MOTIFS)[number];

/** [card colour, ink colour] */
export const PALETTES = {
  tomato: ["#ff6a4d", "#fff3ea"],
  cobalt: ["#2b45ff", "#eef1ff"],
  moss: ["#3c7d55", "#eef6ea"],
  marigold: ["#ffb320", "#2a1d00"],
  blush: ["#f4b7c5", "#3b1320"],
  ink: ["#121211", "#fafaf7"],
} as const;
export type Palette = keyof typeof PALETTES;

export type Postcard = {
  id: string;
  message: string;
  name: string;
  city: string;
  motif: Motif;
  palette: Palette;
  stamp: string;
  createdAt: string;
};
