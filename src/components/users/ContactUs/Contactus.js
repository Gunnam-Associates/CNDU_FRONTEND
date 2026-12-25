import React from "react";
import { Form, Input, Button, message } from "antd";
import { MailOutlined, PhoneOutlined, EnvironmentOutlined } from "@ant-design/icons";
import "./Contactus.css";
import kidsimg from "./images/contactpagebanner.png";
import { useSelector } from "react-redux";

const details = [
  {
    Icon: PhoneOutlined,
    title: "Call us",
    value: "+91 93475 18570",
    href: "tel:+919347518570",
    note: "10:30 AM to 8:00 PM",
  },
  {
    Icon: MailOutlined,
    title: "Email us",
    value: "cndufabrics@gmail.com",
    href: "mailto:cndufabrics@gmail.com",
    note: "For orders and questions",
  },
  {
    Icon: EnvironmentOutlined,
    title: "Visit our store",
    value: "Gajularamaram, Hyderabad",
    note: "Plot No. 48, 3rd Floor, Malla Reddy Nagar, 500055",
  },
];

const Contactus = () => {
  const { apiurl } = useSelector((state) => state.auth);
  // console.log(apiurl);
  const handleSubmit = async (values) => {
    // console.log("Form Values:", values);
    try {
      const response = await fetch(`${apiurl}/get-in-touch/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      if (response.ok) {
        const data = await response.json();
        // console.log("Server Response:", data);
        message.success("Your message has been sent successfully!");
      } else {
        console.error("Error Response:", response);
        message.error("Failed to send the message. Please try again later.");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      message.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="contact">
      <div className="contact-info">
        <img src={kidsimg} alt="Two children in CNDU outfits" width="869" height="659" />
        <ul>
          {details.map(({ Icon, title, value, href, note }) => (
            <li key={title}>
              <span className="contact-icon" aria-hidden="true">
                <Icon />
              </span>
              <div>
                <h2>{title}</h2>
                {href ? <a href={href}>{value}</a> : <strong>{value}</strong>}
                <p>{note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h1>Get in touch</h1>
        <p>Fill out the form and we will contact you within 24 hours.</p>
        <Form layout="vertical" onFinish={handleSubmit} name="contact">
          <Form.Item
            name="fullname"
            label="Full name"
            rules={[{ required: true, message: "Please enter your full name" }]}
          >
            <Input autoComplete="name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter your email" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input type="email" autoComplete="email" />
          </Form.Item>

          <Form.Item name="message" label="Message">
            <Input.TextArea rows={6} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Send message
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Contactus;
