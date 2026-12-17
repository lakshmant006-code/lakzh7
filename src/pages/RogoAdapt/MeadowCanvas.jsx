import React, { useEffect, useRef } from "react";

/* The Home hero's meadow, alive: a three.js full-bleed quad whose fragment shader bends the photo
   with slow, layered wind. Sunlit blades sway more than shaded ones, and soft gusts roll across the
   grass from upper left to lower right. The CSS background photo stays underneath as the fallback
   (no WebGL, reduced motion, or while three.js loads). */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size in px
uniform vec2 uImg;      // image size in px
uniform float uTime;
uniform vec2 uPointer;  // 0..1, eased
uniform float uHover;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main() {
  // background-size: cover; background-position: 50% 42%
  float rc = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  vec2 scale = rc > ri ? vec2(1.0, ri / rc) : vec2(rc / ri, 1.0);
  vec2 uv = (vUv - vec2(0.5, 0.58)) * scale + vec2(0.5, 0.58);
  uv.y = clamp(uv.y, 0.0, 1.0);

  float t = uTime;
  // the blades in the photo lean along this direction
  vec2 lean = normalize(vec2(0.55, -1.0));
  vec2 across = vec2(-lean.y, lean.x);

  // big slow gusts travelling diagonally, plus fine per-blade flutter
  float gust = fbm(vec2(dot(uv, across) * 2.2 - t * 0.22, dot(uv, lean) * 1.2 + t * 0.05));
  float flutter = noise(uv * vec2(90.0, 140.0) + vec2(t * 1.6, -t * 1.1)) - 0.5;
  float sway = sin(t * 0.9 + dot(uv, across) * 9.0 + gust * 6.0);

  // sunlit grass moves more than the shaded side
  vec3 base = texture2D(uTex, uv).rgb;
  float lit = smoothstep(0.18, 0.7, dot(base, vec3(0.299, 0.587, 0.114)));
  float amp = mix(0.0018, 0.0055, lit) * (0.55 + gust);

  // a gentle push away from the pointer while hovering
  vec2 pd = uv - uPointer;
  float near = exp(-dot(pd, pd) * 40.0) * uHover;

  vec2 off = across * (sway * amp + flutter * 0.0012 * lit) + normalize(pd + 1e-4) * near * 0.006;
  vec3 col = texture2D(uTex, uv + off).rgb;

  // light catching the tips as a gust passes
  col += vec3(0.06, 0.07, 0.02) * smoothstep(0.55, 0.85, gust) * lit;
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function MeadowCanvas({ src }) {
  const ref = useRef(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (dead) return;
      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: keep the CSS photo
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      const canvas = renderer.domElement;
      canvas.className = "rg-meadow-gl";
      host.appendChild(canvas);

      const uniforms = {
        uTex: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uImg: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
      };
      const scene = new THREE.Scene();
      const camera = new THREE.Camera();
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, depthTest: false });
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      scene.add(quad);

      const size = () => {
        const r = host.getBoundingClientRect();
        renderer.setSize(Math.max(1, r.width), Math.max(1, r.height), false);
        uniforms.uRes.value.set(r.width, r.height);
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(host);

      // pointer, eased toward its target
      const target = { x: 0.5, y: 0.5, h: 0 };
      const hero = host.parentElement;
      const onMove = (e) => {
        const r = host.getBoundingClientRect();
        target.x = (e.clientX - r.left) / r.width;
        target.y = 1 - (e.clientY - r.top) / r.height;
        target.h = 1;
      };
      const onLeave = () => { target.h = 0; };
      hero.addEventListener("pointermove", onMove);
      hero.addEventListener("pointerleave", onLeave);

      // only animate while visible
      let visible = true;
      const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
      io.observe(host);

      let raf = 0;
      const t0 = performance.now();
      const tick = (now) => {
        raf = requestAnimationFrame(tick);
        if (!visible || document.hidden || !uniforms.uTex.value) return;
        uniforms.uTime.value = (now - t0) / 1000;
        const p = uniforms.uPointer.value;
        p.x += (target.x - p.x) * 0.06;
        p.y += (target.y - p.y) * 0.06;
        uniforms.uHover.value += (target.h - uniforms.uHover.value) * 0.04;
        renderer.render(scene, camera);
      };

      new THREE.TextureLoader().load(src, (tex) => {
        if (dead) { tex.dispose(); return; }
        tex.colorSpace = THREE.NoColorSpace; // sample raw sRGB and write it straight out: matches the photo
        tex.minFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;
        uniforms.uTex.value = tex;
        uniforms.uImg.value.set(tex.image.width, tex.image.height);
        renderer.render(scene, camera);
        requestAnimationFrame(() => canvas.classList.add("is-on"));
      });
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        hero.removeEventListener("pointermove", onMove);
        hero.removeEventListener("pointerleave", onLeave);
        uniforms.uTex.value?.dispose();
        quad.geometry.dispose();
        mat.dispose();
        renderer.dispose();
        canvas.remove();
      };
    });

    return () => { dead = true; cleanup(); };
  }, [src]);

  return <div ref={ref} className="rg-meadow" aria-hidden="true" />;
}
