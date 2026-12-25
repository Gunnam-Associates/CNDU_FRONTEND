import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDressProducts,
  fetchSarees,
  fetchBlouses,
  fetchOfferProducts,
} from "../../../store/productsSlice";
import { message } from "antd";
import {
  addCartItem,
  fetchCartItems,
  removeCartItem,
} from "../../../store/cartSlice";
import {
  addWishlistItem,
  fetchWishlistItems,
  removeWishlistItem,
} from "../../../store/wishListSlice";

import ProductView from "../product/ProductView";
import FetchCostEstimates from "../cards/Estimations";
import Loader from "../../Loader/Loader";

const SpecificProductpage = () => {
  const { pagetype, id } = useParams();
  const [CartIds, setCartIds] = useState([]);
  const dispatch = useDispatch();
  const [cartButton, setCartButton] = useState("addtocart");
  const [colorsizes, setColorSizes] = useState([]);
  const [sizesOfEachColor, setSizesofEachColor] = useState([]);
  const [colorObj, SetColorOBj] = useState(null);

  const cartStoreItems = useSelector((state) => state.cart.items);

  const { addCartItemloading } = useSelector((state) => state.cart);

  const { items } = useSelector((state) => state.wishlist);

  useEffect(() => {
    fetchSareeId({ id, apiurl });
    dispatch(fetchCartItems({ apiurl, access_token }));
    // dispatch(fetchSarees())
    dispatch(fetchWishlistItems({ apiurl, access_token }));
  }, [dispatch, id, pagetype]);

  useEffect(() => {
    if (pagetype === "sarees") {
      dispatch(fetchSarees());
      console.log("getting sarees", pagetype);
    } else if (pagetype === "dresses") {
      dispatch(fetchDressProducts());
      console.log("getting dresses", pagetype);
    } else if (pagetype === "blouses") {
      console.log("getting blouses");
      dispatch(fetchBlouses());
    } else if(pagetype==="offers") {
      // console.log("getting offers", pagetype);
      dispatch(fetchOfferProducts());
    }
  }, [dispatch, id, pagetype]);

  useEffect(() => {
    const carids = cartStoreItems?.items?.map((obj) => {
      return obj.item.id;
    });
    setCartIds(carids);
  }, [id, dispatch]);

  const [singleSaree, setSingleSaree] = useState({});
  const Navigate = useNavigate();
  const [imgno, setimgno] = useState(0);
  const [arrayimgs, setarrayimgs] = useState([]);
  const [wishlistmatchedProductColorIds, setwishlistmatchedProductColorIds] =
    useState([]);
  const [colorStock, setColorStock] = useState(null);
  const [isColorPrebook, setIsColorPrebook] = useState(false);
  const [colorPrebookStock, setPrebookStock] = useState(false);
  const [singlesareeloading, setsinglesareeloading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [colorSize, setColorSize] = useState("");
  const [selectedSize, setSelectedSize] = useState(null);
  const { dresses, dressloading, dresserror, blousesloading ,offersloading} = useSelector(
    (store) => store.products
  );

  let isLoading;

  if (pagetype === "products") {
    isLoading = singlesareeloading;
  } else if (pagetype === "dresses") {
    isLoading = dressloading;
  } else if (pagetype === "blouses") {
    isLoading = blousesloading;
  } else if (pagetype==="offers"){
    isLoading = offersloading;
  }else{
    isLoading = false;
  }

  const sareesFromStore = useSelector((state) => state.products?.sarees || []);
  // console.log("sareesFromStore",sareesFromStore)
  const dressesFromStore = useSelector(
    (state) => state.products?.dresses || []
  );

  // console.log("dressesFromStore",dressesFromStore)
  const blousesFromStore = useSelector(
    (state) => state.products?.blouses || []
  );

  const offersFromStore = useSelector(
    (state) => state.products?.offersproducts || []
  );

  let products;
  if (pagetype === "sarees") {
    products = sareesFromStore;
  } else if (pagetype === "dresses") {
    products = dressesFromStore;
  } else if (pagetype === "blouses") {
    products = blousesFromStore;
  } else if(pagetype==="offers"){
    products=offersFromStore;
  }else{
    isLoading = false;
  }

  const [selectedColorid, setselectedColorid] = useState(null);
  const [productColorId, selectProductColorId] = useState(null);
  const [productColorPrice, selectProductColorPrice] = useState(null);
  const [productColorPercentage, selectProductColorPercentage] = useState(null);
  const [productColorDiscount, selectproductColorDiscount] = useState(null);

  const fetchSareeId = async ({ id, apiurl }) => {
    setsinglesareeloading(true);
    try {
      const response = await fetch(`${apiurl}/products/${id}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Network response was not ok");
      }
      const data = await response.json();
      setSingleSaree(data);
      setsinglesareeloading(false);
    } catch (error) {
      console.error("Error fetching fabric:", error.message);
      throw error;
      setsinglesareeloading(false);
    }
  };

  useEffect(() => {
    let matchedProductColorIds = [];
    items?.forEach((obj) => {
      const matchingColor = singleSaree?.product_colors?.find(
        (p_c_obj) => p_c_obj.id === obj.item.id
      );
      if (matchingColor) {
        matchedProductColorIds.push(matchingColor.id);
      }
    });
    setwishlistmatchedProductColorIds(matchedProductColorIds);
  }, [items, dispatch]);

  useEffect(() => {
    // console.log(
    //   "selectedSize price ",
    //   colorObj?.price,
    //   "discounted price ",
    //   colorObj?.discount_price
    // );

    selectProductColorPrice(colorObj?.price);
    selectproductColorDiscount(colorObj?.discount_price);
    setColorStock(colorObj?.stock_quantity);
    setPrebookStock(colorObj?.pre_book_quantity);
    setIsColorPrebook(colorObj?.pre_book_eligible);
    setinputQuantity(1);

    setCartButton("handleRemoveFromcart");

    console.log("colorPrebookStock", colorPrebookStock);
  }, [selectedSize, colorObj]);

  useEffect(() => {
    if (singleSaree.product_colors && singleSaree?.product_colors?.length > 0) {
      const firstColorId = singleSaree.product_colors[0].color.id;
      handleColorSelect(firstColorId);

      selectProductColorId(singleSaree.product_colors[0].id);
      setSelectedSize(singleSaree.product_colors[0].size);

      selectProductColorPrice(singleSaree?.product_colors[0]?.price);
      selectproductColorDiscount(
        singleSaree?.product_colors[0]?.discount_price
      );
      selectProductColorPercentage(
        singleSaree?.product_colors[0]?.discount_percentage
      );
      setColorStock(singleSaree?.product_colors[0]?.stock_quantity);
      setIsColorPrebook(singleSaree?.product_colors[0]?.pre_book_eligible);
      setPrebookStock(singleSaree?.product_colors[0]?.pre_book_quantity);
      setColorSize(singleSaree?.product_colors[0]?.size);

      const colorSizes = singleSaree?.product_colors.reduce((acc, obj) => {
        const colorId = obj.color.id;

        if (colorId) {
          acc.push({
            colorId: colorId,
            sizecolorid: obj.id,
            size: obj.size,
          });
        }

        return acc;
      }, []);
      setColorSizes(colorSizes);
    }
  }, [singleSaree, id, dispatch, pagetype]);

  useEffect(() => {
    const eachcolorsizes = colorsizes.filter(
      (obj) => obj.colorId == selectedColorid
    );
    setSizesofEachColor(eachcolorsizes);
  }, [selectedColorid, colorsizes]);

  useEffect(() => {
    if (pagetype == "dresses") {
      const selectedSizeId = sizesOfEachColor.filter(
        (obj) => obj.colorId == selectedColorid
      );
      selectProductColorId(selectedSizeId[0]?.sizecolorid);
      setSelectedSize(selectedSizeId[0]?.size);
    }
  }, [sizesOfEachColor]);

  useEffect(() => {
    if (pagetype == "dresses") {
      const filterobj = singleSaree?.product_colors?.filter((obj) => {
        if (selectedSize == obj.size && productColorId == obj.id) {
          return obj;
        }
      });
      const allImages =
        filterobj
          ?.map((obj) => obj.images.map((imgobj) => imgobj.image))
          .flat() || [];

      setarrayimgs(allImages);
    }
    const selectedCOLOROBj = singleSaree?.product_colors?.find(
      (obj) => obj.id === productColorId
    );

    SetColorOBj(selectedCOLOROBj);
  }, [productColorId]);

  const [inputQuantity, setinputQuantity] = useState(1);

  const [Sarees, SetSarees] = useState(null);

  useEffect(() => {
    const pros = products?.filter((product) => {
      return product?.is_active && product?.id !== singleSaree?.id;
    });

    SetSarees(pros);
  }, [products,singleSaree]);

  const { apiurl, access_token, userRole } = useSelector((state) => state.auth);

  const handleUparrow = () => {
    if (imgno > 0) {
      setimgno(imgno - 1);
    } else if (imgno <= 0) {
      setimgno(imgno + arrayimgs?.length - 1);
    }
  };

  const handleDownarrow = () => {
    if (imgno < arrayimgs?.length - 1) {
      setimgno(imgno + 1);
    } else if (imgno >= arrayimgs?.length - 1) {
      setimgno(0);
    }
  };

  const handleimges = (idx) => {
    setimgno(idx);
  };

  const handleColorSelect = (id) => {
    setselectedColorid(id);
    const selectedColorObj = singleSaree.product_colors.find(
      (obj) => obj.color.id === id
    );

    if (selectedColorObj) {
      selectProductColorPrice(selectedColorObj?.price);
      selectproductColorDiscount(selectedColorObj?.discount_price);
      selectProductColorPercentage(selectedColorObj?.discount_percentage);

      if (pagetype == "dresses") {
      } else {
        selectProductColorId(selectedColorObj?.id);
        const imagesurls = selectedColorObj.images.map(
          (imageobj) => imageobj.image
        );
        setarrayimgs(imagesurls);
      }

      setColorStock(selectedColorObj?.stock_quantity);
      setinputQuantity(1);
      setIsColorPrebook(selectedColorObj?.pre_book_eligible);
      setPrebookStock(selectedColorObj?.pre_book_quantity);
    }
  };

  const increaseQuantity = () => {
    const newQuantity = Number(inputQuantity) + 1;

    if (Number(colorStock) < newQuantity) {
      message.info(
        `You have reached the maximum quantity of ${Number(colorStock)}.`
      );
      return;
    }
    setinputQuantity(newQuantity);
  };

  const increaseprebookquantity = () => {
    const newQuantity = Number(inputQuantity) + 1;

    if (Number(colorPrebookStock) < newQuantity) {
      message.info(
        `You have reached the maximum pre-booking quantity of ${Number(
          colorPrebookStock
        )}.`
      );
      return;
    }
    setinputQuantity(newQuantity);
  };

  const decreaseQuantity = () => {
    const newQuantity = Number(inputQuantity) - 1;
    if (newQuantity >= 0.5) {
      setinputQuantity(newQuantity);
    }
  };

  const handleQuentityInput = (e) => {
    const newQuantity = e.target.value;

    if (Number(colorStock) < Number(newQuantity)) {
      message.info(
        `You have reached the maximum  quantity of ${Number(colorStock)}.`
      );
      return;
    }

    setinputQuantity(newQuantity);
  };

  const handleQuentityInputprebook = (e) => {
    const newQuantity = e.target.value;
    if (Number(colorPrebookStock) < Number(newQuantity)) {
      message.info(
        `You have reached the maximum pre-booking quantity of ${Number(
          colorPrebookStock
        )}.`
      );
      return;
    }

    setinputQuantity(newQuantity);
  };
  const handleAddtoCart = async () => {
    const item = {
      item_id: productColorId,
      quantity: inputQuantity,
    };
    if (!userRole) {
      message.error("Please login to add to cart");
      return;
    }
    try {
      const resultAction = await dispatch(
        addCartItem({ apiurl, access_token, item })
      );
      if (addCartItem.fulfilled.match(resultAction)) {
        Navigate("/cart");
        dispatch(fetchCartItems({ apiurl, access_token }));
      }
    } catch (error) {
      console.error(" Adding item to cart is failed:", error);
      message.error("Adding item to cart is failed:");
    }
  };
  const handleWishList = async () => {
    if (!access_token) {
      return message.warning("please login to add items in wishlist");
    }
    if (wishlistmatchedProductColorIds?.includes(productColorId)) {
      // console.log(
      //   `so, when this invoke then remove this productColorId ${productColorId} to wishlist `
      // );
      const removeeeee = items.find((obj) => obj.item.id === productColorId);
      const matchedId = removeeeee ? removeeeee.id : null;
      // console.log("remove id is ", matchedId);
      dispatch(removeWishlistItem({ apiurl, access_token, itemId: matchedId }))
        .unwrap()
        .then(() => {
          dispatch(fetchWishlistItems({ apiurl, access_token }));
        })
        .catch((error) => {
          console.error("Failed to remove item:", error);
        });
    } else {
      // console.log(
      //   `so, when this invoke then add  this productColorId ${productColorId} to wishlist `
      // );
      const item = {
        item_id: productColorId,
      };
      try {
        await dispatch(addWishlistItem({ apiurl, access_token, item }))
          .unwrap()
          .then(() => {
            message.success("Item successfully added to the wishlist!");
            dispatch(fetchWishlistItems({ apiurl, access_token }));
          });
        // Navigate("/profile");
      } catch (error) {
        message.error("Please Login to add item to wishlist");
        console.error("Failed to add item to wishlist:", error);
      }
    }
  };

  const ctd = CartIds?.find((id) => id === productColorId);

  useEffect(() => {
    const isAlreadyInCart = CartIds?.some((id) => id === productColorId);
    if (isAlreadyInCart) {
      setCartButton("handleRemoveFromcart");
    }
  }, [id, dispatch, cartButton]);

  const url = singleSaree.youtubeLink;
  const videoId = url?.split("/").pop().split("?")[0];

  const handleSizeClick = (size, sizecolorid) => {
    selectProductColorId(sizecolorid);
    setSelectedSize(size);
  };

  // sold out colours can only be bought as a pre-booking
  const soldOut = colorStock <= 0;
  const prebook = soldOut && isColorPrebook && colorPrebookStock > 0;

  const sizes = pagetype == "dresses" && colorObj?.size != null && colorObj?.size != "" && (
    <>
      <div className="pdp-label">Size: {selectedSize}</div>
      <div className="pdp-sizes">
        {sizesOfEachColor?.map((obj, index) => (
          <button
            type="button"
            key={index}
            aria-pressed={selectedSize == obj?.size && obj?.sizecolorid == productColorId}
            onClick={() => handleSizeClick(obj?.size, obj?.sizecolorid)}
          >
            {obj?.size}
          </button>
        ))}
      </div>
    </>
  );

  const relatedUrl = (product) =>
    product?.category?.name.toLowerCase() === "sarees"
      ? `/products/${product?.id}`
      : `/${product?.category?.name.toLowerCase()}/${product?.id}`;

  if (isLoading) {
    return (
      <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(255, 255, 255, 0.65)" }}>
        <Loader />
      </div>
    );
  }

  return (
    <ProductView
      crumb={{ to: `/${pagetype}`, label: pagetype.charAt(0).toUpperCase() + pagetype.slice(1) }}
      product={singleSaree}
      unit="per unit"
      apiurl={apiurl}
      images={arrayimgs}
      imageIndex={imgno}
      onImage={handleimges}
      onPrev={handleUparrow}
      onNext={handleDownarrow}
      price={productColorPrice}
      discount={productColorDiscount}
      soldOut={soldOut}
      selectedColor={selectedColorid}
      onColor={handleColorSelect}
      sizes={sizes}
      saved={wishlistmatchedProductColorIds.includes(productColorId)}
      onWishlist={handleWishList}
      quantity={inputQuantity}
      step={1}
      onDecrease={decreaseQuantity}
      onIncrease={prebook ? increaseprebookquantity : increaseQuantity}
      onInput={prebook ? handleQuentityInputprebook : handleQuentityInput}
      increaseDisabled={prebook ? inputQuantity > colorPrebookStock : inputQuantity >= 1000}
      buyLabel={soldOut ? prebook && "Pre-Booking" : "Add to cart"}
      onBuy={handleAddtoCart}
      busy={addCartItemloading}
      videoId={videoId}
      related={Sarees}
      toRelated={relatedUrl}
    />
  );
};

export default SpecificProductpage;
