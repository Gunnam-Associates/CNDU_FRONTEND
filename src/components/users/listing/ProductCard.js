import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button } from "antd";
import { HeartOutlined, HeartFilled } from "@ant-design/icons";
import { LazyLoadImage } from "react-lazy-load-image-component";
import "react-lazy-load-image-component/src/effects/blur.css";
import { isMultiColor } from "./colorSort";

const MAX_DOTS = 5;

export default function ProductCard({ product, to, wishlist, preBookText }) {
  const { apiurl } = useSelector((state) => state.auth);
  const [hovered, setHovered] = useState(false);
  const first = product.product_colors?.[0];
  const image = `${apiurl}${first?.images?.[0]?.image || product.image}`;
  // fetched on the first hover, so browsing does not download two photos per card
  const second = first?.images?.[1]?.image;
  const stock =
    product.product_colors?.reduce((total, c) => total + (parseFloat(c.stock_quantity) || 0), 0) || 0;
  const price = first?.price;
  const discount = first?.discount_price;
  const onSale = discount < price && discount != 0;
  const percentOff = onSale ? Math.round(100 - (discount / price) * 100) : 0;
  const saved = wishlist.isSaved(first?.id);
  // Pages that pass preBookText show it on every sold-out item (search); others only if eligible.
  const note = preBookText || (first?.pre_book_eligible && "Make Pre-booking");
  // one dot per colour, even when a colour is listed once per size
  const colors = [
    ...new Map(
      (product.product_colors || []).filter((c) => c.color).map((c) => [c.color.hexcode, c.color])
    ).values(),
  ];

  return (
    <article className="product-obj-card" onMouseEnter={() => setHovered(true)}>
      <Button
        className="prod-wishlist"
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        onClick={() => wishlist.toggle(first?.id)}
      >
        {saved ? <HeartFilled /> : <HeartOutlined />}
      </Button>
      <Link to={to} className="product-photo">
        <LazyLoadImage
          key={image}
          alt={product.name}
          src={image}
          effect="blur"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/fallback-image.jpg";
          }}
        />
        {hovered && second && (
          <img
            className="product-photo-alt"
            src={`${apiurl}${second}`}
            alt=""
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        )}
        {stock <= 0 ? (
          <span className="product-badge is-out">Out of Stock</span>
        ) : (
          percentOff > 0 && <span className="product-badge">{percentOff}% off</span>
        )}
      </Link>
      <div className="product-line">
        <Link to={to} className="product-name">
          {product.name}
        </Link>
        <div className="product-price">
          {onSale && <s>Rs: {Number(price)}</s>}
          <strong>Rs: {Number(onSale ? discount : price)}</strong>
        </div>
      </div>
      {colors.length > 0 && (
        <div
          className="product-colors"
          role="img"
          aria-label={`Colours: ${colors.map((c) => c.name).join(", ")}`}
        >
          {colors.slice(0, MAX_DOTS).map((c) => (
            <span
              key={c.hexcode}
              className={isMultiColor(c) ? "dot is-multi" : "dot"}
              style={isMultiColor(c) ? undefined : { backgroundColor: c.hexcode }}
              title={c.name}
            />
          ))}
          {colors.length > MAX_DOTS && <span>+{colors.length - MAX_DOTS}</span>}
        </div>
      )}
      {stock <= 0 && note && <div className="product-note">{note}</div>}
    </article>
  );
}
