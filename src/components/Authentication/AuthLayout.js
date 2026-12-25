import React from "react";
import { Link } from "react-router-dom";
import logo from "../../images/logo.png";
import "./login.css";

// three columns of three product photos, served from public/auth
const columns = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="auth">
    <div className="auth-wall" aria-hidden="true">
      {columns.map((photos) => (
        <div key={photos[0]}>
          {photos.map((n) => (
            <img key={n} src={`/auth/${n}.webp`} alt="" loading="lazy" />
          ))}
        </div>
      ))}
    </div>

    <main className="auth-panel">
      <div className="auth-box">
        <Link to="/" className="auth-logo">
          <img src={logo} alt="CNDU Fabrics, home" />
        </Link>
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
        <p className="auth-footer">{footer}</p>
      </div>
    </main>
  </div>
);

export default AuthLayout;
