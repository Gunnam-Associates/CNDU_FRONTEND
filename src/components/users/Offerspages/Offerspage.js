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

const OFFER_LABELS = {
  last_pieces: "Last Pieces",
  miss_prints: "Miss Prints",
  weaving_mistakes: "Weaving Mistakes",
  negligible_damages: "Negligible Damages",
};

const Offerspage = () => {
  const [priceRange, setPriceRange] = useState(ANY_PRICE);
  const [selectedColor, setSelectedColor] = useState(null);
  const [offerTypes, setOfferTypes] = useState([]);
  const [selectedOffers, setSelectedOffers] = useState([]);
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
        selectedOffers.forEach((offer) => params.append("offer_type", offer));
        const response = await axios.get(`${apiurl}/paginated/offers/`, { params });
        setProducts(response.data.results || []);
        setTotal(response.data.count);
      } catch (error) {
        console.error("Error fetching offers:", error);
      }
      setLoading(false);
    };
    fetchPage();
  }, [currentPage, grid.pageSize, priceRange, selectedColor, selectedOffers]);

  // Offer checkboxes come from the products currently shown.
  useEffect(() => {
    const names = (products || []).map((product) => product.offer_type)
      .filter((name) => name && name !== "undefined"); // some products store the text "undefined"
    setOfferTypes([...new Set(names)].map((name) => ({ name })));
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
  const handleOfferToggle = (name) => {
    setSelectedOffers((prev) => (prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name]));
    setCurrentPage(1);
  };
  const clearOffers = () => {
    setSelectedOffers([]);
    setCurrentPage(1);
  };
  const handleColorClick = (color) => {
    setSelectedColor((prev) => (prev === color ? null : color));
    setCurrentPage(1);
  };

  const isFiltered = Boolean(selectedColor) || rangeIsSet(priceRange, ANY_PRICE) || selectedOffers.length > 0;
  const clearFilters = () => {
    setPriceRange(ANY_PRICE);
    setSelectedColor(null);
    setSelectedOffers([]);
    setCurrentPage(1);
  };

  return (
    <ProductListing
      title="Offers"
      loading={loading}
      currentPage={currentPage}
      total={total}
      grid={grid}
      onClear={isFiltered ? clearFilters : undefined}
      onPageChange={handlePageChange}
      filters={
        <>
          <CheckFilter
            title="Types"
            options={offerTypes}
            selected={selectedOffers}
            onToggle={handleOfferToggle}
            onClear={clearOffers}
            format={(name) => OFFER_LABELS[name] || name}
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
        <ProductCard key={product.id} product={product} to={`/offers/${product.id}`} wishlist={wishlist} />
      ))}
    </ProductListing>
  );
};

export default Offerspage;
