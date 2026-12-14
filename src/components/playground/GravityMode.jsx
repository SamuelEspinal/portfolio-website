import React, { useEffect, useRef } from "react";
import Matter from "matter-js";

export default function GravityMode({ onClose }) {
  const dialogRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint } = Matter;
    const engine = Engine.create({ enableSleeping: true });
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);

    const originals = [];
    const particles = [];
    const candidates = document.querySelectorAll("main h1, main h2, main h3, main p");
    for (const element of candidates) {
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > height || particles.length > 120) continue;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || Number(style.opacity) === 0) continue;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        for (const match of node.textContent.matchAll(/\S+/g)) {
          if (particles.length >= 120) break;
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rect = range.getBoundingClientRect();
          if (rect.width < 1 || rect.bottom < 0 || rect.top > height - 70) continue;
          const body = Bodies.rectangle(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
            Math.min(rect.width, width - 20),
            Math.max(16, rect.height * 0.85),
            {
              restitution: 0.48,
              friction: 0.5,
              frictionAir: 0.008,
            },
          );
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.04);
          particles.push({
            body,
            text: match[0],
            font: style.font,
            color: style.color,
            size: parseFloat(style.fontSize),
          });
        }
      }
      originals.push([element, element.style.visibility]);
      element.style.visibility = "hidden";
    }
    if (!particles.length) {
      for (const [index, text] of [
        "Samuel",
        "Espinal",
        "Java",
        "Chess",
        "Ray",
        "Tracing",
      ].entries()) {
        particles.push({
          body: Bodies.rectangle(width / 2, 100 + index * 50, 100, 34, { restitution: 0.6 }),
          text,
          font: "600 24px Poppins, sans-serif",
          color:
            getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#fca311",
          size: 24,
        });
      }
    }
    Composite.add(engine.world, [
      ...particles.map((particle) => particle.body),
      Bodies.rectangle(width / 2, height + 30, width * 2, 60, { isStatic: true }),
      Bodies.rectangle(-30, height / 2, 60, height * 3, { isStatic: true }),
      Bodies.rectangle(width + 30, height / 2, 60, height * 3, { isStatic: true }),
    ]);
    const mouse = Mouse.create(canvas);
    const constraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.15, render: { visible: false } },
    });
    Composite.add(engine.world, constraint);
    // Gravity dragging should not let Matter's wheel listener interrupt page behavior.
    canvas.removeEventListener("wheel", mouse.mousewheel);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();

    let frame;
    let last = performance.now();
    const draw = (now) => {
      Engine.update(engine, Math.min(now - last, 1000 / 60));
      last = now;
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        context.save();
        context.translate(particle.body.position.x, particle.body.position.y);
        context.rotate(particle.body.angle);
        context.font = particle.font || particle.size + "px Poppins, sans-serif";
        context.fillStyle = particle.color;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(particle.text, 0, 0);
        context.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const resize = () => onClose();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      Mouse.clearSourceEvents(mouse);
      canvas.removeEventListener("mousemove", mouse.mousemove);
      canvas.removeEventListener("mousedown", mouse.mousedown);
      canvas.removeEventListener("mouseup", mouse.mouseup);
      canvas.removeEventListener("touchmove", mouse.mousemove);
      canvas.removeEventListener("touchstart", mouse.mousedown);
      canvas.removeEventListener("touchend", mouse.mouseup);
      Composite.clear(engine.world, false);
      Engine.clear(engine);
      originals.forEach(([element, visibility]) => {
        element.style.visibility = visibility;
      });
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <dialog
      className="gravity-dialog"
      ref={dialogRef}
      aria-label="Gravity mode"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <canvas ref={canvasRef} aria-label="Words fall, bounce, and can be dragged around." />
      <button
        type="button"
        className="gravity-bubble gravity-bubble-reset"
        onClick={onClose}
        autoFocus
      >
        Reset
      </button>
    </dialog>
  );
}
