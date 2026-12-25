import React from "react";
import { Form, Input, Button, message } from "antd";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AuthLayout from "../Authentication/AuthLayout";
import { forgotPassword } from "../../store/password/passwordSlice";

const ForgotPassword = () => {
	const dispatch = useDispatch();
	const [form] = Form.useForm();
	const { loading } = useSelector((state) => state.password);

	// Toast from the submit result: the slice keeps old messages between screens.
	const onFinish = async ({ phone_number }) => {
		try {
			await dispatch(forgotPassword(phone_number)).unwrap();
			message.success("Please check your mail");
			form.resetFields();
		} catch (error) {
			message.error(error);
		}
	};

	return (
		<AuthLayout
			title="Forgot password?"
			subtitle="Enter your phone number to get a reset link"
			footer={<>Remembered it? <Link to="/login">Log in</Link></>}
		>
			<Form form={form} name="forgot" layout="vertical" requiredMark={false} onFinish={onFinish}>
				<Form.Item
					name="phone_number"
					label="Phone number"
					rules={[
						{ required: true, message: "Please input your 10 digit mobile number!" },
						{ pattern: /^\d{10}$/, message: "Please input valid 10 digit mobile number!" },
					]}
				>
					<Input type="tel" autoComplete="tel-national" />
				</Form.Item>
				<Form.Item>
					<Button type="primary" htmlType="submit" loading={loading} disabled={loading}>
						Send reset link
					</Button>
				</Form.Item>
			</Form>
		</AuthLayout>
	);
};

export default ForgotPassword;
