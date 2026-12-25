import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Pagination } from "antd";
import { LoaderOverlay } from "../../Loader/Loader";
import { useSelector } from "react-redux";
import OrderTrack from "../orders/OrderTrack";

const PAGE_SIZE = 10;

// shared by the Orders and Returns tabs; they differ only in link and amount
const OrderList = ({ title, linkBase, action, amount }) => {
  const { apiurl } = useSelector((state) => state.auth);
  const { orders, fetchOrdersloading } = useSelector((state) => state.orders);
  const [page, setPage] = useState(1);
  const all = orders || [];

  return (
    <section>
      <h2>{title}</h2>
      {all.length === 0 && (
        fetchOrdersloading ? (
          <LoaderOverlay />
        ) : (
          <p className="profile-empty">
            No orders yet. <Link to="/fabrics">Shop fabrics</Link>
          </p>
        )
      )}
      <ul className="order-list">
        {all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((order) => {
          const first = order.items?.[0];
          const photo = first?.product_image || first?.item?.images?.[0]?.image;
          const more = (order.items?.length || 0) - 1;
          const paid = order.payment_status;
          return (
            <li key={order.id} className="order-card">
              {photo ? <img src={`${apiurl}${photo}`} alt="" loading="lazy" /> : <span className="order-nophoto" />}
              <div className="order-info">
                <div className="order-head">
                  <h3>
                    {first?.product_name || "Order"}
                    {more > 0 && ` + ${more} more`}
                  </h3>
                  <strong>{amount(order)}</strong>
                </div>
                <p>
                  Order #{order.id}, {new Date(order.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                </p>
                <p className={`order-pay ${paid === "success" ? "ok" : paid === "failed" ? "bad" : "wait"}`}>
                  Payment: {paid === "success" ? "Success" : paid === "failed" ? "Failed" : "Pending"}
                </p>
                <OrderTrack status={order.status} paymentStatus={paid} />
                <Link className="order-view" to={`${linkBase}/${order.id}`}>
                  {action}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      {all.length > PAGE_SIZE && (
        <Pagination current={page} pageSize={PAGE_SIZE} total={all.length} onChange={setPage} />
      )}
    </section>
  );
};

export default OrderList;
