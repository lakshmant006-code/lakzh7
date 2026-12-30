// The iPhone app's side of the page. In a browser this file does nothing.
// In the app, Swift measures the room (with the LiDAR sensor, or with the camera and motion alone where there is none), watches for hands, hears, speaks and asks Claude;
// it answers calls made with `call`, and sends events in through window.museEvent.
const port = globalThis.window?.webkit?.messageHandlers?.muse ?? null;
export const native = !!port;
export const call = (name, args = {}) => port.postMessage({ name, ...args });
const listeners = new Map(); export const on = (type, fn) => listeners.set(type, fn);
const fail = e => { const m = String(e?.message ?? e ?? ''), code = /^(no_key|rate_limited|refused|offline|bad_key|cancelled)/.exec(m)?.[1]; return { code: code || 'error', message: m }; };

// Claude's reply should be JSON alone; take the outermost object in case a word slips in around it.
export function readJSON(text) { const a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a < 0 || b <= a) throw { code: 'unreadable' }; return JSON.parse(text.slice(a, b + 1)); }

if (native) {
  window.museEvent = e => listeners.get(e.type)?.(e); document.documentElement.classList.add('native'); if (window.museWait) document.documentElement.dataset.wait = ''; let n = 0;
  const sample = {
    limits: async () => ({ images: true }),
    async json(prompt, { images, signal } = {}) {
      const id = ++n, stop = () => call('cancel', { id }).catch(() => {}); if (signal?.aborted) throw { code: 'cancelled' }; signal?.addEventListener('abort', stop, { once: true });
      try { return readJSON(await call('claude', { id, prompt, frame: images?.[0]?.frame ?? null })); } catch (e) { throw e?.code ? e : fail(e); } finally { signal?.removeEventListener('abort', stop); }
    },
  };
  const tts = { speak: (text, { mood, often } = {}) => call('speak', { text, mood: mood || 'happy', often: !!often }).catch(e => { throw fail(e); }), stop: () => { call('hush').catch(() => {}); } };
  window.claude = { use: async name => ({ sample, tts })[name] ?? null };
  // The same shape as the browser's own speech recognition, so the page need not know the difference.
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    async start() { on('heard', e => { if (e.done) { on('heard', () => {}); this.onend?.(); } else this.onresult?.({ results: [Object.assign([{ transcript: e.text }], { isFinal: !!e.final })] }); }); try { await call('listen'); } catch { this.onerror?.({ error: 'not-allowed' }); this.onend?.(); } }
    abort() { on('heard', () => {}); call('deaf').catch(() => {}); this.onend?.(); }
  };
}

// The phone's camera and LiDAR, in place of the browser's camera.
export class NativeEyes {
  constructor() { this.live = false; this.lidar = true; this.light = 100; this.q = null; this.pose = null; on('pose', p => { this.q = p.q; this.pose = p; }); on('pin', p => this.onpin?.(p.pos)); on('lost', () => { if (this.live) { this.live = false; this.onlost?.(); } }); }
  async senseTurning() {}
  async open() { try { const r = await call('open'); this.lidar = r?.lidar !== false; } catch (e) { const f = fail(e); throw Object.assign(new Error(f.message), { name: /tracking/i.test(f.message) ? 'NoTracking' : 'NotAllowedError' }); } this.live = true; }
  get size() { return this.pose ? [this.pose.w, this.pose.h] : [1440, 1920]; }
  // Which camera picture the page has just drawn over. The app shows exactly that one behind it, so the two never drift apart.
  drawn(n) { call('drawn', { n }).catch(() => {}); }
  // Level surfaces along lines from your eye: points of the picture in, places in the room out. null where there is none.
  async ground(points) { return await call('ground', { points }).catch(() => []); }
  // Hold on to a place: if the phone corrects its idea of the room, `onpin` tells by how much.
  pin(p) { call('pin', { pos: p }).catch(() => {}); }
  // One still, kept on the Swift side under a number. Only the number comes here.
  async picture() { const p = await call('grab').catch(() => null); return p && { blob: { frame: p.id }, q: p.q, size: [p.w, p.h], cam: { q: p.q, w: p.w, h: p.h, f: p.f, at: { x: p.pos[0], z: p.pos[2] }, y: p.pos[1] } }; }
  // Where points of that still are in the room, from the depth sensor. null where it could not tell.
  async place(blob, points) { return points.length ? await call('place', { id: blob.frame, points }).catch(() => []) : []; }
  // Have one thing from that still made into a 3D model. The app cuts it out, sends the cut-out to SAM 3D, slims the answer down and
  // gives back an address to load it from. Ask before letting go of the still.
  async make(blob, box, name) { const r = await call('make', { id: blob.frame, box, about: name }), b = await fetch(r.url); if (!b.ok) throw new Error('the model did not load'); call('made', { url: r.url }).catch(() => {}); return { bytes: await b.arrayBuffer(), seconds: r.seconds }; }
  // Has he a voice that can laugh and sigh (ElevenLabs), or the phone's own?
  expressive() { return call('expressive').then(v => v === true).catch(() => false); }
  canMake() { return call('canMake').then(v => v === true).catch(() => false); }
  drop(blob) { call('drop', { id: blob.frame }).catch(() => {}); }
  close() { this.live = false; call('close').catch(() => {}); }
  stopTurning() { this.q = null; this.pose = null; call('still').catch(() => {}); }
}
