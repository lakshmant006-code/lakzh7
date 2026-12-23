import React, { useEffect, useRef } from "react";

/* Text waterfall, in Three.js (needs the `three` package). A sentence is set in white strands on black that pour over the top like water and bend
   outward as they come out at the bottom:
     - Every strand is one unbroken line of text, set with real letter widths (measured from the font) plus Tracking. It slides over the lip slowly
       and only ever gains speed on the way down; the letters grow with it, so the spacing always holds.
     - Strands pour at slightly different speeds, and a soft ripple travels down through all of them. The whole flow surges a little, like water.
     - Each letter leaves a faint trail behind it (Silk), the way falling water blurs.
     - The strands run straight down side by side and bend outward, the outer ones most (Bend).
   Every letter is one instance of a quad cut from a glyph atlas; where it is, how big and how it is turned is worked out in the vertex shader,
   so thousands of letters cost a few draw calls. It stops drawing while it is off screen. Move the pointer to swing the camera.
   Speed: how fast the water runs. Fall: how much extra pull there is on the way down. Settle: how far down that pull lasts. Scatter: how loose the
   letters are at the lip. Silk: length of the trails. Ripple: how far the strands sway. Tracking: extra space between letters (em).
   Strands, Size, Bend, Height and Lens shape the picture. */
const VERT = /* glsl */ `
attribute vec4 aInfo;          // x: strand number from the middle, y: where the letter sits along its strand (em), z: atlas cell, w: the strand's own start
attribute vec4 aSeed;          // three randoms for this letter, and the strand's speed variation
uniform float uTime, uFlow, uScatter, uSize, uLen, uGap, uCells, uZFar, uZNear, uFan, uFall, uSettle, uLnr, uSilk, uRipple, uEcho, uAlpha;
varying vec2 vUv; varying float vFade;
const float A = 0.45, B = 1.15;                                                     // letter scale along the path: A at the top, A + B at the bottom
float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }   // no jolt at either end
float bend(float uc) { return uGap * (0.5 + uFan * uc * uc); }                      // straight down at first, then bending out
void main() {
  float zr = uZNear - uZFar;
  float qn = fract(1.0 - aInfo.y / uLen + aInfo.w + uFlow * 0.11 * aSeed.w);        // the letter's slot along the line, in letter widths
  float s = (A / B) * (exp(qn * uLnr) - 1.0);                                       // ... turned into a place along the path: it speeds up as the letters grow
  // the pull: the same for a whole strand, so its letters stay evenly set; a touch of difference per letter at the lip
  float own = fract(aInfo.w * 7.31), lag = mix(0.08, 0.2, own) * uFall + (aSeed.x - 0.5) * 0.05 * uScatter, zone = mix(0.78, 0.95, aSeed.w * 5.0 - 4.5) * uSettle;
  float e = ease(s / zone), u = s - lag * (1.0 - e);
  u -= uEcho * uSilk * 0.8 / uLen * (u + 0.4);                                      // trails: the same letter a moment ago, longer where it runs faster
  float uc = max(u, 0.0), z = uZFar + zr * u;
  float wave = uc * 7.0 - uTime * 1.5 + aInfo.x * 0.32, amp = uRipple * uGap * 0.55 * smoothstep(0.02, 0.5, uc);
  float x = aInfo.x * bend(uc) + sin(wave) * amp;
  float dx = aInfo.x * uGap * uFan * 2.0 * uc + cos(wave) * 7.0 * amp;
  float k = (1.0 - e) * uScatter;                                                    // a little loose until the strand has formed
  x += (aSeed.y - 0.5) * k * 0.5;
  float a = (aSeed.z - 0.5) * k * 1.6, c = cos(a), sn = sin(a);
  float sc = uSize * (A + B * min(uc, 1.0));                                         // small at the top, big where it comes out
  vec2 p = position.xy * sc * 1.25; p = vec2(c * p.x - sn * p.y, sn * p.x + c * p.y);
  vec2 r = -normalize(vec2(dx, zr)); vec2 up = vec2(r.y, -r.x);                      // the text reads back up its path
  vec3 world = vec3(x + p.x * r.x + p.y * up.x, 0.0, z + p.x * r.y + p.y * up.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  vUv = vec2((aInfo.z + uv.x) / uCells, uv.y);
  vFade = uAlpha * smoothstep(0.0, 0.07, s) * (1.0 - smoothstep(0.88, 1.0, s));      // fades in at the lip and out at the end, never pops
}`;
const FRAG = /* glsl */ `
uniform sampler2D uMap; varying vec2 vUv; varying float vFade;
void main() { float a = texture2D(uMap, vUv).a * vFade; if (a < 0.02) discard; gl_FragColor = vec4(0.96, 0.96, 0.94, a); }`;

