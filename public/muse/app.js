// Joins the parts: brain.js (what Muse knows and says), eyes.js or native.js (the phone), mapper.js (the plan of the room),
// stage.js (3D) and glass.js (panels). Three phases: 'start'; 'real', the plain house; 'with', after you say "Muse".
import { Stage } from './stage.js';
import { TYPE } from './glass.js';
import { Brain } from './brain.js';
import { wantsModel } from './asks.js';
import { Steady } from './smooth.js';
import { findPlace, findWall, sightline, FLOOR } from './ground.js';
import { Pace } from './pace.js';
import { CameraEyes, turn, focal, cover, pictureToScreen } from './eyes.js';
import { Mapper, EYE } from './mapper.js';
import { native, NativeEyes, on, call } from './native.js';
import { modelFromBytes } from './makings.js';
import { browserVoice } from './voice.js';
import { createTouch, heft } from './touch.js';
import { GRID, perch } from './perch.js';
import { offline } from './offline.js';
import { modelRoom, FOOD, toStage } from './model-kitchen.js';

const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), body = document.body, now = () => performance.now();
const el = (tag, props = {}, ...kids) => { const o = Object.assign(document.createElement(tag), props); o.append(...kids); return o; };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, any = list => list[Math.floor(Math.random() * list.length)];

