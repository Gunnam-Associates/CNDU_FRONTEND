import React, { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserDetails } from "../../../store/userInfoSlice";
import { fetchOrders } from "../../../store/orderSlice";
import { fetchWishlistItems } from "../../../store/wishListSlice";
import { fetchUserAddress } from "../../../store/userAdressSlice";
import AccountTab from "./AccountTab";
import Address from "./Address";
import LogoutTab from "./Logout";
import PasswordTab from "./PasswordTab";
import OrdersTab from "./OrdersTab";
import WishlistTab from "./WishlistTab";
import Returns from "./Returns";
import "./style.css";

// the keys are the ?tab= values other pages already link to
const sections = {
  Orders: OrdersTab,
  Wishlist: WishlistTab,
  Address: Address,
  Returns: Returns,
  Account: AccountTab,
  Password: PasswordTab,
  "Log Out": LogoutTab,
};

const UserAccount = () => {
  const dispatch = useDispatch();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { user } = useSelector((state) => state.user);
  const { orders } = useSelector((state) => state.orders);
  const { items: wishlist } = useSelector((state) => state.wishlist);
  const { addresses } = useSelector((state) => state.address);
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab");
  const active = sections[tab] ? tab : "Orders";
  const Section = sections[active];

  useEffect(() => {
    const auth = { apiurl, access_token };
    dispatch(fetchUserDetails(auth));
    dispatch(fetchOrders(auth));
    dispatch(fetchWishlistItems(auth));
    dispatch(fetchUserAddress(auth));
  }, [apiurl, access_token, dispatch]);

  const counts = [
    ["Orders", "Orders", orders?.length],
    ["Wishlist", "Wishlist", wishlist?.length],
    ["Address", "Addresses", addresses?.data?.length],
    ["Returns", "Returns", orders?.filter((order) => order.status === "returned").length],
  ];
  const linkTo = (key) => ({
    to: `?tab=${encodeURIComponent(key)}`,
    "aria-current": active === key ? "page" : undefined,
  });

  return (
    <div className="profile">
      <header className="profile-banner">
        <div className="profile-inner">
          <div className="profile-top">
            <div className="profile-who">
              <span className="profile-avatar" aria-hidden="true">
                {user?.username?.charAt(0).toUpperCase()}
              </span>
              <div>
                <h1>{user?.username || "My account"}</h1>
                <p>{user?.phone_number}</p>
              </div>
            </div>
            <nav className="profile-links" aria-label="Account settings">
              <Link {...linkTo("Account")}>Edit profile</Link>
              <Link {...linkTo("Password")}>Password</Link>
              <Link {...linkTo("Log Out")}>Log out</Link>
            </nav>
          </div>

          <nav className="profile-counts" aria-label="My account">
            {counts.map(([key, label, count]) => (
              <Link key={key} {...linkTo(key)}>
                <strong>{count ?? "–"}</strong>
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="profile-inner profile-content">
        <Section />
      </div>
    </div>
  );
};

export default UserAccount;
