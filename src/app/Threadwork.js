"use client";

import { useEffect, useRef } from "react";

const mix = (a, b, t) => a + (b - a) * t;
const turn = 2 * Math.PI;

function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// Project a pair of winding strands onto a curved axis. The axis moves
// from below the headline into the right margin as the introduction leaves.
function drawHelix(context, width, height, homeEnd, scroll) {
  const narrow = width < 1024;
  const progress = ease(scroll / Math.min(homeEnd, height * 0.86));
  const phase = scroll * 0.007;
  const margin = Math.max(14, Math.min((width - 1072) / 4, 132));
  const radius = mix(Math.min(width * 0.069, narrow ? 42 : 61), margin * 0.73, progress);
  const steps = Math.ceil(Math.min(340, Math.max(132, width / 5)));
  const axis = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * 1.26 - 0.13;
    const rise = Math.max(0, (x - 0.63) / 0.43) ** 3;
    const y = homeEnd + (0.35 - x) * 43 - (narrow ? 15 : 0)
      - rise * (narrow ? 28 : 290) - scroll * 0.65;
    const edge = width - margin + margin * 0.3 * Math.sin(turn * t + phase / 3);
    axis.push({
      x: mix(width * x, edge, progress),
      y: mix(y, height * (1.16 - t * 1.32), progress),
      angle: turn * (t * 2.05 - 0.04) - phase,
    });
  }

  // Offset along the local normal, so the ribbon keeps its width around bends.
  axis.forEach((point, i) => {
    const a = axis[Math.max(0, i - 1)];
    const b = axis[Math.min(steps, i + 1)];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    point.nx = (a.y - b.y) / length;
    point.ny = (b.x - a.x) / length;
  });

  context.clearRect(0, 0, width, height);
  const strength = mix(0.9, narrow ? 0.18 : 0.46, progress);
  const fade = 1 - 0.66 * Math.sin(Math.PI * progress);
  const start = axis[0];
  const ink = context.createLinearGradient(
    start.x, start.y,
    start.x + width * 1.26 * (1 - progress), start.y - height * 1.32 * progress
  );
  ink.addColorStop(0, "#b18a4c00");
  ink.addColorStop(0.1, "#b18a4c66");
  ink.addColorStop(0.3, "#d5a454af");
  ink.addColorStop(0.62, "#f6d99b");
  ink.addColorStop(0.85, "#ce9949");
  ink.addColorStop(1, "#ffe5ac");
  context.strokeStyle = ink;
  context.lineWidth = 0.85;

  context.beginPath();
  for (let i = 0; i <= steps; i += 4) {
    const p = axis[i];
    const r = radius * Math.sin(p.angle);
    context.moveTo(p.x - p.nx * r, p.y - p.ny * r);
    context.lineTo(p.x + p.nx * r, p.y + p.ny * r);
  }
  context.globalAlpha = 0.14 * strength * fade;
  context.stroke();

  const filaments = narrow ? 9 : 15;
  for (const side of [-1, 1]) {
    for (let j = 0; j < filaments; j++) {
      const u = j / (filaments - 1) - 0.5;
      context.beginPath();
      for (const p of axis) {
        const angle = p.angle + 0.82 * u;
        const depth = side * Math.cos(angle);
        const r = radius * (1 + u * 0.13) * side * Math.sin(angle) / (1 - depth * 0.13);
        context.lineTo(p.x + r * p.nx, p.y + r * p.ny);
      }
      context.globalAlpha = strength * fade * (j === 0 || j === filaments - 1 ? 0.75 : 0.36);
      context.stroke();
    }
  }
}

export default function Threadwork({ panelsRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const home = document.getElementById("home");
    const groups = Array.from(panelsRef.current.querySelectorAll(".question-group"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    let frame;
    const previous = [];

    function update() {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const homeEnd = home.getBoundingClientRect().bottom + scroll;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      // On small screens each group enters at a different scroll position.
      const travel = Math.min(window.innerHeight * 0.45, width < 580 ? 150 : width < 960 ? 245 : 400);
      const offsets = groups.map((group) =>
        still.matches ? 0 : 1 - ease((window.innerHeight - group.getBoundingClientRect().top) / travel)
      );
      groups.forEach((group, i) => {
        if (previous[i] === offsets[i]) return;
        group.style.setProperty("--approach", offsets[i].toFixed(4));
        previous[i] = offsets[i];
      });
      if (!context || !width || !height) return;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawHelix(context, width, height, homeEnd, still.matches ? 0 : scroll);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function motion() {
      window.removeEventListener("scroll", schedule);
      if (!still.matches) window.addEventListener("scroll", schedule, { passive: true });
      schedule();
    }

    const size = new ResizeObserver(schedule);
    size.observe(home);
    size.observe(canvas.parentElement);
    still.addEventListener("change", motion);
    window.addEventListener("resize", schedule);
    motion();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      still.removeEventListener("change", motion);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, [panelsRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="threadwork" />;
}
