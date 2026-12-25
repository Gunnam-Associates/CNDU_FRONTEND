import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useSearchParams } from "react-router-dom";
import { searchProducts } from "../../../store/searchSlice";
import ProductListing from "../listing/ProductListing";
import useGrid from "../listing/useGrid";
import ProductCard from "../listing/ProductCard";
import { RangeFilter, ColorFilter, ANY_PRICE, rangeIsSet } from "../listing/Filters";
import { uniqueByHex } from "../listing/useColors";
import useWishlist from "../listing/useWishlist";

const SearchPage = () => {
  const [priceRange, setPriceRange] = useState(ANY_PRICE);
  const [selectedColor, setSelectedColor] = useState(null);
  const [results, setResults] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get("page")) || 1);
  const dispatch = useDispatch();
  const { searchResults, isLoading } = useSelector((state) => state.search);
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { searchterm } = useParams();
  const wishlist = useWishlist();
  const grid = useGrid();

  useEffect(() => {
    dispatch(searchProducts({ apiurl, access_token, query: searchterm }));
  }, [searchterm]);

  useEffect(() => {
    setResults(searchResults.filter((product) => product.is_active));
  }, [searchResults]);

  useEffect(() => {
    window.scrollTo(10, 10);
  }, [currentPage]);

  const handlePriceChange = (value) => {
    setPriceRange(value);
    setCurrentPage(1);
  };
  const handleColorClick = (color) => {
    setSelectedColor((prev) => (prev === color ? null : color));
    setCurrentPage(1);
  };
  const handlePageChange = (page) => {
    setSearchParams({ page });
    setCurrentPage(page);
  };

  const isFiltered = Boolean(selectedColor) || rangeIsSet(priceRange, ANY_PRICE);
  const clearFilters = () => {
    setPriceRange(ANY_PRICE);
    setSelectedColor(null);
    setCurrentPage(1);
  };

  const all = results || [];
  const list = !isFiltered
    ? all
    : all.filter((product) =>
        product.product_colors?.some(
          (colorObj) =>
            (!selectedColor || colorObj.color.hexcode === selectedColor) &&
            colorObj.price >= priceRange[0] &&
            colorObj.price <= priceRange[1]
        )
      );
  const shown = list.slice((currentPage - 1) * grid.pageSize, currentPage * grid.pageSize);
  const colors = uniqueByHex(
    (results || []).flatMap((product) => product.product_colors.map((c) => c.color))
  );

  return (
    <ProductListing
      title="Search results"
      empty={all.length ? "No matching products" : `No results for "${searchterm}"`}
      emptyHint={all.length ? undefined : "Check the spelling or try a different word."}
      loading={isLoading}
      currentPage={currentPage}
      total={list.length}
      grid={grid}
      onClear={isFiltered ? clearFilters : undefined}
      onPageChange={handlePageChange}
      filters={
        <>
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
      {shown.map((product) => (
        <ProductCard
          key={`${product.type}-${product.id}`}
          product={product}
          to={`/${product.type}s/${product.id}`}
          wishlist={wishlist}
          preBookText="Pre Booking Available"
        />
      ))}
    </ProductListing>
  );
};

export default SearchPage;
