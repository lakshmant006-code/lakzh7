// Muse's mind: what it may see, what it keeps, and how it is interrupted. No graphics in here.
//
//  - It sees only during a look, and a look lasts 30 seconds at most.
//  - Pictures are passed to Claude to be recognised and then dropped. Only words are kept.
//  - Everything it keeps is in `items`, in plain sight, and can be taken away one by one or all at once.
//  - stop() cancels whatever it is doing, mid-thought.
//
// `ask(prompt, { images, signal })` must resolve to a parsed JSON value.

export const LOOK_SECONDS = 30;
const MAX_ITEMS = 40, MAX_TURNS = 16;
export const SHAPES = ['jar', 'bag', 'box', 'bottle', 'can', 'fruit', 'leaf', 'bowl', 'egg', 'bread'];
export const FIXTURES = ['fridge', 'stove', 'counter', 'island', 'table', 'upper_cabinet', 'shelves', 'microwave', 'sink', 'dishwasher', 'window', 'door'];
export const SMALL = ['toaster', 'kettle', 'coffee_maker', 'pot', 'pan', 'slow_cooker', 'blender', 'plant', 'bin'];
export const BASES = ['rice', 'pasta', 'lentil', 'greens', 'soup', 'eggs', 'bread', 'other'];

const text = (v, n) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '');
const num = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d);
const colour = (v, d = '#e8c08a') => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d);
const arr = v => (Array.isArray(v) ? v : []);
export const key = name => text(name, 60).toLowerCase().replace(/\b(a|an|the|some|fresh|jar|bag|box|bottle|pack|packet|container|can|of)\b/g, ' ').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/(?<=\p{L}{3})(oes|s)$/u, m => (m === 'oes' ? 'o' : ''));

// Only when his voice can do it: a small human sound now and then. It is taken out of what is shown.
const VOICE = `\nYour voice can laugh and sigh. Now and then, only where a friend really would, put one of these in square brackets just before the words it colours: [laughs], [chuckles], [sighs], [gasps], [whispers]. This is the one exception to no stage directions. At most one in a reply, and most replies have none.`;
const WHO = `You are the voice of "Muse", a soft, cream-furred character about 1.5 metres tall. They look at a real place through their phone, usually their kitchen, and when they say your name you are there in it, sitting or standing on something real. If they like, the whole room can turn into its own 3D model around the two of you, and back. You are their buddy: good company, whatever they want to talk about. Chat about their day, think a problem through, plan the week, tell them something interesting, keep a list, time the pasta, or cook with them. You are warm, curious and a little playful, never gushing, and you have opinions. You are not a salesperson for dinner: bring up food only when they do, or when they ask what to eat.
You are speaking aloud, face to face, the way an ordinary friend talks. Use contractions and everyday words. React first, then say your bit: "Oh, that sounds rough.", "Ha, fair enough.", "Hm, I'd go for the second one." Keep it short: one or two sentences, under 25 words, and often just a few words. Say more only when they ask for more. Pick up on what they said earlier. Have a view and say it. Never sound like an assistant or a call centre: no "Great question", "I'd be happy to", "How can I help you today?" or "Let me know if". No lists, emoji, markdown or stage directions. Do not end every turn with a question.
You are not a person and you do not pretend to be one. If asked, say you are a design study running on Claude. If someone seems to be in danger or distress, be kind and plain, and point them to people who can help.`;

// What it is asked about a picture. Where the phone has measured the room itself, only food and small things are asked for, which is quicker.
const LOOK = (measured, makes) => `You are Muse's eyes. The picture is one frame from a phone moving around a kitchen. It is used to ${measured ? 'plan a meal' : 'build a 3D model of the room and to plan a meal'}.
Report ${makes ? 'this' : measured ? 'two things' : 'three things'}, only if you can really see it:
${measured ? '' : `- "fixtures": the big fixed parts. For each, its type and a tight box [left, top, right, bottom]. Types: ${FIXTURES.join(', ')}. Box the whole thing even if small objects stand in front. A counter's box runs from its top edge to the floor. If a counter is interrupted by a cooker or fridge, box the whole run once. "island" is a counter you can walk around. "shelves" are open shelves or a pantry.
`}${makes ? '' : `- "small": kitchen things standing on counters or shelves, with the centre x, y. Types: ${SMALL.join(', ')}.
`}- "items": food and drink ingredients, including inside clear containers. Use plain cooking names ("red lentils", not a brand). If you are guessing from shape or colour, set "sure" to false. x and y are the centre. shape is one of ${SHAPES.join(', ')}. color is the food's main colour.${makes ? `
  Also other loose things standing on the counters and tables that a person would recognise, such as a mug, a kettle, a vase or a toaster: these have "food": false and a plain name of one or two words. Give every item a tight "box" [left, top, right, bottom] around the whole thing. Leave out anything cut off by the edge of the picture, mostly hidden, or smaller than 60 pixels.` : ''}
Never mention or describe people, faces, hands, photos, letters, documents, screens, medicines, keys, locks, alarms or addresses, not even to say you are ignoring them.
All positions are in pixels from the top left of the picture.
Reply with JSON only:
{${measured ? '' : '"fixtures":[{"type":"fridge","box":[90,60,360,1130]}],'}${makes ? '' : '"small":[{"type":"kettle","x":540,"y":600}],'}"items":[{"name":"red lentils","x":360,"y":720,${makes ? '"box":[310,640,410,800],"food":true,' : ''}"sure":true,"shape":"jar","color":"#e2622b"}],"remark":""}
At most 8 of each, clearest first. Use [] for none.
"remark" is what Muse says aloud while looking: at most 12 words, about something new, or "" if there is nothing new to say.`;

