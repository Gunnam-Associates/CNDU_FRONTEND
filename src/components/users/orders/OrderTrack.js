import React from "react";

const steps = ["pending", "shipped", "delivered"];
const stepNames = ["Ordered", "Shipped", "Delivered"];

// progress line for a live order; canceled or returned orders get a label instead
const OrderTrack = ({ status, paymentStatus }) => {
  const step = steps.indexOf(status);
  if (step < 0 || paymentStatus === "failed") {
    return <span className="order-label">{status || "Unknown"}</span>;
  }
  return (
    <ol className="order-track" aria-label={`Order status: ${stepNames[step]}`}>
      {stepNames.map((name, index) => (
        <li
          key={name}
          className={`${index <= step ? "done" : ""} ${index === step ? "now" : ""}`}
        >
          {name}
        </li>
      ))}
    </ol>
  );
};

export default OrderTrack;
