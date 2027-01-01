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
function drawTrail(ctx, width, height, baseline, angle, gutter, repeat = false) {
  const pitch = repeat ? height / 2 : Math.max(420, Math.min(980, width * 0.36 + height * 0.39));
  const spread = Math.max(66, Math.min(150, width * 0.2));
  const inset = width * (width < 640 ? 0.055 : 0.09);
  const first = repeat ? -1 : Math.max(0, Math.floor(-baseline / pitch) - 1);
  const bends = [];
  for (let i = first; baseline + i * pitch < height + pitch + spread; i++) {
    // The mobile tile joins the same bend at both ends.
    const phase = repeat ? (i % 2 ? 2.52 : 0.46) : angle + i * 2.12;
    bends.push({
      x: !repeat && i === 0 ? -spread * 1.3 : i % 2 ? width - inset : inset,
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

// Paint two bends once. The browser can repeat this image over any page
// length without allocating a page-sized canvas or repainting on each swipe.
function makeTile(width, gutter, apply) {
  const tile = document.createElement("canvas");
  const height = 2 * Math.round(Math.max(420, Math.min(740, width * 1.2)));
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5, 1200 / width);
  tile.width = Math.round(width * ratio);
  tile.height = Math.round(height * ratio);
  const ctx = tile.getContext("2d");
  if (!ctx) return;
  ctx.scale(tile.width / width, tile.height / height);
  drawTrail(ctx, width, height, 0, 0, gutter, true);
  tile.toBlob((blob) => {
    if (blob) apply(blob, height);
  });
}

export default function Threadwork({ panelsRef }) {
  const canvasRef = useRef(null);
  const trailRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const trail = trailRef.current;
    const context = canvas.getContext("2d");
    const home = document.getElementById("home");
    const groups = Array.from(panelsRef.current.querySelectorAll(".question-group"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
    const mobile = window.matchMedia("(max-width: 1023px), (pointer: coarse)");
    const previous = [];
    let frame, width, height, homeEnd, gutter;
    let tileUrl, tileWidth;
    let groupTops = [];

    function update() {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      const viewport = window.innerHeight;
      const travel = Math.min(viewport * 0.3, width < 780 ? 96 : 184);
      groups.forEach((group, i) => {
        const offset = still.matches ? 0 : 1 - ease((viewport + scroll - groupTops[i]) / travel);
        if (previous[i] === offset) return;
        group.style.setProperty("--approach", offset.toFixed(4));
        previous[i] = offset;
      });

      // Phones scroll the artwork with the document, including during inertia.
      if (mobile.matches || still.matches || !context || !width || !height) return;
      const baseline = homeEnd - scroll * 0.88;
      const angle = scroll * 0.0039;
      context.clearRect(0, 0, width, height);
      drawTrail(context, width, height, baseline + 38, angle, gutter);
      if (baseline > -300) drawFold(context, width, baseline, angle);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function layout() {
      const scroll = window.scrollY;
      const end = Math.round(home.getBoundingClientRect().bottom + scroll);
      groupTops = groups.map(group => group.getBoundingClientRect().top + scroll);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      schedule();
      if (!context || !w || !h) return;
      if (width === w && height === h && end === homeEnd) return;
      width = w;
      height = h;
      homeEnd = end;
      gutter = (width - home.firstElementChild.clientWidth) / 2;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (mobile.matches || still.matches) {
        // Center the twist in a small strip around the bottom of the hero.
        const anchor = Math.round(height * 0.65);
        canvas.style.top = (homeEnd - anchor) + "px";
        canvas.style.setProperty("--fold-end", homeEnd + "px");
        drawFold(context, width, anchor, 0);
      } else {
        canvas.style.removeProperty("top");
      }
      if (mobile.matches && !still.matches) {
        trail.style.top = (homeEnd + 100) + "px";
        if (tileWidth === w) return;
        tileWidth = w;
        makeTile(w, gutter, (blob, tileHeight) => {
          if (tileWidth !== w) return;
          if (tileUrl) URL.revokeObjectURL(tileUrl);
          tileUrl = URL.createObjectURL(blob);
          trail.style.setProperty("--ribbon", 'url("' + tileUrl + '")');
          trail.style.setProperty("--repeat", tileHeight + "px");
        });
      }
    }

    function motion() {
      width = 0;
      window.removeEventListener("scroll", schedule);
      if (!still.matches) window.addEventListener("scroll", schedule, { passive: true });
      layout();
    }

    const size = new ResizeObserver(layout);
    size.observe(home);
    size.observe(canvas.parentElement);
    size.observe(panelsRef.current);
    size.observe(canvas);
    still.addEventListener("change", motion);
    mobile.addEventListener("change", motion);
    window.addEventListener("resize", layout);
    motion();
    return () => {
      tileWidth = 0;
      if (tileUrl) URL.revokeObjectURL(tileUrl);
      cancelAnimationFrame(frame);
      size.disconnect();
      still.removeEventListener("change", motion);
      mobile.removeEventListener("change", motion);
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", schedule);
    };
  }, [panelsRef]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="threadwork" />
      <div ref={trailRef} aria-hidden="true" className="ribbon-trail" />
    </>
  );
}
