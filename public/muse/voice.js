// The browser's own voice, for pages where Claude's is not offered. It has the same shape: speak(text) resolves when the line is over.
const HUMAN = [/natural|neural|premium|enhanced/i, /google uk english male/i, /\b(daniel|arthur|aaron|evan|nathan|tom|alex)\b/i, /google/i, /samantha|karen|serena/i];
export function browserVoice() {
  const S = globalThis.speechSynthesis, U = globalThis.SpeechSynthesisUtterance; if (!S || !U) return null; let best = null, say = 0;
  const pick = () => { const en = S.getVoices().filter(v => /^en/i.test(v.lang)); for (const r of HUMAN) { const v = en.find(q => r.test(q.name)); if (v) return v; } return en[0] || null; };
  S.addEventListener?.('voiceschanged', () => { best = pick(); });
  return {
    // Phones let a page speak only after a touch, so this is called straight from one.
    wake() { try { const u = new U(' '); u.volume = 0; S.speak(u); } catch { /* it will stay quiet */ } },
    speak(text) { const me = ++say; best ||= pick(); return new Promise((ok, no) => { const u = new U(text), late = setTimeout(ok, 1800 + text.length * 120); if (best) u.voice = best; u.lang = best?.lang || 'en-US'; u.rate = 1.04; u.pitch = 1.12; const end = f => e => { clearTimeout(late); f(e); }; u.onend = end(ok); u.onerror = end(e => (me !== say || /cancel|interrupt/.test(e.error) ? ok() : no(e))); S.cancel(); S.speak(u); }); },
    stop() { say++; S.cancel(); },
  };
}
