import React, { useEffect, useRef, useState } from "react";
import { Slider } from "antd";
import { isMultiColor, sampleColors, sortColors } from "./colorSort";

export const ANY_PRICE = [0, 20000];
export const rangeIsSet = (value, any) => value[0] !== any[0] || value[1] !== any[1];

export const FilterGroup = ({ title, onClear, children }) => (
  <section className="filter-group">
    <div className="filter-title">
      <h2>{title}</h2>
      {onClear && (
        <button type="button" className="filter-clear" onClick={onClear} aria-label={`Clear ${title.toLowerCase()}`}>
          Clear
        </button>
      )}
    </div>
    {children}
  </section>
);

// The slider and label follow the drag at once; onChange fires only after it rests.
export const RangeFilter = ({ title, value, any, onChange, min, max, step, label, delay = 500 }) => {
  const [draft, setDraft] = useState(value);
  const timer = useRef();
  useEffect(() => setDraft(value), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (next) => {
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(next), delay);
  };

  // Clearing applies at once and drops any change still waiting.
  const clear = () => {
    clearTimeout(timer.current);
    setDraft(any);
    onChange(any);
  };

  return (
    <FilterGroup title={title} onClear={rangeIsSet(draft, any) ? clear : undefined}>
      <Slider range min={min} max={max} step={step} value={draft} onChange={handleChange} />
      <p>{label(draft)}</p>
    </FilterGroup>
  );
};

export const CheckFilter = ({ title, options, selected, onToggle, onClear, format }) => {
  // Options come from the products on screen, so keep ticked ones listed even when nothing matches.
  const names = [...new Set([...options.map((option) => option.name), ...selected])];
  return (
    <FilterGroup title={title} onClear={selected.length ? onClear : undefined}>
      {names.map((name) => (
        <label key={name}>
          <input type="checkbox" checked={selected.includes(name)} onChange={() => onToggle(name)} />
          {format(name)}
        </label>
      ))}
    </FilterGroup>
  );
};

const FEW_COLORS = 18; // three rows in the sidebar

export const ColorFilter = ({ colors, selected, onSelect }) => {
  const [expanded, setExpanded] = useState(false);
  const all = sortColors(colors);
  const few = sampleColors(all, FEW_COLORS);
  // The picked colour stays visible after collapsing.
  const shown = expanded ? all : all.filter((color) => few.includes(color) || color.hexcode === selected);

  return (
    <FilterGroup title="Colors" onClear={selected ? () => onSelect(selected) : undefined}>
      <div className="swatches">
        {shown.map((color) => (
          <button
            type="button"
            key={color.hexcode}
            className={isMultiColor(color) ? "swatch is-multi" : "swatch"}
            style={isMultiColor(color) ? undefined : { backgroundColor: color.hexcode }}
            title={color.name}
            aria-label={color.name}
            aria-pressed={selected === color.hexcode}
            onClick={() => onSelect(color.hexcode)}
          />
        ))}
      </div>
      {all.length > FEW_COLORS && (
        <button type="button" className="filter-clear" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? "View less" : `View more (${all.length - shown.length})`}
        </button>
      )}
    </FilterGroup>
  );
};
