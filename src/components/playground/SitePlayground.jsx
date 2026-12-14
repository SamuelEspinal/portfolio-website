import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cursorShapes } from "../graphics/cursorShapes";
import RainbowWave from "./RainbowWave";
import "./Playground.css";

const GravityMode = lazy(() => import("./GravityMode"));
const storageKey = "portfolio-accent";
const defaultAccent = "#fca311";

export function setSiteAccent(color) {
  const root = document.documentElement;
  root.style.setProperty("--accent", color);
  root.style.setProperty("--accent-hover", "color-mix(in srgb, " + color + ", white 20%)");
  root.style.setProperty("--accent-deep", "color-mix(in srgb, " + color + ", black 16%)");
  for (const [name, shape] of Object.entries(cursorShapes)) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g fill="#1a1a1d" stroke="' +
      color +
      '" stroke-width="2" stroke-linejoin="round">' +
      shape +
      "</g></svg>";
    root.style.setProperty(
      "--cursor-" + name,
      'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")',
    );
  }
}

export default function SitePlayground() {
  const controlsRef = useRef(null);
  const [rainbow, setRainbow] = useState(false);
  const [baseColor, setBaseColor] = useState(defaultAccent);
  const [hue, setHue] = useState(38);
  const [gravity, setGravity] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && typeof saved.hue === "number" && /^#[0-9a-f]{6}$/i.test(saved.color)) {
        setHue(saved.hue);
        setBaseColor(saved.color);
        setRainbow(saved.rainbow === true);
      }
    } catch {
      /* An unavailable storage area leaves the default theme intact. */
    }
  }, []);

  useEffect(() => {
    const closeOutside = (event) => {
      if (!controlsRef.current?.contains(event.target) && controlsRef.current)
        controlsRef.current.open = false;
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape" && controlsRef.current?.open) {
        controlsRef.current.open = false;
        controlsRef.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!rainbow) setSiteAccent(baseColor);
  }, [rainbow, baseColor]);

  const toggleRainbow = () => {
    const next = !rainbow;
    setRainbow(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ hue, color: baseColor, rainbow: next }));
    } catch {
      /* Optional persistence. */
    }
  };

  const updateHue = (value) => {
    setRainbow(false);
    const nextHue = Number(value);
    setHue(nextHue);
    const saturation = 0.88;
    const lightness = 0.62;
    const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = chroma * (1 - Math.abs(((nextHue / 60) % 2) - 1));
    const sector = Math.floor(nextHue / 60) % 6;
    const channels = [
      [chroma, x, 0],
      [x, chroma, 0],
      [0, chroma, x],
      [0, x, chroma],
      [x, 0, chroma],
      [chroma, 0, x],
    ][sector];
    const color =
      "#" +
      channels
        .map((channel) =>
          Math.round((channel + lightness - chroma / 2) * 255)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    setBaseColor(color);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ hue: nextHue, color }));
    } catch {
      /* Optional persistence. */
    }
  };

  const resetTheme = () => {
    setRainbow(false);
    setBaseColor(defaultAccent);
    setHue(38);
    setSiteAccent(defaultAccent);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      /* Optional persistence. */
    }
  };

  return (
    <>
      <details className="site-playground" ref={controlsRef}>
        <summary aria-label="Site controls" title="Make yourself at home">
          <span aria-hidden="true">◐</span>
        </summary>
        <div className="playground-panel">
          <label htmlFor="theme-dial">Accent color</label>
          <input
            id="theme-dial"
            className="theme-dial"
            type="range"
            min="0"
            max="359"
            value={hue}
            onChange={(event) => updateHue(event.target.value)}
            aria-valuetext={hue + " degrees"}
          />
          <div className="rainbow-control">
            <span id="rainbow-label">Rainbow mode</span>
            <button
              type="button"
              role="switch"
              className="rainbow-switch"
              aria-labelledby="rainbow-label"
              aria-checked={rainbow}
              onClick={toggleRainbow}
            >
              <span className="rainbow-switch-knob" aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={resetTheme}>
            Reset to default
          </button>
        </div>
      </details>
      {rainbow && <RainbowWave applyAccent={setSiteAccent} />}
      {createPortal(
        gravity ? (
          <Suspense
            fallback={
              <button
                type="button"
                className="gravity-bubble gravity-bubble-reset"
                onClick={() => setGravity(false)}
              >
                Reset
              </button>
            }
          >
            <GravityMode onClose={() => setGravity(false)} />
          </Suspense>
        ) : (
          <button
            type="button"
            className="gravity-bubble"
            aria-label="Start gravity mode"
            title="Gravity mode"
            onClick={() => setGravity(true)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="7" cy="5" r="2" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M7 10v9m-3-3 3 3 3-3M16 4v9m-3-3 3 3 3-3M13 20h7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ),
        document.body,
      )}
    </>
  );
}
