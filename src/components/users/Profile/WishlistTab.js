import React, { useEffect, useState } from "react";
import { Button, Pagination, message } from "antd";
import {
  fetchWishlistItems,
  removeWishlistItem,
} from "../../../store/wishListSlice";
import { addCartItem, fetchCartItems } from "../../../store/cartSlice"; // Import addToCart action
import { useDispatch, useSelector } from "react-redux";
import {  DeleteOutlined } from "@ant-design/icons"; // Importing icons
import { Link, useNavigate } from "react-router-dom";

const WishlistTab = () => {
  const { items } = useSelector((state) => state.wishlist);
  const { apiurl, access_token, userRole } = useSelector((state) => state.auth);
  const Navigate = useNavigate();
  const [cartitems, setcartitems] = useState(items); // Initial state from items
  const dispatch = useDispatch();
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchWishlistItems({ apiurl, access_token }));
  }, [access_token, apiurl, dispatch]);

  useEffect(() => {
    // console.log("wishlistItems", items);
    setcartitems(items);
  }, [items]);

  const handleRemove = (id) => {
    // console.log("delete this wishlist id ", id);
    dispatch(removeWishlistItem({ apiurl, access_token, itemId: id }))
      .unwrap()
      .then(() => {
        setcartitems((prevItems) => prevItems.filter((item) => item.id !== id));
      })
      .catch((error) => {
        console.error("Failed to remove item:", error);
      });
  };

  const handleAddToCart = async (wishlistItem) => {
    // console.log("Type:", wishlistItem.product.type);
    // console.log("Product color id:", wishlistItem.product.id);
    let item;
    if (userRole) {
      if (wishlistItem.product.type === "product") {
        item = {
          item_id: wishlistItem.product.id,
          quantity: 1,
        };
      } else if (wishlistItem?.product.type === "fabric") {
        console.log("wishlistItem");
        if (wishlistItem?.product?.zero_p) {
          item = {
            item_id: wishlistItem?.product.id,
            quantity: 1.5,
          };
        } else {
          item = {
            item_id: wishlistItem?.product?.id,
            quantity: 1,
          };
        }
      } else {
        item = {
          item_id: wishlistItem?.product?.id,
          quantity: 1,
        };
      }
      try {
        const resultAction = await dispatch(
          addCartItem({ apiurl, access_token, item })
        );
        if (addCartItem.fulfilled.match(resultAction)) {
          // console.log("Item added to cart:", resultAction.payload);
          Navigate("/cart");
          dispatch(fetchCartItems({ apiurl, access_token }));
        }
      } catch (error) {
        console.error("Failed to add item to cart:", error);
      }
    } else {
      message.error("please Login ");
    }
  };

  const pageItems = cartitems.slice((page - 1) * 8, page * 8);

  return (
    <section>
      <h2>My wishlist</h2>
      {cartitems.length === 0 && (
        <p className="profile-empty">
          Nothing saved yet. <Link to="/fabrics">Shop fabrics</Link>
        </p>
      )}
      <ul className="wish-grid">
        {pageItems.map((entry) => {
          const product = entry.item || {}; // still render, so it can be removed
          const image = product.images?.[0]?.image;
          const discounted = product.discount_price < product.price;
          return (
            <li key={entry.id}>
              <div className="wish-photo">
                {image && <img src={`${apiurl}${image}`} alt="" loading="lazy" />}
                <button
                  type="button"
                  aria-label={`Remove ${product.product} from wishlist`}
                  onClick={() => handleRemove(entry.id)}
                >
                  <DeleteOutlined />
                </button>
              </div>
              <h3>{product.product}</h3>
              <p>
                {product.color?.name}
                {product.size && `, size ${product.size}`}
              </p>
              <p className="wish-price">
                <strong>₹{discounted ? product.discount_price : product.price}</strong>
                {discounted && <s>₹{product.price}</s>}
                {product.type === "fabric" && <span>per meter</span>}
              </p>
              <Button type="primary" block onClick={() => handleAddToCart(entry)}>
                Add to cart
              </Button>
            </li>
          );
        })}
      </ul>
      {cartitems.length > 8 && (
        <Pagination current={page} pageSize={8} total={cartitems.length} onChange={setPage} />
      )}
    </section>
  );
};

export default WishlistTab;
