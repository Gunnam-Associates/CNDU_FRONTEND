import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Button, Input, Modal, Rate, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { fetchOrderById } from "../../../store/orderSlice";

// pieces shared by the order details page and the return page

export const useOrder = (id) => {
  const dispatch = useDispatch();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { SingleOrder, SingleOrderloading, SingleOrdererror } = useSelector(
    (state) => state.orders
  );
  const [orderNumber, setOrderNumber] = useState(null);
  const reload = () => dispatch(fetchOrderById({ apiurl, access_token, orderId: id }));

  useEffect(() => {
    reload();
    fetch(`${apiurl}/trackorder?order_id=${id}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(res.statusText))))
      .then((data) => setOrderNumber(data?.data?.orderNumber))
      .catch((error) => console.error("Error fetching tracking data:", error));
  }, [apiurl, id]);

  // the store may still hold the previously opened order
  const ready = !SingleOrderloading && String(SingleOrder?.id) === String(id);
  return {
    order: SingleOrder,
    ready,
    failed: !ready && !SingleOrderloading && !!SingleOrdererror,
    reload,
    trackPath: `/trackOrder/${orderNumber || id}`,
    apiurl,
    access_token,
  };
};

export const OrderItem = ({ item, apiurl, lead, children }) => {
  const photo = item?.product_image || item?.item?.images?.[0]?.image;
  const color = item?.product_color || item?.item?.color?.name;
  return (
    <>
      {lead}
      {photo ? <img src={`${apiurl}${photo}`} alt="" /> : <span className="ord-nophoto" />}
      <div className="ord-item-info">
        <h3>{item?.product_name || item?.item?.product}</h3>
        <p>
          {color && `${color} · `}
          {item?.item?.type === "dress" && item?.item?.size != null && `Size ${item.item.size} · `}
          Qty {item?.quantity}
        </p>
        <strong>₹{item?.price ?? item?.total_price}</strong>
      </div>
      {children}
    </>
  );
};

export const Address = ({ address }) => (
  <>
    <h2>Delivery address</h2>
    <p>
      {address?.address}
      <br />
      {address?.city} {address?.pincode}
      {address?.state && `, ${address.state}`}
    </p>
  </>
);

export const ReviewModal = ({ productId, onClose, onSaved, apiurl, access_token }) => {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);

  const submit = () => {
    const formData = new FormData();
    formData.append("id", productId);
    formData.append("review", text);
    formData.append("rating", rating);
    files.forEach((file) => formData.append("images", file.originFileObj));

    fetch(`${apiurl}/reviews/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${access_token}` },
      body: formData,
    })
      .then((res) => res.json())
      .then((data) => {
        onClose();
        onSaved();
        message.success(data.message);
      })
      .catch((err) => {
        console.error("Error submitting review:", err);
        message.error("Failed to submit review. Please try again.");
      });
  };

  return (
    <Modal open={productId !== null} onCancel={onClose} onOk={submit} title="Add your review">
      <Rate value={rating} onChange={setRating} />
      <Input.TextArea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write your review here..."
        aria-label="Your review"
        rows={4}
        style={{ margin: "12px 0" }}
      />
      <Upload
        beforeUpload={() => false}
        onChange={(info) => setFiles(info.fileList.slice(-5))}
        fileList={files}
        listType="picture"
        multiple
        maxCount={5}
      >
        <Button icon={<UploadOutlined />}>Upload images</Button>
      </Upload>
    </Modal>
  );
};
