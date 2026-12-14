import React, { useState } from "react";
import "./ImageComparison.css";

export default function ImageComparison({ images, dimensions, label, onOpen }) {
  const [position, setPosition] = useState(50);

  const [before, after] = images;
  const size = dimensions.get(after.image);

  return (
    <div className="image-comparison">
      <div
        className="image-comparison-frame"
        style={{
          "--comparison-position": position + "%",
          aspectRatio: size ? size.width + " / " + size.height : "16 / 9",
        }}
      >
        <img src={after.image} alt={after.imageAlt} loading="lazy" decoding="async" {...size} />
        <div
          className="image-comparison-before"
          style={{ clipPath: "inset(0 " + (100 - position) + "% 0 0)" }}
        >
          <img
            src={before.image}
            alt={before.imageAlt}
            loading="lazy"
            decoding="async"
            {...dimensions.get(before.image)}
          />
        </div>
        <span className="image-comparison-label image-comparison-label-before" aria-hidden="true">
          Before
        </span>
        <span className="image-comparison-label image-comparison-label-after" aria-hidden="true">
          After
        </span>
        <div className="image-comparison-divider" aria-hidden="true">
          <span>↔</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={label + " image comparison"}
          aria-valuetext={position + "% before, " + (100 - position) + "% after"}
          onKeyDown={(event) => {
            if (event.key.startsWith("Arrow")) event.preventDefault();
          }}
        />
        <button
          type="button"
          className="image-comparison-enlarge image-comparison-enlarge-before"
          onClick={() => onOpen(before)}
          aria-label={"Enlarge image. " + before.imageAlt}
        >
          ↗
        </button>
        <button
          type="button"
          className="image-comparison-enlarge"
          onClick={() => onOpen(after)}
          aria-label={"Enlarge image. " + after.imageAlt}
        >
          ↗
        </button>
      </div>
    </div>
  );
}
