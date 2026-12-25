import React, { useEffect, useRef, useState } from "react";
import { Pagination } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import Loader from "../../Loader/Loader";
import "./listing.css";

const arrow = (page, type, original) => {
  if (type === "prev") return <img src="/Paginationleftarrow.svg" alt="Previous" width="20" />;
  if (type === "next") return <img src="/Paginationrightarrow.svg" alt="Next" width="20" />;
  return original;
};

// Layout shared by every storefront listing page. `filters` is the sidebar content (omit for none);
// pass `onClear` only while a filter is set. `children` are the cards.
export default function ProductListing({
  title,
  loading,
  filters,
  onOpenFilters,
  currentPage,
  total,
  onPageChange,
  grid,
  onClear,
  empty = "No matching products",
  emptyHint,
  children,
}) {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    if (!open) onOpenFilters?.();
    setOpen(!open);
  };
  const isEmpty = React.Children.count(children) === 0;

  // The sidebar starts lower than where it sticks, so size it to what is on screen
  // or its last filters sit below the fold.
  const sidebar = useRef(null);
  useEffect(() => {
    const fit = () => {
      const el = sidebar.current;
      if (!el) return;
      const desktop = window.innerWidth > 767;
      const top = Math.max(el.getBoundingClientRect().top, parseFloat(getComputedStyle(el).top) || 0);
      el.style.maxHeight = desktop ? `${window.innerHeight - top - 12}px` : "";
    };
    fit();
    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  });

  // A larger page size (wider window) can leave the current page past the end.
  useEffect(() => {
    const last = Math.ceil(total / grid.pageSize);
    if (!loading && last && currentPage > last) onPageChange(last);
  }, [loading, total, grid.pageSize, currentPage]);

  return (
    <div className="products-page listing">
      <div className="listing-head">
        <h1>{title}</h1>
        {filters && (
          <button type="button" className="filter-toggle" onClick={toggle} aria-expanded={open}>
            Filters
          </button>
        )}
      </div>

      <div className="listing-body">
        {filters && (
          <aside ref={sidebar} className={open ? "listing-filters is-open" : "listing-filters"}>
            {onClear && (
              <button type="button" className="listing-action clear-all" onClick={onClear}>
                Clear all filters
              </button>
            )}
            {filters}
          </aside>
        )}
        <div className="listing-results" aria-busy={loading}>
          {loading && (
            <div className="listing-loading">
              <Loader />
            </div>
          )}
          {isEmpty ? (
            !loading && (
              <div className="listing-empty" role="status">
                <InboxOutlined />
                <h2>{empty}</h2>
                <p>
                  {emptyHint ||
                    (onClear ? "No product fits these filters. Try removing some." : "Please check back soon.")}
                </p>
                {onClear ? (
                  <button type="button" className="listing-action" onClick={onClear}>
                    Clear all filters
                  </button>
                ) : (
                  <Link to="/" className="listing-action">
                    Back to home
                  </Link>
                )}
              </div>
            )
          ) : (
            <>
              <div
                className="listing-grid"
                style={{ gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))` }}
              >
                {children}
              </div>
              <Pagination
                className="listing-pages"
                current={currentPage}
                total={total}
                pageSize={grid.pageSize}
                showSizeChanger={false}
                onChange={onPageChange}
                itemRender={arrow}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
