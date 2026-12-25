import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { message, Modal } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { addCartItem, fetchCartItems } from "../../../store/cartSlice";
import sizeChartImg from "../../../images/IMG_1333.PNG";
import ProductView from "../product/ProductView";
import {
  addWishlistItem,
  fetchWishlistItems,
  removeWishlistItem,
} from "../../../store/wishListSlice";
import Loader from "../../Loader/Loader";
import { fetchFabrics, fetchProducts } from "../../../store/productsSlice";

const FabricSpecificPage = () => {
  const dispatch = useDispatch();

  const Navigate = useNavigate();
  const { id } = useParams();

  const [singleFabric, setSingleFabric] = useState([]);

  const { fabrics } = useSelector((state) => state.products);
  // console.log("singlepro", singleFabric);
  // console.log("fabrics", fabrics);
  const [wishlistmatchedProductColorIds, setwishlistmatchedProductColorIds] =
    useState([]);
  const [imgno, setimgno] = useState(0);
  const [arrayimgs, setarrayimgs] = useState([]);
  const [productColorId, selectProductColorId] = useState(null);
  const [inputQuantity, setinputQuantity] = useState(1);
  const [selectedColorid, setselectedColorid] = useState(null);
  const [msg, setMessage] = useState("");
  const [singlefarbicloading, setsinglefarbicloading] = useState(false);
  const [productColorPrice, selectProductColorPrice] = useState(null);
  const [productColorPercentage, selectProductColorPercentage] = useState(null);
  const [productColorDiscount, selectproductColorDiscount] = useState(null);

  const [colorStock, setColorStock] = useState(null);
  const [isColorPrebook, setIsColorPrebook] = useState(false);
  const [colorPrebookStock, setPrebookStock] = useState(false);
  const [isSizeChartVisible, setIsSizeChartVisible] = useState(false);

  const { apiurl, access_token, userRole } = useSelector((state) => state.auth);
  const { addCartItemloading, addCartItemerror } = useSelector(
    (state) => state.cart
  );

  const { items } = useSelector((state) => state.wishlist);

  console.log("fabrics",fabrics)

  useEffect(() => {
    fetchFabricdata({ id, apiurl });
    dispatch(fetchFabrics())
    dispatch(fetchWishlistItems({ apiurl, access_token }));
  }, [id]);


  useEffect(() => {
    let matchedProductColorIds = [];
    items?.forEach((obj) => {
      const matchingColor = singleFabric?.product_colors?.find(
        (p_c_obj) => p_c_obj.id === obj.item.id
      );
      if (matchingColor) {
        matchedProductColorIds.push(matchingColor.id);
      }
    });
    setwishlistmatchedProductColorIds(matchedProductColorIds);
  }, [items, dispatch, selectedColorid]);

  const fetchFabricdata = async ({ id, apiurl }) => {
    // console.log("Fetching fabric by ID:", id);
    setsinglefarbicloading(true);

    try {
      const response = await fetch(`${apiurl}/products/${id}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.msg || "Network response was not ok");
      }
      setsinglefarbicloading(false);
      const data = await response.json();
      // console.log("Fetched fabric data:", data);
      // return data;
      setSingleFabric(data);
    } catch (error) {
      setsinglefarbicloading(false);
      console.error("Error fetching fabric:", error.msg);
      throw error;
    }
  };

  useEffect(() => {
    if (singleFabric?.product_colors?.length > 0) {
      const firstColorId = singleFabric?.product_colors[0]?.color?.id;
      const firstColorObj = singleFabric?.product_colors[0];
      // console.log("firstColorObj", firstColorObj);
      const imagesurls = firstColorObj?.images.map((imageobj) => {
        return imageobj.image;
      });
      // console.log("imagesurls", imagesurls);
      setarrayimgs(imagesurls);
      handleColorSelect(firstColorId);
      // console.log("firstColorId", firstColorId);
      // console.log("for border", productColorId);
      selectProductColorId(firstColorObj.id);

      selectProductColorPrice(singleFabric?.product_colors[0]?.price);
      selectproductColorDiscount(
        singleFabric?.product_colors[0]?.discount_price
      );
      selectProductColorPercentage(
        singleFabric?.product_colors[0]?.discount_percentage
      );

      setColorStock(singleFabric?.product_colors[0]?.stock_quantity);
      setIsColorPrebook(singleFabric?.product_colors[0]?.pre_book_eligible);
      setPrebookStock(singleFabric?.product_colors[0]?.pre_book_quantity);
    }
  }, [id, dispatch, singleFabric]);


  const [colorQuentity, setcolorQuentity] = useState(null);
  const [Fabrics, SetFabrics] = useState(null);



  useEffect(() => {
    const pros = fabrics?.filter((product) => {
      return product?.is_active && product?.id !== singleFabric?.id;
    });
  
    SetFabrics(pros);
  }, [fabrics, singleFabric]);
  

  const handleUparrow = () => {
    // console.log("imgno", imgno);
    if (imgno > 0) {
      setimgno(imgno - 1);
    } else if (imgno <= 0) {
      setimgno(imgno + arrayimgs.length - 1);
    }
  };

  const handleDownarrow = () => {
    // console.log("imgno", imgno);
    if (imgno < arrayimgs.length - 1) {
      setimgno(imgno + 1);
    } else if (imgno >= arrayimgs.length - 1) {
      setimgno(0);
    }
  };
  const handleimges = (idx) => {
    setimgno(idx);
    // console.log("idx", idx);
  };

  const handleColorSelect = (id) => {
    setselectedColorid(id);
    const selectedColorObj = singleFabric.product_colors.find(
      (obj) => obj.color.id === id
    );
    if (selectedColorObj) {
      const imagesurls = selectedColorObj.images.map((imageobj) => {
        return imageobj.image;
      });
      setarrayimgs(imagesurls);
      setcolorQuentity(selectedColorObj.stock_quantity);
      selectProductColorPrice(selectedColorObj?.price);
      selectproductColorDiscount(selectedColorObj?.discount_price);
      selectProductColorPercentage(selectedColorObj?.discount_percentage);
      selectProductColorId(selectedColorObj.id);
      setinputQuantity(1);
      setColorStock(selectedColorObj?.stock_quantity);
      setIsColorPrebook(selectedColorObj?.pre_book_eligible);
      setPrebookStock(selectedColorObj?.pre_book_quantity);
    }
  };


  const increaseQuantity = () => {
    // Determine the increment value based on allow_zeropointfive
    const increment = singleFabric?.allow_zeropointfive ? 0.5 : 1;
    const newQuantity = Number(inputQuantity) + increment;
  
    // Check if the new quantity exceeds the color stock
    if (Number(colorStock) < newQuantity) {
      message.info(
        `You have reached the maximum quantity of ${Number(colorStock)}.`
      );
      return;
    }
  
    setinputQuantity(newQuantity);
  };
  

  const increaseprebookquantity = () => {
    const increment = singleFabric?.allow_zeropointfive ? 0.5 : 1;

    const newQuantity = Number(inputQuantity) + increment;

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
    const decrement = singleFabric?.allow_zeropointfive ? 0.5 : 1;
    
    const newQuantity = Number(inputQuantity) - decrement;
    if (newQuantity >= 0.5) {
      setinputQuantity(newQuantity);
    }
  };

  const handleQuentityInput = (e) => {
    let newQuantity = Number(e.target.value);
  
    // Determine the step value based on allow_zeropointfive
    const step = singleFabric?.allow_zeropointfive ? 0.5 : 1;
  
    // Round the entered value to the nearest valid step
    newQuantity = Math.round(newQuantity / step) * step;
  
    // Ensure the new quantity does not exceed stock
    if (newQuantity > Number(colorStock)) {
      message.info(
        `You have reached the maximum quantity of ${Number(colorStock)}.`
      );
      return;
    }
  
    setinputQuantity(newQuantity);
  };
  

  const handleQuentityInputprebook = (e) => {
    let newQuantity = e.target.value;
    const step = singleFabric?.allow_zeropointfive ? 0.5 : 1;
    newQuantity = Math.round(newQuantity / step) * step;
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

  const handleWishList = async () => {
     if(!access_token){
          return message.warning("please login to add items in wishlist");
        }
    if (wishlistmatchedProductColorIds?.includes(productColorId)) {
     
      const removeeeee = items.find((obj) => obj.item.id === productColorId);
      const matchedId = removeeeee ? removeeeee.id : null;
      dispatch(removeWishlistItem({ apiurl, access_token, itemId: matchedId }))
        .unwrap()
        .then(() => {
          dispatch(fetchWishlistItems({ apiurl, access_token }));
        })
        .catch((error) => {
          console.error("Failed to remove item:", error);
        });
    } else {
      const item = {
        item_id: productColorId,
      };
      // console.log("access_token", access_token);
      try {
        await dispatch(addWishlistItem({ apiurl, access_token, item }))
          .unwrap()
          .then(() => {
            message.success("Item successfully added to the wishlist!");
            dispatch(fetchWishlistItems({ apiurl, access_token }));
          });
      } catch (error) {
        message.error("Please Login To Add Items In Wishlist");
        console.error(error);
      }
    }
  };

  const handleAddtoCart = async () => {
    // console.log("productColorId", productColorId);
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
        Navigate("/cart ");
        dispatch(fetchCartItems({ apiurl, access_token }));
      }
    } catch (error) {
      console.error(" Adding item to cart is failed:", error);
      message.error("Adding item to cart is failed:");
    }
  };


  const url = singleFabric?.youtubeLink;
  const videoId = url?.split("/").pop().split("?")[0] || null;

  if (singlefarbicloading) {
    return (
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100vh",
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 9999,
        }}
      >
        <Loader />
      </div>
    );
  }

  // console.log("singleFabric?.product_colors?.length",singleFabric?.product_colors?.length)
  // sold out colours can only be bought as a pre-booking
  const soldOut = colorStock <= 0;
  const prebook = soldOut && isColorPrebook && colorPrebookStock > 0;

  return (
    <>
      <ProductView
        crumb={{ to: "/fabrics", label: "Fabrics" }}
        product={singleFabric}
        unit="per meter"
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
        onSizeChart={() => setIsSizeChartVisible(true)}
        saved={wishlistmatchedProductColorIds.includes(productColorId)}
        onWishlist={handleWishList}
        quantity={inputQuantity}
        step={singleFabric?.allow_zeropointfive ? 0.5 : 1}
        onDecrease={decreaseQuantity}
        onIncrease={prebook ? increaseprebookquantity : increaseQuantity}
        onInput={prebook ? handleQuentityInputprebook : handleQuentityInput}
        increaseDisabled={prebook ? inputQuantity > colorPrebookStock : inputQuantity >= 1000}
        buyLabel={soldOut ? prebook && "Pre-Booking" : "Add to cart"}
        onBuy={handleAddtoCart}
        busy={addCartItemloading}
        videoId={videoId}
        related={Fabrics}
        toRelated={(product) => `/${product.type}s/${product.id}`}
      />
      <Modal
        className="pdp-size-modal"
        title="Size chart"
        open={isSizeChartVisible}
        onCancel={() => setIsSizeChartVisible(false)}
        footer={
          <a className="pdp-download" href={sizeChartImg} download="size_chart.png">
            <DownloadOutlined /> Download
          </a>
        }
        width={680}
        centered
        destroyOnClose
      >
        <img src={sizeChartImg} alt="Size chart" />
      </Modal>
    </>
  );
};

export default FabricSpecificPage;
