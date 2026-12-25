import React, { useEffect, useState } from "react";
import { LeftOutlined, RightOutlined, UpOutlined, DownOutlined } from "@ant-design/icons";

const THUMBS = 5; // more than this and the strip gets arrows

// Thumbnail strip and main photo, two cells of .pdp-main.
export default function Gallery({ alt, apiurl, images, imageIndex, onImage, onPrev, onNext, dimmed }) {
  const current = images[imageIndex] || images[0];
  const shown = images[imageIndex] ? imageIndex : 0;
  const lastStart = Math.max(0, images.length - THUMBS);
  const [start, setStart] = useState(0);
  const from = Math.min(start, lastStart);
  // follow the main photo when it moves out of the visible thumbnails
  useEffect(() => {
    setStart((s) => Math.max(0, Math.min(Math.max(s, shown - THUMBS + 1), shown)));
  }, [shown, images]);

  return (
    <>
      <div className="pdp-thumbs">
        {lastStart > 0 && (
          <button
            type="button"
            className="pdp-more"
            aria-label="Earlier thumbnails"
            onClick={() => setStart(from - 1)}
            disabled={from === 0}
          >
            <UpOutlined />
          </button>
        )}
        {images.slice(from, from + THUMBS).map((img, offset) => (
          <button
            type="button"
            className="pdp-thumb"
            key={from + offset}
            aria-label={`Photo ${from + offset + 1}`}
            aria-current={from + offset === shown ? "true" : undefined}
            onClick={() => onImage(from + offset)}
          >
            <img src={`${apiurl}${img}`} alt="" />
          </button>
        ))}
        {lastStart > 0 && (
          <button
            type="button"
            className="pdp-more"
            aria-label="Later thumbnails"
            onClick={() => setStart(from + 1)}
            disabled={from === lastStart}
          >
            <DownOutlined />
          </button>
        )}
      </div>

      <div className={dimmed ? "pdp-photo is-out" : "pdp-photo"}>
        {current && <img src={`${apiurl}${current}`} alt={alt} />}
        {images.length > 1 && (
          <>
            <button type="button" className="pdp-prev" aria-label="Previous photo" onClick={onPrev}>
              <LeftOutlined />
            </button>
            <button type="button" className="pdp-next" aria-label="Next photo" onClick={onNext}>
              <RightOutlined />
            </button>
          </>
        )}
      </div>
    </>
  );
}
