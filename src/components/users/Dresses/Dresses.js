import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductListing from "../listing/ProductListing";
import useGrid from "../listing/useGrid";
import ProductCard from "../listing/ProductCard";
import { RangeFilter, CheckFilter, ColorFilter, ANY_PRICE, rangeIsSet } from "../listing/Filters";
import useColors from "../listing/useColors";
import useWishlist from "../listing/useWishlist";

const TYPE_LABELS = { new_arrivals: "New Arrivals", reference_dresses: "Reference Dresses" };

const ANY_AGE = [0, 25];

const Dresses = () => {
  const [priceRange, setPriceRange] = useState(ANY_PRICE);
  const [selectedColor, setSelectedColor] = useState(null);
  const [ageRange, setAgeRange] = useState(ANY_AGE);
  const [dressTypes, setDressTypes] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get("page")) || 1);
  const { apiurl } = useSelector((state) => state.auth);
  const colors = useColors();
  const wishlist = useWishlist();
  const grid = useGrid();

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: currentPage,
          page_size: grid.pageSize,
          price_min: priceRange[0],
          price_max: priceRange[1],
          age_min: ageRange[0],
          age_max: ageRange[1],
        });
        if (selectedColor) params.append("color_hex", selectedColor);
        selectedTypes.forEach((type) => params.append("dress_type", type));
        const response = await axios.get(`${apiurl}/paginated/dresses/`, { params });
        setProducts(response.data.results || []);
        setTotal(response.data.count);
      } catch (error) {
        console.error("Error fetching dresses:", error);
      }
      setLoading(false);
    };
    fetchPage();
  }, [currentPage, grid.pageSize, priceRange, selectedColor, selectedTypes, ageRange]);

  // Type checkboxes come from the products currently shown.
  useEffect(() => {
    const names = (products || []).map((product) => product?.dress_type).filter(Boolean);
    setDressTypes([...new Set(names)].map((name) => ({ name })));
  }, [products]);

  useEffect(() => {
    window.scrollTo(10, 10);
  }, [currentPage]);

  const handlePageChange = (page) => {
    setSearchParams({ page });
    setCurrentPage(page);
  };
  const handlePriceChange = (value) => {
    setPriceRange(value);
    setCurrentPage(1);
  };
  const handleAgeChange = (value) => {
    setAgeRange(value);
    setCurrentPage(1);
  };
  const handleTypeToggle = (name) => {
    setSelectedTypes((prev) => (prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]));
    setCurrentPage(1);
  };
  // Opening the filter panel resets the sliders, as before.
  const resetRanges = () => {
    setAgeRange(ANY_AGE);
    setPriceRange(ANY_PRICE);
  };
  const clearTypes = () => {
    setSelectedTypes([]);
    setCurrentPage(1);
  };
  const handleColorClick = (color) => {
    setSelectedColor((prev) => (prev === color ? null : color));
    setCurrentPage(1);
  };

  const isFiltered = Boolean(selectedColor) || rangeIsSet(priceRange, ANY_PRICE) || rangeIsSet(ageRange, ANY_AGE) || selectedTypes.length > 0;
  const clearFilters = () => {
    setPriceRange(ANY_PRICE);
    setSelectedColor(null);
    setAgeRange(ANY_AGE);
    setSelectedTypes([]);
    setCurrentPage(1);
  };

  return (
    <ProductListing
      title="Dresses"
      loading={loading}
      currentPage={currentPage}
      total={total}
      grid={grid}
      onClear={isFiltered ? clearFilters : undefined}
      onPageChange={handlePageChange}
      onOpenFilters={resetRanges}
      filters={
        <>
          <RangeFilter
            title="Age"
            min={1}
            max={25}
            step={1}
            value={ageRange}
            any={ANY_AGE}
            onChange={handleAgeChange}
            label={(range) => `Age Range: ${range[0]} yrs - ${range[1]} yrs`}
          />
          <CheckFilter
            title="Types"
            options={dressTypes}
            selected={selectedTypes}
            onToggle={handleTypeToggle}
            onClear={clearTypes}
            format={(name) => TYPE_LABELS[name] || ""}
          />
          <RangeFilter
            title="Price"
            min={0}
            max={20000}
            step={50}
            value={priceRange}
            any={ANY_PRICE}
            onChange={handlePriceChange}
            label={(range) => `Range: Rs ${range[0]} - Rs ${range[1]}`}
          />
          <ColorFilter colors={colors} selected={selectedColor} onSelect={handleColorClick} />
        </>
      }
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} to={`/dresses/${product.id}`} wishlist={wishlist} />
      ))}
    </ProductListing>
  );
};

export default Dresses;
