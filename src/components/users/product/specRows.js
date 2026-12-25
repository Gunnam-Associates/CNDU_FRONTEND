// Descriptions are typed as "Label :- value" lines. Returns [label, value] pairs,
// or null when any line is something else, so the caller can show the original HTML.
export default function specRows(html) {
  const lines = String(html || "")
    .split(/<br\s*\/?>|<\/p>|<\/div>|<\/li>/i)
    .map((line) =>
      line.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim()
    )
    .filter(Boolean);
  const rows = lines.map((line) => line.match(/^([^:]{1,30}?)\s*:-?\s*([^/].*)$/));
  if (!lines.length || rows.some((row) => !row) || lines.some((l) => /&#?\w+;/.test(l))) return null;
  return rows.map(([, label, value]) => [label, value]);
}
