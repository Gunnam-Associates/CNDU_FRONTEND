import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Rate, Pagination } from "antd";
import { HeartOutlined, HeartFilled } from "@ant-design/icons";
import { Ruler, ShoppingCart } from "lucide-react";
import specRows from "./specRows";
import Gallery from "./Gallery";
import ProductCard from "../listing/ProductCard";
import useWishlist from "../listing/useWishlist";
import useGrid from "../listing/useGrid";
import { isMultiColor } from "../listing/colorSort";
import secureicon from "../Specificproductpage/images/SecurepaymentIcon.svg";
import sizefit from "../Specificproductpage/images/sizefit.svg";
import shipping from "../Specificproductpage/images/shipping.svg";
import returns from "../Specificproductpage/images/returns.svg";
import "../listing/listing.css";
import "./product.css";

const PROMISES = [
  [secureicon, "Secure payment"],
  [sizefit, "Perfect Size & Fit"],
  [shipping, "Faster Delivery"],
  [returns, "2 Day Return"],
];

// One row of the listing cards; the pager moves a row at a time.
function Related({ products, toRelated }) {
  const wishlist = useWishlist();
  const { columns } = useGrid({ hasFilters: false });
  const [page, setPage] = useState(1);
  if (!products?.length) return null;
  const current = Math.min(page, Math.ceil(products.length / columns));

  return (
    <section className="products-page listing pdp-related" aria-label="Related products">
      <h2>Related Products</h2>
      <div className="listing-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {products.slice((current - 1) * columns, current * columns).map((product) => (
          <ProductCard key={product.id} product={product} to={toRelated(product)} wishlist={wishlist} />
        ))}
      </div>
      <Pagination
        className="listing-pages"
        current={current}
        total={products.length}
        pageSize={columns}
        onChange={setPage}
        showSizeChanger={false}
        hideOnSinglePage
      />
    </section>
  );
}

// Layout of a single product. The page that uses it owns the data and the cart logic.
export default function ProductView({
  crumb, product, unit, apiurl,
  images, imageIndex, onImage, onPrev, onNext,
  price, discount, soldOut,
  selectedColor, onColor,
  onSizeChart, sizes,
  saved, onWishlist,
  quantity, step, onDecrease, onIncrease, onInput, increaseDisabled, buyLabel, onBuy, busy,
  videoId, related, toRelated,
}) {
  const colors = [
    ...new Map((product.product_colors || []).map((c) => [c.color.id, c.color])).values(),
  ];
  const onSale = discount < price && !(discount == 0);
  const hasPrice = product.product_colors?.length > 0;
  const rows = specRows(product.description);
  return (
    <div className="pdp">
      <div className="pdp-main">
        <Gallery
          alt={product.name}
          apiurl={apiurl}
          images={images}
          imageIndex={imageIndex}
          onImage={onImage}
          onPrev={onPrev}
          onNext={onNext}
          dimmed={soldOut}
        />

        <div className="pdp-info">
          <nav className="pdp-crumb" aria-label="Breadcrumb">
            <Link to={crumb.to}>{crumb.label}</Link> / <span>{product.name}</span>
          </nav>
          <h1>{product.name}</h1>
          {hasPrice && (
            <div className="pdp-price">
              {onSale && <s>Rs: {Number(price)}</s>}
              <strong>Rs: {Number(onSale ? discount : price)}</strong>
              <span>{unit}</span>
            </div>
          )}
          {soldOut && (
            <div className="pdp-out">{product.product_colors?.length > 1 ? "Color out of stock" : "Out of stock"}</div>
          )}
          <div className="pdp-rating">
            <Rate allowHalf disabled value={product.avg_rating || 0} />
            <span>{product.total_reviews || 0} Reviews</span>
          </div>

          <div className="pdp-label pdp-label-row">
            <span>Colour: {colors.find((c) => c.id === selectedColor)?.name}</span>
            {onSizeChart && (
              <button type="button" className="pdp-sizechart" onClick={onSizeChart}>
                <Ruler size={16} />
                Size chart
              </button>
            )}
          </div>
          <div className="pdp-colors">
            {colors.map((color) => (
              <button
                type="button"
                key={color.id}
                className={isMultiColor(color) ? "is-multi" : undefined}
                style={isMultiColor(color) ? undefined : { backgroundColor: color.hexcode }}
                title={color.name}
                aria-label={color.name}
                aria-pressed={selectedColor === color.id}
                onClick={() => onColor(color.id)}
              />
            ))}
          </div>
          {sizes}

          <div className="pdp-buy">
            {buyLabel && (
              <>
                <div className="pdp-qty">
                  <button type="button" aria-label="Decrease quantity" onClick={onDecrease} disabled={quantity <= 1}>
                    −
                  </button>
                  <input type="number" aria-label="Quantity" step={step} value={quantity} onChange={onInput} />
                  <button type="button" aria-label="Increase quantity" onClick={onIncrease} disabled={increaseDisabled}>
                    +
                  </button>
                </div>
                <Button type="primary" className="pdp-add" onClick={onBuy} loading={busy}>
                  <ShoppingCart size={18} />
                  {buyLabel}
                </Button>
              </>
            )}
            <button
              type="button"
              className="pdp-heart"
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              onClick={onWishlist}
            >
              {saved ? <HeartFilled /> : <HeartOutlined />}
            </button>
          </div>
          <p className="pdp-delivery">Estimated Delivery: Within 7-10 Days</p>

          <section className="pdp-description">
            <h2>Product details</h2>
            {rows ? (
              <dl>
                {rows.map(([label, value], index) => (
                  <div key={index}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              // same admin-written HTML the page rendered before
              <div dangerouslySetInnerHTML={{ __html: product.description }} />
            )}
          </section>

          <ul className="pdp-promises">
            {PROMISES.map(([icon, text]) => (
              <li key={text}>
                <img src={icon} alt="" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* some products have the text "null" saved as their link */}
      {videoId && videoId !== "null" && videoId !== "undefined" && (
        <iframe
          className="pdp-video"
          src={`https://www.youtube.com/embed/${videoId}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="YouTube video"
        />
      )}

      <Related key={product.id} products={related} toRelated={toRelated} />
    </div>
  );
}
