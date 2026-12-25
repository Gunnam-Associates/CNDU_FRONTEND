import React from "react";
import OrderList from "./OrderList";

const orderTotal = (order) => `₹${Number(order.total_order_price || 0).toFixed(2)}`;

const Returns = () => (
  <OrderList title="My returns" linkBase="/returnpage" action="Return items" amount={orderTotal} />
);

export default Returns;
