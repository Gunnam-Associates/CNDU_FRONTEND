import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { message } from "antd";
import { addWishlistItem, removeWishlistItem } from "../../../store/wishListSlice";

export default function useWishlist() {
  const dispatch = useDispatch();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const [ids, setIds] = useState([]);

  const refresh = async () => {
    try {
      const response = await fetch(`${apiurl}/wishlist/itemids/`, {
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
      const data = await response.json();
      setIds(data?.wishlist_id_array);
    } catch (error) {
      console.error("Error fetching wishlist item IDs:", error);
    }
  };

  useEffect(() => {
    if (access_token) refresh();
  }, [dispatch]);

  const find = (colorId) => ids?.find((item) => item.item_id == colorId);

  const toggle = (colorId) => {
    if (!access_token) {
      return message.warning("please login to add items in wishlist");
    }
    const saved = find(colorId);
    const action = saved
      ? removeWishlistItem({ apiurl, access_token, itemId: saved.wishlist_id })
      : addWishlistItem({ apiurl, access_token, item: { item_id: colorId } });
    dispatch(action).unwrap().then(refresh);
  };

  return { isSaved: (colorId) => Boolean(find(colorId)), toggle };
}
