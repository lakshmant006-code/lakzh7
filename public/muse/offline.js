// Stand-in answers for when Claude is not available on this page: a fixed list of meals and a few fixed lines.
// The page says so on screen, so nobody mistakes these for the real thing.
import { key } from './brain.js';

const M = (name, base, need, nice, minutes, why, colors) => ({ name, base, need, nice, minutes, why, colors });
export const MEALS = [
  M('Dal with rice', 'lentil', ['red lentil', 'rice'], ['red onion', 'lemon', 'cooking oil'], 35, 'warm and hands-off', ['#e08a3c', '#7a9a3c', '#fff2d8']),
  M('Onion dal', 'lentil', ['red lentil', 'red onion'], ['lemon', 'cooking oil'], 35, 'sweet onions do the work', ['#d97a34', '#a4488a', '#f2d9a0']),
  M('Warm lentil salad', 'greens', ['red lentil', 'lemon'], ['red onion', 'cashew'], 25, 'sharp and quick', ['#d8843c', '#a4488a', '#f4d545']),
  M('Lemon pasta', 'pasta', ['pasta', 'lemon'], ['cashew', 'cooking oil'], 15, 'the quickest thing here', ['#f0cf86', '#f4d545', '#dcae72']),
  M('Slow onion pasta', 'pasta', ['pasta', 'red onion'], ['cashew', 'cooking oil'], 45, 'slow, but mostly waiting', ['#efcb80', '#a4488a', '#dcae72']),
  M('Pasta with cashews', 'pasta', ['pasta', 'cashew'], ['lemon'], 20, 'crunchy and simple', ['#efcb80', '#dcae72', '#f8e6bf']),
  M('Lemon rice', 'rice', ['rice', 'lemon'], ['cashew', 'red onion'], 25, 'bright, and one pan', ['#f6e7a8', '#dcae72', '#fdf6e0']),
  M('Onion rice with cashews', 'rice', ['rice', 'red onion', 'cashew'], ['lemon'], 30, 'crunchy on top', ['#efdfb8', '#a4488a', '#dcae72']),
  M('Banana pancakes', 'bread', ['banana', 'flour'], ['cooking oil', 'cashew'], 20, 'breakfast at any hour', ['#e2ac5c', '#ffd23f', '#fff0cf']),
];
const STEPS = {
  lentil: ['Rinse the lentils until the water runs clear.', 'Cover them with three times as much water and simmer for 20 minutes, until soft.', 'Soften anything you are frying in a little oil over a medium heat for 8 minutes.', 'Stir it into the lentils with a good pinch of salt.', 'Rest it for 2 minutes, taste, and serve.'],
  pasta: ['Bring a large pan of salted water to the boil.', 'Prepare the other ingredients while you wait.', 'Cook the pasta for 10 minutes, or as long as the packet says.', 'Save a cup of the water, then drain the pasta.', 'Toss everything together with a splash of that water, and serve.'],
  rice: ['Rinse the rice until the water runs clear.', 'Cover it with one and a half times as much water, bring to the boil, then put a lid on and cook on low for 12 minutes.', 'Leave the lid on and rest it off the heat for 10 minutes.', 'Warm the other ingredients in a little oil for 5 minutes.', 'Fold them through the rice, and serve.'],
  greens: ['Rinse the lentils and simmer them for 15 minutes, until just tender.', 'Drain them, and slice everything else thinly.', 'Mix the lemon juice, a little oil and some salt.', 'Toss it all while the lentils are still warm, and serve.'],
  bread: ['Mash the bananas in a bowl.', 'Stir in the flour, a pinch of salt and enough water to make a thick batter.', 'Fry small spoonfuls over a medium heat for 3 minutes on each side, until cooked through.', 'Serve them hot.'],
};
// Small talk, so that he is company even where Claude is not. Each line is fixed; `ON_LIST` keeps what you ask him to note.
const pick = a => a[Math.floor(Math.random() * a.length)];
const CHAT = [
  [/\b(who|what) are you\b|your name|are you real/, ['I’m Muse. A design study, not a real product. But I do give a decent high five.', 'Muse. Somebody’s idea of what living with an AI could feel like.']],
  [/who (made|built|designed)|how (were|was|are) you made/, ['A designer, a lot of fur, and a kitchen filmed on a phone. The full story is under “The thinking behind it”.']],
  [/how are you|how.s it going|how do you do|what.s up|you ok/, ['Pretty good. This counter is comfier than it looks. You?', 'Good! A bit fluffy today. How about you?']],
  [/\b(joke|funny|laugh)\b/, ['Why did the lentil blush? It saw the salad dressing.', 'I tried to make a joke about the oven. It fell flat, but it did rise.', 'What do you call a fake noodle? An impasta.']],
  [/tell me (something|a story|a fact)|something (nice|interesting|fun)|\bfact\b/, ['Octopuses have three hearts, and two of them stop when it swims. It would rather walk.', 'Honey never really goes off. People have found jars of it in very old tombs.', 'Bananas are berries. Strawberries aren’t. I don’t make the rules.']],
  [/\b(sad|tired|bad day|rough|stress|awful|lonely|anxious|exhausted)\b/, ['Oh, I’m sorry. Sit with me a minute? Nothing has to happen right now.', 'That sounds heavy. Drink some water, and don’t cook anything complicated tonight.']],
  [/\b(great day|good day|happy|excited|good news|got the job|passed|won)\b/, ['Yes! That deserves a high five. Say the word.', 'Ooh, I love that. Tell me the best bit.']],
  [/\b(thanks|thank you|cheers)\b/, ['Any time.', 'Happy to.']],
  [/\b(i love you|you.re (cute|sweet|soft|great|nice)|so cute|good boy)\b/, ['Stop. My face is already pink.', 'You’re not so bad yourself.']],
  [/what can (you|i) (do|say|ask)|\bhelp\b/, ['Ask what we could eat, set a timer, or tell me to dance. Or point at something and I’ll pick it up.']],
  [/\b(weather|news|time is it|date)\b/, ['No idea, I’ve been in this kitchen all day.']],
  [/^(yes|yeah|yep|good|fine|ok(ay)?|not bad|me too|sure|cool|nice)\b/, ['Good.', 'I like that.', 'Glad to hear it.']],
  [/^(no|nah|nope|not really)\b/, ['Fair enough.', 'That’s allowed.']],
  [/^(hi|hello|hey|good (morning|evening|afternoon))\b/, ['Hey, you.', 'Hi! Pull up a chair.']],
];
const wait = (ms, signal) => new Promise((ok, no) => { const t = setTimeout(ok, ms); signal?.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('stopped', 'AbortError')); }); });

