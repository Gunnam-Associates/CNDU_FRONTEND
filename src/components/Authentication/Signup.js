// src/components/Signup.js

import React, { useState } from "react";
import { Form, Input, Button, message, Select, Row, Col } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { signup } from "../../store/authSlice";
import { useNavigate, Link } from "react-router-dom";
import Loader from "../Loader/Loader";
import AuthLayout from "./AuthLayout";

const { Option } = Select;

const countryCodes = [
	{ code: "+1", country: "United States" },
	{ code: "+44", country: "United Kingdom" },
	{ code: "+91", country: "India" },
	{ code: "+81", country: "Japan" },
	{ code: "+61", country: "Australia" },
];

const Signup = () => {

	const dispatch = useDispatch(); // Hook to dispatch actions
	const navigate = useNavigate();
	const { loading,  signuperror } = useSelector((state) => state.auth); // Access loading and error from Redux state
	const [form] = Form.useForm();
// console.log(state)


const onFinish = async (values) => {
	// console.log("Form Values:", values);
	try {
			await dispatch(signup(values)).unwrap();
			message.success("Sign up successfully");
			navigate("/login")
	} catch (error) {
			message.error(error.message);
	}
};


	if (loading) {
		return <Loader />;
	}

	return (
		<AuthLayout
			title="Join us"
			subtitle="Create an account to explore our collection of fabrics and clothing."
			footer={<>Already have an account? <Link to="/login">Log in</Link></>}>
					<Form
						form={form}
						name="signup"
						layout="vertical"
						requiredMark={false}
						onFinish={onFinish}
						initialValues={{ remember: true }}>
						<Row gutter={16}>
							<Col xs={24} sm={12}>
								<Form.Item
									name="username"
									label="User name"
									rules={[{ required: true, message: "Please input your username!" }]}>
									<Input />
								</Form.Item>
							</Col>
							<Col xs={24} sm={12}>
								<Form.Item
									name="email"
									label="Email"
									rules={[{ required: true, message: "Please input your email!" },{
										validator: (_, value) => {
											const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
											if (value && !emailPattern.test(value)) {
											return Promise.reject(
												"Email is not valid"
											);
											}
											return Promise.resolve();
										},
									},]}>
									<Input />
								</Form.Item>
							</Col>
						</Row>

						<Form.Item label="Phone number" rules={[{ required: true, message: "Please enter your phone number!" }]}>
							<Row gutter={16}>
								<Col span={7}>
								
									<Form.Item
										name="country_code"
										rules={[{ required: true, message: "Please select your country code!" }]}
										style={{ margin: 0 }}>
										<Select placeholder="Code" aria-label="Country code">
											{countryCodes.map(({ code }) => (
												<Option key={code} value={code}>
													{code}
												</Option>
											))}
										</Select>
									</Form.Item>

								</Col>
								<Col span={17}>
									<Form.Item
										name="phone_number"
										rules={[{ required: true, message: "Please input your phone number!" }, {
											validator: (_, value) => {
												if (!value || value.length !== 10) {
													return Promise.reject("Phone number must be exactly 10 digits!");
												}
												return Promise.resolve();
											},
										},]}
										style={{ margin: 0 }}>

										<Input type="tel" autoComplete="tel-national" aria-label="Phone number" />
									</Form.Item>
								</Col>
							</Row>
						</Form.Item>

						<Row gutter={16}>
							<Col xs={24} sm={12}>
								<Form.Item
									name="password"
									label="Password"
									rules={[{ required: true, message: "Please input your password!" }]}>
									<Input.Password autoComplete="new-password" />
								</Form.Item>
							</Col>
							<Col xs={24} sm={12}>
								<Form.Item
									name="cpassword"
									label="Confirm password"
									dependencies={["password"]}
									hasFeedback
									rules={[
										{ required: true, message: "Please confirm your password!" },
										({ getFieldValue }) => ({
											validator(_, value) {
												if (!value || getFieldValue("password") === value) {
													return Promise.resolve();
												}
												return Promise.reject(new Error("The two passwords that you entered do not match!"));
											},
										}),
									]}>
									<Input.Password autoComplete="new-password" />
								</Form.Item>
							</Col>
						</Row>

						<Form.Item>
							<Button
								type="primary"
								htmlType="submit"
								loading={loading}>
								Sign up
							</Button>
						</Form.Item>
					</Form>
		</AuthLayout>
	);
};

export default Signup;
