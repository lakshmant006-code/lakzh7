import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/* The tennis court for /rogo-felix: a real 3D grass court (three.js) seen through the SAME camera the game already uses for
   the ball, so the baseline sits under Felix's feet and the ball bounces on the lines.

   The game's projection is a pinhole camera: a point at depth z (0 = Felix's baseline, 1 = yours) lies at distance
   d = 1 + (1 - z) * depth, its screen x is cx + x * LX / d and its floor line is horizon + (nearY - horizon) / d.
   Here the court is built in metres (23.77 m long, singles 8.23 m wide) and the camera is set to match, so
   nothing is faked: the game's `view()` call each frame just moves the horizon and scale. */

const LEN = 23.77, HALF_S = 4.115, HALF_D = 5.49;      /* court length, singles and doubles half widths, metres */
const X_M = HALF_S / 0.92;                              /* one game x unit in metres (the singles lines sit at x = 0.92) */
const RUN_FAR = 6, RUN_NEAR = 6.4, HALF_P = 10.4;      /* grass patch: behind Felix's baseline, behind yours, half width */

/* ---------- textures, all made here (no image files) ---------- */
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function noiseGrid(n, rand) { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rand(); return g; }
function sample(g, n, x, y) {                            /* smooth, tiling value noise */
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = g[((yi % n + n) % n) * n + ((xi % n + n) % n)], b = g[((yi % n + n) % n) * n + (((xi + 1) % n + n) % n)];
  const c = g[(((yi + 1) % n + n) % n) * n + ((xi % n + n) % n)], d = g[(((yi + 1) % n + n) % n) * n + (((xi + 1) % n + n) % n)];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/* the whole patch from above: worn, mown grass with the court's white lines and the net's soft shadow */
function makeCourtTexture() {
  const PPM = 56, W = Math.round(2 * HALF_P * PPM), H = Math.round((LEN + RUN_FAR + RUN_NEAR) * PPM);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  /* the grass colour is smooth, so it is worked out on a coarse grid (fast) and smoothed up; fine detail comes from the blade grain */
  const PS = 20, SW = Math.round(2 * HALF_P * PS), SH = Math.round((LEN + RUN_FAR + RUN_NEAR) * PS);
  const sm = document.createElement("canvas"); sm.width = SW; sm.height = SH;
  const sg = sm.getContext("2d"), img = sg.createImageData(SW, SH), px = img.data;
  const r = rng(7), N1 = 64, N2 = 64, N3 = 64, g1 = noiseGrid(N1, r), g2 = noiseGrid(N2, r), g3 = noiseGrid(N3, r);
  for (let y = 0; y < SH; y++) {
    const L = y / PS - RUN_FAR, baseWear = Math.exp(-Math.pow((L - 0.4) / 2.1, 2)) + Math.exp(-Math.pow((L - LEN + 0.4) / 2.1, 2)), netWear = Math.exp(-Math.pow((L - LEN / 2) / 1.4, 2)) * 0.6;
    for (let x = 0; x < SW; x++) {
      const X = x / PS - HALF_P, xm = x / PS, ym = y / PS;
      const big = sample(g1, N1, xm / 3.06, ym / 3.06), mid = sample(g2, N2, xm / 0.74, ym / 0.74), fine = sample(g3, N3, xm / 0.2, ym / 0.2);
      const sw = (X + 20) / 1.37, stripe = 0.5 + 0.5 * Math.tanh(4 * Math.sin(sw * Math.PI)) + 0.25 * Math.sin(sw * 6.28 * 3.1);   /* mown bands along the court */
      const cen = Math.exp(-Math.pow(X / 3.4, 2)) * 0.5;
      const wear = Math.min(1, (baseWear * 0.85 + netWear) * (0.35 + 0.65 * cen + 0.2 * mid) + 0.18 * big);
      let rr = 114 + 12 * big + 11 * stripe + 6 * mid + 6 * fine, gg = 127 + 12 * big + 11 * stripe + 6 * mid + 7 * fine, bb = 85 + 8 * big + 5 * stripe + 4 * mid + 4 * fine;
      rr += wear * 30; gg += wear * 14; bb += wear * 8;                          /* dried, tan grass where it's worn */
      const k = (y * SW + x) * 4; px[k] = rr; px[k + 1] = gg; px[k + 2] = bb; px[k + 3] = 255;
    }
  }
  sg.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(sm, 0, 0, W, H);
  const P = (X, L) => [(X + HALF_P) * PPM, (L + RUN_FAR) * PPM];

  /* the net's shadow: a soft dark band a little towards you (stacked widening bands, since Safari's canvas has no blur filter) */
  for (let k = 0; k < 9; k++) {
    const grow = k * 0.09, a = P(-7.1 - grow, LEN / 2 + 0.2 - grow), b = P(7.1 + grow, LEN / 2 + 0.2 - grow), c = P(7.1 + grow, LEN / 2 + 1.5 + grow), d = P(-7.1 - grow, LEN / 2 + 1.5 + grow);
    g.fillStyle = "rgba(10,28,12,.085)"; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
  }

  /* the lines: slightly worn, never a perfect white */
  const lines = [];
  const seg = (x1, l1, x2, l2) => lines.push([P(x1, l1), P(x2, l2)]);
  const SL = 6.4;                                                                   /* service line distance from the net */
  seg(-HALF_D, 0, HALF_D, 0); seg(-HALF_D, LEN, HALF_D, LEN);                        /* baselines */
  seg(-HALF_D, 0, -HALF_D, LEN); seg(HALF_D, 0, HALF_D, LEN);                        /* doubles sidelines */
  seg(-HALF_S, 0, -HALF_S, LEN); seg(HALF_S, 0, HALF_S, LEN);                        /* singles sidelines */
  seg(-HALF_S, LEN / 2 - SL, HALF_S, LEN / 2 - SL); seg(-HALF_S, LEN / 2 + SL, HALF_S, LEN / 2 + SL);
  seg(0, LEN / 2 - SL, 0, LEN / 2 + SL);                                             /* centre service line */
  seg(0, 0, 0, 0.3); seg(0, LEN - 0.3, 0, LEN);                                      /* centre marks */
  g.save(); g.lineCap = "butt";
  for (const pass of [0, 1]) {
    g.strokeStyle = pass === 0 ? "rgba(235,238,225,.96)" : "rgba(255,255,255,.55)"; g.lineWidth = pass === 0 ? 0.095 * PPM : 0.05 * PPM;
    for (const [a, b] of lines) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  }
  g.restore();
  /* wear the lines: scuffs and bare patches of grass pushing through */
  const rr2 = rng(31);
  g.save(); g.globalCompositeOperation = "source-atop";
  for (let k = 0; k < 7000; k++) {
    const [a, b] = lines[Math.floor(rr2() * lines.length)], t = rr2();
    const x = a[0] + (b[0] - a[0]) * t + (rr2() - 0.5) * 3.2, y = a[1] + (b[1] - a[1]) * t + (rr2() - 0.5) * 3.2;
    g.fillStyle = `rgba(${70 + rr2() * 40},${110 + rr2() * 40},${44 + rr2() * 20},${0.15 + rr2() * 0.35})`;
    g.fillRect(x, y, 0.8 + rr2() * 2.2, 0.8 + rr2() * 2.2);
  }
  g.restore();
  return cv;
}

/* a fine, tileable grain of curved, tapered blades that multiplies over the grass so it stays sharp up close */
function makeBladeTexture(seed, n, scale) {
  const S = 512, cv = document.createElement("canvas"); cv.width = S; cv.height = S;
  const g = cv.getContext("2d"), r = rng(seed);
  g.fillStyle = "#8c8c8c"; g.fillRect(0, 0, S, S);
  for (let k = 0; k < n; k++) {
    const x = r() * S, y = r() * S, l = (6 + r() * 16) * scale, a = -Math.PI / 2 + (r() - 0.5) * 1.5, bend = (r() - 0.5) * l * 0.7, w = (0.9 + r() * 1.3) * scale;
    const light = r() > 0.46, v = light ? 235 + r() * 20 : 20 + r() * 50;
    g.fillStyle = `rgba(${v},${v},${v},${0.10 + r() * 0.2})`;
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    const wx = x < 30 ? [0, S] : x > S - 30 ? [-S, 0] : [0], wy = y < 30 ? [0, S] : y > S - 30 ? [-S, 0] : [0];
    for (const ox of wx) for (const oy of wy) {
      const bx = x + ox, by = y + oy, tx = bx + ca * l + nx * bend, ty = by + sa * l + ny * bend, mx = bx + ca * l * 0.5 + nx * bend * 0.9, my = by + sa * l * 0.5 + ny * bend * 0.9;
      g.beginPath(); g.moveTo(bx - nx * w * 0.5, by - ny * w * 0.5); g.quadraticCurveTo(mx - nx * w * 0.3, my - ny * w * 0.3, tx, ty); g.quadraticCurveTo(mx + nx * w * 0.3, my + ny * w * 0.3, bx + nx * w * 0.5, by + ny * w * 0.5); g.fill();
    }
  }
  return cv;
}

/* the net: fine dark knotted mesh, a thick white tape along the top, a thin one below, and the white centre strap */
function makeNetTexture() {
  const W = 1536, H = 192, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.clearRect(0, 0, W, H);
  g.strokeStyle = "rgba(18,22,20,.88)"; g.lineWidth = 1.7;
  for (let x = 0; x <= W; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.07)"; for (let y = 4; y <= H; y += 9) g.fillRect(0, y, W, 1);
  const tape = g.createLinearGradient(0, 0, 0, 30); tape.addColorStop(0, "#ffffff"); tape.addColorStop(1, "#d9dbd3");
  g.fillStyle = tape; g.fillRect(0, 0, W, 30);
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 30, W, 3);
  g.fillStyle = "#eceee6"; g.fillRect(0, H - 9, W, 9);
  g.fillStyle = "#fbfbf7"; g.fillRect(W / 2 - 12, 0, 24, H);                     /* centre strap */
  g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(W / 2 + 12, 0, 3, H);
  return cv;
}

