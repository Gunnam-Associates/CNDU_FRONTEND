import { useEffect, useState } from "react";

// Columns that fit the screen (widths mirror listing.css); phones always get 2.
export const countColumns = (screen, hasFilters) => {
  if (screen <= 767) return 2;
  const content = Math.min(screen * 0.94, 1800) - (hasFilters ? 232 + 32 : 0);
  return Math.max(2, Math.floor((content + 16) / (210 + 16)));
};

// Three full rows per page; narrow screens get 12 so a page is not too short.
export const pageSizeFor = (columns) => (columns >= 4 ? columns * 3 : 12);

export default function useGrid({ hasFilters = true } = {}) {
  const measure = () => countColumns(document.documentElement.clientWidth, hasFilters);
  const [columns, setColumns] = useState(measure);

  useEffect(() => {
    const onResize = () => setColumns(measure());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return { columns, pageSize: pageSizeFor(columns) };
}
