import React from "react";
import OrderList from "./OrderList";

const amountPaid = (order) =>
  `₹${((Number(order.total_discount_price) || 0) + (Number(order.shipping_charges) || 0)).toFixed(2)}`;

const OrdersTab = () => (
  <OrderList title="My orders" linkBase="/orders" action="View order" amount={amountPaid} />
);

export default OrdersTab;
