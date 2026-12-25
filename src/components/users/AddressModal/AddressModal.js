import React from "react";
import { Modal, Form, Input, Select } from "antd";
import "./AddressModal.css";

const required = (message) => [{ required: true, message }];

const checkPhone = (_, value) =>
  !value || value.length !== 10
    ? Promise.reject("Phone number must be exactly 10 digits!")
    : Promise.resolve();

// add/edit address popup, shared by the cart and the profile; saving stays with the caller
const AddressModal = ({ form, isEdit, open, onOk, onCancel, confirmLoading }) => (
  <Modal
    className="addr-modal"
    title={isEdit ? "Edit address" : "Add a new address"}
    open={open}
    onOk={onOk}
    onCancel={onCancel}
    confirmLoading={confirmLoading}
    okText="Save address"
    centered
  >
    <Form form={form} layout="vertical" requiredMark={false} initialValues={{ country_no: "+91" }}>
      <Form.Item name="address" label="Address" rules={required("Please input the address!")}>
        <Input.TextArea autoSize={{ minRows: 2, maxRows: 4 }} placeholder="House number, street, area" autoComplete="street-address" />
      </Form.Item>
      <div className="addr-row">
        <Form.Item name="city" label="City" rules={required("Please input the city!")}>
          <Input autoComplete="address-level2" />
        </Form.Item>
        <Form.Item name="state" label="State" rules={required("Please input the state!")}>
          <Input autoComplete="address-level1" />
        </Form.Item>
      </div>
      <Form.Item name="pincode" label="Pincode" rules={required("Please input the pincode!")}>
        <Input inputMode="numeric" autoComplete="postal-code" />
      </Form.Item>
      <div className="addr-row addr-phone">
        <Form.Item name="country_no" label="Code" rules={required("Please select your country code!")}>
          <Select options={[{ value: "+91", label: "+91" }]} />
        </Form.Item>
        <Form.Item
          name="phone_no"
          label="Phone number"
          rules={[...required("Please input your phone number!"), { validator: checkPhone }]}
        >
          <Input inputMode="numeric" autoComplete="tel-national" placeholder="10 digit mobile number" />
        </Form.Item>
      </div>
    </Form>
  </Modal>
);

export default AddressModal;
