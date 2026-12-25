import React, { useEffect, useState, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import {
  fetchCartItems,
  removeCartItem,
  updateQuantity,
} from "../../../store/cartSlice";

import { placeOrder } from "../../../store/orderSlice";
import { InputNumber, Form, message, Modal, Button, Tooltip } from "antd";
import "antd/dist/reset.css";

import { LoadingOutlined } from "@ant-design/icons";
import "../PHONEPE/Phonepay.css";
import "./Cart.css";
import {
  fetchUserAddress,
  updateUserAddress,
  addUserAddress,
} from "../../../store/userAdressSlice";
import { createOrder } from "../../../store/paymentSlice";

import { LoaderOverlay } from "../../Loader/Loader";
import { fetchUserDetails } from "../../../store/userInfoSlice";
import emptycartimg from "./emptycart.png";
import Sale from "./Sale";
import CouponInput from "./CouponInput";
import AddressModal from "../AddressModal/AddressModal";
import { resetCoupon, hydrateCouponFromCart } from "../../../store/couponSlice";
import { asList } from "../../utils/asList";

const Cart = () => {
  const dispatch = useDispatch();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { items, cartloading, carterror } = useSelector((state) => state.cart);
  const { appliedCoupon, discountAmount } = useSelector((state) => state.coupon);

  const { user, userdatasloading } = useSelector((state) => state.user);

  const Navigate = useNavigate();
  const lastSyncedCouponCode = useRef(null); // Tracks the last coupon code that was officially in the backend cart
  const [currentStep, setCurrentStep] = useState(0);
  const [deliveryOption, setDeliveryOption] = useState("Home");

  const [cartData, setCartData] = useState([]);

  const [isPincode, SetIsPincode] = useState(false);

  const [pincode, setPincode] = useState("");

  const [cartItems, setCartItems] = useState([]);
  const [prebookingModel, setPrebookingModel] = useState(false);
  const [noStockModel, setNoStockModel] = useState(false);
  const [reduceStockModel, setReduceStockModel] = useState(false);

  const [preBookingItemNames, setPrebookingItemNames] = useState([]);

  const [prebookingarray, setPrebookingarray] = useState([]);
  const [isPrebooking, setIsPrebooking] = useState(false);
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [storePrebookingItemsIds, setStorePrebookingItemsIds] = useState([]);
  const [outofStockArray, setOutofStockArray] = useState([]);
  const [reduceStockArray, setReduceStockArray] = useState([]);
  // const [amount, setAmount] = useState("");
  // const [redirectUrl, setRedirectUrl] = useState('');
  // const [error, setError] = useState("");

  const [pincodeDetails, setPincodeDetails] = useState(null);

  const [deliveryCharge, setDeliveryCharge] = useState(null);

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [discount, setDiscount] = useState(false);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentAddressId, setCurrentAddressId] = useState(null);
  const [form] = Form.useForm();
  const [emptycart, SetemptyCart] = useState(true);
  // const [razorpapyLoading, setRazorpayLoading] = useState(false);
  const [Updatingloading, setupdatingloading] = useState(false);

  const [addressPhoneNumber, setAddressPhoneNumber] = useState("");
  // const [merchantUserId, setMerchantUserId] = useState("");
  // const [mobileNumber, setMobileNumber] = useState("");
  const [phonepeUrlLoading, setPhonepeUrlLoading] = useState(false);

  const { placingorderloading } = useSelector((state) => state.orders);

  const { addresses, addressloading, addresserror } = useSelector(
    (state) => state.address
  );
  const [adressLoading, setAdressLoading] = useState(false);

  console.log("addresses", addresses?.data);
  useEffect(() => {
    dispatch(fetchUserAddress({ apiurl, access_token }));
    dispatch(fetchCartItems({ apiurl, access_token }));
    dispatch(fetchUserDetails({ apiurl, access_token }));
  }, [access_token]); // Removed appliedCoupon to avoid infinite loop

  useEffect(() => {
    setCartItems(asList(items?.items).filter((row) => row.item)); // skip rows with no product // missing until the cart loads, or if loading fails
    if (items.total_price !== items.discounted_total_price) {
      setDiscount(true);
    }
    // 🔄 Sync coupon state from cart response (Only if out of sync)
    if (items.id) {
       const cartCoupons = items.applied_coupons || [];
       const cartCode = cartCoupons.length > 0 ? cartCoupons[cartCoupons.length - 1].code : null;
       const reduxCode = appliedCoupon?.code || null;
       
       if (cartCode !== reduxCode) {
          dispatch(hydrateCouponFromCart(items));
       }
    }
  }, [items]); // removed appliedCoupon to avoid circular dependency

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const addressData = values;
      setAdressLoading(true); // Show spinner

      if (isEdit) {
        await dispatch(
          updateUserAddress({
            apiurl,
            access_token,
            addressData,
            id: currentAddressId,
          })
        ).unwrap();
      } else {
        await dispatch(
          addUserAddress({ apiurl, access_token, addressData })
        ).unwrap();
      }

      dispatch(fetchUserAddress({ apiurl, access_token }));
      setIsModalVisible(false);
      setIsEdit(false);
      form.resetFields();
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setAdressLoading(false); // Hide spinner
    }
  };

  const handleEdit = (address) => {
    setIsModalVisible(true);
    setIsEdit(true);
    setCurrentAddressId(address.id);
    form.setFieldsValue({
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country_no: address.country_no,
      phone_no: address.phone_no,
    });
  };

  const fetchPincodeDetails = async (pincode) => {
    setPincodeLoading(true);
    try {
      setPincodeLoading(true);
      const response = await fetch(
        `${apiurl}/pincode/${pincode}/`
      );
      const data = await response.json();

      if (!response.ok || !data || data[0].Status !== "Success") {
        message.error("I think pincode in address may wrong please check it");
      } else {
        setPincodeDetails(data[0]);
        if (data[0].Status === "Success") {
          SetIsPincode(true);
          if (currentStep == 1) {
            next();
          }
        }
        message.success("Pincode details fetched successfully.");
      }
    } catch (err) {
      message.error("Failed to fetch Pincode Details. Please try again.");
    } finally {
      setPincodeLoading(false);
    }
  };

  useEffect(() => {
    if (isPincode) {
      if (pincodeDetails) {
        const state = pincodeDetails?.PostOffice?.[0]?.State?.replace(
          /\s+/g,
          ""
        )?.toLowerCase();
        const price = Number(items?.discounted_total_price);

        if (price <= 5000) {
          if (pincode == 523357) {
            setDeliveryCharge(100);
          } else if (pincode >= 500001 && pincode <= 500099) {
            setDeliveryCharge(80);
          } else if (["andhrapradesh", "telangana"].includes(state)) {
            setDeliveryCharge(100);
          } else {
            setDeliveryCharge(120);
          }
        } else if (price > 5000 && price <= 10000) {
          if (pincode >= 500001 && pincode <= 500099) {
            setDeliveryCharge(160);
          } else if (["andhrapradesh", "telangana"].includes(state)) {
            setDeliveryCharge(200);
          } else {
            setDeliveryCharge(240);
          }
        } else if (price > 10000) {
          if (pincode >= 500001 && pincode <= 500099) {
            setDeliveryCharge(240);
          } else if (["andhrapradesh", "telangana"].includes(state)) {
            setDeliveryCharge(300);
          } else {
            setDeliveryCharge(360);
          }
        }
      }
    }
  }, [isPincode, items, pincodeDetails, pincode]);

  // 🔄 Reactive Coupon Watcher: Sync frontend if backend removes invalid coupon
  useEffect(() => {
    if (!items?.id) return;

    const reduxCode = appliedCoupon?.code || null;
    const appliedCoupons = items.applied_coupons || [];
    
    // Check if the current redux coupon exists in the backend's applied list
    const isSynced = reduxCode ? appliedCoupons.some(c => c.code === reduxCode) : true;

    if (!isSynced && !cartloading) {
      // ❌ Mismatch: Redux has it, but Cart doesn't.
      // ONLY trigger removal if it was genuinely synced before.
      if (lastSyncedCouponCode.current === reduxCode) {
        dispatch(resetCoupon());
        if (items?.items?.length > 0) {
          message.warning("Coupon removed: Cart requirements no longer met.");
        }
        lastSyncedCouponCode.current = null;
      }
    } else if (reduxCode && isSynced) {
      // ✅ Backend and Frontend are in sync
      lastSyncedCouponCode.current = reduxCode;
    } else if (!reduxCode) {
      // Clear tracker if no coupon applied
      lastSyncedCouponCode.current = null;
    }
  }, [items, cartloading, dispatch]); // removed appliedCoupon to avoid loop
  

  const handleQuantityChange = (id, value, productType, totalitem) => {
    if (Number(totalitem?.product?.stock_quantity) >= Number(value)) {
      let min = 1;
      let step = 1;

      if (productType === "fabric") {
        min = 0.5;
        step = 0.5;
      } else if (productType === "product") {
        min = 1;
        step = 1;
      }
      const validValue = value >= min ? Math.round(value / step) * step : min;

      const prevValue = cartData.find((row) => row.key === id)?.quantity || 0;

      const isIncreasing = validValue > prevValue;
      const ChangeInIncrease = validValue - prevValue;
      const isDecreasing = validValue < prevValue;
      const ChangeInDecrease = prevValue - validValue;

      if (isIncreasing) {
        let updatedQuantity = !totalitem?.product?.zero_p
          ? Math.floor(ChangeInIncrease)
          : ChangeInIncrease;

        const updateObj = {
          cart_item_id: id,
          quantity: updatedQuantity,
        };

        dispatch(updateQuantity({ apiurl, access_token, updateObj }))
          .unwrap()
          .then(() => {
            setupdatingloading(true);
            dispatch(fetchCartItems({ apiurl, access_token }))
              .unwrap()
              .then(() => {
                setupdatingloading(false);
              });
          });
      } else if (isDecreasing) {
        let updatedQuantity = !totalitem?.product?.zero_p
          ? Math.floor(ChangeInDecrease)
          : ChangeInDecrease;

        const updateObj = {
          cart_item_id: id,
          quantity: -updatedQuantity,
        };

        dispatch(updateQuantity({ apiurl, access_token, updateObj }))
          .unwrap()
          .then(() => {
            setupdatingloading(true);
            dispatch(fetchCartItems({ apiurl, access_token }))
              .unwrap()
              .then(() => {
                setupdatingloading(false);
              });
          });
      }

      setCartData((prevData) =>
        prevData.map((row) =>
          row.key === id ? { ...row, quantity: validValue } : row
        )
      );
    } else if (totalitem.product?.pre_book_eligible) {
      if (Number(totalitem.product?.pre_book_quantity) >= value) {
        let min = 1;
        let step = 1;

        if (productType === "fabric") {
          min = 0.5;
          step = 0.5;
        } else if (productType === "product") {
          min = 1;
          step = 1;
        }
        const validValue = value >= min ? Math.round(value / step) * step : min;

        const prevValue = cartData.find((row) => row.key === id)?.quantity || 0;

        const isIncreasing = validValue > prevValue;
        const ChangeInIncrease = validValue - prevValue;
        const isDecreasing = validValue < prevValue;
        const ChangeInDecrease = prevValue - validValue;

        if (isIncreasing) {
          let updatedQuantity = !totalitem?.product?.zero_p
            ? Math.floor(ChangeInIncrease)
            : ChangeInIncrease;

          const updateObj = {
            cart_item_id: id,
            quantity: updatedQuantity,
          };

          dispatch(updateQuantity({ apiurl, access_token, updateObj }))
            .unwrap()
            .then(() => {
              setupdatingloading(true);
              dispatch(fetchCartItems({ apiurl, access_token }))
                .unwrap()
                .then(() => {
                  setupdatingloading(false);
                });
            });
        } else if (isDecreasing) {
          let updatedQuantity = !totalitem?.product?.zero_p
            ? Math.floor(ChangeInDecrease)
            : ChangeInDecrease;

          const updateObj = {
            cart_item_id: id,
            quantity: -updatedQuantity,
          };
          dispatch(updateQuantity({ apiurl, access_token, updateObj }))
            .unwrap()
            .then(() => {
              setupdatingloading(true);
              dispatch(fetchCartItems({ apiurl, access_token }))
                .unwrap()
                .then(() => {
                  setupdatingloading(false);
                });
            });
        }

        setCartData((prevData) =>
          prevData.map((row) =>
            row.key === id ? { ...row, quantity: validValue } : row
          )
        );
      } else {
        const str = `${value} quantity exceeds the available stock. 
        Pre-booking stock: ${Number(totalitem.product?.pre_book_quantity)}, 
        Current stock: ${totalitem.product?.stock_quantity}.`;
        message.info(str);
      }
    } else {
      if (Number(totalitem?.product?.stock_quantity) <= 0) {
        message.info(" No stock available please remove this item  ");
      } else {
        const str = ` Available stock : ${Number(
          totalitem?.product?.stock_quantity
        )}  stock is exceeded not eligible for pre-book `;
        message.info(str);
      }
    }
  };

  useEffect(() => {
    if (cartItems?.length <= 0) {
      SetemptyCart(true);
    } else {
      SetemptyCart(false);
    }
    const updatedCartData = cartItems?.map((item) => ({
      key: item?.id,
      product: item?.item,
      color: item?.item?.color?.name,
      price: item?.item?.price,
      quantity: item?.quantity,
    }));
    setCartData(updatedCartData);
  }, [dispatch, cartItems]);

  useEffect(() => {
    if (cartItems?.length >= 0) {
      const updatedPrebookingArray = [];

      cartItems.forEach((item) => {
        const totalItem = item;
        const quantityNeeded = item.quantity;
        const itemId = item.id;

        if (Number(totalItem?.item?.stock_quantity) <= 0) {
          if (!totalItem?.item?.pre_book_eligible) {
            if (!outofStockArray.some((item) => item.id === itemId)) {
              outofStockArray.push(totalItem);
            }
          } else {
            if (Number(totalItem?.item?.pre_book_quantity) <= 0) {
              if (!outofStockArray.some((item) => item.id === itemId)) {
                outofStockArray.push(totalItem);
              }
            } else if (
              Number(totalItem?.item?.pre_book_quantity) >=
              Number(quantityNeeded)
            ) {
              const newItem = {
                id: itemId,
                itemname: totalItem.item.product,
                stock: Number(totalItem.item.stock_quantity),
                pre_book_quantity: totalItem?.item?.pre_book_quantity,
                pre_book_eligible: totalItem?.item?.pre_book_eligible,
                Totalstockneed: Number(quantityNeeded),
              };
              updatedPrebookingArray.push(newItem);
            } else {
              if (!reduceStockArray.some((item) => item.id === itemId)) {
                reduceStockArray.push(item);
              }
            }
          }
        } else if (
          Number(totalItem?.item?.stock_quantity) >= Number(quantityNeeded)
        ) {
        } else {
          if (totalItem?.item?.pre_book_eligible) {
            if (
              Number(totalItem?.item?.pre_book_quantity) >=
              Number(quantityNeeded)
            ) {
              const newItem = {
                id: itemId,
                itemname: totalItem.item.product,
                stock: Number(totalItem.item.stock_quantity),
                pre_book_quantity: totalItem?.item?.pre_book_quantity,
                pre_book_eligible: totalItem?.item?.pre_book_eligible,
                Totalstockneed: Number(quantityNeeded),
              };
              updatedPrebookingArray.push(newItem);
            } else if (Number(totalItem?.item?.pre_book_quantity) <= 0) {
              if (!reduceStockArray.some((item) => item.id === itemId)) {
                reduceStockArray.push(item);
              }
            } else {
              if (!reduceStockArray.some((item) => item.id === itemId)) {
                reduceStockArray.push(item);
              }
            }
          } else {
            if (!reduceStockArray.some((item) => item.id === itemId)) {
              reduceStockArray.push(item);
            }
          }
        }
      });

      setPrebookingarray((prev) => {
        if (JSON.stringify(prev) !== JSON.stringify(updatedPrebookingArray)) {
          return updatedPrebookingArray;
        }
        return prev;
      });
    }

    setPrebookingItemNames([]);
    setIsPrebooking(false);
  }, [cartItems]);

  const handleRemoveNoStockItems = () => {
    Promise.all(
      outofStockArray.map((obj) => {
        const itemId = { cart_item_id: obj.id };
        return dispatch(removeCartItem({ apiurl, access_token, itemId }))
          .unwrap()
          .then(() => {
            setCartData((prevData) =>
              prevData.filter((row) => row.key !== obj.key)
            );
            setupdatingloading(true);
            return dispatch(fetchCartItems({ apiurl, access_token })).unwrap();
          });
      })
    )
      .then(() => {
        setupdatingloading(false);
        setOutofStockArray([]);
      })
      .catch((error) => {
        console.error("Error while removing out-of-stock items:", error);
      });

    setNoStockModel(false);
  };

  const handleReducingProducts = () => {
    reduceStockArray.forEach((obj) => {
      if (
        obj?.item?.stock_quantity !== undefined &&
        obj?.quantity !== undefined
      ) {
        const stockQuantity = parseFloat(obj.item.stock_quantity);
        const requestedQuantity = parseFloat(obj.quantity);

        if (stockQuantity <= 0) {
          if (!obj?.item?.pre_book_eligible) {
            const str = `Remove this product: ${obj?.item?.product}`;
            message.info(str);
          } else {
            const reduce =
              requestedQuantity - parseFloat(obj?.item?.pre_book_quantity || 0);
            handleDecrease(obj.id, reduce);
          }
        } else {
          const reduce = requestedQuantity - stockQuantity;
          handleDecrease(obj.id, reduce);
        }
      } else {
        console.warn("Invalid object format:", obj);
      }
    });

    setReduceStockModel(false);
    setReduceStockArray([]);
  };

  const handlePrebooking = () => {
    message.success("We Are proceeding with Pre-Booking quantity");
    setIsPrebooking(true);
    setPrebookingModel(false);
    prebookingarray.map((obj) => {
      storePrebookingItemsIds.push(obj.id);
      preBookingItemNames.push(obj.itemname);
    });
    next();
    setPrebookingarray([]);
  };

  storePrebookingItemsIds.map((obj) => {});
  const handleRemove = (id) => {
    const itemId = { cart_item_id: id };
    dispatch(removeCartItem({ apiurl, access_token, itemId }))
      .unwrap()
      .then(() => {
        setCartData((prevData) => prevData.filter((row) => row.key !== id));
        setupdatingloading(true);
        dispatch(fetchCartItems({ apiurl, access_token }))
          .unwrap()
          .then(() => {
            setupdatingloading(false);
          });
      });
  };

  const steps = [
    { title: "Shopping Cart" },
    { title: "Select address" },
    { title: "Checkout Details" },
    { title: "Order Complete" },
  ];

  const next = () =>
    currentStep < steps.length - 1 && setCurrentStep(currentStep + 1);
  const prev = () => currentStep > 0 && setCurrentStep(currentStep - 1);

  const handleIncrease = (id, step, totalitem) => {
    console.log("totalitem", totalitem);
    if (
      Number(totalitem?.product?.stock_quantity) > Number(totalitem?.quantity)
    ) {
      const updateObj = {
        cart_item_id: id,
        quantity: step,
      };

      dispatch(updateQuantity({ apiurl, access_token, updateObj }))
        .unwrap()
        .then(() => {
          setupdatingloading(true);
          dispatch(fetchCartItems({ apiurl, access_token }))
            .unwrap()
            .then(() => {
              setupdatingloading(false);
            });
        });
    } else if (totalitem.product?.pre_book_eligible) {
      if (
        Number(totalitem.product?.pre_book_quantity) >
        Number(totalitem?.quantity)
      ) {
        const updateObj = {
          cart_item_id: id,
          quantity: step,
        };

        dispatch(updateQuantity({ apiurl, access_token, updateObj }))
          .unwrap()
          .then(() => {
            setupdatingloading(true);
            dispatch(fetchCartItems({ apiurl, access_token }))
              .unwrap()
              .then(() => {
                setupdatingloading(false);
              });
          });
      } else {
        const str = `${
          Number(totalitem?.quantity) + 1
        } quantity not with in pre booking stock : ${Number(
          totalitem.product?.pre_book_quantity
        )}   , Current stock ${Number(totalitem.product?.stock_quantity)} `;
        message.info(str);
      }
    } else {
      if (Number(totalitem?.product?.stock_quantity) <= 0) {
        message.info(" No stock available please remove this item  ");
      } else {
        message.info(" stock is exceeded not eligible for pre-book ");
      }
    }
  };

  const handleDecrease = (id, step) => {
    const updateObj = {
      cart_item_id: id,
      quantity: -step,
    };
    dispatch(updateQuantity({ apiurl, access_token, updateObj }))
      .unwrap()
      .then(() => {
        setupdatingloading(true);
        dispatch(fetchCartItems({ apiurl, access_token }))
          .unwrap()
          .then(() => {
            setupdatingloading(false);
          });
      });
  };

  const total = items.total_price;

  const busy = cartloading || userdatasloading || !!addresserror || pincodeLoading || Updatingloading || placingorderloading;
  const couponOff = appliedCoupon && discountAmount > 0 ? discountAmount : 0;
  const address = addresses?.data?.find((a) => a.id === selectedAddress);

  const renderItem = (record, editable) => {
    const { product, quantity } = record;
    const isFabric = product.type === "fabric";
    const min = 1;
    const step = isFabric && product.zero_p ? 0.5 : 1;
    const discounted = Number(product.discount_price) < Number(product.price);
    const image = product.images?.[0]?.image;
    let updatedValue = quantity;
    const commit = () =>
      handleQuantityChange(record.key, updatedValue, product.type, record);

    return (
      <li key={record.key} className="crt-item">
        {image ? <img src={`${apiurl}${image}`} alt="" /> : <span className="crt-nophoto" />}
        <div className="crt-info">
          <h3>{product.product}</h3>
          <p>
            {record.color}
            {product.size ? ` · Size ${product.size}` : ""}
          </p>
          <p>
            {discounted && <s>₹{Number(product.price)}</s>} ₹
            {Number(discounted ? product.discount_price : product.price)}
            {isFabric && " per meter"}
          </p>
          {editable ? (
            <div className="crt-controls">
              <div className="crt-qty">
                <button type="button" aria-label="Decrease quantity" onClick={() => handleDecrease(record.key, step)} disabled={quantity <= min}>
                  −
                </button>
                <InputNumber
                  controls={false}
                  min={min}
                  step={step}
                  max={1000}
                  value={quantity}
                  aria-label={`Quantity of ${product.product}`}
                  onChange={(value) => {
                    updatedValue = value;
                  }}
                  onBlur={commit}
                  onPressEnter={commit}
                />
                <button type="button" aria-label="Increase quantity" onClick={() => handleIncrease(record.key, step, record)} disabled={quantity >= 1000}>
                  +
                </button>
              </div>
              {isFabric && <span>meters</span>}
              <button type="button" className="crt-link" onClick={() => handleRemove(record.key)}>
                Remove
              </button>
            </div>
          ) : (
            <p>
              Qty {quantity}
              {isFabric && " meters"}
            </p>
          )}
        </div>
        <strong className="crt-subtotal">₹{quantity * product.discount_price}</strong>
      </li>
    );
  };

  const renderBill = (delivery) => (
    <dl className="crt-bill">
      <div><dt>Total price</dt><dd>₹{total}</dd></div>
      {discount && total - items?.discounted_total_price > 0 && (
        <div className="crt-off"><dt>Discount</dt><dd>- ₹{total - items?.discounted_total_price}</dd></div>
      )}
      {couponOff > 0 && (
        <div className="crt-off"><dt>Coupon ({appliedCoupon.code})</dt><dd>- ₹{couponOff.toFixed(0)}</dd></div>
      )}
      {delivery ? <div><dt>Delivery charges</dt><dd>+ ₹{delivery}</dd></div> : null}
      <div className="crt-total">
        <dt>To pay</dt>
        <dd>
          ₹{couponOff || delivery
            ? Math.max(0, (items?.discounted_total_price || 0) - couponOff + (delivery || 0)).toFixed(0)
            : items?.discounted_total_price}
        </dd>
      </div>
    </dl>
  );

  const showError = () => {
    const msg = message.error("Error in payment please try again.");
    setTimeout(() => {
      msg();
    }, 3000);
  };

  const SelectAddress = (id) => {
    setSelectedAddress(id);
  };

  const handleShipping = () => {
    // console.log("clicking this function ");

    if (selectedAddress) {
      const matchedAddress = addresses?.data?.find(
        (address) => address.id === selectedAddress
      );

      if (matchedAddress?.phone_no) {
        setAddressPhoneNumber(matchedAddress?.phone_no);
        if (matchedAddress?.pincode) {
          setPincode(matchedAddress?.pincode);
          fetchPincodeDetails(matchedAddress?.pincode);
        }
      } else {
        message.error("Phone number is missing. Please update the address.");
      }
    }
  };

  const ProceedToCheckOut = () => {
    if (outofStockArray?.length > 0) {
      setNoStockModel(true);
    } else if (reduceStockArray?.length > 0) {
      setReduceStockModel(true);
    } else {
      setNoStockModel(false);
      if (prebookingarray?.length > 0) {
        setPrebookingModel(true);
      } else {
        next();
      }
    }
  };

  // add this to the testing order ProceedToCheckOut

  const handleTestingOrder = async () => {
    const productcolorIds = items?.items?.map((item) => item?.item?.id);

    console.log("storePrebookingItemsIds", storePrebookingItemsIds);
    console.log("prebook array ", prebookingarray);

    const colorIdsQuantity = items?.items?.map((item) => {
      console.log("itemmmm", item);
      const prebookingboolean = storePrebookingItemsIds.includes(item?.id);

      return {
        id: item?.item?.id,
        quantity: item?.quantity,
        prebookstock: item?.item?.pre_book_quantity,
        itemPreBookEligible: item?.item?.pre_book_eligible,
        prebookingboolean: prebookingboolean,
      };
    });

    console.log("itemid and quantity", colorIdsQuantity);

    // const colorIdsQuantity =items?.items?.map(())

    // const colorIdsQuantity = items?.items?.map((item)=>item?.item?.id);
    const description = `price: ${items?.discounted_total_price}, ${items?.items
      ?.map((eachproduct) => {
        console.log("eachproduct", eachproduct);
        return `color: ${eachproduct?.item?.color?.name}, product Name: ${eachproduct?.item?.product}, Type : ${eachproduct?.item?.type}, quantity: ${eachproduct?.quantity}`;
      })
      .join("; ")}`;

    // console.log("description", description);
    // console.log("print", productcolorIds);
    // console.log("isPrebooking", isPrebooking);
    // console.log("selected Address", selectedAddress);
    // console.log("address phone number ", addressPhoneNumber);

    const paymentData = {
      amount: Number(items?.discounted_total_price) - Number(items?.coupon_discount || 0) + Number(deliveryCharge),
      merchantUserId: user?.email,
      mobileNumber: addressPhoneNumber, // here I need to change the address number
      orderDetails: {
        total_discount_price: Number(items?.discounted_total_price) - Number(items?.coupon_discount || 0),
        shipping_address: selectedAddress,
        shipping_charges: deliveryCharge,
        isPrebooking: isPrebooking,
        productcolorIds: productcolorIds,
        colorIdsQuantity: colorIdsQuantity,
        productsDiscription: description, // here i need to store the customer , email also
      },
    };

    const url = `${apiurl}/phonepe/create_order/`;

    try {
      setPhonepeUrlLoading(true);
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access_token}`,
        },
        body: JSON.stringify(paymentData),
      });

      const responseData = await response.json();
      console.log(responseData);

      if (responseData.success) {
        // Keep phonepeUrlLoading true so the overlay stays on screen until the browser navigates away.

        setTimeout(() => {
          window.location.href =
            responseData.data.instrumentResponse.redirectInfo.url;
        }, 800);
      } else {
        setPhonepeUrlLoading(false);
        const msg = responseData.error;
        message.error(`Payment initiation failed: ${msg}`);
      }
    } catch (error) {
      setPhonepeUrlLoading(false);
      console.error("Payment error:", error);
      message.error(
        "Error occurred during payment initiation. Please try again."
      );
    }
  };

  // console.log("user", user);

  return (
    <>
      <main className="crt">
        {busy && <LoaderOverlay />}
        <ol className="crt-steps">
          {steps.slice(0, 3).map((step, index) => (
            <li
              key={step.title}
              className={index <= currentStep ? "on" : ""}
              aria-current={index === currentStep ? "step" : undefined}
            >
              {index + 1}. {step.title}
            </li>
          ))}
        </ol>

        {carterror && !busy && (
          <p className="crt-empty" role="alert">Could not load your cart. Please refresh the page.</p>
        )}

        {currentStep === 0 && !carterror &&
          (emptycart ? (
            <div className="crt-empty" hidden={busy}>
              <img alt="Your cart is empty" src={emptycartimg} />
              <Link className="crt-btn" to="/fabrics">Shop fabrics</Link>
            </div>
          ) : (
            <div className="crt-grid">
              <section className="crt-card">
                <ul>{cartData.map((record) => renderItem(record, true))}</ul>
              </section>
              <aside className="crt-card crt-side">
                <CouponInput apiurl={apiurl} access_token={access_token} />
                {renderBill()}
                <Sale amount={items?.discounted_total_price} />
                <button type="button" className="crt-btn wide" onClick={ProceedToCheckOut}>
                  Proceed to checkout
                </button>
              </aside>
            </div>
          ))}

        {currentStep === 1 && (
          <div className="crt-grid">
            <section>
              <div className="crt-head">
                <h2>Deliver to</h2>
                <button type="button" className="crt-btn outline" onClick={() => setIsModalVisible(true)}>
                  Add address
                </button>
              </div>
              <div className="crt-addresses">
                {addresses?.data?.map((item) => (
                  <div key={item.id} className={`crt-card crt-address ${selectedAddress === item.id ? "picked" : ""}`}>
                    <label>
                      <input
                        type="radio"
                        name="address"
                        checked={selectedAddress === item.id}
                        onChange={() => SelectAddress(item.id)}
                      />
                      <span>
                        <strong>{item.address}</strong>
                        <span>{item.city} {item.pincode}, {item.state}</span>
                        <span>{item.phone_no || <em>Phone number not provided. Add it with Edit.</em>}</span>
                      </span>
                    </label>
                    <button type="button" className="crt-link" onClick={() => handleEdit(item)}>
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </section>
            <aside className="crt-card crt-side">
              {renderBill()}
              <button type="button" className="crt-btn wide" onClick={handleShipping}>Next</button>
              <button type="button" className="crt-link center" onClick={prev}>Previous</button>
            </aside>
          </div>
        )}

        {placingorderloading ? (
          <div className="crt-empty">
            <h2>Please wait, your order is processing</h2>
          </div>
        ) : (
          currentStep === 2 && (
            <div className="crt-grid">
              <section>
                <div className="crt-card">
                  <p>
                    <strong>{isPrebooking ? "Pre-booking estimated delivery:" : "Estimated delivery:"}</strong>{" "}
                    {isPrebooking ? "20-25 days" : "7-10 days"}
                  </p>
                  {deliveryOption === "Home" ? (
                    <p><strong>Delivery address:</strong> {address?.address}</p>
                  ) : (
                    <p><strong>Pickup in store</strong></p>
                  )}
                </div>
                <div className="crt-card">
                  <ul>{cartData.map((record) => renderItem(record, false))}</ul>
                </div>
              </section>
              <aside className="crt-card crt-side">
                <h2>Order summary</h2>
                {renderBill(deliveryCharge)}
                <Sale amount={items?.discounted_total_price} />
                <Tooltip
                  title={phonepeUrlLoading || placingorderloading ? "Your order is being processed" : "Click to place your order"}
                >
                  <button type="button" className="crt-btn wide" onClick={handleTestingOrder}>
                    {phonepeUrlLoading ? "Processing..." : "Place order"}
                  </button>
                </Tooltip>
                <button type="button" className="crt-link center" onClick={prev}>Previous</button>
              </aside>
            </div>
          )
        )}

        {currentStep === 3 && (
          <div className="crt-empty">
            <h2>You have successfully placed the order</h2>
            <button type="button" className="crt-btn" onClick={() => { dispatch(resetCoupon()); Navigate("/profile"); }}>
              Go to profile for orders
            </button>
          </div>
        )}

        {/* one popup for the whole cart; it used to be rendered once per row */}
        <Modal
          title="Pre-booking products"
          destroyOnClose
          onCancel={() => setPrebookingModel(false)}
          open={prebookingModel}
          footer={[
            <Button key="submit" type="primary" style={{ backgroundColor: "#c2255c" }} onClick={handlePrebooking}>
              Pre-book
            </Button>,
          ]}
        >
          {prebookingarray?.length > 0 ? (
            prebookingarray.map((item, index) => (
              <div key={index} className="crt-prebook">
                <p><strong>{item.itemname}</strong></p>
                <p>You have entered: {item.Totalstockneed} pieces</p>
                <p>Current stock available: {item.stock}</p>
                {item.pre_book_eligible && <p>Pre-booking up to: {item.pre_book_quantity}</p>}
                <p>{item.pre_book_eligible ? "Eligible for pre-booking" : "Not eligible for pre-booking"}</p>
                {item.pre_book_eligible && item.Totalstockneed > item.pre_book_quantity + item.stock && (
                  <p className="crt-warn">
                    Shortage for pre-booking:{" "}
                    {item.Totalstockneed > item.pre_book_quantity ? item.Totalstockneed - item.pre_book_quantity : 0}{" "}
                    pieces
                  </p>
                )}
                <p><strong>Note:</strong> Pre-booking orders are delivered within 20-25 days.</p>
              </div>
            ))
          ) : (
            <p>No items available for pre-booking.</p>
          )}
        </Modal>

        <AddressModal
          form={form}
          isEdit={isEdit}
          open={isModalVisible}
          onOk={handleOk}
          onCancel={() => {
            setIsModalVisible(false);
            setIsEdit(false);
            form.resetFields();
          }}
          confirmLoading={adressLoading}
        />

        <Modal
          title={
            <span
              style={{
                textDecoration: "underline",
                textDecorationColor: "#f24c88",
                textUnderlineOffset: "3px",
              }}
            >
              Out OF Stock Products
            </span>
          }
          destroyOnClose
          onCancel={() => setNoStockModel(false)}
          onClose={() => setNoStockModel(false)}
          open={noStockModel}
          footer={[
            <Button
              key="back"
              onClick={handleRemoveNoStockItems}
              style={{ backgroundColor: "red", color: "white" }}
            >
              Remove
            </Button>,
          ]}
        >
          <div>
            We regret to inform you that these products have been purchased by
            other users. Please remove them from your cart. We appreciate your
            understanding!
          </div>
          {outofStockArray?.length > 0 ? (
            outofStockArray.map((obj, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #ccc",
                  padding: "10px",
                  marginTop: "10px",
                }}
              >
                <p>Product Name: {obj?.item?.product}</p>
              </div>
            ))
          ) : (
            <p>No items available for No-Stock.</p>
          )}
        </Modal>

        <Modal
          title={
            <span
              style={{
                textDecoration: "underline",
                textDecorationColor: "#f24c88",
                textUnderlineOffset: "3px",
              }}
            >
              Stock Reduced Products
            </span>
          }
          destroyOnClose
          onCancel={() => setReduceStockModel(false)}
          onClose={() => setReduceStockModel(false)}
          open={reduceStockModel}
          footer={[
            <Button
              key="back"
              onClick={handleReducingProducts}
              style={{ backgroundColor: "red", color: "white" }}
            >
              Reduce
            </Button>,
          ]}
        >
          <div>
            "We’re sorry, these product's stock has been reduced as it was
            purchased by other users. Thank you for your understanding!"
          </div>
          {reduceStockArray?.length > 0 ? (
            reduceStockArray.map((obj, index) => (
              <div key={index}>
                <div
                  key={index}
                  style={{
                    border: "1px solid #ccc",
                    padding: "10px",
                    marginTop: "10px",
                  }}
                >
                  <p style={{ marginBottom: "0px" }}>
                    Product Name: {obj.item.product}
                  </p>
                  <p>Stock: {obj.item.stock_quantity}</p>
                  {obj.item.pre_book_eligible ? (
                    <p>Prebooking upto : {obj.item.pre_book_quantity}</p>
                  ) : (
                    ""
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No items available for No-Stock.</p>
          )}
        </Modal>
      </main>

      {phonepeUrlLoading && (
        <div className="payment-redirect-overlay">
          <div className="payment-redirect-content">
            <LoadingOutlined style={{ fontSize: '72px', color: '#F24C88' }} />
            <h2 className="payment-redirect-title">Initiating Secure Payment</h2>
            <p className="payment-redirect-subtitle">
              Please wait while we redirect you to PhonePe to securely complete your transaction. Do not refresh or close this tab.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;
