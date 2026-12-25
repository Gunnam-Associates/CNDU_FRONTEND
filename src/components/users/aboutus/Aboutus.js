import React from "react";
import familyimg from "./images/image.png";
import exclusive from "./images/exclusive.png";
import bestprice from "./images/bestprice.png";
import own from "./images/own.png";
import friendly from "./images/friendly.png";
import "./Aboutus.css";

const reasons = [
  [exclusive, "Exclusive Designs", "Our fabrics and sarees are uniquely crafted, unlike anything else in the market."],
  [bestprice, "Best Prices", "Affordable yet premium quality"],
  [own, "Own Manufacturing", "Ensuring quality control and originality."],
  [friendly, "Customer-Friendly Services", "We provide a seamless shopping experience across India and globally."],
];

const values = [
  ["Customer First", "Prioritizing customer satisfaction in every interaction."],
  ["Innovation", "Constantly evolving our designs to stay ahead of trends."],
  ["Integrity", "Upholding transparency and quality in all our processes."],
  ["Sustainability", "Ethical practices in sourcing and production."],
];

const Aboutus = () => (
  <div className="about">
    <section className="about-wrap about-hero">
      <img
        src={familyimg}
        alt="The CNDU family in front of the CNDU Fabrics store"
        width="648"
        height="597"
      />
      <div>
        <h1>It started with free design classes and ₹5000</h1>
        <p>
          CNDU Fabrics began its journey in 2019 with a passion for making
          designer fabrics accessible to all. What started as free fashion
          designing classes quickly evolved into a fully-fledged fabric brand
          known for its unique designs, exceptional quality, and customer-first
          approach. With just a modest investment of ₹5000, we embarked on our
          mission to provide distinctive fabrics at affordable prices, and
          within a few short years, CNDU has gained the trust of thousands of
          customers across India.
        </p>
      </div>
    </section>

    <section className="about-wrap about-story">
      <div>
        <h2>Made by us</h2>
        <p>
          Our commitment to quality and originality has set us apart from other
          fabric suppliers. At CNDU, we design and manufacture our own fabrics,
          ensuring that every piece meets the highest standards of
          craftsmanship. Our fabrics and sarees are carefully curated to be
          unlike anything you'll find in the market, truly unique and
          fashion-forward, offering the perfect blend of tradition and
          modernity.
        </p>
      </div>
      <div>
        <h2>Our first store</h2>
        <p>
          In September 2024, we achieved a significant milestone by opening our
          first offline store in Gajularamaram, near Kukatpally, Hyderabad. This
          store is the first step in our broader vision to bring CNDU Fabrics to
          more people, expanding our reach across multiple cities and even
          internationally. Our goal is simple: to offer high-quality, exclusive
          fabrics at prices everyone can afford, without compromising on style
          or craftsmanship.
        </p>
      </div>
      <div>
        <h2>Free classes</h2>
        <p>
          At CNDU, we believe in giving back to the community. Our YouTube
          channel, CNDU Designer Studios, offers a free, comprehensive fashion
          designing course that would otherwise cost lakhs to learn at fashion
          institutes. This is our way of supporting aspiring designers and
          helping them hone their skills, further cementing our brand as a
          pioneer in accessible fashion education.
        </p>
      </div>
      <p className="about-closing">
        Whether you're looking for ethnic fabrics, trendy prints, or elegant
        sarees, CNDU Fabrics is your one-stop destination. Our commitment to
        quality, affordability, and customer satisfaction is the cornerstone of
        our success, and we’re excited to continue growing and serving our
        customers with the very best in designer fabrics.
      </p>
    </section>

    <section className="about-band">
      <div className="about-wrap">
        <h2>What sets us apart</h2>
        <ul className="about-reasons">
          {reasons.map(([icon, title, text]) => (
            <li key={title}>
              <img src={icon} alt="" width="46" height="45" />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="about-wrap">
      <div className="about-goals">
        <div>
          <h2>Vision</h2>
          <p>
            To become the leading global brand for designer fabrics, offering
            exclusivity and affordability while preserving traditional
            craftsmanship.
          </p>
        </div>
        <div>
          <h2>Mission</h2>
          <p>
            To deliver high-quality, unique designer fabrics and sarees that
            inspire creativity and self-expression, ensuring our customers
            experience both luxury and value.
          </p>
        </div>
      </div>
      <ul className="about-values" aria-label="Our values">
        {values.map(([title, text]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  </div>
);

export default Aboutus;
