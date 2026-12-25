import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Rate } from "antd";
import { LoaderOverlay } from "../../Loader/Loader";
import PrintInvoiceButton from "../../utils/DownloadInvoice";
import silver from "../Cart/silvercoin.png";
import OrderTrack from "./OrderTrack";
import { useOrder, OrderItem, Address, ReviewModal } from "./OrderParts";
import "./order.css";

const headlines = {
  pending: "Your order is placed",
  shipped: "Your order is on the way",
  delivered: "Your order is delivered",
  canceled: "Your order was canceled",
  returned: "Your order was returned",
};
const payments = { success: "Payment successful", failed: "Payment failed" };

const Orderpage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { order, ready, failed, reload, trackPath, apiurl, access_token } = useOrder(id);
  // ratings keyed by product id, only for products this user has reviewed
  const [reviews, setReviews] = useState({});
  const [reviewing, setReviewing] = useState(null);

  useEffect(() => {
    if (!ready) return;
    const load = async () => {
      const found = {};
      for (const item of order.items || []) {
        const productId = item?.item?.id;
        try {
          const response = await fetch(`${apiurl}/fetchuserreviews/${productId}`, {
            headers: { Authorization: `Bearer ${access_token}` },
          });
          const data = await response.json();
          if (response.status !== 404) found[productId] = data;
        } catch (error) {
          console.error(`Failed to fetch review for itemId ${productId}:`, error);
        }
      }
      setReviews(found);
    };
    load();
  }, [order, ready]);

  if (failed) {
    return (
      <main className="ord">
        <p className="ord-back">Could not load this order.</p>
        <Link to="/profile">Back to my orders</Link>
      </main>
    );
  }
  if (!ready) return <LoaderOverlay />;

  const items = order.items || [];
  const total = Number(order.total_order_price || 0);
  const discounted = Number(order.total_discount_price || 0);
  const shipping = Number(order.shipping_charges || 0);
  const paid = discounted + shipping;
  const paymentFailed = order.payment_status === "failed";
  const delivered = order.status === "delivered";

  return (
    <main className="ord">
      <Link className="ord-back" to="/profile">Back to my orders</Link>

      <header className="ord-hero">
        <p>
          Order #{order.id}
          {order.created_at &&
            ` · ${new Date(order.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`}
          {items[0]?.p_type && <span className="ord-tag">Prebooking order</span>}
        </p>
        <h1>{paymentFailed ? "Your payment failed" : headlines[order.status] || "Your order"}</h1>
        <p>{payments[order.payment_status] || "Payment pending"} · ₹{paid}</p>
        <OrderTrack status={order.status} paymentStatus={order.payment_status} />
        <div className="ord-actions">
          <button type="button" className="ord-btn outline" onClick={() => navigate(trackPath)}>
            Track shipment
          </button>
          <PrintInvoiceButton orderId={order.id} />
        </div>
      </header>

      <section className="ord-card">
        <h2>{items.length} {items.length === 1 ? "item" : "items"}</h2>
        <ul className="ord-items">
          {items.map((item) => (
            <li key={item.id} className="ord-item">
              <OrderItem item={item} apiurl={apiurl}>
                {delivered &&
                  (reviews[item?.item?.id] ? (
                    <Rate value={reviews[item.item.id].rating} disabled />
                  ) : (
                    <button type="button" className="ord-btn outline" onClick={() => setReviewing(item?.item?.id)}>
                      Add review
                    </button>
                  ))}
              </OrderItem>
            </li>
          ))}
        </ul>
      </section>

      {order.reward_eligible && (
        <p className="ord-coin">
          <img src={silver} alt="" />
          <span>
            Congratulations! You have earned{" "}
            <strong>
              {order.reward_count} silver {order.reward_count > 1 ? "coins" : "coin"} ({order.reward_count > 1 ? "1g each" : "1g"})
            </strong>
          </span>
        </p>
      )}

      <section className="ord-card">
        <dl className="ord-bill">
          <div><dt>Actual amount</dt><dd>₹{total}</dd></div>
          {total > discounted && <div><dt>Discount</dt><dd>- ₹{total - discounted}</dd></div>}
          {shipping > 0 && <div><dt>Delivery charge</dt><dd>+ ₹{shipping}</dd></div>}
          <div className="ord-total"><dt>Total paid</dt><dd>₹{paid}</dd></div>
        </dl>
        <div className="ord-address">
          <Address address={order.shipping_address} />
        </div>
      </section>

      {delivered && (
        <Link className="ord-btn wide" to={`/returnpage/${order.id}`}>Return items</Link>
      )}

      <ReviewModal
        key={reviewing}
        productId={reviewing}
        onClose={() => setReviewing(null)}
        onSaved={reload}
        apiurl={apiurl}
        access_token={access_token}
      />
    </main>
  );
};

export default Orderpage;
