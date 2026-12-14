import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./ReadingProgress.css";

const projectPaths = new Set(["/projects/scorpion-chess", "/projects/ray-tracing"]);

export function readingPercentage(top, height, headerBottom, viewportHeight) {
  const distance = height - Math.max(0, viewportHeight - headerBottom);
  if (distance <= 0) return 100;
  return Math.round(Math.min(1, Math.max(0, (headerBottom - top) / distance)) * 100);
}

export default function ReadingProgress() {
  const { pathname } = useLocation();
  const enabled = projectPaths.has(pathname);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const main = document.querySelector("main");
    const header = document.querySelector(".header");
    if (!main || !header) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const bounds = main.getBoundingClientRect();
      setProgress(
        readingPercentage(
          bounds.top,
          bounds.height,
          header.getBoundingClientRect().bottom,
          window.innerHeight,
        ),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    observer?.observe(main);
    observer?.observe(header);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, pathname]);

  if (!enabled) return null;
  return (
    <div
      className="reading-progress"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <div
        className="reading-progress-fill"
        style={{ transform: "scaleX(" + progress / 100 + ")" }}
      />
    </div>
  );
}
