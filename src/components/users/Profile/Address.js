import React, { useEffect, useState } from "react";
import { Form, Button, Popconfirm, message } from "antd";
import AddressModal from "../AddressModal/AddressModal";
import {
  addUserAddress,
  fetchUserAddress,
  updateUserAddress,
  deleteUserAddress,
} from "../../../store/userAdressSlice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { EditOutlined, DeleteOutlined } from "@ant-design/icons"; // Importing icons

const Address = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentAddressId, setCurrentAddressId] = useState(null);
  const [form] = Form.useForm();
  const dispatch = useDispatch();
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { addresses } = useSelector((state) => state.address);
  const Navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchUserAddress({ apiurl, access_token }));
  }, []);


  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const addressData = values;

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

  const handleDelete = async (id) => {
    try {
      await dispatch(deleteUserAddress({ apiurl, access_token, id })).unwrap();
      dispatch(fetchUserAddress({ apiurl, access_token }));
      message.success("Address deleted successfully");
    } catch (error) {
      message.error("Failed to delete address");
    }
  };

  return (
    <div className="user_address_container">
      <h2>My addresses</h2>
      {addresses?.data && addresses.data.length > 0 ? (
        <div className="user_address_list">
          {addresses.data.map((item) => (
            <div className="user_address_item" key={item.id}>
              <div className="user_address_details">
                <p>
                  <strong>Address:</strong> {item.address}
                </p>
                <p>
                  <strong>City:</strong> {item.city}
                </p>
                <p>
                  <strong>State:</strong> {item.state}
                </p>
                <p>
                  <strong>Pincode:</strong> {item.pincode}
                </p>
                {item?.phone_no ? (
                  <p>
                    <strong>Number:</strong> {item?.phone_no}
                  </p>
                ) : (
                  ""
                )}
              </div>
              <div className="user_address_actions">
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  aria-label="Edit address"
                  onClick={() => handleEdit(item)}
                ></Button>
                <Popconfirm
                  title="Are you sure you want to delete this address?"
                  onConfirm={() => handleDelete(item.id)}
                  okText="Yes"
                  cancelText="No"
                >
                  <Button type="link" icon={<DeleteOutlined />} danger aria-label="Delete address"></Button>
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="user_address_empty">No addresses available.</p>
      )}

      <AddressModal
        form={form}
        isEdit={isEdit}
        open={isModalVisible}
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
      />
      {/* Add Address Button at the Bottom */}
      <Button
        type="primary"
        className="user_address_add_button"
        onClick={() => {
          setIsModalVisible(true);
          setIsEdit(false);
          form.resetFields();
        }}
      >
        Add New Address
      </Button>
    </div>
  );
};

export default Address;
