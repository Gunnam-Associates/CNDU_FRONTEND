import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import YearEndSale from "../bannerimages/yearendsale2026.jpg";
import { useNavigate } from "react-router-dom";

// bannerimage.jpeg is served from /public directly as fallback
const BANNER_WEBP = "/bannerimage.webp";
const BANNER_FALLBACK = "/bannerimage.jpeg";
const MOBILE_BANNER_WEBP = "/bannerimage_mobile.webp";
const MOBILE_BANNER_FALLBACK = "/bannerimage_mobile.jpeg";

export default function FirstAniversarySale({ where }) {
  const [today, setToday] = useState(new Date());
  const navigate = useNavigate();
  const { apiurl } = useSelector((store) => store.auth);

  useEffect(() => {
    const timer = setInterval(() => {
      setToday(new Date());
    }, 15 * 1000);
    return () => clearInterval(timer);
  }, []);

  // The sale runs from Dec 25, 2026 (12:00:00 AM) to Dec 30, 2026 (11:59:59 PM).
  const startDate = new Date(2026, 11, 25, 0, 0, 0); // Month is 0-indexed, so 11 is December
  const endDate = new Date(2026, 11, 30, 23, 59, 59);
  const isBetween = today >= startDate && today <= endDate;

  // Use optimization service if available, else fallback
  const getOptimizedUrl = (path, width) => {
    // If apiurl is missing or localhost, use local fallback to ensure banner is never "gone"
    if (!apiurl || apiurl.includes("localhost") || apiurl.includes("127.0.0.1")) {
      return "/" + path;
    }
    return `${apiurl}/api/optimize-image/?path=banners/${path}&w=${width}&q=75`;
  };

  const bannerSrc = isBetween
    ? YearEndSale
    : getOptimizedUrl("bannerimage.jpeg", 1200);
  const mobileBannerSrc = isBetween
    ? YearEndSale
    : getOptimizedUrl("bannerimage_mobile.jpeg", 600);

  return (
    <>
      {where === "banner" && (
        <>
          <div className="sale-banner">
            <img
              src={isBetween ? YearEndSale : BANNER_WEBP}
              srcSet={isBetween ? undefined : `${MOBILE_BANNER_WEBP} 600w, ${BANNER_WEBP} 1200w`}
              sizes={isBetween ? undefined : "(max-width: 767px) 600px, 1200px"}
              onError={(e) => {
                // 🛡️ CRITICAL FALLBACK: If webp is missing, instantly switch back to JPEG
                if (!e.target.dataset.fallbackApplied) {
                  e.target.src = isBetween ? YearEndSale : BANNER_FALLBACK;
                  if (!isBetween) {
                    e.target.srcset = `${MOBILE_BANNER_FALLBACK} 600w, ${BANNER_FALLBACK} 1200w`;
                  }
                  e.target.dataset.fallbackApplied = true;
                }
              }}
              alt="CNDU Fabrics — Shop sarees and fabrics"
              className="sale-banner__image"
              fetchpriority="high"
              width={isBetween ? undefined : "1200"}
              height={isBetween ? undefined : "400"}
              loading="eager"
            />
            {isBetween && (
              <button className="sale-banner__cta">SHOP NOW</button>
            )}
          </div>

          {!isBetween && (
            <div className="section-text">
              <div className="heading-text">
                Getting the best and <br /> latest style has never <br />
                <span>been easier!</span>
              </div>
              <div className="subtext-section">
                <span>CNDU FABRICS</span> is a platform that helps to make
                fashion accessible to all. It brings fashion to your doorstep!
              </div>
              <div className="section-button" style={{ display: "none" }}>
                <button
                  onClick={() => navigate("/offers")}
                  style={{ cursor: "pointer" }}
                >
                  Shop now
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {where === "otherbanners" && (
        <img
          src="/productpageBanner.webp"
          className="productpageBanner"
          alt="Product Page Banner"
          width="1200"
          height="300"
          loading="lazy"
          onError={(e) => {
            if (!e.target.dataset.fallbackApplied) {
              e.target.src = "/productpageBanner.png";
              e.target.dataset.fallbackApplied = true;
            }
          }}
        />
      )}
    </>
  );
}
