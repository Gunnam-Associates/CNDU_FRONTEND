import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Popconfirm, message } from "antd";
import { LoaderOverlay } from "../../Loader/Loader";
import { removeOrder, returnOrder } from "../../../store/orderSlice";
import { useOrder, OrderItem, Address, ReviewModal } from "../orders/OrderParts";
import "../orders/order.css";

const ReturnOrderpage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { order, ready, failed, reload, trackPath, apiurl, access_token } = useOrder(id);
  const [selected, setSelected] = useState([]);
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [reviewing, setReviewing] = useState(null);

  const toggle = (itemId) =>
    setSelected((prev) =>
      prev.includes(itemId) ? prev.filter((x) => x !== itemId) : [...prev, itemId]
    );

  const requestReturn = (e) => {
    e.preventDefault();
    if (selected.length === 0) return message.error("Please select at least one item to return.");
    if (!reason) return message.error("Please mention return reason.");
    setSending(true);
    dispatch(returnOrder({ apiurl, access_token, array: JSON.stringify(selected), textarea: reason }))
      .unwrap()
      .then((res) => {
        if (res?.error) {
          message.error(res.error);
        } else {
          message.success("Return request sent.");
          setSelected([]);
          setReason("");
        }
        reload();
      })
      .catch(() => message.error("Could not send the return request. Please try again."))
      .finally(() => setSending(false));
  };

  const cancelOrder = () => {
    dispatch(removeOrder({ apiurl, access_token, orderId: id }))
      .unwrap()
      .then(reload);
  };

  if (failed) {
    return (
      <main className="ord">
        <p className="ord-back">Could not load this order.</p>
        <Link to="/profile?tab=Returns">Back to returns</Link>
      </main>
    );
  }
  if (!ready) return <LoaderOverlay />;

  const items = order.items || [];
  const delivered = order.status === "delivered";
  const open = order.status === "pending" || order.status === "shipped";

  return (
    <main className="ord">
      <Link className="ord-back" to="/profile?tab=Returns">Back to returns</Link>
      <h1>{delivered ? "Return items" : `Order #${order.id}`}</h1>
      <p className="ord-lead">
        {delivered
          ? `Order #${order.id}. Tick what you want to send back.`
          : open
          ? "You can return items after the order is delivered."
          : `This order is ${order.status}.`}
      </p>

      <form onSubmit={requestReturn}>
        <ul className="ord-pick">
          {items.map((item) => (
            <li key={item.id} className={`ord-card ord-item ${selected.includes(item.id) ? "picked" : ""}`}>
              <label className="ord-item">
                <OrderItem
                  item={item}
                  apiurl={apiurl}
                  lead={
                    delivered && (
                      <input type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} />
                    )
                  }
                />
              </label>
              {delivered && (
                <button type="button" className="ord-btn outline" onClick={() => setReviewing(item?.item?.id)}>
                  Add review
                </button>
              )}
            </li>
          ))}
        </ul>

        {delivered && (
          <>
            <label className="ord-reason">
              Why are you returning?
              <textarea rows="4" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter your reason here..." />
            </label>
            <button type="submit" className="ord-btn wide" disabled={sending}>
              {sending
                ? "Sending request"
                : selected.length
                ? `Request return for ${selected.length} ${selected.length === 1 ? "item" : "items"}`
                : "Request return"}
            </button>
          </>
        )}
      </form>

      <section className="ord-card ord-summary">
        <dl className="ord-bill">
          <div className="ord-total"><dt>Order total</dt><dd>₹{order.total_order_price || 0}</dd></div>
        </dl>
        <div className="ord-address">
          <Address address={order.shipping_address} />
        </div>
      </section>

      <div className="ord-actions">
        <button type="button" className="ord-btn outline" onClick={() => navigate(trackPath)}>
          Track shipment
        </button>
        {open && (
          <Popconfirm title="Are you sure you want to cancel the entire order?" onConfirm={cancelOrder} okText="Yes" cancelText="No">
            <button type="button" className="ord-btn outline">Cancel order</button>
          </Popconfirm>
        )}
      </div>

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

export default ReturnOrderpage;
