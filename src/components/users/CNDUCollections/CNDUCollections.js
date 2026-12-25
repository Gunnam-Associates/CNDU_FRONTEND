import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import ProductListing from "../listing/ProductListing";
import useGrid from "../listing/useGrid";
import ProductCard from "../listing/ProductCard";
import { RangeFilter, ColorFilter, ANY_PRICE, rangeIsSet } from "../listing/Filters";
import useColors from "../listing/useColors";
import useWishlist from "../listing/useWishlist";

const CNDUCollections = () => {
  const [priceRange, setPriceRange] = useState(ANY_PRICE);
  const [selectedColor, setSelectedColor] = useState(null);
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
        });
        if (selectedColor) params.append("color_hex", selectedColor);
        const response = await axios.get(`${apiurl}/paginated/collections/`, { params });
        setProducts(response.data.results || []);
        setTotal(response.data.count);
      } catch (error) {
        console.error("Error fetching collections:", error);
      }
      setLoading(false);
    };
    fetchPage();
  }, [currentPage, grid.pageSize, priceRange, selectedColor]);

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
  const handleColorClick = (color) => {
    setSelectedColor((prev) => (prev === color ? null : color));
    setCurrentPage(1);
  };

  const isFiltered = Boolean(selectedColor) || rangeIsSet(priceRange, ANY_PRICE);
  const clearFilters = () => {
    setPriceRange(ANY_PRICE);
    setSelectedColor(null);
    setCurrentPage(1);
  };

  return (
    <ProductListing
      title="CNDU Collections"
      loading={loading}
      currentPage={currentPage}
      total={total}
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
      {products.map((product) => (
        <ProductCard key={product.id} product={product} to={`/${product?.category?.name?.toLowerCase()}/${product.id}`} wishlist={wishlist} />
      ))}
    </ProductListing>
  );
};

export default CNDUCollections;
