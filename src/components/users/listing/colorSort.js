// Orders swatches around the colour wheel (reds first), then browns, then neutrals.
const ORDER = ["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "neutral", "multi"];

const toHsl = (hex = "") => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const [r, g, b] = [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) || 0) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const l = max - d / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d + 6) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
  }
  return { h: hue * 60, s, l };
};

export const isMultiColor = (color) => /multi/i.test(color?.name || "");

export const colorFamily = (color) => {
  if (isMultiColor(color)) return "multi";
  const { h, s, l } = toHsl(color?.hexcode);
  if (s < 0.12 || l > 0.97 || l < 0.06) return "neutral";
  if (h >= 10 && h < 50 && (l < 0.4 || (h < 40 && (l < 0.45 || (s < 0.65 && l < 0.6))))) return "brown";
  if (h < 15 || h >= 345) return l > 0.7 ? "pink" : "red";
  if (h < 45) return "orange";
  if (h < 70) return "yellow";
  if (h < 170) return "green";
  if (h < 260) return "blue";
  if (h <= 300 || (h <= 320 && l < 0.45)) return "purple";
  return "pink";
};

export const sortColors = (colors = []) =>
  [...colors].sort(
    (a, b) =>
      ORDER.indexOf(colorFamily(a)) - ORDER.indexOf(colorFamily(b)) ||
      toHsl(b.hexcode).l - toHsl(a.hexcode).l
  );

// `count` swatches spread evenly over a sorted list, so a short list still shows every family.
export const sampleColors = (sorted, count) =>
  sorted.length <= count
    ? sorted
    : Array.from({ length: count }, (_, i) => sorted[Math.round((i * (sorted.length - 1)) / (count - 1))]);