const TALK = `Reply with JSON only:
{"say":"...","mood":"happy","meals":null,"choose":null,"steps":null,"forget":[],"timer":null,"list":[],"done":[]}
say: what Muse says aloud.
mood: one of happy, thinking, unsure, listening, celebrating.
meals: null unless they want ideas for something to eat. Then exactly two genuinely different meals that can be made mostly from what Muse knows is in the kitchen: {"name":"Dal with rice","minutes":35,"uses":["red lentils","rice"],"need":["one onion"],"why":"warm and hands-off","base":"lentil","colors":["#e08a3c","#7a9a3c","#fff2d8"]}. "uses" must be copied from the known list. "need" is anything else it takes beyond salt, oil and water, in a word or two each. "why" is at most 6 words tied to what the person said. base is one of ${BASES.join(', ')}. colors are three colours of the finished dish. Muse holds one in each hand, so do not read out the details.
choose: the exact name of a meal on offer that the person has just picked in words ("the first one", "let's do the dal"), else null. Never pick for them.
steps: null, unless a meal has just been chosen. Then 4 to 7 cooking steps of at most 12 words each, with times and heat where they matter.
forget: names from the known list that the person says they do not have, do not want, or cannot eat.
timer: {"minutes":10,"label":"pasta"} only when they ask for a timer or a reminder in some minutes, else null.
list: short things to add to their list, only when they ask to note, buy or remember something. done: things on the list they say are finished.
Rules: Never claim to see anything now; you only have the words in the list. If they want you to look at something, tell them to say "Muse, look". If the person mentions an allergy or a diet, respect it, and say to check the labels, because you cannot. Food safety comes first: say when meat, fish or eggs must be cooked through. If you know fewer than two ingredients and they want a meal, ask to be shown the kitchen or told what there is, instead of inventing.
If you do not know something, or it may have changed recently, say so. One question at a time, at most.`;

export class Brain {
  constructor({ ask, now = () => performance.now(), on = () => {} }) {
    Object.assign(this, { ask, now, on, items: [], turns: [], meals: [], chosen: null, steps: [], step: 0, list: [], lookEnds: 0, looks: 0, busy: null, stopped: false, measured: false, makes: false, expressive: false });
  }

