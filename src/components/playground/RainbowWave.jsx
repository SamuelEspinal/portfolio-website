import { useEffect } from "react";

export default function RainbowWave({ applyAccent }) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = new Map();
    const query =
      "h1,h2,h3,a,button,.word-highlight,.footer,.reading-progress-fill,.introduction,.challenge-controls strong,.image-comparison-divider,.image-comparison-label,.ray-equation,.site-playground summary";
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    root.dataset.rainbow = "true";
    let frame;
    let lastFrame = 0;
    let lastCursor = 0;
    const start = performance.now();
    const paint = (now) => {
      const phase = reducedMotion ? 0 : (now - start) * 0.025;
      if (now - lastFrame >= 45 || reducedMotion) {
        lastFrame = now;
        if (now - lastCursor > 180 || reducedMotion) {
          lastCursor = now;
          applyAccent("hsl(" + (phase % 360) + " 88% 65%)");
        }
        for (const element of document.querySelectorAll(query)) {
          const bounds = element.getBoundingClientRect();
          if (!previous.has(element))
            previous.set(element, [
              element.style.getPropertyValue("--accent"),
              element.style.getPropertyValue("--accent-hover"),
              element.style.getPropertyValue("--accent-deep"),
            ]);
          if (bounds.bottom < 0 || bounds.top > innerHeight) continue;
          const hue =
            (((phase -
              (bounds.left / Math.max(innerWidth, 1)) * 160 -
              (bounds.top / Math.max(innerHeight, 1)) * 70) %
              360) +
              360) %
            360;
          element.style.setProperty("--accent", "hsl(" + hue + " 88% 65%)");
          element.style.setProperty("--accent-hover", "hsl(" + hue + " 92% 75%)");
          element.style.setProperty("--accent-deep", "hsl(" + hue + " 75% 45%)");
        }
      }
      if (!reducedMotion) frame = requestAnimationFrame(paint);
    };
    if (reducedMotion) {
      paint(0);
      window.addEventListener("scroll", paint, { passive: true });
    } else {
      frame = requestAnimationFrame(paint);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", paint);
      delete root.dataset.rainbow;
      for (const [element, values] of previous) {
        ["--accent", "--accent-hover", "--accent-deep"].forEach((key, index) => {
          if (values[index]) element.style.setProperty(key, values[index]);
          else element.style.removeProperty(key);
        });
      }
    };
  }, [applyAccent]);
  return null;
}
