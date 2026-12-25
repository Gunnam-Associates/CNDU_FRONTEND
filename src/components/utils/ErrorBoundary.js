import React from "react";

// Without this, one render error blanks the whole site.
class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ padding: "48px 20px", textAlign: "center" }}>
        <h1>Something went wrong</h1>
        <p>Please reload the page. If it keeps happening, try again later.</p>
        <p><a href="/">Go to the home page</a></p>
      </div>
    );
  }
}

export default ErrorBoundary;
