import React, { useCallback, useEffect, useRef, useState } from "react";
import "./CoffeeDraw.css";

/* The last thing on the About page: a cup of coffee you can draw on. The strokes are white, like latte art, so they show on
   the coffee and the dark shadow of the saucer and quietly disappear into the white cup. */

const BRUSH = 0.011;          // (the plain round brush, used only until the crayon picture has loaded)
const STAMP_SIZE = 0.028;     // size of one crayon stamp as a share of the picture width; the stroke inside it is about half that wide
const STAMP_SPACING = 0.34;   // distance between stamps, as a share of their size          // brush width as a share of the picture width
const COFFEE_WIDTH = 900;     // the picture's own pixel width, used for the aspect ratio below
const COFFEE_HEIGHT = 851;

// The curve typed words follow: all the way round the front rim of the saucer, in the picture's own 900 x 851 units
const RIM = [
  [141, 452], [138, 510], [162, 593], [208, 648], [270, 690], [339, 706],
  [436, 704], [547, 676], [644, 621], [713, 538], [755, 455], [764, 369],
];
// smooth curve through the points (Catmull-Rom turned into cubic segments)
const SAUCER_PATH = RIM.reduce((d, p, i) => {
  if (i === 0) return `M${p[0]},${p[1]}`;
  const p0 = RIM[Math.max(i - 2, 0)];
  const p1 = RIM[i - 1];
  const p3 = RIM[Math.min(i + 1, RIM.length - 1)];
  const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6];
  const c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
  return `${d} C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p[0]},${p[1]}`;
}, "");
const JUG_H = 220;                          // the milk jug that follows the pointer while drawing, in screen pixels
const JUG_RATIO = 88 / 128;                 // its width over its height
const JUG_TIP = { x: 0.034, y: 0.977 };     // where the tip of its stream is, as a share of its width and height
const TEXT_SIZE = 64;
const MAX_CHARS = 30;
const COLORS = [   // crayon colours to draw with; white is the latte-art default
  ["White", "#ffffff"], ["Cream", "#f3dfb8"], ["Pink", "#ff8fb1"], ["Red", "#e5383b"], ["Orange", "#ff9f1c"],
  ["Yellow", "#ffd93d"], ["Green", "#52b788"], ["Blue", "#4dabf7"], ["Purple", "#9b5de5"], ["Black", "#222222"],
];

