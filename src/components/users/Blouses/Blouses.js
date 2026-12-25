import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { fetchBlouses } from "../../../store/productsSlice";
import ProductListing from "../listing/ProductListing";
import useGrid from "../listing/useGrid";
import ProductCard from "../listing/ProductCard";
import { RangeFilter, ColorFilter, ANY_PRICE, rangeIsSet } from "../listing/Filters";
import { uniqueByHex } from "../listing/useColors";
import useWishlist from "../listing/useWishlist";

const Blouses = () => {
  const [priceRange, setPriceRange] = useState(ANY_PRICE);
  const [selectedColor, setSelectedColor] = useState(null);
  const [activeBlouses, setActiveBlouses] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get("page")) || 1);
  const dispatch = useDispatch();
  const { blousesloading, blouses } = useSelector((store) => store.products);
  const wishlist = useWishlist();
  const grid = useGrid();

  useEffect(() => {
    dispatch(fetchBlouses());
  }, [dispatch]);

  useEffect(() => {
    setActiveBlouses(blouses?.filter((product) => product?.is_active));
  }, [blouses]);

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

  const all = activeBlouses || [];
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
    (activeBlouses || []).flatMap((product) => product.product_colors.map((c) => c.color))
  );

  return (
    <ProductListing
      title="Blouses"
      loading={blousesloading}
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
        <ProductCard key={product.id} product={product} to={`/blouses/${product.id}`} wishlist={wishlist} />
      ))}
    </ProductListing>
  );
};

export default Blouses;
