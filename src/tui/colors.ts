/** Semantic color palette — warm minimalism with amber/gold accents on deep slate */
export const colors = {
  // Surfaces
  background: "#070a0d",
  panel: "#0e151b",
  panelAlt: "#111b23",
  panelDeep: "#091015",

  // Borders & separators
  line: "#26333d",
  lineHot: "#d8b45d",
  separator: "#1e2a33",

  // Text hierarchy
  text: "#dce7ef",
  muted: "#8a9aa8",
  dim: "#53616d",

  // Accent & interactive
  accent: "#d8b45d",
  gold: "#d8b45d",
  link: "#66d9ef",

  // Semantic status
  info: "#66d9ef",
  cyan: "#66d9ef",
  success: "#9ad981",
  green: "#9ad981",
  danger: "#ff6f7d",
  red: "#ff6f7d",
  warning: "#ffb86c",
  orange: "#ffb86c",

  // Selection states
  selectedBg: "#1b2a33",
  selectedText: "#fff2c4",
  hoverBg: "#141f27",

  // Extras
  count: "#d8b45d",
  inlineCode: "#a6e3a1",
  encrypted: "#ffb86c",
} as const;

/** Mix two hex colors at a given ratio (0–1, 0 = color1, 1 = color2) */
export const mixHex = (color1: string, color2: string, ratio: number): string => {
  const parse = (hex: string) => {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const [r1, g1, b1] = parse(color1);
  const [r2, g2, b2] = parse(color2);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * ratio);
  const r = mix(r1!, r2!).toString(16).padStart(2, "0");
  const g = mix(g1!, g2!).toString(16).padStart(2, "0");
  const b = mix(b1!, b2!).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
};
