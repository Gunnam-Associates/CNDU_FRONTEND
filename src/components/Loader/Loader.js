import React from "react";
import animationData from "./loaderanimation.json";
import Lottie from "react-lottie";
import "./Loader.css";

const Loader = () => {
  const defaultOptions = {
    loop: true,
    autoplay: true,
    animationData: animationData,
  };
  return (
    <div className="loader-teacher" role="status" aria-label="Loading">
      <Lottie
        isClickToPauseDisabled={true}
        className="loader-image"
        options={defaultOptions}
      />
    </div>
  );
};

// the loader centred on screen over a light overlay, for waits on a page
export const LoaderOverlay = () => (
  <div className="loader-overlay">
    <Loader />
  </div>
);

export default Loader;
