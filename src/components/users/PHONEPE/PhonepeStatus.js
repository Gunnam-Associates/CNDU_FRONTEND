import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../../Loader/Loader";
import { Button, Card, Spin } from "antd";
import { CheckCircleFilled, CloseCircleFilled, SyncOutlined } from "@ant-design/icons";
import "./Phonepay.css";

const PhonepeStatus = () => {
  const { marchant_trx_id } = useParams();
  const Navigate = useNavigate();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const [data, SetData] = useState(null);
  const [loading, SetLoading] = useState(false);

  const [errors, setErrors] = useState([
    "BAD_REQUEST",
    "AUTHORIZATION_FAILED",
    "PAYMENT_ERROR",
    "TRANSACTION_NOT_FOUND",
    "PAYMENT_DECLINED",
    "TIMED_OUT",
  ]);

  console.log("API URL:", apiurl);
  console.log("Access Token:", access_token);
  console.log("Marchant Transaction ID:", marchant_trx_id);

  useEffect(() => {
    let isMounted = true;
    let pollTimer = null;
    let attempts = 0;
    const maxAttempts = 15;

    const pollStatus = async (showSpinner) => {
      try {
        if (showSpinner) SetLoading(true);
        const response = await fetch(`${apiurl}/payment/status/check/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${access_token}`,
          },
          body: JSON.stringify({
            marchant_trx_id,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to fetch payment status");
        }
        const resData = await response.json();
        if (!isMounted) return;
        SetData(resData);
        SetLoading(false);

        const code = resData?.payment_record?.code;
        const isTerminal = code === "PAYMENT_SUCCESS" || errors.includes(code);
        if (!isTerminal && attempts < maxAttempts) {
          attempts += 1;
          pollTimer = setTimeout(() => pollStatus(false), 4000);
        }
      } catch (error) {
        if (isMounted) SetLoading(false);
        console.error("Error fetching payment status:", error);
      }
    };

    pollStatus(true);

    return () => {
      isMounted = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [marchant_trx_id]);

  if (loading) {
    return (
      <div className="status-page-container">
        <div className="status-card-premium">
          <SyncOutlined spin className="status-icon-processing" />
          <h2 className="status-title">Processing Payment</h2>
          <p className="status-subtitle">
            Please wait while we confirm your payment securely. Do not close or refresh this tab.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="status-page-container">
        {data?.payment_record?.code === "PAYMENT_SUCCESS" ? (
          <div className="status-card-premium">
            <CheckCircleFilled className="status-icon-success" />
            <h2 className="status-title">Payment Successful!</h2>
            <p className="status-subtitle">
              Thank you for your purchase. Your order has been successfully placed.
            </p>
            <Button className="status-action-btn" onClick={() => Navigate("/profile?tab=Orders")}>
              View Orders
            </Button>
          </div>
        ) : errors.includes(data?.payment_record?.code) ? (
          <div className="status-card-premium">
            <CloseCircleFilled className="status-icon-failure" />
            <h2 className="status-title">Payment Failed</h2>
            <p className="status-subtitle">
              Unfortunately, your payment could not be processed. Please try again or use a different payment method.
            </p>
            <Button className="status-action-btn" onClick={() => Navigate("/cart")}>
              Return to Cart
            </Button>
          </div>
        ) : (
          <div className="status-card-premium">
            <SyncOutlined spin className="status-icon-processing" style={{ color: "#faad14" }} />
            <h2 className="status-title">Payment Pending</h2>
            <p className="status-subtitle">
              Your payment is still being processed or could not be verified immediately. Please check your orders page later.
            </p>
            <Button className="status-action-btn" onClick={() => Navigate("/profile?tab=Orders")}>
              Go to Orders
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default PhonepeStatus;