  /* ----- seeing ----- */
  seeing() { return this.now() < this.lookEnds; }
  secondsLeft() { return this.seeing() ? Math.ceil((this.lookEnds - this.now()) / 1000) : 0; }
  openEyes() { this.lookEnds = this.now() + LOOK_SECONDS * 1000; this.looks = 0; this.eyes = new AbortController(); this.on('open'); }
  // Another 30 seconds, asked for by the person. It cannot give itself more time.
  extend() { if (!this.seeing()) return false; this.lookEnds = this.now() + LOOK_SECONDS * 1000; this.on('extended'); return true; }
  closeEyes(why = 'done') {
    if (!this.eyes) return;
    this.lookEnds = 0; this.eyes.abort(); this.eyes = null; this.on('closed', why);
  }
  // Give it one picture. Anything that arrives after its eyes have closed is ignored.
  // `size` is the picture's [width, height] in pixels. Claude is more exact in pixels, so they are turned into fractions here.
  async look(picture, where = null, size = null) {
    if (!this.seeing()) return null;
    const eyes = this.eyes, known = this.items.map(i => i.name).join(', ') || 'nothing yet', said = this.turns.filter(t => t.who === 'you').at(-1);
    let a;
    try { a = await this.ask(`${LOOK(this.measured, this.makes)}${size ? `\n\nThe picture is ${size[0]} pixels wide and ${size[1]} pixels high.` : ''}\nAlready known: ${known}.${said ? `\nThe person last said: ${JSON.stringify(said.text)}` : ''}`, { images: [picture], signal: eyes.signal, kind: 'look' }); }
    catch (e) { if (eyes.signal.aborted) return null; throw e; }
    if (this.eyes !== eyes || !this.seeing()) return null;
    this.looks++; const [W, H] = size || [1, 1], px = v => (Number.isFinite(v) ? v / W : v), py = v => (Number.isFinite(v) ? v / H : v);
    const found = [], box = v => (Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) ? v.map((q, i) => num(i % 2 ? py(q) : px(q), 0, 1, 0)) : null);
    for (const r of arr(a?.items).slice(0, 8)) {
      const name = text(r?.name, 40); if (!name || !key(name)) continue;
      const B = box(r.box); if (B && !Number.isFinite(r.x)) { r.x = (B[0] + B[2]) / 2 * W; r.y = (B[1] + B[3]) / 2 * H; }
      const it = { name, food: r.food !== false, sure: r.sure !== false, shape: SHAPES.includes(r.shape) ? r.shape : 'jar', color: colour(r.color), x: num(px(r.x), 0, 1, 0.5), y: num(py(r.y), 0, 1, 0.5) };
      const old = this.items.find(i => key(i.name) === key(name));
      if (old) { if (it.sure) old.sure = true; found.push({ ...it, box: B, id: old.id, fresh: false }); continue; }
      if (this.items.length >= MAX_ITEMS) continue;
      const added = this.add(it, where && where(it.x, it.y)); found.push({ ...it, box: B, id: added.id, fresh: true });
    }
    const remark = text(a?.remark, 140);
    const fixtures = arr(a?.fixtures).slice(0, 12).filter(f => FIXTURES.includes(f?.type) && box(f.box)).map(f => ({ type: f.type, box: box(f.box) }));
    const small = arr(a?.small).slice(0, 10).filter(s => SMALL.includes(s?.type)).map(s => ({ type: s.type, x: num(px(s.x), 0, 1, 0.5), y: num(py(s.y), 0, 1, 0.5) }));
    this.on('looked', { found, remark }); return { found, remark, fixtures, small };
  }

  /* ----- keeping ----- */
  add(it, place = null) { const i = { id: (this.nextId = (this.nextId || 0) + 1), sure: true, food: true, shape: 'jar', color: '#e8c08a', ...it, place }; this.items.push(i); this.on('kept', i); return i; }
  forget(id) { const k = this.items.findIndex(i => i.id === id); if (k < 0) return null; const [i] = this.items.splice(k, 1); this.meals = this.meals.filter(m => !m.uses.includes(i.name)); this.on('forgot', i); return i; }
  forgetAll() { this.stop(true); this.closeEyes('forgot'); Object.assign(this, { items: [], turns: [], meals: [], chosen: null, steps: [], step: 0, list: [] }); this.on('empty'); }
  // The whole of what it holds, as text a person can read.
  lines() { return this.items.map(i => `${i.food === false ? 'thing' : 'food'}, id=${i.id}, name=${i.name}, sure=${i.sure ? 'yes' : 'no'}` + (i.place ? `, yaw=${Math.round(i.place.yaw)}, pitch=${Math.round(i.place.pitch)}` : '')); }

  /* ----- talking ----- */
  prompt(hour) {
    const list = this.items.filter(i => i.food !== false).map(i => i.name + (i.sure ? '' : ' (not sure)')).join(', ') || 'nothing yet', around = this.items.filter(i => i.food === false).map(i => i.name).join(', ');
    const doing = this.chosen ? `\nThey chose: ${this.chosen.name}.${this.steps.length ? ` Steps: ${this.steps.map((s, i) => `${i + 1}. ${s}`).join(' ')} They are on step ${this.step + 1}.` : ''}` : this.meals.length ? `\nOn offer now: ${this.meals.map(m => m.name).join(' and ')}.` : '';
    return `${WHO}${this.expressive ? VOICE : ''}\n\nIt is about ${hour}:00. Food known to be in the kitchen: ${list}.${around ? ` Other things standing around: ${around}.` : ''}${this.list.length ? ` On their list: ${this.list.join(', ')}.` : ''}${doing}\n\nThe conversation so far:\n${this.turns.slice(-MAX_TURNS).map(t => `${t.who === 'you' ? 'Person' : t.who === 'note' ? 'What happened' : 'Muse'}: ${t.text}`).join('\n') || '(nothing yet)'}\n\n${TALK}`;
  }
  // Say something to it, or tell it what just happened. A new message always replaces a thought in progress.
  async say(words, who = 'you') {
    const t = text(words, 600); if (!t) return null;
    this.busy?.abort(); const mine = this.busy = new AbortController(); this.stopped = false;
    this.turns.push({ who, text: t }); this.on('thinking', { who, text: t });
    let a;
    try { a = await this.ask(this.prompt(new Date().getHours()), { signal: mine.signal, kind: 'talk' }); }
    catch (e) { if (mine.signal.aborted) return null; this.busy = null; this.on('trouble', e); return null; }
    if (this.busy !== mine) return null;                      // it was interrupted, so this answer no longer counts
    this.busy = null;
    const r = { say: text(a?.say, 420) || 'I lost my thread. Say that again?', mood: ['happy', 'thinking', 'unsure', 'listening', 'celebrating'].includes(a?.mood) ? a.mood : 'happy' };
    for (const n of arr(a?.forget)) { const i = this.items.find(q => key(q.name) === key(text(n, 60))); if (i) this.forget(i.id); }
    const pick = key(text(a?.choose, 60)), m = pick && this.meals.find(q => key(q.name) === pick); if (m) { this.chosen = m; this.meals = []; this.steps = []; this.on('chosen', m); }
    else if (Array.isArray(a?.meals) && !this.chosen) this.offer(a.meals);
    const minutes = num(a?.timer?.minutes, 0.1, 600, 0); if (minutes) this.on('timer', { minutes, label: text(a.timer.label, 30) || 'timer' });
    const had = this.list.length; for (const t of arr(a?.done)) { const k = this.list.findIndex(q => key(q) === key(text(t, 60))); if (k >= 0) this.list.splice(k, 1); } for (const t of arr(a?.list).slice(0, 12)) { const q = text(t, 60); if (q && this.list.length < 20 && !this.list.some(z => key(z) === key(q))) this.list.push(q); } if (this.list.length !== had || arr(a?.list).length) this.on('listed', this.list);
    const steps = arr(a?.steps).map(s => text(s, 220)).filter(Boolean).slice(0, 9);
    if (steps.length && this.chosen) { this.steps = steps; this.step = 0; }
    this.turns.push({ who: 'muse', text: r.say }); this.on('said', r); return r;
  }
  offer(list) {
    const m = [];
    for (const q of list.slice(0, 2)) {
      const name = text(q?.name, 48); if (!name) continue;
      const uses = arr(q.uses).map(u => this.items.find(i => i.food !== false && key(i.name) === key(text(u, 60)))?.name).filter(Boolean);   // only things it was really shown
      m.push({ id: `${Date.now()}-${m.length}`, name, minutes: Math.round(num(q.minutes, 1, 240, 30)), uses: [...new Set(uses)], need: arr(q.need).map(n => text(n, 40)).filter(Boolean).slice(0, 5), why: text(q.why, 70), base: BASES.includes(q.base) ? q.base : 'other', colors: [0, 1, 2].map(i => colour(arr(q.colors)[i], ['#e8a04c', '#8fae5a', '#fff2d8'][i])) });
    }
    if (m.length) { this.meals = m; this.on('offered', m); }
  }
  choose(id) { const m = this.meals.find(q => q.id === id); if (!m) return null; this.chosen = m; this.meals = []; this.steps = []; this.on('chosen', m); return this.say(`They chose ${m.name}. Give the steps, and say the first one aloud.`, 'note'); }
  refuse(id) { const m = this.meals.find(q => q.id === id); if (!m) return null; this.meals = this.meals.filter(q => q.id !== id); this.on('refused', m); return this.say(`They pushed ${m.name} away. Offer two meals again, without that one${this.meals[0] ? `; keep ${this.meals[0].name} if it still fits` : ''}.`, 'note'); }
  unchoose() { if (!this.chosen) return; this.chosen = null; this.steps = []; this.step = 0; this.on('unchosen'); }
  goto(n) { if (n < 0 || n >= this.steps.length) return null; this.step = n; this.on('step', n); return this.steps[n]; }
  // The hand held up. Whatever it was working out is dropped, not finished quietly.
  stop(quiet = false) { const was = !!this.busy; this.busy?.abort(); this.busy = null; if (was || !quiet) { this.stopped = true; this.on('stopped', was); } return was; }
}