const CoffeeDraw = () => {
  const [text, setText] = useState("");
  const [fit_, setFit] = useState(1);   // shrinks long words so they stay on the curve
  const textRef = useRef(null);
  const pathRef = useRef(null);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const drawing = useRef(null);   // { x, y } of the last point while a stroke is in progress
  const lastAngle = useRef(0);    // which way the last stroke was heading, for a tap
  const [color, setColor] = useState(COLORS[0][1]);
  const colorRef = useRef(COLORS[0][1]);
  const tinted = useRef({});      // the crayon sheet recoloured once per colour
  const jugRef = useRef(null);    // the milk jug that follows the pointer while you press to draw
  const [wiggle, setWiggle] = useState(false);   // the cup gives a cute shake each time the pointer comes over it, but never while drawing
  const onEnter = (e) => {
    if (drawing.current || e.buttons) return;
    setWiggle(true);
  };

  const fit = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = wrap.getBoundingClientRect();
    if (canvas.width === Math.round(width * dpr) && canvas.height === Math.round(height * dpr)) return;
    // resizing clears a canvas; keep what was drawn by copying it across
    const keep = document.createElement("canvas");
    keep.width = canvas.width;
    keep.height = canvas.height;
    if (canvas.width) keep.getContext("2d").drawImage(canvas, 0, 0);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (keep.width) canvas.getContext("2d").drawImage(keep, 0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    fit();
    const ro = new ResizeObserver(fit);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [fit]);

  useEffect(() => {
    const t = textRef.current;
    const p = pathRef.current;
    if (!t || !p) return;
    const room = p.getTotalLength() * 0.96;
    const used = t.getComputedTextLength();
    setFit(used > room ? room / used : 1);
  }, [text]);

  const point = (e) => {
    const canvas = canvasRef.current;
    const r = canvas.getBoundingClientRect();
    const sx = canvas.width / r.width;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sx, sx };
  };

  // The brush is your crayon stroke (Brush.pdf): six little pieces of it, stamped along the path with the grain
  // running the way the pointer is moving, so a line comes out rough-edged and speckled like real crayon.
  const stamps = useRef(null);
  useEffect(() => {
    const img = new Image();
    img.onload = () => { stamps.current = img; };
    img.src = "/about/brush-stamps.png";
  }, []);

  const sheetFor = (hex) => {
    const img = stamps.current;
    if (!img || hex === "#ffffff") return img;
    if (!tinted.current[hex]) {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = "source-in";   // keep the crayon's grain (its alpha), swap its colour
      g.fillStyle = hex;
      g.fillRect(0, 0, c.width, c.height);
      tinted.current[hex] = c;
    }
    return tinted.current[hex];
  };

  const stroke = (from, to) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const sheet = sheetFor(colorRef.current);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    if (!sheet) {                                           // until the brush picture loads, a plain round line
      ctx.strokeStyle = colorRef.current;
      ctx.lineCap = "round";
      ctx.lineWidth = canvas.width * BRUSH;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      return;
    }
    const size = canvas.width * STAMP_SIZE;
    const angle = dist > 0.5 ? Math.atan2(dy, dx) - Math.PI / 2 : lastAngle.current;
    lastAngle.current = angle;
    const n = Math.max(1, Math.ceil(dist / (size * STAMP_SPACING)));
    ctx.globalAlpha = 0.92;
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const piece = Math.floor(Math.random() * 6);
      ctx.save();
      ctx.translate(from.x + dx * t, from.y + dy * t);
      ctx.rotate(angle + (Math.random() - 0.5) * 0.25);
      ctx.drawImage(sheet, piece * 96, 0, 96, 96, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };

  // the jug hangs from the pointer: the tip of its stream (bottom left of the picture) sits exactly on the pointer
  const moveJug = (e) => {
    const jug = jugRef.current;
    if (jug) jug.style.transform = `translate(${e.clientX - JUG_TIP.x * JUG_H * JUG_RATIO}px, ${e.clientY - JUG_TIP.y * JUG_H}px)`;
  };
  const showJug = (on) => { if (jugRef.current) jugRef.current.style.opacity = on ? "1" : "0"; };

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    moveJug(e);
    showJug(true);
    setWiggle(false);   // pressing to draw stops any shake so the strokes land where the pointer is
    const p = point(e);
    drawing.current = p;
    stroke(p, p);   // a tap leaves a dot
  };
  const onMove = (e) => {
    if (!drawing.current) return;
    moveJug(e);
    const p = point(e);
    stroke(drawing.current, p);
    drawing.current = p;
  };
  const onUp = () => { drawing.current = null; showJug(false); };

  const wipe = () => {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <section className="coffee-draw" aria-label="A cup of coffee to draw on">
      <div
        ref={wrapRef}
        className={`coffee-draw-stage${wiggle ? " is-wiggling" : ""}`}
        style={{ aspectRatio: `${COFFEE_WIDTH} / ${COFFEE_HEIGHT}` }}
        onPointerEnter={onEnter}
        onAnimationEnd={() => setWiggle(false)}
      >
        <img src="/about/coffee-cup.webp" alt="A cup of coffee on a saucer, drawn in crayon" className="coffee-draw-img" draggable="false" />
        <canvas
          ref={canvasRef}
          className="coffee-draw-canvas"
          aria-label="Drawing area over the coffee. Drag to draw in the chosen colour."
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        {/* whatever is typed bends along the saucer's rim; it sits above the drawing and lets the pointer through */}
        <svg className="coffee-draw-text" viewBox={`0 0 ${COFFEE_WIDTH} ${COFFEE_HEIGHT}`} aria-hidden="true">
          <path id="coffee-saucer-path" ref={pathRef} d={SAUCER_PATH} fill="none" stroke="none" />
          <text ref={textRef} fontSize={TEXT_SIZE * fit_} textAnchor="middle">
            <textPath href="#coffee-saucer-path" startOffset="50%" dominantBaseline="middle">{text}</textPath>
          </text>
        </svg>
      </div>
      <img ref={jugRef} className="coffee-draw-jug" src="/about/milk-cursor.png" alt="" aria-hidden="true" draggable="false" style={{ height: JUG_H }} />
      <p className="coffee-draw-hint">draw on my coffee, write on my saucer</p>
      <div className="coffee-draw-colors" role="radiogroup" aria-label="Crayon colour">
        {COLORS.map(([name, hex]) => (
          <button
            key={hex}
            type="button"
            role="radio"
            aria-checked={color === hex}
            aria-label={name}
            title={name}
            className={`coffee-draw-swatch${color === hex ? " is-on" : ""}`}
            style={{ "--c": hex }}
            onClick={() => { setColor(hex); colorRef.current = hex; }}
          />
        ))}
      </div>
      <input
        className="coffee-draw-input"
        type="text"
        value={text}
        maxLength={MAX_CHARS}
        placeholder="type something here"
        aria-label="Text to write along the saucer"
        onChange={(e) => setText(e.target.value)}
        autoComplete="off"
        spellCheck="false"
      />
      <button type="button" className="coffee-draw-wipe" onClick={() => { wipe(); setText(""); }}>wipe it clean</button>
    </section>
  );
};

export default CoffeeDraw;