export default function TextWaterfall({ text = "WE ARE ALREADY INFINITE.", speed = 1, strands = 18, fall = 1, settle = 1, scatter = 0.2, silk = 0.6, ripple = 0.5, tracking = 0.04, size = 1.2, fan = 5.5, height = 26, lens = 30, label = 1 }) {
  const host = useRef(null), cfg = useRef({});
  cfg.current = { speed, scatter, height, lens, fall, settle, silk, ripple };
  useEffect(() => {
    let dead = false, cleanup = () => {};
    import("three").then((THREE) => {
      if (dead) return;
      const el = host.current, renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.setClearColor(0x000000, 1);
      renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      el.appendChild(renderer.domElement);
      // a glyph atlas, one cell per distinct letter; the font's own advance widths give the real spacing
      const T = text.toUpperCase(), chars = [...new Set(T.replace(/\s/g, "").split(""))], CELL = 128, FONT = CELL * 0.8, cv = document.createElement("canvas");
      cv.width = CELL * chars.length; cv.height = CELL; const g = cv.getContext("2d");
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = `800 ${FONT}px Inter, "Helvetica Neue", Arial, sans-serif`;
      chars.forEach((ch, i) => g.fillText(ch, CELL * i + CELL / 2, CELL * 0.82));
      const adv = (ch) => g.measureText(ch).width / FONT;                           // the letter's width in ems
      const tex = new THREE.CanvasTexture(cv); tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
      const glyphs = T.split(""), sentence = glyphs.reduce((w, ch) => w + (ch === " " ? Math.max(0.28, adv(" ")) : adv(ch)) + tracking, 0) + 0.5;   // one pass of the sentence, with a gap before it repeats
      // the path is 56 long; with letters growing from A to A+B, exactly `Q` ems fit along it: round to whole sentences and nudge the size to match
      const ZFAR = -34, ZNEAR = 22, zr = ZNEAR - ZFAR, A = 0.45, B = 1.15, lnr = Math.log((A + B) / A), Q = (zr * lnr) / (B * size), reps = Math.max(1, Math.round(Q / sentence)), uLen = reps * sentence, sizeEff = (zr * lnr) / (B * uLen);
      const per = glyphs.filter((ch) => ch !== " ").length * reps, total = strands * per;
      const base = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry(); geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.uv = base.attributes.uv;
      const info = new Float32Array(total * 4), seed = new Float32Array(total * 4), rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      let n = 0;
      for (let s = 0; s < strands; s++) {
        const phase = rnd(), sv = 0.9 + rnd() * 0.2; let em = 0;
        for (let r = 0; r < reps; r++) for (const ch of glyphs) { const w = ch === " " ? Math.max(0.28, adv(" ")) : adv(ch);
          if (ch !== " ") { info.set([s - (strands - 1) / 2, em + w / 2, chars.indexOf(ch), phase], n * 4); seed.set([rnd(), rnd(), rnd(), sv], n * 4); n++; }
          em += w + tracking; }
      }
      geo.setAttribute("aInfo", new THREE.InstancedBufferAttribute(info, 4)); geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4)); geo.instanceCount = n;
      const c0 = cfg.current, U = { uMap: { value: tex }, uTime: { value: 0 }, uFlow: { value: 0 }, uScatter: { value: c0.scatter }, uSize: { value: sizeEff }, uLen: { value: uLen }, uGap: { value: sizeEff * 0.62 * 1.2 }, uCells: { value: chars.length },
        uZFar: { value: ZFAR }, uZNear: { value: ZNEAR }, uFan: { value: fan }, uFall: { value: c0.fall }, uSettle: { value: c0.settle }, uSilk: { value: c0.silk }, uRipple: { value: c0.ripple }, uLnr: { value: lnr } };
      const scene = new THREE.Scene();
      // the letters, and behind them ten faint copies, each a moment later: together they blur into a trail
      const TRAIL = 10, layers = Array.from({ length: TRAIL + 1 }, (_, i) => {
        const alpha = i === TRAIL ? 1 : 0.015 + 0.1 * (i / TRAIL) ** 1.5;
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { ...U, uEcho: { value: (TRAIL - i) / TRAIL }, uAlpha: { value: alpha } } });
        const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = i; scene.add(mesh); return mesh;
      });
      const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400), P = { x: 0, y: 0, tx: 0, ty: 0 };
      const resize = () => { const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
      resize(); const ro = new ResizeObserver(resize); ro.observe(el);
      const mv = (e) => { const r = el.getBoundingClientRect(); P.tx = ((e.clientX - r.left) / r.width - 0.5) * 2; P.ty = ((e.clientY - r.top) / r.height - 0.5) * 2; };
      window.addEventListener("pointermove", mv, { passive: true });
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; let raf = 0, last = 0, t = 0, flow = 0, run = c0.speed;
      const frame = (now) => { raf = requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; const c = cfg.current, k = 1 - Math.exp(-dt * 5);
        run += (c.speed - run) * k;                                                  // changing Speed runs the water faster or slower, it never jumps
        if (!reduce) { t += dt; flow += dt * run * (1 + 0.1 * Math.sin(t * 0.55) + 0.05 * Math.sin(t * 1.27)); }
        U.uTime.value = t; U.uFlow.value = flow;
        for (const [name, v] of [["uScatter", c.scatter], ["uFall", c.fall], ["uSettle", c.settle], ["uRipple", c.ripple], ["uSilk", c.silk * Math.min(1, run)]]) U[name].value += (v - U[name].value) * k;
        layers.forEach((m, i) => { m.visible = i === TRAIL || U.uSilk.value > 0.02; });
        P.x += (P.tx - P.x) * (1 - Math.exp(-dt * 2.5)); P.y += (P.ty - P.y) * (1 - Math.exp(-dt * 2.5));
        cam.fov = c.lens; cam.updateProjectionMatrix(); cam.position.set(P.x * 4, c.height - P.y * 2, 26); cam.lookAt(P.x * 1.5, 0, -6); renderer.render(scene, cam); };
      const io = new IntersectionObserver(([en]) => { cancelAnimationFrame(raf); raf = 0; if (en.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); } }); io.observe(el);
      cleanup = () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener("pointermove", mv); geo.dispose(); base.dispose(); layers.forEach((m) => m.material.dispose()); tex.dispose(); renderer.dispose(); renderer.domElement.remove(); };
    });
    return () => { dead = true; cleanup(); };
  }, [text, strands, size, tracking, fan]);
  return (
    <div ref={host} style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#000", borderRadius: 10 }}>
      {label ? <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, zIndex: 2, padding: "6px 8px 7px", background: "#000", boxShadow: "inset 0 0 0 1px #2a2a2a", color: "#f5f5f3", font: "500 8px/1.35 ui-monospace, Menlo, monospace", letterSpacing: ".04em", borderBottomRightRadius: 4, pointerEvents: "none" }}>STG V.WATERFALL<br /><span style={{ color: "#8d8d88" }}>a kinetic type generator</span></div> : null}
    </div>
  );
}