export function offline(brain, { pause = 900 } = {}) {
  const pushed = new Set();
  return async (prompt, { signal }) => {
    await wait(pause, signal);
    const last = brain.turns.at(-1), t = (last?.text || '').toLowerCase(), have = new Set(brain.items.filter(i => i.food !== false).map(i => key(i.name))), who = last?.who;
    const steps = m => ({ say: `Good choice. ${STEPS[MEALS.find(q => q.name === m.name)?.base || 'rice'][0]}`, mood: 'celebrating', steps: STEPS[MEALS.find(q => q.name === m.name)?.base || 'rice'] });
    if (who === 'note' && t.startsWith('they chose') && brain.chosen) return steps(brain.chosen);
    if (who === 'note' && t.startsWith('you have had a look')) { const n = brain.items.slice(0, 3).map(i => i.name); return { say: n.length ? `I spotted ${n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0]}. Say the word if you get hungry.` : 'I did not spot any food that time.', mood: 'happy' }; }
    const pointed = who === 'note' && last.text.match(/^They pointed at the (.+?), /); if (pointed) return { say: ['Got it. One LINE, all yours.', 'The LINE? Good choice.', 'Here. Your LINE.'][Math.floor(Math.random() * 3)].replace('LINE', pointed[1]), mood: 'happy' };
    if (who === 'note' && t.startsWith('they finished')) return { say: 'That smells wonderful. Enjoy it!', mood: 'celebrating' };
    if (who === 'note') for (const m of MEALS) if (t.includes(`pushed ${m.name.toLowerCase()} away`)) pushed.add(m.name);
    const named = brain.meals.find(m => m.name.toLowerCase().split(' ').some(w => w.length > 3 && t.includes(w))) || (/\b(first|left)\b/.test(t) ? brain.meals[0] : /\b(second|right|other)\b/.test(t) ? brain.meals[1] : null); if (who === 'you' && named && !/\b(no|not)\b/.test(t)) return { ...steps(named), choose: named.name };
    if (brain.chosen) return { say: 'I am right here. Say next when you are ready.', mood: 'listening' };
    const time = t.match(/(\d+)\s*(min|minute)/); if (who === 'you' && time && /timer|remind|minutes? for/.test(t)) return { say: `${time[1]} minutes. I will call you.`, mood: 'happy', timer: { minutes: +time[1], label: 'timer' } };
    const gone = who === 'note' ? [] : brain.items.filter(i => /\b(no|not|without|hate|allergic|allergy|out of|don't)\b/.test(t) && t.includes(key(i.name).split(' ').at(-1)));
    if (who === 'you' && !gone.length && !/cook|eat|food|hungry|meal|dinner|lunch|breakfast|supper|snack|make|something/.test(t)) { const note = t.match(/^(?:please |can you |could you )*(?:add|put|note(?: down)?|remember|write down|remind me to buy|buy)\s+(.+?)(?:\s+(?:to|on|in)\s+(?:my|the|our)\s+(?:shopping )?list)?[.! ]*$/); if (note) return { say: pick(['Noted.', 'Got it.', 'On the list.']), mood: 'happy', list: [note[1]] }; for (const [r, a] of CHAT) if (r.test(t)) return { say: pick(a), mood: /sorry|heavy/.test(a[0]) ? 'listening' : 'happy' }; return { say: pick(['I only know a few things here. Ask me about dinner, or say “high five”.', 'That one’s beyond me today. Want a joke, or something to eat?', 'Hm. I don’t know that one. Try “hand me the red pot”.']), mood: 'unsure' }; }
    gone.forEach(i => have.delete(key(i.name)));
    const quick = /quick|fast|hurry|minutes/.test(t), fits = MEALS.filter(m => !pushed.has(m.name) && m.need.every(n => have.has(n))).sort((a, b) => (quick ? a.minutes - b.minutes : 0) || [...b.need, ...b.nice].filter(n => have.has(n)).length - [...a.need, ...a.nice].filter(n => have.has(n)).length);
    if (!fits.length && brain.blind) return { say: pick(['I can’t see your food from here. In the model kitchen I can.', 'No idea what’s in your fridge. Ask me in the model kitchen.']), mood: 'unsure' };
    if (!fits.length) return { say: have.size ? 'I cannot make a meal of that yet. Show me a bit more?' : 'I do not know what you have yet. Let me look, and we can pick something together.', mood: 'unsure', forget: gone.map(i => i.name) };
    const two = [fits[0], fits.find(m => m.base !== fits[0].base) || fits[1]].filter(Boolean), name = i => i.name, real = n => brain.items.find(i => key(i.name) === n);
    return { say: two[1] ? `I keep going between two: ${two[0].name.toLowerCase()}, or ${two[1].name.toLowerCase()}. Which sounds like tonight?` : `I would make ${two[0].name.toLowerCase()}.`, mood: 'happy', forget: gone.map(name),
      meals: two.map(m => ({ ...m, uses: [...m.need, ...m.nice].map(real).filter(Boolean).map(name), need: [] })) };
  };
}
