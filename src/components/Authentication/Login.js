import React, { useEffect } from "react";
import { Form, Input, Button, message } from "antd";
import AuthLayout from "./AuthLayout";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux"; // Import hooks from Redux
import { login } from "../../store/authSlice";
import { fetchCartItems, updateCartCount } from "../../store/cartSlice";


const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch(); 
  const { loading, error,apiurl ,access_token} = useSelector((state) => state.auth); 
	const {items,cartCount}=useSelector((state)=>state.cart);

// console.log("cartCount",cartCount)
  useEffect(() => {
    dispatch(fetchCartItems({ apiurl, access_token })).then(() => {
      
    });
  }, [dispatch]);

  const onFinish = async (values) => {
    const response = await dispatch(login(values));
    // console.log("response", response);
    if (login.fulfilled.match(response)) {
      if (response.payload.data.role === "admin") {
        navigate("/inventory");
        message.success("successfully  Login")
      } else if (response.payload.data.role === "user") {
        navigate("/");
      }
    } else {
      message.error("invalid credentials");
    }
  };

  const [form] = Form.useForm();

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your account"
      footer={<>Don't have an account? <Link to="/signup">Sign up</Link></>}
    >
      <Form form={form} name="login" layout="vertical" requiredMark={false} onFinish={onFinish}>
        <Form.Item
          name="phone_number"
          label="Phone number"
          rules={[{ required: true, message: "Please input your mobile number!" }]}
        >
          <Input type="tel" autoComplete="tel-national" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please input your password" }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>

        <div className="auth-forgot">
          <Link to="/forgot">Forgot password?</Link>
        </div>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} disabled={loading}>
            Log in
          </Button>
        </Form.Item>
      </Form>
    </AuthLayout>
  );
};

export default Login;
