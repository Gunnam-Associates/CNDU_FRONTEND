import React, { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import "./PolicyLayout.css";

const policies = [
  ["/terms-and-conditions", "Terms & Conditions"],
  ["/privacypolicy", "Privacy Policy"],
  ["/cancellationpolicy", "Cancellation Policy"],
  ["/returnpolicy", "Return Policy"],
  ["/refundpolicy", "Refund Policy"],
];

const PolicyLayout = ({ title, children }) => {
  const body = useRef(null);
  const [headings, setHeadings] = useState([]);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    const found = [...body.current.querySelectorAll("h2")];
    found.forEach((heading, index) => (heading.id = `section-${index + 1}`));
    // short policies don't need a list of their own sections
    setHeadings(found.length > 3 ? found.map((h) => [h.id, h.textContent]) : []);

    const onScroll = () => {
      const passed = found.filter((h) => h.getBoundingClientRect().top < 170);
      const atEnd =
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      setCurrent((atEnd ? found[found.length - 1] : passed.pop() || found[0])?.id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [title]);

  return (
    <div className="policy">
      <nav className="policy-nav" aria-label="Policies">
        {policies.map(([to, label]) => (
          <NavLink key={to} to={to}>
            {label}
          </NavLink>
        ))}
      </nav>

      <article className="policy-body" ref={body}>
        <h1>{title}</h1>
        {children}
      </article>

      {headings.length > 0 && (
        <details className="policy-toc" open={window.innerWidth > 1000}>
          <summary>On this page</summary>
          {headings.map(([id, text]) => (
            <a key={id} href={`#${id}`} aria-current={current === id}>
              {text}
            </a>
          ))}
        </details>
      )}
    </div>
  );
};

export default PolicyLayout;
