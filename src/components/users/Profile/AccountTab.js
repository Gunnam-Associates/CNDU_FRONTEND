import React, { useState, useEffect } from "react";
import { Form, Input, Button, Modal, message } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserDetails, updateUserProfile } from "../../../store/userInfoSlice";
import "../AddressModal/AddressModal.css"; // same popup look as the address form

const AccountTab = () => {
  const { apiurl, access_token } = useSelector((state) => state.auth);
  const { user, updateprofileloading } = useSelector((state) => state.user);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUserDetails({ apiurl, access_token }));
  }, [apiurl, access_token, dispatch]);

  const handleSave = async (values) => {
    try {
      await dispatch(updateUserProfile({ apiurl, access_token, data: values })).unwrap();
      dispatch(fetchUserDetails({ apiurl, access_token }));
      setIsModalVisible(false);
    } catch (error) {
      // keep the popup open so what was typed is not lost
      message.error("Could not save your details. Please try again later.");
    }
  };

  return (
    <div className="account-tab">
      <div className="account-card">
        <span className="account-avatar" aria-hidden="true">
          {user?.username?.charAt(0).toUpperCase()}
        </span>
        <h2>{user?.username}</h2>
        <p>{user?.phone_number}</p>
        <p>{user?.email}</p>
        <Button type="primary" onClick={() => setIsModalVisible(true)}>
          Edit details
        </Button>
      </div>

      <Modal
        className="addr-modal"
        title="Edit details"
        open={isModalVisible}
        onOk={() => form.submit()}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={updateprofileloading}
        okText="Save"
        destroyOnClose
        centered
      >
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={{
            username: user?.username || "",
            phone_number: user?.phone_number || "",
            email: user?.email || "",
          }}
          onFinish={handleSave}
        >
          <Form.Item label="Name" name="username">
            <Input autoComplete="name" />
          </Form.Item>
          <Form.Item label="Phone number" name="phone_number">
            <Input inputMode="tel" autoComplete="tel" />
          </Form.Item>
          <Form.Item label="Email" name="email">
            <Input type="email" autoComplete="email" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AccountTab;
