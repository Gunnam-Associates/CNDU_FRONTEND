import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import ProductListing from "../listing/ProductListing";
import useGrid from "../listing/useGrid";

const Combinations = () => {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const { apiurl } = useSelector((state) => state.auth);
  const grid = useGrid({ hasFilters: false });

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: currentPage, page_size: grid.pageSize });
        const response = await axios.get(`${apiurl}/paginated/combinations/`, { params });
        setProducts(response.data.results || []);
        setTotal(response.data.count);
      } catch (error) {
        console.error("Error fetching paginated combinations:", error);
      }
      setLoading(false);
    };
    fetchPage();
  }, [currentPage, grid.pageSize, apiurl]);

  useEffect(() => {
    window.scrollTo(10, 10);
  }, [currentPage]);

  return (
    <ProductListing
      title="Combinations"
      loading={loading}
      currentPage={currentPage}
      total={total}
      grid={grid}
      onPageChange={setCurrentPage}
      empty="No combinations yet"
    >
      {products.map((comb) => {
        const image = comb.images?.[0]?.image;
        const to = `/combinations/${comb.id}`;
        return (
          <article key={comb.id} className="product-obj-card">
            <Link to={to} className="product-photo">
              {image && <LazyLoadImage src={image} effect="blur" alt={comb.combination_name} />}
            </Link>
            <Link to={to} className="product-name">
              {comb.combination_name}
            </Link>
          </article>
        );
      })}
    </ProductListing>
  );
};

export default Combinations;
