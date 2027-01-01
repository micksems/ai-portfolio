"use client";

import { useEffect, useRef } from "react";

function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// The original two Bézier curves in their 1440 × 690 design space.
// Rotate the spread of the individual lines, keeping the middle line fixed.
function drawFold(ctx, width, baseline, angle) {
  const compact = width < 1024;
  const phone = width < 640;
  const scaleX = (phone ? 1.38 : compact ? 1.2 : 1) * width / 1440;
  const scaleY = phone ? 0.57 : compact ? 0.7 : Math.min(1.08, width / 1440);
  // Leave room for the last metric when the text is close to the right edge.
  const offset = width * (phone ? 0.075 : compact ? 0.035 : 0.08 * (1 - ease((width - 1110) / 330)));
  const anchor = baseline - (compact ? 12 : 54);
  ctx.save();
  ctx.translate(width + offset - 1440 * scaleX, anchor - 530 * scaleY);
  ctx.scale(scaleX, scaleY);

  const ink = ctx.createLinearGradient(124, 0, 1510, 0);
  ink.addColorStop(0, "#b18a4c00");
  ink.addColorStop(0.28, "#d4a4569c");
  ink.addColorStop(0.55, "#f3d598");
  ink.addColorStop(0.76, "#cc9648");
  ink.addColorStop(0.89, "#ffe7b0");
  ink.addColorStop(1, "#dda85666");
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.86 / Math.sqrt(scaleX * scaleY);
  const strands = phone ? 26 : 38;
  const turn = Math.cos(angle);
  const depth = Math.sin(angle);

  for (let i = 0; i < strands; i++) {
    const t = i / (strands - 1) - 0.5;
    const u = 0.5 + t * turn;
    const v = t * depth;
    const y = 510 + 56 * u - 140 * v;
    const control = 338 + 294 * u - 60 * v;
    ctx.beginPath();
    ctx.moveTo(124, 566 + 195 * u - 95 * v);
    ctx.bezierCurveTo(530, 770 - 150 * u + 140 * v, 670, control, 999, y);
    ctx.bezierCurveTo(1328, 2 * y - control, 1330 + 60 * u, 282 - 274 * u + 100 * v, 1510, 125 + 208 * u);
    ctx.globalAlpha = (0.3 + t * 0.36) * (phone ? 0.77 : 1);
    ctx.stroke();
  }
  ctx.restore();
}

// Continue below the fold with long alternating bends. Each turn shares its
// tangent with the next curve so the ribbon flows through the page as one piece.
function drawTrail(ctx, width, height, baseline, angle, gutter) {
  const pitch = Math.max(420, Math.min(980, width * 0.36 + height * 0.39));
  const spread = Math.max(66, Math.min(150, width * 0.2));
  const inset = width * (width < 640 ? 0.055 : 0.09);
  const first = Math.max(0, Math.floor(-baseline / pitch) - 1);
  const bends = [];
  for (let i = first; baseline + i * pitch < height + pitch + spread; i++) {
    const phase = angle + i * 2.12;
    bends.push({
      x: i === 0 ? -spread * 1.3 : i % 2 ? width - inset : inset,
      y: baseline + i * pitch,
      fan: spread * Math.cos(phase),
      tilt: spread * Math.sin(phase),
    });
  }
  if (bends.length < 2) return;

  ctx.save();
  ctx.lineWidth = 1;
  const strands = width < 640 ? 26 : 38;
  for (let i = 0; i < strands; i++) {
    const u = 2 * i / (strands - 1) - 1;
    ctx.strokeStyle = i % 5 === 0 ? "#ffe7b0" : "#e4b76b";
    ctx.globalAlpha = 0.39 + 0.17 * u;
    ctx.beginPath();
    let prevX, prevY;
    for (const [index, bend] of bends.entries()) {
      const x = bend.x + u * bend.fan;
      const arm = pitch * 0.54 + u * bend.tilt;
      if (!index) ctx.moveTo(x, bend.y);
      else ctx.bezierCurveTo(prevX, prevY, x, bend.y - arm, x, bend.y);
      prevX = x;
      prevY = bend.y + arm;
    }
    ctx.stroke();
  }

  // Limit the combined brightness of overlapping lines under the text.
  const edge = Math.min(0.25, Math.max(0, gutter / width));
  const shade = ctx.createLinearGradient(0, 0, width, 0);
  shade.addColorStop(0, "#000c");
  shade.addColorStop(edge, "#00000048");
  shade.addColorStop(0.4, "#0002");
  shade.addColorStop(0.6, "#0002");
  shade.addColorStop(1 - edge, "#00000048");
  shade.addColorStop(1, "#000c");
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawRibbon(ctx, width, height, homeEnd, gutter, scroll, still) {
  const baseline = homeEnd - scroll * 0.88;
  const angle = scroll * 0.0039;
  ctx.clearRect(0, 0, width, height);
  if (!still) drawTrail(ctx, width, height, baseline + 38, angle, gutter);
  if (baseline > -300) drawFold(ctx, width, baseline, angle);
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
      const gutter = (width - home.firstElementChild.clientWidth) / 2;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      // On small screens each group enters at a different scroll position.
      const travel = Math.min(window.innerHeight * 0.3, width < 780 ? 96 : 184);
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
      drawRibbon(context, width, height, homeEnd, gutter, still.matches ? 0 : scroll, still.matches);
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