/* everything heavy is made once, ahead of time (when the page is idle), so pressing "Play tennis" only has to draw */
let prepared = null;
export function preloadCourt() {
  if (prepared) return prepared;
  prepared = import("three").then((THREE) => new Promise((resolve) => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
    const out = { THREE };
    const steps = [() => { out.court = makeCourtTexture(); }, () => { out.blade1 = makeBladeTexture(11, 8500, 1); }, () => { out.blade2 = makeBladeTexture(53, 12000, 0.55); }, () => { out.net = makeNetTexture(); }];
    const next = () => { const f = steps.shift(); if (!f) return resolve(out); f(); idle(next); };
    idle(next);
  }));
  return prepared;
}

const TennisCourt3D = forwardRef(function TennisCourt3D(_props, ref) {
  const host = useRef(null);
  const st = useRef({ ready: false, view: null, last: "", dead: false });

  useImperativeHandle(ref, () => ({
    /* called by the game every frame with its own projection numbers */
    view(v) { st.current.view = v; st.current.draw && st.current.draw(); },
  }));

  useEffect(() => {
    const S = st.current; S.dead = false;
    let renderer = null, tex1 = null, tex2 = null, tex3 = null, tex4 = null;
    preloadCourt().then(({ THREE, court, blade1, blade2, net: netCv }) => {
      if (S.dead || !host.current) return;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.className = "fw-court3d";
      host.current.appendChild(renderer.domElement);
      renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); });
      renderer.domElement.addEventListener("webglcontextrestored", () => { S.last = ""; gm.uniforms.uReveal.value = 1; if (S.draw) S.draw(); renderer.domElement.classList.add("is-lit"); });
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(50, 1, 0.5, 600);
      cam.position.set(0, 0, 0); cam.lookAt(0, 0, -1);

      tex1 = new THREE.CanvasTexture(court); tex1.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex1.generateMipmaps = true; tex1.minFilter = THREE.LinearMipmapLinearFilter;
      tex2 = new THREE.CanvasTexture(blade1); tex2.wrapS = tex2.wrapT = THREE.RepeatWrapping; tex2.anisotropy = tex1.anisotropy;
      tex4 = new THREE.CanvasTexture(blade2); tex4.wrapS = tex4.wrapT = THREE.RepeatWrapping; tex4.anisotropy = tex1.anisotropy;
      tex3 = new THREE.CanvasTexture(netCv); tex3.colorSpace = THREE.SRGBColorSpace; tex3.anisotropy = 4;

      /* the grass patch: a plane lying in the world with y = floor; the camera is moved up instead */
      const pw = 2 * HALF_P, pl = LEN + RUN_FAR + RUN_NEAR;
      const gm = new THREE.ShaderMaterial({
        uniforms: { uCourt: { value: tex1 }, uBlade: { value: tex2 }, uBlade2: { value: tex4 }, uFar: { value: RUN_FAR * 0.95 }, uReveal: { value: 0 }, uPx: { value: 1 }, uRep: { value: new THREE.Vector2(pw / 2.2, pl / 2.2) }, uSize: { value: new THREE.Vector2(pw, pl) } },
        transparent: true, premultipliedAlpha: true, depthWrite: false,
        vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: `uniform sampler2D uCourt,uBlade,uBlade2; uniform vec2 uRep,uSize; uniform float uFar,uReveal,uPx; varying vec2 vUv;
          float bayer(vec2 p){ vec2 q=mod(floor(p),8.); float r=0.;
            for(int i=0;i<3;i++){ float l=exp2(float(i)); float bx=mod(floor(q.x/l),2.), by=mod(floor(q.y/l),2.); r+=(2.*abs(bx-by)+by)*exp2(2.*float(2-i)); }
            return r/64.; }
          void main(){
            float sweep=clamp((vUv.y-.05)/.65,0.,1.);               /* it dithers in from the near end up to the far end */
            float local=uReveal*1.7-sweep*.7;
            if(local<=bayer(gl_FragCoord.xy/(uPx*3.))) discard;
            vec3 c=texture2D(uCourt,vUv).rgb; float b=texture2D(uBlade,vUv*uRep).r*.55+texture2D(uBlade2,vUv*uRep*3.7+.31).r*.45;
            c*=0.70+0.60*b;                                  /* blades: lighter and darker flecks across the whole patch */
            float rel=dFdx(b)*.9-dFdy(b)*.9;                 /* a little relief: sunlit from the upper left */
            c*=1.0+clamp(rel*2.0,-.22,.22);
            vec2 e=min(vUv,1.-vUv)*uSize; float ed=e.x; float fd=(1.-vUv.y)*uSize.y;
            c*=0.80+0.20*smoothstep(0.,1.1,ed);              /* the turf edge dips away from the light */
            c=mix(c,c*vec3(1.08,1.06,.98),smoothstep(.0,.25,ed)*(1.-smoothstep(.25,.5,ed)));
            c*=0.96+0.08*smoothstep(0.,1.,vUv.y);
            float al=smoothstep(0.,uFar,fd)*smoothstep(0.,uFar*0.85,ed);
            gl_FragColor=vec4(c*al,al);
          }`,
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(pw, pl), gm);
      ground.rotation.x = -Math.PI / 2;
      scene.add(ground);

      /* the net and its posts, standing on the court's middle line */
      const net = new THREE.Group(); scene.add(net);
      const nm = new THREE.MeshBasicMaterial({ map: tex3, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, alphaTest: 0.02 });
      const NW = 14, NH_POST = 1.75, NH_MID = 1.5, ng = new THREE.PlaneGeometry(NW, 1, 48, 1), pos = ng.attributes.position;
      for (let i = 0; i < pos.count; i++) {                                            /* the net hangs lower in the middle */
        const x = pos.getX(i), y = pos.getY(i) + 0.5, u = Math.abs(x) / (NW / 2), top = NH_MID + (NH_POST - NH_MID) * u * u;
        pos.setY(i, y * top);
      }
      ng.computeBoundingBox();
      const netMesh = new THREE.Mesh(ng, nm); netMesh.renderOrder = 3; net.add(netMesh); ground.renderOrder = 1;
      const postM = new THREE.MeshLambertMaterial({ color: 0x4a554c });
      for (const sx of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, NH_POST + 0.08, 16), postM); p.position.set(sx * NW / 2, (NH_POST + 0.08) / 2, 0); net.add(p);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10), postM); cap.position.set(sx * NW / 2, NH_POST + 0.08, 0); net.add(cap);
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.06, 18), postM); foot.position.set(sx * NW / 2, 0.03, 0); net.add(foot);
      }
      scene.add(new THREE.AmbientLight(0xffffff, 1.05)); const sun = new THREE.DirectionalLight(0xfff2d6, 1.5); sun.position.set(-3, 8, 4); scene.add(sun);

      S.ready = true;
      S.draw = () => {
        const v = S.view; if (!v || !S.ready) return;
        const key = [v.W, v.H, v.cx, v.horizon, v.nearY, v.LX, v.depth].map((n) => Math.round(n * 4)).join();
        if (key === S.last) return; S.last = key;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr); renderer.setSize(v.W, v.H, false);
        renderer.domElement.style.width = v.W + "px"; renderer.domElement.style.height = v.H + "px";
        /* metres per px, and the pinhole's focal length in px, from the game's own numbers */
        const pxPerM = v.LX / X_M;
        const Fm = LEN / v.depth, Fpx = Fm * pxPerM, near = 1.5;
        const Hc = (v.nearY - v.horizon) / pxPerM;                                 /* the eye's height above the grass, metres */
        const l = -v.cx * near / Fpx, rgt = (v.W - v.cx) * near / Fpx, top = v.horizon * near / Fpx, bot = -(v.H - v.horizon) * near / Fpx;
        cam.projectionMatrix.makePerspective(l, rgt, top, bot, near, 700);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        cam.position.set(0, 0, 0);
        /* the court: the near baseline (z = 1) lies Fm metres ahead of the eye, the far one LEN further on */
        ground.position.set(0, -Hc, -(Fm + LEN / 2 + (RUN_FAR - RUN_NEAR) / 2));
        net.position.set(0, -Hc, -(Fm + LEN / 2));
        S.render();
      };
      S.render = () => {
        cancelAnimationFrame(S.raf);
        const q = Math.max(0, Math.min(1, (performance.now() - S.t0) / 1700)), e = q * q * (3 - 2 * q);   /* a soft in and out */
        gm.uniforms.uReveal.value = e; gm.uniforms.uPx.value = renderer.getPixelRatio();
        const nv = Math.max(0, Math.min(1, (e - 0.55) / 0.45)); nm.opacity = nv; net.visible = nv > 0.01;
        renderer.render(scene, cam);
        if (q < 1) S.raf = requestAnimationFrame(S.render); else renderer.domElement.classList.add("is-lit");     /* the soft shadow only once it has settled */
      };
      S.t0 = Infinity;
      S.draw();                                                                    /* first frame: nothing shows yet, but it compiles and uploads */
      [tex1, tex2, tex4, tex3].forEach((t) => renderer.initTexture(t));
      gm.uniforms.uReveal.value = -1; renderer.render(scene, cam);
      requestAnimationFrame(() => requestAnimationFrame(() => { S.t0 = performance.now(); S.render(); }));
    });
    return () => {
      S.dead = true; S.ready = false; S.draw = null; S.last = ""; cancelAnimationFrame(S.raf);
      if (renderer) { renderer.dispose(); renderer.domElement.remove(); }
      [tex1, tex2, tex3, tex4].forEach((t) => t && t.dispose());
    };
  }, []);

  return <div ref={host} className="fw-court3d-host" aria-hidden="true" />;
});

export default TennisCourt3D;
