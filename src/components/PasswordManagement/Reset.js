import React from "react";
import { Form, Input, Button, message } from "antd";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AuthLayout from "../Authentication/AuthLayout";
import { resetPassword } from "../../store/password/passwordSlice";

const Reset = () => {
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const { uidb64, token } = useParams();
	const { loading } = useSelector((state) => state.password);

	const onFinish = async ({ password }) => {
		try {
			await dispatch(resetPassword({ uidb64, token, password })).unwrap();
			navigate("/login");
		} catch (error) {
			message.error(error);
		}
	};

	return (
		<AuthLayout
			title="Reset password"
			subtitle="Choose a new password for your account"
			footer={<>Back to <Link to="/login">Log in</Link></>}
		>
			<Form name="reset" layout="vertical" requiredMark={false} onFinish={onFinish}>
				<Form.Item
					name="password"
					label="New password"
					rules={[{ required: true, message: "Please input your password!" }]}
				>
					<Input.Password autoComplete="new-password" />
				</Form.Item>
				<Form.Item
					name="confirmPassword"
					label="Confirm password"
					dependencies={["password"]}
					rules={[
						{ required: true, message: "Please confirm your password!" },
						({ getFieldValue }) => ({
							validator: (_, value) =>
								!value || getFieldValue("password") === value
									? Promise.resolve()
									: Promise.reject(new Error("Passwords do not match")),
						}),
					]}
				>
					<Input.Password autoComplete="new-password" />
				</Form.Item>
				<Form.Item>
					<Button type="primary" htmlType="submit" loading={loading} disabled={loading}>
						Reset password
					</Button>
				</Form.Item>
			</Form>
		</AuthLayout>
	);
};

export default Reset;
