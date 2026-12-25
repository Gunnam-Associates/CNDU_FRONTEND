import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchCombinationById } from "../../../store/productsSlice";
import { useDispatch, useSelector } from "react-redux";
import Loader from "../../Loader/Loader";
import Gallery from "../product/Gallery";
import specRows from "../product/specRows";
import "../product/product.css";

const SpecificCombinationsPage = () => {
  const dispatch = useDispatch();
  const { apiurl } = useSelector((state) => state.auth);
  const {
    singlecombination,
    singlecombinationloading,
    singlecombiantionerror,
  } = useSelector((state) => state.products);
  const [arrayimgs, setarrayimgs] = useState([]);

  const { id } = useParams();

  useEffect(() => {
    if (id) {
      dispatch(fetchCombinationById({ apiurl, id }));
    }
  }, [dispatch, apiurl, id]);

  useEffect(() => {
    if (!singlecombinationloading) {
      setarrayimgs(
        singlecombination?.images?.map((imageobj) => imageobj.image)
      ); // Correctly return the 'image' field
    }
  }, [singlecombination, dispatch]);

  // console.log("arrayimages", arrayimgs);

  const result =
    singlecombination?.items?.filter((entry) => entry?.item?.product_colors).map(({ item }, index) => {
      const firstColor = item.product_colors[0]?.color?.name || "No color";
      const itemname = item.product_colors[0]?.product || "No name";
      const firstImage = item.product_colors[0]?.images?.[0]?.image || "No image";

      const id = item.id;
      const type = item.type;

      const prices = item.product_colors.map((pc) => Number(pc.price) || 0);
      const minPrice = prices.length ? Math.min(...prices) : 0;
      const price = `${minPrice}`;

      return {
        key: index,
        firstColor,
        firstImage,
        itemname,
        price,
        id,
        type,
      };
    }) || [];

  // the whole set: each item once, at the price shown on its tile
  const prices = result.map((record) => Number(record.price)).filter(Boolean);
  const minPrice = Math.min(...prices);
  const totalPrice = prices.reduce((sum, price) => sum + price, 0);

  const [imgno, setImgno] = useState(0);

  const handleimges = (idx) => {
    // console.log("idx", idx);
    // console.log("index", idx);
    setImgno(idx);
  };

  const handleUparrow = () => {
    // console.log("imgno", imgno);
    if (imgno > 0) {
      setImgno(imgno - 1);
    } else if (imgno <= 0) {
      setImgno(imgno + arrayimgs.length - 1);
    }
  };
  const handleDownarrow = () => {
    // console.log("imgno", imgno);
    if (imgno < arrayimgs.length - 1) {
      setImgno(imgno + 1);
    } else if (imgno >= arrayimgs.length - 1) {
      setImgno(0);
    }
  };

  const name = singlecombination?.combination_name;
  const description = singlecombination?.description || "No description available";
  const rows = specRows(description);

  return (
    <div className="pdp">
      {singlecombinationloading && (
        <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(255, 255, 255, 0.65)" }}>
          <Loader />
        </div>
      )}
      {singlecombination ? (
        <div className="pdp-main">
          <Gallery
            alt={name}
            apiurl={apiurl}
            images={arrayimgs || []}
            imageIndex={imgno}
            onImage={handleimges}
            onPrev={handleUparrow}
            onNext={handleDownarrow}
          />
          <div className="pdp-info">
            <nav className="pdp-crumb" aria-label="Breadcrumb">
              <Link to="/combinations">Combinations</Link> / <span>{name}</span>
            </nav>
            <h1>{name}</h1>
            {prices.length > 0 && (
              <div className="pdp-price">
                <strong>
                  Rs: {minPrice} - {totalPrice}
                </strong>
                <span>price range</span>
              </div>
            )}

            {result.length > 0 && (
              <section className="pdp-items">
                <h2>In this combination</h2>
                <ul>
                  {result.map((record) => (
                    <li key={record.key}>
                      <a href={`/${record.type}s/${record.id}`}>
                        <img src={`${apiurl}${record.firstImage}`} alt="" />
                        <b>{record.firstColor}</b>
                        <small>{record.itemname}</small>
                        <strong>
                          Rs: {record.price}
                          <span> / {record.type === "product" ? "unit" : "meter"}</span>
                        </strong>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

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
                <p>{description}</p>
              )}
            </section>
          </div>
        </div>
      ) : (
        <p style={{ textAlign: "center" }}>Loading combination details...</p>
      )}
    </div>
  );
};

export default SpecificCombinationsPage;