/* ---------- what this page may use. Each is null where it is not available ---------- */
const use = n => (window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
const caps = { sample: undefined, tts: undefined, permissions: undefined }, ready = Object.fromEntries(Object.keys(caps).map(n => [n, use(n).then(v => (caps[n] = v))])), within = (p, ms) => Promise.race([p, sleep(ms).then(() => null)]);

// On a page of its own, outside claude.ai, he speaks with the browser's voice and knows a few fixed things.
const site = document.documentElement.dataset.site !== undefined, mouth = site ? browserVoice() : null; if (mouth) caps.tts = mouth, ready.tts = Promise.resolve(mouth);

/* ---------- the parts ---------- */
const stage = new Stage($('canvas'), { calm }), glass = stage.glass, map = new Mapper(), eyes = native ? new NativeEyes() : new CameraEyes($('video')), touch = createTouch();
const sees = () => native || !!caps.sample;   // may pictures be understood? Without Claude the camera only shows you your room, and stays on the phone
let phase = 'start', mode = 'model', guest = false, asked = 0, renewals = 0, lookedOnce = false, lastTalk = -1e9;
const brain = new Brain({ ask, on: happened }), standIn = offline(brain); brain.measured = native;   // in the app, the phone measures the room itself
async function ask(prompt, o) {
  if (o.kind === 'look' && o.images[0].model) { await sleep(300); return { items: o.images[0].items, remark: '' }; }
  if (!caps.sample) { if (o.kind === 'look') throw { code: 'no_sight' }; guest = true; return standIn(prompt, o); }
  guest = false; const opts = { signal: o.signal, cache: false, modelTier: 'default' }; if (o.images) opts.images = o.images;
  try { return await caps.sample.json(prompt, opts); }
  catch (e) { if (e?.code === 'not_granted') { caps.sample = null; if (o.kind !== 'look') { guest = true; return standIn(prompt, o); } } throw e; }
}
const POSE = { happy: 'idle', thinking: 'idle', unsure: 'unsure', listening: 'listen', celebrating: 'done' };
function happened(e, d) {
  const muse = { act: p => { if (!stage.makings?.busy) stage.muse.act(p); } }, empty = () => stage.makings.letGo();   // what is in his hands stays there while you talk
  if (e === 'forgot') { map.dropFood(d.id); stage.makings?.drop(d.id); }
  if (e === 'empty') { stage.makings?.clear(); coming.length = 0; }
  if (e === 'forgot' || e === 'empty') stage.sync(map, brain.items);
  if (['kept', 'forgot', 'empty', 'listed'].includes(e)) knows();
  if (phase !== 'with') return;
  if (e === 'thinking') { hush(); if (!stage.bowls.some(b => b.state === 'held')) muse.act(brain.chosen ? 'hold' : 'think'); caption('…'); }
  if (e === 'said') { if (!stage.bowls.some(b => b.state === 'held')) muse.act(brain.chosen ? 'hold' : POSE[d.mood]); if (d.mood === 'celebrating') setTimeout(() => stage.muse.state.task === 'done' && muse.act(brain.chosen ? 'hold' : 'idle'), 3200); speak(d.say, { mood: d.mood, fresh: true }); if (guest && !happened.told) { happened.told = true; $('note').textContent = 'Claude is not available here, so Muse knows only a few things.'; } steps(); meals(); }
  if (e === 'offered') { empty(); stage.offer(d); stage.muse.act('compare'); meals(); }
  if (e === 'forgot') { const left = new Set(brain.meals.map(m => m.id)); stage.bowls.forEach(b => { if (b.state === 'held' && !left.has(b.id)) b.state = 'fade'; }); queueMicrotask(meals); }
  if (e === 'refused') { stage.refuse(d.id); meals(); }
  if (e === 'chosen') { empty(); stage.serve(d.id); stage.muse.act('hold'); meals(); steps(); }
  if (e === 'unchosen') { stage.unserve(); if (stage.muse.state.task === 'hold') muse.act('idle'); steps(); }
  if (e === 'step') steps();
  if (e === 'timer') addTimer(d);
  if (e === 'listed') list(true);
  if (e === 'stopped') { hush(); muse.act('listen'); if (d) caption('Okay, dropping that.', 1800); }
  if (e === 'trouble') { hush(); muse.act('unsure'); speak(d?.code === 'rate_limited' ? 'I need a short rest. Ask me again in a minute.' : d?.code === 'no_key' || d?.code === 'bad_key' ? 'I need a working Claude key before I can think.' : d?.code === 'offline' ? 'I can’t reach my thoughts. Is the phone online?' : d?.code === 'refused' ? 'I’d rather leave that one. What else is going on?' : 'I lost that one. Say it again?'); }
  if (e === 'empty') { stage.clearMeals(); stage.unserve(); steps(); meals(); list(false); }
}

/* ---------- glass around Muse ---------- */
let sayEnds = 0;
const fit = w => Math.min(w, stage.W - 24), foot = y => (stage.tall ? -0.72 : y);   // held upright, the bottom row moves up, clear of the menu and the edge of the phone
function caption(t, ms = 60000) { if (phase !== 'with') return; const low = stage.above || (brain.meals.length && !brain.chosen && !stage.tall), left = brain.chosen && brain.steps.length;   // beside Muse, or under the picture when its hands are full
  glass.set('say', low ? { rows: [{ t, size: 17, weight: 500 }], width: fit(560), pad: 13, align: 'center', head: [0, foot(-0.86)] } : { rows: [{ t, size: 20, weight: 500 }], width: stage.tall ? fit(340) : left ? 290 : 380, pad: stage.tall ? 16 : 20, at: () => stage.beside(left ? -1 : 1, 1.12, 'say'), tilt: left ? 0.05 : -0.05 }); sayEnds = now() + ms; $('live').textContent = t; }
function note(t, ms = 5000) { if (!t) return glass.hide('note'); glass.set('note', { rows: [{ t, size: 14, color: TYPE.SOFT }], width: fit(420), pad: 12, align: 'center', head: [0, foot(-0.8)] }); clearTimeout(note.t); note.t = setTimeout(() => glass.hide('note'), ms); }
function meals() {
  const offer = phase === 'with' && !brain.chosen ? brain.meals : []; for (const i of [0, 1]) { const m = offer[i]; if (!m) { glass.hide(`meal${i}`); continue; }
    glass.set(`meal${i}`, { rows: [{ t: m.name, size: 20, weight: 600 }, { t: `${m.minutes} min${m.need.length ? ` · + ${m.need[0]}` : ''}`, size: 15 }], width: stage.tall ? Math.min(230, Math.floor((stage.W - 60) / 2)) : 230, pad: stage.tall ? 14 : 18, at: () => { const p = stage.bowlAt(m.id); if (!p) return null; if (stage.tall) return stage.stacked(`meal${i}`); const c = stage.liveCam, r = p.clone().set(1, 0, 0).applyQuaternion(c.quaternion); p.y += 0.17 + ((glass.items.get(`meal${i}`)?.h || 96) + 24) * Math.tan(c.fov * Math.PI / 360) * p.distanceTo(c.position) / stage.H; return p.addScaledVector(r, i ? 0.26 : -0.26); }, tilt: i ? -0.05 : 0.05, buttons: [{ id: `yes:${m.id}`, t: 'Cook', main: true }, { id: `no:${m.id}`, t: 'No' }] }); }
  controls();
}
function steps() {
  const m = brain.chosen, s = brain.steps; if (phase !== 'with' || !m || !s.length) { glass.hide('step'); return controls(); }
  const last = brain.step === s.length - 1; glass.set('step', { rows: [{ t: `${brain.step + 1} of ${s.length}`, size: 14 }, { t: s[brain.step], size: 20, weight: 600, gap: 2 }], width: 270, fixed: true, pad: 20, at: () => (stage.above ? null : stage.beside(1, 1.0, 'step')), tilt: -0.05, buttons: [...(brain.step ? [{ id: 'back', t: 'Back' }] : []), { id: 'next', t: last ? 'It’s ready' : 'Next', main: true }] }); controls();
}
function list(show) { if (!show || !brain.list.length || phase !== 'with') return glass.hide('list'); glass.set('list', { rows: [...brain.list.slice(-6).map(t => ({ t, size: 18, icon: TYPE.BLUE, gap: 3 }))], width: 260, ...(stage.tall && glass.has('step') ? { head: [-0.96, 0.62] } : { at: () => (stage.above ? null : stage.beside(-1, 0.95, 'list')), tilt: 0.05 }) }); clearTimeout(list.t); list.t = setTimeout(() => glass.hide('list'), 14000); }

const timers = [];
function addTimer({ minutes, label }) { if (timers.length < 3) timers.push({ label, ends: Date.now() + minutes * 60000, all: minutes * 60000 }); }
function tick() {   // timers stay in the corner of your view
  for (const t of [...timers]) if (t.ends <= Date.now()) { timers.splice(timers.indexOf(t), 1); chime(); touch.feel('time'); if (phase === 'with') { stage.muse.act('idle'); stage.muse.wave(3); speak(`Time is up${t.label === 'timer' ? '' : ` for the ${t.label}`}.`); } else note(`Time is up: ${t.label}`, 8000); }
  [0, 1, 2].forEach(i => { const t = timers[i]; if (!t || phase === 'start') return glass.hide(`time${i}`); const s = Math.max(0, Math.ceil((t.ends - Date.now()) / 1000)); glass.set(`time${i}`, { rows: [{ t: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}  ${t.label}`, size: 16, weight: 600 }], ring: Math.round(s * 1000 / t.all * 60) / 60, pad: 12, head: stage.tall ? [0.96, 0.82 - i * 0.12] : [0.96, 0.86 - i * 0.3] }); });
}
function chime() { try { const a = new AudioContext(); [660, 880].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * 0.18; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.75); }); setTimeout(() => a.close(), 1500); } catch { /* silence is fine */ } }

// Small sounds, made on the spot.
let audio = null; const noise = f => { try { audio ||= new AudioContext(); if (audio.state === 'suspended') audio.resume(); f(audio, audio.currentTime); } catch { /* silence is fine */ } };
const note1 = (a, t, f, to, long, loud, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + long); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + long); o.connect(g).connect(a.destination); o.start(t); o.stop(t + long + 0.05); };
function pop(f = 500, loud = 0.1) { noise((a, t) => note1(a, t, f * 1.6, f, 0.16, loud)); }
function crackle(long = 4.6) { noise((a, t) => { const n = Math.floor(a.sampleRate * long), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let lo = 0; for (let i = 0; i < n; i++) { const u = i / n; lo += (Math.random() * 2 - 1 - lo) * 0.045; d[i] = lo * 1.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.8; if (Math.random() < 0.0011 * Math.sin(Math.PI * u)) for (let k = 0; k < 90 && i + k < n; k++) d[i + k] += (Math.random() * 2 - 1) * 0.5 * Math.exp(-k / 16); } const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = 0.34; s.connect(g).connect(a.destination); s.start(t); }); }
function clack(long = 3.4) { noise((a, t) => { for (let i = 0; i < 34; i++) { const u = i / 33; note1(a, t + long * u ** 1.4 + Math.random() * 0.03, 900 - 500 * u + Math.random() * 300, 240, 0.05, 0.05 * (1 - u * 0.6), 'square'); } }); }
function sparkle() { noise((a, t) => { for (let i = 0; i < 12; i++) note1(a, t + 0.5 + i * 0.15 + Math.random() * 0.05, [1047, 1319, 1568, 1760, 2093][i % 5] * (1 + (i > 6)), 1500, 0.35, 0.018, 'triangle'); }); }
function tune() { noise((a, t) => { [0, 4, 7, 9, 7, 4, 2, 0, 0, 4, 7, 12, 9, 7, 4, 0].forEach((n, i) => { note1(a, t + i * 0.36, 392 * 2 ** (n / 12), 390 * 2 ** (n / 12), 0.3, 0.05, 'triangle'); if (i % 2 === 0) note1(a, t + i * 0.36, 130, 50, 0.16, 0.12); }); }); }

/* ---------- speaking and hearing ---------- */
let speaking = 0, talking = false;
function hush() { speaking++; talking = false; stage.muse?.talk(false); try { caps.tts?.stop(); } catch { /* nothing was playing */ } }
const bare = t => t.replace(/\s*\[[^\]]{1,30}\]\s*/g, ' ').trim();   // "[laughs]" is a direction for his voice, never shown
let saying = null;   // in the app his mouth waits for the sound, which can take a moment to come
async function speak(line, { mood, fresh } = {}) {
  hush(); if (phase !== 'with') return; const t = bare(line), me = speaking; talking = true; caption(t); stage.muse.hear(false); if (!native) ears.pause();
  let moved = false; const move = () => { if (moved || me !== speaking) return; moved = true; stage.muse.speak(t); }; if (native && caps.tts && $('voice').checked) { saying = move; sleep(2500).then(move); } else move();
  try { if (caps.tts && $('voice').checked) await (native ? caps.tts.speak(line, { mood, often: !fresh }) : caps.tts.speak(t, { voice: 'rounded', rate: 1.05 })); else await sleep(Math.min(9000, 500 + t.length * 50)); }
  catch (e) { if (e?.code === 'not_granted') caps.tts = null; if (me === speaking) await sleep(Math.min(6000, t.length * 40)); }
  if (me !== speaking) return; talking = false; lastTalk = now(); stage.muse.talk(false); sayEnds = now() + 2600; ears.resume();
}
const stopAll = () => { const was = brain.busy || talking; if (was) touch.feel('stop'); hush(); brain.stop(!was); if (was) sayEnds = now() + 900; ears.resume(); };

const Hearing = window.SpeechRecognition || window.webkitSpeechRecognition;
const ears = { on: false, held: false, rec: null,
  start() {
    const rec = this.rec = new Hearing(); rec.lang = navigator.language || 'en-US'; rec.interimResults = true; rec.continuous = false;
    rec.onresult = ev => { const r = ev.results[ev.results.length - 1], t = r[0].transcript.trim(); if (t) heard(t, r.isFinal); };
    rec.onerror = ev => { if (['not-allowed', 'audio-capture', 'service-not-allowed'].includes(ev.error)) this.lose(); };
    rec.onend = () => { if (this.rec !== rec) return; this.rec = null; if (this.on && !this.held) setTimeout(() => { if (this.on && !this.held && !this.rec) this.start(); }, 250); };
    try { rec.start(); } catch { this.lose(); }
  },
  open() { this.on = !!Hearing; this.held = false; if (this.on) this.start(); else this.lose(); },
  lose() { this.on = false; this.rec = null; body.classList.add('deaf'); if (phase === 'real') hint(); },
  shut() { this.on = false; const r = this.rec; this.rec = null; r?.abort(); }, pause() { this.held = true; const r = this.rec; this.rec = null; r?.abort(); }, resume() { this.held = false; if (this.on && !this.rec) this.start(); },
};
const NAME = /\b(?:hey|hi|okay|ok)?[ ,]*\b(?:muse|mews|moose|muze|muses)\b[ ,.!?]*/i;
// Is this only his own voice coming back through the microphone?
function echo(t) { const W = s => s.toLowerCase().match(/[\p{L}\p{N}’']+/gu) || [], mine = new Set(W($('live').textContent)), w = W(t); return w.length < 2 || w.filter(x => mine.has(x)).length / w.length > 0.5; }
function heard(t, final) {
  const named = NAME.test(t), rest = t.replace(NAME, ' ').trim();
  if (phase === 'real') { if (named) wake(final ? rest : ''); return; }
  if (phase !== 'with') return; if (talking && !named && !/^(stop|wait|hold on|shush)\b/i.test(t)) { if (!final || echo(t)) return; stopAll(); }   // you may talk over him, but he does not listen to himself
  const mine = named || now() - lastTalk < 25000 || brain.busy; if (!mine) return;
  if (named && now() - (heard.felt || 0) > 2500) { heard.felt = now(); touch.feel('listen'); } stage.muse.hear(true); clearTimeout(heard.t); heard.t = setTimeout(() => stage.muse.hear(false), final ? 200 : 1200);
  if (!final) { glass.set('ear', { rows: [{ t: t.slice(-70), size: 15, icon: TYPE.BLUE, color: TYPE.SOFT }], width: fit(460), pad: 12, align: 'center', head: [0, foot(-0.84)] }); return; }
  setTimeout(() => glass.hide('ear'), 700); lastTalk = now(); if (rest) tell(rest); else { stopAll(); stage.muse.act('listen'); caption(any(['Yes?', 'I’m here.', 'Mm-hm?']), 2500); }
}

const SEATS = [['fridge', /fridge|refrigerator/], ['island', /island/], ['table', /table/], ['stove', /stove|cooker|oven|range/], ['shelves', /shel(f|ves)|pantry/], ['dishwasher', /dishwasher/], ['counter', /counter|worktop|there|here|it|top/]];
function tell(t) {   // a few words act at once, without asking Claude
  const say = r => r.test(t); if (arriving && !say(/^(good ?bye|bye|go away|stop)\b/i)) return void meant.push(t);
  if (say(/^(stop|wait|hold on|be quiet|shush)\b[.! ]*$/i)) return stopAll();
  if (say(/^(good ?bye|bye|see you|that.s all|go away)\b/i)) return leave();
  if (stage.turned && say(/\b(real (one|kitchen|house|room|place|world|again)|back to (normal|real)|turn (it|this) back|undo)\b/i)) { realAgain(); return speak(any(['Back to real.', 'And here we are again.'])); }
  const how = !stage.turned && wantsModel(t); if (how) { const k = how; if (mode === 'camera' && !sees()) return void turnInto(k); if (turnInto(k)) return speak(any({ flame: ['Ooh. Stand back.', 'Hot stuff coming through.'], light: ['Here it comes.', 'Lights on.'], blocks: ['Click, click, click.', 'Building it.'] }[k])); }
  if (brain.steps.length && say(/^(next|next step|done|ready|okay next)[.! ]*$/i)) return next(1);
  if (brain.steps.length && say(/^(back|go back|previous)[.! ]*$/i)) return next(-1);
  if (brain.steps.length && say(/^(repeat|again|say that again|what was that)[.!? ]*$/i)) return speak(brain.steps[brain.step]);
  if (say(/^(please )?(look|have a look|take a look|look around|look at this|keep looking)\b/i)) return look();
  if (say(/^(please )?(stop looking|close your eyes)\b/i)) { closeLook(); return speak('Eyes shut.'); }
  if (say(/\b(whole kitchen|from above|zoom out|bird.s eye)\b/i) && !stage.turned) { if (say(/\b(from above|zoom out|bird.s eye)\b/i)) return speak('That works once it’s 3D. Say “turn it 3D” first.'); }
  else if (say(/\b(whole kitchen|from above|zoom out|bird.s eye)\b/i)) { stage.above = true; stage.spin = 0; return speak('Here is all of it.'); }
  if (say(/\b(come back|back down|zoom in|step inside|back inside)\b/i) && stage.above) { stage.above = false; return speak('Back we go.'); }
  if (say(/^(what.s on |show me |show |read )?(my |the )?list[.!? ]*$/i)) { list(true); return speak(brain.list.length ? `You have ${brain.list.slice(0, 5).join(', ')}.` : 'Your list is empty.'); }
  if (say(/^(forget everything|forget it all)\b/i)) { forget(); return speak('All gone. I know nothing about you or your kitchen now.'); }
  if (say(/\b(high.?five|gimme five|give me five)\b/i)) return five();
  if (say(/^(please |can you |could you |let.s |let us )*(dance|boogie)\b/i)) { empties(); stage.muse.play('dance'); tune(); return caption('♪', 5800); }
  if (say(/\b(put|move|bring|send) (the |all the |my )?(cards?|panels?) back\b/i)) { glass.home(); return speak(any(['Tidied.', 'Back where they go.'])); }
  if (say(/^(please |can you |could you )*(stretch|have a stretch)\b/i)) { empties(); stage.muse.play('stretch'); return speak('Ahh. Needed that.'); }
  if (say(/\b(put (it|that|this) (back|down)|let go( of it)?)\b/i) && stage.makings.busy) { stage.makings.letGo(); return caption('There.', 1500); }
  { const m = t.match(/^(?:please |can you |could you )*(?:pick up|pass(?: me)?|hand me|grab|hold(?: up)?|show me|bring me|get me)(?: the| that| my| some)? (.+?)[.!? ]*$/i), thing = m && stage.makings.find(m[1]); if (thing) return pickUp(thing.id); }
  if (mode === 'camera' && !stage.turned && say(/\b(come|move|go|sit|stand|hop|jump|get)\b.{0,14}\b(here|there|over|closer|this|that)\b/i)) return void moveHim();
  if (say(/^(please |can you |could you )*(sit|hop|jump|get|climb)\b.*\b(on|onto|up|there|here)\b/i)) { const [k] = SEATS.find(([, r]) => r.test(t.toLowerCase())) || ['counter'], ok = stage.sitOn(k); return speak(ok ? (k === 'fridge' ? 'Up I go. Nice view from here.' : any(['Comfy.', 'Good spot.'])) : map.fixtures.some(f => f.type === k) ? 'I’d bump my head there.' : `I haven’t seen a ${k} yet.`); }
  if (say(/^(please |can you |could you )*(stand( up)?|hop down|get (down|off)|come down|jump down)\b/i)) return speak(stage.standUp() ? any(['There. Legs.', 'Down I come.']) : 'I like it here.');
  if (say(/^(please |can you |could you )*(sit( down)?|take a seat)[.! ]*$/i)) return speak(stage.sitOn() ? 'Ahh. Better.' : 'There’s nowhere my size.');
  return brain.say(t);
}
function next(d) { if (d > 0 && brain.step === brain.steps.length - 1) { const n = brain.chosen.name; brain.unchoose(); stage.muse.act('done'); setTimeout(() => stage.muse.act('idle'), 3400); return brain.say(`They finished cooking ${n}. Wish them a good meal in one short sentence. Offer no meals.`, 'note'); } const s = brain.goto(brain.step + d); if (s) speak(s); }

/* ---------- seeing ---------- */
eyes.onlost = () => { if (phase !== 'start') { closeLook(); note('The camera was taken away.'); } };
async function look() {   // another 30 seconds, asked for by you
  if (phase !== 'with') return; asked = 0; if (brain.seeing()) { brain.extend(); return speak('Still looking.'); }
  if (mode === 'camera' && !native) { try { await eyes.open(); } catch { return speak('I was not given the camera.'); } }
  brain.openEyes(); stage.muse.act('listen'); speak(any(['Show me.', 'Eyes open.'])); watch(); if (mode === 'camera') sleep(1500).then(watch);
}
// Two pictures can be on their way at once, so names appear about twice as often.
async function watch() {
  const mine = brain.eyes; while (brain.seeing() && brain.eyes === mine && (mode === 'model' || asked < 14 + renewals * 6)) {
    let pic; if (mode === 'model') pic = { blob: { model: true, items: phase === 'with' ? FOOD.filter(f => !brain.items.some(i => i.name === f.name)).slice(0, 5).map(f => ({ ...f, x: 0.5, y: 0.5 })) : stage.inSight() } }; else { pic = await eyes.picture(); if (!pic) { await sleep(200); continue; } }
    const t = now(), [w, h] = pic.size || [1, 1], cam = pic.cam ? { ...pic.cam, eye: pic.cam.y - map.floor } : { q: pic.q, w, h, ...(ground.pace ? { at: { ...map.user } } : {}) }, held = pic.blob; asked++;
    try {
      const r = await brain.look(held, null, pic.size); if (!r || brain.eyes !== mine) { if (native) eyes.drop(held); break; }
      if (mode === 'model') for (const f of r.found) { if (fromKitchen(f)) continue; const p = stage.plan({ ...(([x, y, z]) => ({ x, y, z }))(toStage(FOOD.find(m => m.name === f.name).at)) }), e = stage.standing(); map.keepFood(f.id, map.spotAt([p.x, p.y, p.z], { at: { x: e.x, z: e.z }, eye: e.y })); }
      else { const real = native ? await eyes.place(held, r.found.map(f => [f.x, f.y])) : []; if (!brain.measured) { map.see(map.known ? r.fixtures.filter(f => !['counter', 'island', 'table'].includes(f?.type)) : r.fixtures, cam); map.tellApart(); } map.keepSmall(r.small, cam); r.found.forEach((f, i) => map.keepFood(f.id, real?.[i] ? map.spotAt(real[i], cam) : map.spot(f.x, f.y, cam))); if (native) { build(r.found, held, cam, real); eyes.drop(held); } }
      stage.sync(map, brain.items); knows(); if (r.remark && phase === 'with' && r.found.some(f => f.fresh) && !brain.busy && !talking && now() - lastTalk > 2500) speak(r.remark, { fresh: true });
    } catch (e) {
      if (e?.code === 'no_sight' || e?.code === 'not_granted') { closeLook(); if (phase === 'with') speak('I cannot see through the camera here. That part needs Claude.'); return; }
      if (e?.code === 'no_key' || e?.code === 'bad_key') { closeLook(); if (phase === 'with') speak('I need a working Claude key before I can see.'); return; }
      await sleep(e?.code === 'rate_limited' ? 5000 : 1200);
    }
    await sleep(Math.max(0, (mode === 'camera' ? 1500 : 450) - (now() - t)));
  }
}
function closeLook() { if (!brain.eyes) return; brain.closeEyes('done'); glass.hide('eyes'); if (!native && stage.full) eyes.close(); }   // pictures stop going out; the camera itself stays on for as long as the real room is what you see
function lookEnded() {
  closeLook(); if (phase !== 'with' || lookedOnce) return; lookedOnce = true;
  if (!brain.busy && !talking && brain.items.length && !brain.chosen && now() - lastTalk > 4000) brain.say('You have had a look around and your eyes are shut again. In one short sentence, mention one thing you noticed. Offer no meals.', 'note');
}

// Where nobody has told you what he can do, one thing to say drifts by at a time. Tap it, or say it.
const TRY = ['What can we eat?', 'High five!', 'Set it on fire', 'Hand me the red pot', 'Tell me a joke', 'Dance!', 'Stand up', 'Set a timer for 10 minutes', 'Sit down', 'Goodbye']; const TRY_HERE = ['High five!', 'Come over here', 'Tell me a joke', 'Dance!', 'Set a timer for 10 minutes', 'How are you?', 'Goodbye']; let tried = 0, tryAt = 0;
function hints() {
  if (!site) return; const list = mode === 'camera' ? TRY_HERE : TRY; if (/red pot/.test(list[tried % list.length]) && !stage.turned || /fire/.test(list[tried % list.length]) && stage.turned) return void tried++; const quiet = phase === 'with' && !talking && !brain.busy && !brain.meals.length && !brain.chosen && !stage.above && !stage.makings.busy && $('talk').hidden && now() - Math.max(lastTalk, wokeAt + 3500) > 2200;
  if (!quiet) { if (glass.has('try')) { glass.hide('try'); tryAt = now() + 1500; } return; } if (now() < tryAt) return; tryAt = now() + 6500; const t = list[tried++ % list.length]; glass.set('try', { rows: [{ t: `“${t}”`, size: 16, weight: 600 }], tap: `try:${t}`, pad: 14, align: 'center', width: fit(60 + t.length * 11), head: [0, foot(-0.84)] });
}

/* ---------- things that take shape while you watch ---------- */
let wokeAt = -1e9, turnedAt = -1e9; const coming = [], LIVE = { most: 12, made: 0, off: false, told: false, tried: new Set() };   // at most twelve new models a visit, because each one costs a little
// The model kitchen's things already have their SAM 3D models. They still arrive one after another, as they would live.
function fromKitchen(f) {
  const k = FOOD.find(m => m.name === f.name); if (k?.inside) { const o = stage.ownModel(k.inside).at, p = stage.plan(o.clone().setX(o.x + k.dx)); map.food.set(f.id, { id: f.id, x: p.x, y: p.y + 0.055, z: p.z, fixed: true, small: 0.62, within: k.inside }); return true; }
  const m = k?.sam && stage.ownModel(k.sam); if (!m) return false; const p = stage.plan(m.at); map.food.set(f.id, { id: f.id, x: p.x, y: p.y, z: p.z, fixed: true, turn: stage.from.yaw }); if (stage.makings.owns(f.id)) return true; Object.assign(stage.makings.notice(f.id, f.name, { w: m.size.x, h: m.size.y, d: m.size.z }, true), { star: k.star || 9, stay: !!k.stay, holds: k.stay && k.sam }); coming.push([f.id, m, k.star || 9]); coming.sort((p, q) => p[2] - q[2]); return true;
}
function arrivals() { if (phase === 'with' && stage.full && coming.length && now() - (arrivals.t || 0) > 420) { arrivals.t = now(); const [id, m] = coming.shift(); stage.makings.arrive(id, m); controls(); } }
// In the app: every new thing with a clear outline is sent off at once, side by side, and comes back when it is ready.
function build(found, held, cam, real) {
  if (!brain.makes || LIVE.off) return; const ahead = turn(cam.q, [0, 0, -1]);
  for (const f of found) {
    if (!f.box || !f.sure || LIVE.tried.has(f.id) || stage.makings.owns(f.id) || LIVE.made >= LIVE.most) continue; const at = map.food.get(f.id), [a, b, c, d] = f.box; if (!at || a < 0.01 || b < 0.01 || c > 0.99 || d > 0.99) continue;
    const p = real?.[found.indexOf(f)], far = p ? (p[0] - cam.at.x) * ahead[0] + (p[1] - cam.y) * ahead[1] + (p[2] - cam.at.z) * ahead[2] : Math.hypot(at.x - map.user.x, at.y - cam.eye, at.z - map.user.z), span = (n, px) => Math.min(0.7, Math.max(0.04, n * px / cam.f * far)), w = span(c - a, cam.w), h = span(d - b, cam.h);
    LIVE.made++; LIVE.tried.add(f.id); stage.makings.notice(f.id, f.name, { w, h, d: w });
    eyes.make(held, f.box, f.name).then(({ bytes }) => { stage.makings.arrive(f.id, modelFromBytes(bytes)); controls(); }).catch(e => { stage.makings.drop(f.id); stage.sync(map, brain.items); const m = String(e?.message ?? e); if (/^(no_key|bad_key|no_money)/.test(m)) { LIVE.off = true; if (!LIVE.told) { LIVE.told = true; note(/no_money/.test(m) ? 'fal.ai is out of credit.' : 'Add a fal.ai key for real 3D models.'); } } });
  }
  stage.sync(map, brain.items);
}
const empties = () => stage.makings.letGo();
function making(e, m) {   // sounds, his few words, and the small name tag
  { const kg = heft(m.size), f = { shaping: ['gather'], made: ['solid'], thrown: ['letGo'], held: ['hold', kg], landed: m.silent ? null : ['setDown', kg] }[e]; if (f && (e !== 'landed' || m.g.position.distanceTo(stage.muse.group.position) < 3.2)) touch.feel(...f); }
  if (e === 'called') { sparkle(); if (!making.said) { making.said = true; speak(any(['Ooh, hang on. Watch this.', 'Wait. Let me make that.'])); } }
  if (e === 'shaping' || e === 'held') glass.set('tag', { rows: [{ t: m.name, size: 16, weight: 600 }], pad: 10, align: 'center', at: () => { const p = m.g.position.clone(); p.y -= 0.1; return p; } });
  if (e === 'made') pop(520, 0.12); if (e === 'thrown') { glass.hide('tag'); pop(300, 0.06); } if (e === 'landed') { pop(180 + 60 / Math.max(0.1, m.size.h), 0.1); if (m.holds) { stage.live.filled = m.holds; stage.sync(map, brain.items); } }
}
function pickUp(id) { if (phase !== 'with') return; const m = stage.makings.all.get(id), had = stage.makings.busy === m; if (!stage.makings.fetch(id) || had) return; hush(); lastTalk = now(); sparkle(); brain.say(`They pointed at the ${m.name}, so you picked it up and are holding it. Say something short and natural about it. Offer no meals.`, 'note'); }
function five() { if (phase !== 'with') return; empties(); const s = stage.muse.play('five'); if (s) { setTimeout(() => { touch.feel('five'); pop(900, 0.2); pop(240, 0.2); stage.muse.bounce(1.6); }, s * 520); lastTalk = now(); setTimeout(() => phase === 'with' && !talking && !brain.busy && speak(any(['Yes!', 'Nice one.', 'Boom.'])), s * 1000 - 500); } }

/* ---------- "Muse" ---------- */
const HELLO = ['Hey! You called?', 'Oh, hi! Good to see you.', 'There you are. How’s it going?', 'Hey hey. What’s up?'];
let arriving = false; const meant = [];   // what you ask while he is still looking for somewhere to stand, he does as soon as he is there
async function wake(rest = '') {
  if (phase !== 'real') return; phase = 'with'; body.dataset.phase = 'with'; glass.hide('hint'); if (mode === 'model') { map.fromRoom(modelRoom(p => stage.plan(p)), { pos: stage.plan(stage.cam.position).toArray() }); }
  arriving = true; let here = null; try { here = mode !== 'camera' ? null : native ? await place() : await floorAhead(); } finally { arriving = false; } if (phase !== 'with') return;
  stage.sync(map, brain.items); stage.wake(here); stage.makings.shown = 0; stage.muse.setAccess('ready'); chime(); lastTalk = now(); wokeAt = now(); turnedAt = -1e9; asked = 0; controls();
  if (mode === 'model' && !brain.seeing()) { brain.openEyes(); watch(); }
  if (mode === 'camera' && sees()) { if (native || !brain.seeing()) { brain.openEyes(); watch(); sleep(1500).then(watch); } else brain.extend(); }
  await sleep(calm ? 100 : 900); if (phase !== 'with') return; stage.muse.wave(2.6); const next = [rest, ...meant.splice(0)].filter(Boolean).at(-1); if (next) tell(next); else speak(any(HELLO));
}
// In a browser there is no depth sensor. So a small network on this phone says which parts of the picture are floor, and which are wall, door or sofa.
const ground = { see: null, last: null, busy: false, canvas: null };
async function learnFloor() { if (ground.see || ground.failed) return; try { const [{ load }, bytes] = await Promise.all([import('./floor/net.js'), fetch('./floor/floor.bin').then(r => { if (!r.ok) throw new Error('no floor'); return r.arrayBuffer(); })]); ground.see = await load(bytes); } catch { ground.failed = true; } }
// One look: which parts of the picture are floor, where that puts him, and where the floor ends at a wall. All in the room's own terms,
// from where you stood when the picture was taken, because by the time the answer comes you may have moved.
async function lookForFloor(gently = false) {
  const v = $('video'), w = v.videoWidth, h = v.videoHeight, q = eyes.q && [...eyes.q]; if (!ground.see || ground.busy || !w || !q || map.yaw0 === null) return null; ground.busy = true;
  try {
    const c = ground.canvas ||= document.createElement('canvas'), k = 385 / Math.max(w, h), at = { ...map.user }, eye = map.eye || EYE; c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const cam = sightline(d => map.aim(q, d), w, h, focal(w, h)), t0 = now(), seen = await ground.see(c, c.width, c.height, gently ? { long: 321, breath: () => new Promise(r => requestAnimationFrame(r)) } : {}); ground.took = now() - t0;
    if (!ground.pace) ground.pace = Object.assign(new Pace(eye)); if (ground.pace.t === null) ground.pace.start(at); ground.pace.learn(seen, cam, l => FLOOR.has(l), at);
    const p = findPlace(seen, cam, eye), W = findWall(seen, cam, eye); if (p) { p.x += at.x; p.z += at.z; } if (W) { W.back += -Math.sin(W.face) * at.x + Math.cos(W.face) * at.z; const along = Math.cos(W.face) * at.x + Math.sin(W.face) * at.z; W.lo += along; W.hi += along; }
    ground.looks = (ground.looks || 0) + 1; return ground.last = { t: now(), place: p, wall: W };
  } catch (e) { console.warn('floor: ' + (e?.message || e)); ground.failed = true; ground.see = null; return null; } finally { ground.busy = false; }
}
// Live: it goes on looking for as long as the real room is what you see. Quickly while you choose a spot, more calmly once he stands somewhere.
async function watchFloor() {
  await learnFloor(); const mine = ground.watch = {}; while (ground.watch === mine && ground.see && mode === 'camera' && phase !== 'start') {
    if (stage.turned || document.hidden) { await sleep(500); continue; } const got = await lookForFloor(true); if (phase === 'with' && !arriving && got) stillFine(got); await sleep(phase === 'with' && !arriving ? Math.max(350, ground.took || 0) : 90);
  }
}
// The wall is steadied from look to look. And if what is under him turns out not to be floor after all, he moves.
function stillFine({ place, wall }) {
  const old = map.walls[0]; if (wall && old && Math.abs(old.back - wall.back) < 0.45 && Math.cos(old.face - wall.face) > 0.97) { const k = 0.25; for (const a of ['back', 'face']) old[a] += (wall[a] - old[a]) * k; old.lo = Math.min(old.lo, wall.lo); old.hi = Math.max(old.hi, wall.hi); stage.sync(map, brain.items); ground.doubt = 0; } else if (wall && (ground.doubt = (ground.doubt || 0) + 1) > 3) { ground.doubt = 0; useWall(wall); }
  const s = stage.spot; if (!s || stage.seat || !place || stage.inHand) return; ground.wrong = ground.pace.floorAt(s.x, s.z, 0.22) < -0.3 || (map.walls[0] && -Math.sin(map.walls[0].face) * s.x + Math.cos(map.walls[0].face) * s.z < map.walls[0].back + 0.12) ? (ground.wrong || 0) + 1 : 0; if (ground.wrong >= 3) { ground.wrong = 0; stage.settleAt(place); }
}
// Every new picture from the camera: how far have you walked? The answer belongs to the picture that is on the screen now, so he moves exactly as the room does.
function walkAlong() {
  const p = ground.pace, v = $('video'); if (!p || !eyes.live || !eyes.q || map.yaw0 === null || stage.turned || !v.videoWidth) return; const t = eyes.shown ?? Math.floor(now() / 33) * 33; if (t === ground.frame) return; const q = eyes.q, was = ground.q, gap = (t - ground.frame) / 1000; ground.frame = t; ground.q = [...q];
  if (was && gap > 0 && 2 * Math.acos(Math.min(1, Math.abs(q[0] * was[0] + q[1] * was[1] + q[2] * was[2] + q[3] * was[3]))) / gap > 1.1) return;   // in a quick swing the picture is blurred and a little behind the gyroscope: wait for it to pass
  const tall = v.videoHeight > v.videoWidth, w = tall ? 120 : 160, h = tall ? 160 : 120, c = ground.small ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(v, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h).data, px = ground.px?.length === w * h ? ground.px : (ground.px = new Float32Array(w * h)); for (let i = 0; i < px.length; i++) px[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
  p.step({ w, h, px }, sightline(a => map.aim(eyes.q, a), v.videoWidth, v.videoHeight, focal(v.videoWidth, v.videoHeight)), t / 1000); map.user = { x: p.x, z: p.z };
}
function useWall(w) { map.walls = w ? [w] : []; stage.sync(map, brain.items); }
async function floorAhead(patience = 10000) {
  const from = now(); let asked = false; while (phase === 'with' && !ground.failed && now() - from < patience) {
    const got = ground.last && now() - ground.last.t < 700 ? ground.last : ground.busy ? null : await lookForFloor(); if (got?.place) { useWall(got.wall); glass.hide('note'); return got.place; }
    if (!asked && ground.see && now() - from > 900) { asked = true; note('Show me a bit of the floor.', patience); if (caps.tts && $('voice').checked) caps.tts.speak('Show me a bit of the floor, and I’ll hop in.', { voice: 'rounded', rate: 1.05 }).catch?.(() => {}); } await sleep(got ? 250 : 120);
  }
  glass.hide('note'); return null;
}
// Where the phone is looking: something level to sit on, or the floor.
async function place() { const p = eyes.pose; if (!p) return null; const hits = await Promise.race([eyes.ground(GRID), sleep(350).then(() => [])]), f = perch(Array.isArray(hits) ? hits : [], p.pos, map.fixtures.length ? map.floor : null); if (!f) return null; if (!map.fixtures.length) { map.floor = f.floor; map.eye = p.pos[1] - f.floor; } return f; }

async function moveHim() { empties(); const p = (native ? await place() : await floorAhead(5000)) || stage.ahead(); if (phase !== 'with') return; stage.settleAt(p); stage.muse.act('idle'); speak(any(p.sit ? ['Ooh, nice spot.', 'Comfy.'] : ['Coming!', 'Here I am.'])); }

/* ---------- turning the room into its 3D model, if you want it ---------- */
const SEEN = { flame: ['burn', crackle, 'Flame'], light: ['unfold', chime, 'Light'], blocks: ['stack', clack, 'Blocks'] };
function turnInto(style = 'flame') {
  if (mode === 'camera' && !sees()) { speak('I can only do that in the model kitchen, or in the app.'); return true; }
  if (phase !== 'with' || !stage.turn(style)) return false; const [feel, sound] = SEEN[style]; turnedAt = now() + (stage.waveLong || 4) * 1000; glass.hide('turn'); glass.hide('try'); touch.feel(feel); sound(); lastTalk = now(); stage.muse.act('idle'); stage.muse.play(style === 'flame' ? 'giggle' : 'around'); controls();
  if (mode === 'model' && !brain.seeing()) { brain.openEyes(); watch(); } if (!native && mode === 'camera') sleep(turnedAt - now() + 400).then(() => { if (stage.full && !brain.seeing()) eyes.close(); }); return true;
}
function realAgain() { if (!stage.unturn()) return false; touch.feel('fold'); stage.makings.letGo(); lastTalk = now(); if (!native && mode === 'camera' && !eyes.live) eyes.open().catch(() => {}); controls(); return true; }
// The choice floats beside him while the room is real, once he has said hello and nothing else is going on.
function choice() {
  const want = phase === 'with' && (mode === 'model' || sees()) && !stage.turned && stage.live.wave < 0.01 && !brain.meals.length && !brain.chosen && !stage.above && now() - wokeAt > 2600 && !glass.has('list'); if (!want) { if (glass.has('turn')) glass.hide('turn'); return; }
  if (!glass.has('turn')) glass.set('turn', { rows: [{ t: 'Turn it 3D', size: 18, weight: 600 }], buttons: Object.entries(SEEN).map(([k, [, , t]], i) => ({ id: `turn:${k}`, t, main: !i })), width: 270, pad: 16, at: () => stage.beside(-1, 0.92, 'turn'), tilt: 0.05 });
}

function leave() { if (phase !== 'with') return; if (stage.turned) touch.feel('fold'); hush(); brain.stop(true); closeLook(); stage.muse.wave(1.2); glass.clear(['time0', 'time1', 'time2']); phase = 'real'; body.dataset.phase = 'real'; stage.sleep(); controls(); if (mode === 'camera' && !native) eyes.open().catch(() => {}); sleep(1500).then(() => phase === 'real' && hint()); }
function hint() { glass.set('hint', { rows: [{ t: body.classList.contains('deaf') ? 'Tap to call Muse' : 'Say “Muse”', size: 17, weight: 600 }], pad: 14, align: 'center', head: [0, foot(-0.84)] }); }
function forget() { brain.forgetAll(); map.clear(); if (native) map.newRound(); timers.length = 0; stage.sync(map, []); }

async function begin(which) {
  mode = which; mouth?.wake(); const all = [$('mine'), $('model')], back = t => { $('note').textContent = t; all.forEach(b => (b.disabled = false)); }; all.forEach(b => (b.disabled = true)); $('note').textContent = 'Getting ready…';
  const turning = which === 'camera' ? eyes.senseTurning() : null;   // iPhones only allow this straight from the press
  if (caps.sample === undefined) await within(ready.sample, 9000);
  if (which === 'camera') {
    if (!native && ((!caps.sample && !site) || !navigator.mediaDevices?.getUserMedia)) return back(caps.sample || site ? 'This browser gives the page no camera. Open it in Safari or Chrome, or use the model kitchen.' : 'Muse sees with Claude’s help, and Claude is not available here. Open this page on claude.ai, signed in, or use the model kitchen.');
    const p = caps.permissions; try { if (p?.state && (await p.state('camera')) === 'unavailable') return back('The camera is not offered here. Open this page in Safari or Chrome on your phone, or use the model kitchen.'); await p?.request?.(['camera', 'motion', 'speech']); } catch { /* the camera itself will ask */ }
    try { await eyes.open(); await within(turning, 1500); } catch (e) { eyes.close(); return back(e?.name === 'NoTracking' ? 'This phone cannot keep track of a room.' : e?.name === 'NotFoundError' ? 'I cannot find a camera on this device.' : native ? 'Muse was not given the camera. You can allow it in Settings, under Muse.' : 'This page was not given the camera. In the Claude app it is not offered: open the page in Safari or Chrome.'); }
  }
  phase = 'real'; body.dataset.phase = 'real'; body.dataset.mode = which; brain.blind = which === 'camera' && !sees(); glass.clear(); map.clear(); if (native || which === 'model') map.newRound(); if (native) { brain.measured = eyes.lidar; for (let i = 0; i < 20 && !eyes.pose; i++) await sleep(50); if (eyes.pose && !eyes.lidar) { map.floor = eyes.pose.pos[1] - EYE; map.eye = EYE; } }   // until the camera has found the floor, a guess
  if (native) { brain.makes = await within(eyes.canMake(), 1500) === true; brain.expressive = await within(eyes.expressive(), 800) === true; } renewals = 0; asked = 0; lookedOnce = false; stage.side = 0; stage.map = null; stage.real({ model: which === 'model' });
  if (!native && (which === 'model' || sees())) { brain.openEyes(); watch(); if (which === 'camera') sleep(1500).then(watch); } ears.open(); hint(); controls(); all.forEach(b => (b.disabled = false)); if (which === 'camera' && !native) watchFloor();
  if (native && !eyes.lidar) sleep(2500).then(() => { if (phase === 'real' && !map.known) { glass.hide('hint'); note('Move your phone slowly, so I can find the floor.', 7000); sleep(7200).then(() => phase === 'real' && hint()); } });
}
function end() { ground.watch = ground.pace = ground.last = null; coming.length = 0; hush(); brain.stop(true); closeLook(); ears.shut(); eyes.close(); eyes.stopTurning(); glass.clear(); timers.length = 0; phase = 'start'; body.dataset.phase = 'start'; delete body.dataset.mode; forget(); stage.forgetRoom(); stage.live.wave = 0; stage.live.beyond.visible = false; stage.clearMeals(); stage.unserve(); stage.model = false; stage.state = 'start'; stage.muse.act('idle'); measure(); controls(); }
$('mine').onclick = () => begin('camera'); $('model').onclick = () => begin('model');
document.addEventListener('visibilitychange', () => { if (document.hidden && phase !== 'start') { hush(); brain.stop(true); closeLook(); ears.pause(); if (!native) eyes.close(); } else if (phase !== 'start') { ears.resume(); if (mode === 'camera' && phase === 'real' && !native) eyes.open().catch(() => {}); } });

/* ---------- touch, pinch and keys ---------- */
let grip = null, handMoves = null;   // the second is set in the app, where your real hands can be seen
function down(x, y, d) { let hit = stage.ready ? stage.pick(x, y) : {}; const card = !hit.glass?.button && /^meal(\d)$/.exec(hit.glass?.panel || ''); if (card && brain.meals[card[1]]) hit = { meal: brain.meals[card[1]].id };   // a meal's card moves with its bowl
  grip = { x, y, d, hit, far: 0, yaw: stage.drag.yaw, pitch: stage.drag.pitch, spin: stage.spin }; if (hit.meal) touch.feel('tick'); if (!hit.glass && !hit.meal && !hit.muse && !hit.thing) stage.dragging = true; return hit; }
function move(x, y, d) { if (!grip) return; const dx = x - grip.x, dy = y - grip.y; grip.far = Math.max(grip.far, Math.hypot(dx, dy));
  // Any other card can be taken hold of and put somewhere else. A small movement is still a press.
  const card = grip.hit.glass?.panel; if (grip.card) return stage.carry(x, y, d); if (card && !grip.hit.meal && phase === 'with' && (grip.far > 14 || (d && grip.d && Math.abs(d - grip.d) > 0.05))) { grip.card = stage.hold(card, grip.x, grip.y, grip.d || d); if (grip.card) { touch.feel('hold', 0.15); return stage.carry(x, y, d); } }
  if (grip.hit.meal) stage.pull(grip.hit.meal, dx, dy); else if (grip.hit.muse && phase === 'with') { if (now() - (move.purr || 0) > 330) { move.purr = now(); touch.feel('purr'); } if (stage.muse.stroke(x - (grip.px ?? grip.x), y - (grip.py ?? grip.y)) && (touch.feel('giggle'), true) && !talking && !brain.busy) speak(any(['Hey, that tickles!', 'Ha! Stop, stop.', 'Hee. Okay, okay.'])); grip.px = x; grip.py = y; } else if (stage.above) stage.spin = grip.spin - dx * 0.008; else if (stage.dragging) { stage.drag.yaw = grip.yaw + dx * 0.0035; stage.drag.pitch = Math.max(-0.7, Math.min(0.7, grip.pitch + dy * 0.003)); } }
function up(x, y, cancelled) {
  const g = grip; grip = null; stage.dragging = false; if (!g) return; if (g.card) { stage.put(); return void touch.feel('setDown', 0.12); } const dx = x - g.x, dy = y - g.y, tap = g.far < 10 && !cancelled;
  if (g.hit.thing) { if (tap) pickUp(g.hit.thing); return; }
  if (g.hit.meal) { stage.letGo(g.hit.meal); const reach = Math.min(80, stage.H * 0.18); if (!cancelled && dy > reach && dy > Math.abs(dx)) { hush(); brain.choose(g.hit.meal); } else if (!cancelled && Math.hypot(dx, dy) > reach) { hush(); brain.refuse(g.hit.meal); } return; }
  if (tap) press(g.hit);
}
function press(hit) {
  const b = hit.glass?.button; if (b) { touch.feel('tick'); if (b === 'next') return next(1); if (b === 'back') return next(-1); const [what, id] = b.split(':'); if (what === 'turn') return void turnInto(id); if (what === 'try') { glass.hide('try'); lastTalk = now(); return tell(id); } hush(); return what === 'yes' ? brain.choose(id) : brain.refuse(id); }
  if (phase === 'real') return wake(); if (phase !== 'with') return;
  if (hit.muse || hit.glass?.panel === 'say') { if (brain.busy || talking) stopAll(); else { stage.muse.poke(0.2, 0.6); lastTalk = now(); ears.resume(); if (stage.above) stage.above = false; else if (body.classList.contains('deaf')) typing(true); } } else if (stage.above) stage.above = false;
}
const C = $('canvas'); C.addEventListener('pointerdown', e => { down(e.offsetX, e.offsetY); C.setPointerCapture(e.pointerId); }); C.addEventListener('pointermove', e => { if (phase === 'start' && stage.ready) stage.muse.lookAt((e.offsetX / stage.W * 2 - 1) * 0.8, (1 - e.offsetY / stage.H * 2) * 0.6); if (grip) move(e.offsetX, e.offsetY); else if (e.pointerType === 'mouse' && stage.ready && phase === 'with') { const h = stage.pick(e.offsetX, e.offsetY); C.style.cursor = h.meal ? 'grab' : h.muse || h.thing || h.glass?.button ? 'pointer' : ''; } });
C.addEventListener('pointerup', e => up(e.offsetX, e.offsetY, false)); C.addEventListener('pointercancel', e => up(e.offsetX, e.offsetY, true));
addEventListener('keydown', e => { if (e.target.matches('input, button, summary, a') || document.querySelector('dialog[open]')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (phase === 'real') wake(); else if (phase === 'with') typing(true); } else if (e.key === 'Escape' && phase === 'with') { if (brain.busy || talking) stopAll(); else leave(); } else if (phase === 'with' && brain.steps.length && e.key === 'ArrowRight') next(1); else if (phase === 'with' && brain.steps.length && e.key === 'ArrowLeft') next(-1); });
// For when speaking is not possible. It stays out of the way otherwise.
function typing(on) { $('talk').hidden = !on; if (on) $('text').focus(); }
$('talk').onsubmit = e => { e.preventDefault(); const t = $('text').value.trim(); $('text').value = ''; if (!t) return typing(false); lastTalk = now(); if (phase === 'real') { if (NAME.test(t)) wake(t.replace(NAME, ' ').trim()); } else tell(t.replace(NAME, ' ').trim() || t); if (!body.classList.contains('deaf')) typing(false); };
// The same actions as real buttons, for keyboards and screen readers.
function controls() {
  const B = []; const add = (t, f) => B.push(el('button', { type: 'button', textContent: t, onclick: f })); if (phase === 'real') add('Call Muse', () => wake());
  if (phase === 'with') { add('Type to Muse', () => typing(true)); if (!brain.chosen) for (const m of brain.meals) { add(`Cook ${m.name}`, () => brain.choose(m.id)); add(`Not ${m.name}`, () => brain.refuse(m.id)); } if (brain.steps.length) { add('Next step', () => next(1)); add('Previous step', () => next(-1)); } for (const m of stage.makings?.all.values() || []) if (m.model) add(`Pick up the ${m.name}`, () => pickUp(m.id)); if (stage.turned) add('Show the real room', realAgain); else for (const [k, [, , t]] of Object.entries(SEEN)) add(`Turn it 3D: ${t}`, () => turnInto(k)); add('High five', five); add('Stop talking', stopAll); add('Say goodbye', leave); } $('controls').replaceChildren(...B);
}

/* ---------- the iPhone app: a measured room, and your real hands ---------- */
if (native) {
  // He is held to one spot in the world. When the phone learns the room better and shifts its map, he shifts with it.
  let held = null; stage.onspot = p => { held = p; eyes.pin(p); }; eyes.onpin = p => { if (!held) return; const d = p.map((v, i) => v - held[i]); if (Math.hypot(...d) < 0.004) return; held = p; stage.shift(...d); };
  on('room', r => { if (phase === 'start' || !eyes.pose) return; map.fromRoom(r, eyes.pose); map.tellApart(); stage.sync(map, brain.items); if (map.known && /find the floor/.test(glass.text('note'))) { glass.hide('note'); if (phase === 'real') hint(); } });
  on('saying', () => saying?.());
  on('voice', e => { brain.expressive = false; note(e.why === 'noMoney' ? 'ElevenLabs is out of credits, so this is the phone’s voice.' : e.why === 'notOnPlan' ? 'This voice needs a paid ElevenLabs plan, so this is the phone’s voice.' : 'The ElevenLabs key did not work, so this is the phone’s voice.', 7000); });
  // The camera finds the hand some 20 to 30 times a second. It is steadied here, and what it holds moves with every picture drawn, in between as well.
  let pinched = false, flat = false, off = 0, lost = 0, near = null, felt = 0; const sx = new Steady(), sy = new Steady(), sd = new Steady(0.9, 1.2), aim = { x: 0, y: 0, d: 0 }, at = { x: 0, y: 0, d: 0 }; let last = at;   // last: where the hand really was, for quick flicks
  const letGo = () => { pinched = false; lost = 0; if (grip) up(last.x, last.y, false); };
  handMoves = dt => {
    if (pinched && lost && now() - lost > 220) letGo(); if (!stage.finger) { if (near) { near.over = false; near = null; } return; }
    const k = 1 - Math.exp(-dt * 40); for (const a of ['x', 'y', 'd']) at[a] += (aim[a] - at[a]) * k; stage.finger.x = at.x; stage.finger.y = at.y; if (pinched) return move(at.x, at.y, at.d || undefined);
    const hit = glass.hit(stage.ndc(at.x, at.y), stage.lens, false), card = hit && glass.items.get(hit.panel); if (near && near !== card) near.over = false; if (card) card.over = true; if (hit?.button && near?.on !== hit.button && now() - felt > 250) { felt = now(); touch.feel('tick'); } near = card || null; if (near) near.on = hit.button;   // a card lights up a little as you reach for it, and a button can be felt
  };
  on('hand', h => {   // an open palm stops Muse; a pinch is a finger in the air
    if (phase !== 'with') return; const raw = h.x === undefined ? null : pictureToScreen(h.x, h.y, ...eyes.size, stage.W, stage.H), t = now() / 1000;
    if (h.palm && !flat) { if (brain.busy || talking) stopAll(); else five(); } flat = !!h.palm;
    if (!raw) { if (pinched && !lost) lost = now(); return; }   // out of sight for a moment: it does not drop what it holds
    if (h.pinch || !pinched) last = raw; aim.x = sx.next(raw.x, t); aim.y = sy.next(raw.y, t); aim.d = h.d ? sd.next(h.d, t) : pinched ? aim.d : 0; if (!stage.finger) Object.assign(at, aim); if (!at.d) at.d = aim.d; off = now() + 400; lost = 0; stage.finger = Object.assign(stage.finger || { x: at.x, y: at.y }, { pinch: !!h.pinch });
    if (!h.pinch) { if (pinched) letGo(); return; } if (pinched) return;
    pinched = true; const hit = down(at.x, at.y, at.d || undefined); if (!hit.glass && !hit.meal) { const n = brain.meals.map(m => [m.id, stage.bowlOnScreen(m.id)]).filter(([, s]) => s).map(([id, s]) => [id, Math.hypot(s.x - at.x, s.y - at.y)]).sort((a, b) => a[1] - b[1])[0]; if (n && n[1] < 90) grip.hit = { meal: n[0] }; } stage.dragging = false;
  });
  setInterval(() => { if (now() > off) stage.finger = null; }, 200); const key = el('button', { type: 'button', textContent: 'Keys' }); key.onclick = () => call('settings').catch(() => {}); $('wipe').before(key);
}

/* ---------- what Muse knows, and the write-up ---------- */
function knows() {
  $('list').replaceChildren(...(brain.items.length ? brain.items.map(i => { const dot = el('i'); dot.style.background = i.color; const b = el('button', { type: 'button', textContent: 'Remove' }); b.setAttribute('aria-label', `Remove ${i.name}`); b.onclick = () => brain.forget(i.id); return el('li', {}, dot, i.name, el('span', { textContent: i.sure ? '' : 'a guess' }), b); }) : [el('li', { className: 'none', textContent: 'No food yet.' })]));
  $('scene').textContent = [...map.lines(), ...brain.lines()].join('\n') || '# nothing';
}
$('menu').onclick = () => { knows(); $('sheet').showModal(); }; $('wipe').onclick = () => { $('sheet').close(); forget(); if (phase === 'with') speak('All gone. I know nothing about you or your kitchen now.'); }; $('feltrow').hidden = !touch.can; $('felt').onchange = () => { touch.on = $('felt').checked; if (touch.on) touch.feel('listen'); else touch.rest(); }; $('voice').onchange = () => { if (!$('voice').checked) hush(); }; $('quit').onclick = () => { $('sheet').close(); end(); }; $('type').onclick = () => { $('sheet').close(); typing(true); };
for (const b of document.querySelectorAll('.more')) b.onclick = () => { $('sheet').close(); $('about').showModal(); $('about').scrollTop = 0; };
if ($('watch')) { const v = $('reel'); $('watch').onclick = () => { $('film').showModal(); v.play().catch(() => {}); }; $('film').addEventListener('close', () => v.pause()); }
for (const d of document.querySelectorAll('dialog')) { d.querySelector('.close').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); }

/* ---------- every frame ---------- */
const measure = () => { const start = phase === 'start', tall = innerHeight > innerWidth; stage.side = start && !tall ? $('start').offsetWidth + 48 : 0; stage.below = start && tall ? $('start').offsetHeight + 24 : 0; }; new ResizeObserver(measure).observe($('start'));
// Turn the phone and everything finds its new place.
addEventListener('resize', () => {
  const was = stage.tall; stage.resize(); measure(); if (was === stage.tall) return; stage.refit(); for (const p of glass.items.values()) p.pos = null;
  if (phase === 'real' && glass.has('hint')) { glass.hide('hint'); hint(); } if (phase !== 'with') return; if (glass.has('say')) caption($('live').textContent, Math.max(400, sayEnds - now())); meals(); steps(); if (glass.has('list')) list(true); glass.hide('try');
});
// The phone is the window: where it points is where you look.
function follow() {
  if (mode !== 'camera' || phase === 'start') { stage.pose = stage.look3 = stage.up3 = null; return; } const q = eyes.q, [w, h] = eyes.live || native ? eyes.size : [1280, 960]; stage.pose = native ? eyes.pose : null;
  stage.throughFov = 2 * Math.atan(stage.H / 2 / ((eyes.pose?.f || focal(w, h)) * cover(w, h, stage.W, stage.H))) * 180 / Math.PI;
  if (q) { if (map.yaw0 === null) { const d = turn(q, [0, 0, -1]); map.yaw0 = Math.atan2(d[0], -d[2]); } stage.heading = map.heading(q); stage.look3 = map.aim(q, [0, 0, -1]); stage.up3 = map.aim(q, [0, 1, 0]); } else stage.look3 = stage.up3 = null;
  if (!native && eyes.live) stage.around = [Math.max(350, Math.min(1500, eyes.light * 8.4)), 4600];   // as bright as your room
}
let last = now(), slow = 0, second = -1, covered = false;
function frame(t) {
  requestAnimationFrame(frame); const dt = (t - last) / 1000; last = t; if (!stage.ready || $('film')?.open) return; if (dt > 0.034 && dt < 0.4) slow++; else slow = Math.max(0, slow - 1); if (slow > 50) { slow = 0; stage.ease(); }
  if (brain.eyes) {
    const s = brain.secondsLeft(); if (phase === 'real' && s < 4 && (mode === 'model' || renewals < 4)) { renewals++; brain.extend(); }   // while you are still showing it around
    if (phase === 'with' && mode === 'camera' && s !== second) { second = s; glass.set('eyes', { rows: [{ t: `Looking ${s}`, size: 14, weight: 600 }], ring: s / 30, pad: 11, head: stage.tall ? [-0.96, 0.82] : [-0.96, -0.84] }); } if (!brain.seeing()) lookEnded(); }
  arrivals(); hints(); choice(); if (sayEnds && now() > sayEnds && !talking && !brain.busy) { sayEnds = 0; glass.hide('say'); }
  if (stage.finger && phase === 'with' && !stage.inHand) { const f = stage.finger; glass.set('finger', { rows: [], width: 20, least: 20, pad: 0, head: [f.x / stage.W * 2 - 1, 1 - f.y / stage.H * 2], solid: f.pinch ? 0.35 : 0 }); } else glass.hide('finger');
  follow(); if (!native && mode === 'camera' && phase !== 'start') walkAlong(); handMoves?.(dt); stage.mark(!native && mode === 'camera' && phase === 'real' && ground.last?.place && now() - ground.last.t < 1500 ? ground.last.place : null, dt); stage.frame(dt); if (native && stage.pose?.n) eyes.drawn(stage.pose.n); if (native && covered !== (phase === 'with' && stage.full)) { covered = !covered; call('cover', { on: covered }).catch(() => {}); }   // no need to draw the camera behind a finished 3D room
}
setInterval(tick, 500); measure(); requestAnimationFrame(frame); body.dataset.phase = 'start';
try {
  await document.fonts?.load?.('500 17px Inter').catch(() => {}); await stage.load(p => { $('bar').firstElementChild.style.width = `${p * 100}%`; });
  stage.makings.mayUseHands = asked => phase === 'with' && stage.full && !stage.above && !brain.chosen && !brain.meals.length && !brain.busy && (asked || (!talking && now() - lastTalk > 700 && now() - turnedAt > 1500 && !stage.muse.waving)); stage.onmaking = making; stage.onlanding = () => touch.feel('arrive');
  stage.muse.setAccess('ready'); body.classList.add('ready'); $('mine').disabled = $('model').disabled = false; measure(); knows(); if (native) { call('ready').catch(() => {}); if (!document.documentElement.dataset.wait) begin('camera'); }   // opening the app is opening your camera
  $('note').textContent = site ? 'An independent study, not made by Meta. Your camera picture stays on your phone.' : native ? 'Pictures go to Claude only after you say “Muse”.' : 'With your camera, pictures go to Claude to build the room.';
} catch (e) { console.error(e); $('note').textContent = 'The kitchen did not load. Check your connection and reload the page.'; }
window.study = { ground, touch, brain, stage, eyes, map, glass, wake, tell, heard, timers, get phase() { return phase; } };   // for the tests
