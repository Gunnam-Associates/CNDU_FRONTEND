import React, { useEffect, useRef, useState } from "react";
import Layout from "antd/es/layout";
import Menu from "antd/es/menu";
import Drawer from "antd/es/drawer";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Badge from "antd/es/badge";
import {
  MenuOutlined,
  SearchOutlined,
  ShoppingOutlined,
  UserOutlined,
  UserAddOutlined,
  LoginOutlined,
} from "@ant-design/icons";
import "./Header.css";
import { searchProducts } from "../../../store/searchSlice";
import { useDispatch, useSelector } from "react-redux";
import { fetchCartItems } from "../../../store/cartSlice";

const categories = [
  { key: "fabrics", text: "Fabrics", photo: "fabrics" },
  { key: "CNDUCollections", text: "CNDU Collections", photo: "collections" },
  { key: "sarees", text: "Sarees", photo: "sarees" },
  { key: "offers", text: "Offers", photo: "offers" },
  { key: "dresses", text: "Dresses", photo: "dresses" },
  { key: "blouses", text: "Blouses", photo: "blouses" },
  { key: "combinations", text: "Combinations", photo: "combinations" },
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedKey, setSelectedKey] = useState("home");

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);

  // console.log("cartitme", items?.items?.length);

  const dispatch = useDispatch();

  useEffect(() => {
    const path = location.pathname.split("/")[1];
    setSelectedKey(path || "home");
  }, [location.pathname]);

  useEffect(() => {
    // console.log("Fetching the cart items");
    if (access_token) {
      dispatch(fetchCartItems({ apiurl, access_token }))
        .unwrap()
        .then((result) => {
          // console.log("Cart items fetched successfully:", result);
        })
        .catch((error) => {
          // console.error("Error fetching cart items:", error);
        });
    }
  }, [dispatch, apiurl, access_token]);

  const closeDrawer = () => setIsDrawerOpen(false);

  // a separate fixed bar, so shrinking the categories never shifts the page under the reader
  const categoryRef = useRef(null);
  const [isScrolledPast, setIsScrolledPast] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsScrolledPast(!entry.isIntersecting),
      { rootMargin: "-72px 0px 0px 0px" }
    );
    observer.observe(categoryRef.current);
    return () => observer.disconnect();
  }, []);

  // phones scroll the strip sideways, so bring the current category into view
  useEffect(() => {
    document.querySelectorAll(".category-nav [aria-current]").forEach((link) => {
      const strip = link.closest(".category-nav");
      const box = link.getBoundingClientRect();
      strip.scrollLeft += box.left + box.width / 2 - strip.clientWidth / 2;
    });
  }, [selectedKey, isScrolledPast]);

  const handleSearch = (event) => {
    event.preventDefault();
    if (searchTerm !== "") {
      navigate(`/search/${searchTerm}`);
      closeDrawer();
    }
  };

  const searchBox = (
    <form className="header-search" role="search" onSubmit={handleSearch}>
      <button type="submit" aria-label="Search">
        <SearchOutlined />
      </button>
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search sarees, fabrics, blouses"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </form>
  );

  const cartCount = items?.items?.length || 0;
  const cartLink = (
    <Link to="/cart" className="header-action">
      <Badge count={cartCount} overflowCount={1000} size="small">
        <ShoppingOutlined />
      </Badge>
      <span>Cart</span>
    </Link>
  );

  const accountItems = access_token
    ? [{ key: "profile", text: "Profile", Icon: UserOutlined }]
    : [
        { key: "login", text: "Login", Icon: LoginOutlined },
        { key: "signup", text: "Signup", Icon: UserAddOutlined },
      ];

  const drawerItems = [...categories, { key: "cart", text: "Cart" }, ...accountItems].map(
    ({ key, text }) => ({ key, label: <Link to={`/${key}`}>{text}</Link> })
  );

  const categoryList = (
    <ul>
      {categories.map(({ key, text, photo }) => (
        <li key={key}>
          <Link to={`/${key}`} aria-current={selectedKey === key ? "page" : undefined}>
            <img src={`/categories/${photo}.webp`} alt="" width="64" height="64" />
            <span>{text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <Layout.Header className="custom_header">
        <button
          type="button"
          className="header-icon header-menu"
          aria-label="Open menu"
          onClick={() => setIsDrawerOpen(true)}
        >
          <MenuOutlined />
        </button>

        <Link to="/" className="header-logo">
          <img src="/logo.png" alt="CNDU Fabrics" />
        </Link>

        {searchBox}

        <div className="header-actions">
          <button
            type="button"
            className="header-icon header-search-toggle"
            aria-label="Search"
            onClick={() => setIsDrawerOpen(true)}
          >
            <SearchOutlined />
          </button>
          {accountItems.map(({ key, text, Icon }) => (
            <Link key={key} to={`/${key}`} className="header-action header-account">
              <Icon />
              <span>{text}</span>
            </Link>
          ))}
          {cartLink}
        </div>

        <Drawer
          className="custom-drawer"
          title="Menu"
          placement="left"
          onClose={closeDrawer}
          open={isDrawerOpen}
        >
          {searchBox}
          <Menu
            style={{ borderInlineEnd: "none" }}
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={closeDrawer}
            items={drawerItems}
          />
        </Drawer>
      </Layout.Header>

      <nav className="category-nav" aria-label="Categories" ref={categoryRef}>
        {categoryList}
      </nav>
      {isScrolledPast && (
        <nav className="category-nav is-stuck" aria-label="Categories, compact">
          {categoryList}
        </nav>
      )}
    </>
  );
};

export default Header;
