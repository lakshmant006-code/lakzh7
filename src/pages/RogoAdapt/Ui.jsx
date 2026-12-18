import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/* Shared interaction pieces for the Rogo workspace: context menus with submenus, dropdown selects,
   animated disclosures and small charts. Menus spring out of their trigger and close with a short exit. */

export const G = {
  home: "M2.5 7 8 2.5 13.5 7v6.5h-3.5V10H6v3.5H2.5z",
  ripple: "M8 9.6a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2ZM5.2 5.2a4 4 0 0 0 0 5.6M10.8 5.2a4 4 0 0 1 0 5.6M3 3a7 7 0 0 0 0 10M13 3a7 7 0 0 1 0 10",
  arrow: "M3 8h10M9 4l4 4-4 4",
  refresh: "M13 8a5 5 0 1 1-1.5-3.55M13 2.5v3h-3",
  reassign: "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.6-2.3 2.3-3.5 4.5-3.5 1.2 0 2.2.3 3 1M11 9.5h3.5M12.8 7.8l1.7 1.7-1.7 1.7",
  team: "M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 7a2 2 0 1 0 0-4M1.5 13c.5-2 2-3 4-3s3.5 1 4 3M11 10c1.8 0 3 1 3.5 3",
  link: "M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1",
  archive: "M2 3.5h12v3H2zM3 6.5v6h10v-6M6.5 9h3",
  bolt: "M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z",
  pause: "M5.5 3.5v9M10.5 3.5v9",
  play: "M5 3.5v9l7-4.5z",
  trash: "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5",
  down: "M4 6l4 4 4-4",
  right: "M6 4l4 4-4 4",
  left: "M10 4 6 8l4 4",
  check: "M3.5 8.5l3 3 6-6.5",
  sort: "M4.5 3v10M2.5 11l2 2 2-2M11.5 13V3M9.5 5l2-2 2 2",
  message: "M2.5 3.5h11v7.5h-6l-3 2.5v-2.5h-2z",
  moon: "M12.5 10A5.5 5.5 0 0 1 6 3.5a5.5 5.5 0 1 0 6.5 6.5Z",
  inbox: "M2 9.5h3.5l1 1.5h3l1-1.5H14M2 9.5 4 3.5h8l2 6V13H2z",
  eye: "M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  close: "M4 4l8 8M12 4l-8 8",
};

export const Glyph = ({ d, size = 16, className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const Dots = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
    <circle cx="3.5" cy="8" r="1.2" />
    <circle cx="8" cy="8" r="1.2" />
    <circle cx="12.5" cy="8" r="1.2" />
  </svg>
);

/* items: { label, icon, mark, meta, onSelect, danger, disabled, checked, items (submenu) } or { sep: true } */
/* render inline, or (for phone sheets) into the app root */
const portal = (on, node, wrap) => (on ? createPortal(node, wrap.current?.closest(".rg-app") || document.body) : node);

export function Menu({ items, label = "More actions", align = "right", renderTrigger, className = "", onOpenChange }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [page, setPage] = useState(null);
  const wrap = useRef(null);
  const body = useRef(null);
  const glide = useRef(null);
  const paged = useRef(false);
  const btn = useRef(null);
  const pop = useRef(null);
  const t = useRef(0);

  const close = useCallback((refocus) => {
    setClosing(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => { setOpen(false); setClosing(false); setPage(null); }, 150);
    if (refocus) btn.current?.focus({ preventScroll: true });
  }, []);
  /* on phones the menu opens as a bottom sheet, mounted at the app root so no animated ancestor can trap it */
  const [sheet, setSheet] = useState(false);
  const toggle = () => {
    if (open) return close();
    setSheet(window.matchMedia("(max-width: 760px)").matches);
    paged.current = false;
    setOpen(true);
  };

  useEffect(() => () => clearTimeout(t.current), []);
  useEffect(() => { onOpenChange?.(open && !closing); }, [open, closing, onOpenChange]);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (wrap.current && !wrap.current.contains(e.target) && !pop.current?.contains(e.target) && !e.target.closest?.(".rg-pop-scrim")) close(); };
    const key = (e) => {
      const els = [...(pop.current?.querySelectorAll("[role^=menuitem]:not(:disabled)") || [])];
      const i = els.indexOf(document.activeElement);
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (page != null) go(null); else close(true); }
      else if (e.key === "ArrowDown") { e.preventDefault(); els[(i + 1) % els.length]?.focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus(); }
      else if (e.key === "ArrowLeft" && page != null) { e.preventDefault(); go(null); }
      else if (e.key === "Tab") close();
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key, true); };
  }, [open, page, close]);
  useEffect(() => {
    if (!open || closing) return;
    const el = pop.current?.querySelector(page != null ? ".rg-pop-page [role^=menuitem]" : "[role^=menuitem][aria-checked=true], [role^=menuitem]");
    el?.focus({ preventScroll: true });
  }, [open, page, closing]);

  /* moving between a menu and its submenu: the chosen row glides up into the header and the list rides
     up with it, like it is being dragged; nothing fades */
  const go = (next, row) => {
    paged.current = true;
    const b = body.current;
    if (b) {
      const at = row ? row.offsetTop : b.querySelector(".rg-mi--back")?.offsetTop ?? 0;
      glide.current = { at, h: pop.current?.offsetHeight || 0, dir: next != null ? 1 : -1, idx: next ?? page };
    }
    setPage(next);
  };
  useLayoutEffect(() => {
    const g = glide.current;
    glide.current = null;
    const b = body.current;
    if (!g || !b || !pop.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const ease = "cubic-bezier(.2, .8, .2, 1)";
    /* forward: the back row now sits where the tapped row was; back: the tapped row returns to its place */
    const target = g.dir > 0 ? b.querySelector(".rg-mi--back") : b.querySelectorAll(".rg-pop-page > *")[g.idx];
    const dy = g.dir > 0 ? g.at - (target?.offsetTop ?? 0) : g.at - (target?.offsetTop ?? 0);
    const a1 = b.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 340, easing: ease });
    const h = pop.current.offsetHeight;
    const a2 = g.h && g.h !== h ? pop.current.animate([{ height: `${g.h}px` }, { height: `${h}px` }], { duration: 340, easing: ease }) : null;
    return () => { a1.cancel(); a2?.cancel(); };
  }, [page]);

  const list = page != null ? items[page].items : items;
  return (
    <div ref={wrap} className={`rg-menu ${className}`}>
      {renderTrigger ? (
        renderTrigger({ open, toggle, ref: btn })
      ) : (
        <button ref={btn} type="button" className={`rg-more${open ? " is-open" : ""}`} onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-label={label}>
          <Dots />
        </button>
      )}
      {open && portal(sheet, <div className={`rg-pop-scrim${closing ? " is-closing" : ""}`} onClick={() => close()} aria-hidden="true" />, wrap)}
      {open && portal(sheet, (
        <div ref={pop} role="menu" aria-label={label} className={`rg-pop rg-pop--${align}${sheet ? " is-sheet" : ""}${paged.current ? " is-paged" : ""}${closing ? " is-closing" : ""}`}>
          <p className="rg-pop-title">{label}</p>
          <div ref={body} className="rg-pop-body">
          {page != null && (
            <button type="button" role="menuitem" className="rg-mi rg-mi--back" onClick={() => go(null)}>
              <span className="rg-mi-ico"><Glyph d={G.left} /></span>
              <span className="rg-mi-l">{items[page].label}</span>
            </button>
          )}
          <div className={`rg-pop-page${page != null ? " is-sub" : ""}`}>
            {list.map((it, i) =>
              it.sep ? (
                <div key={`s${i}`} className="rg-pop-sep" />
              ) : (
                <button
                  key={it.label}
                  type="button"
                  role={it.checked !== undefined ? "menuitemradio" : "menuitem"}
                  aria-checked={it.checked !== undefined ? !!it.checked : undefined}
                  aria-haspopup={it.items ? "menu" : undefined}
                  className={`rg-mi${it.danger ? " is-danger" : ""}`}
                  style={paged.current ? undefined : { animationDelay: `${i * 22}ms` }}
                  disabled={it.disabled}
                  onClick={(e) => {
                    if (it.items) { go(i, e.currentTarget); return; }
                    close(true);
                    it.onSelect?.();
                  }}
                >
                  <span className="rg-mi-ico">{it.icon ? <Glyph d={it.icon} /> : it.mark || null}</span>
                  <span className="rg-mi-l">{it.label}</span>
                  {it.meta && <span className="rg-mi-meta">{it.meta}</span>}
                  {it.items && <Glyph d={G.right} size={14} className="rg-mi-end" />}
                  {it.checked && <Glyph d={G.check} size={14} className="rg-mi-end" />}
                </button>
              ),
            )}
          </div>
          </div>
        </div>
      ), wrap)}
    </div>
  );
}

/* Dropdown select in the same style as the menus. options: { value, label, mark, meta } */
export function Select({ value, options, onChange, label, className = "" }) {
  const cur = options.find((o) => o.value === value) || options[0];
  return (
    <Menu
      label={label}
      align="left"
      className={`rg-select-wrap ${className}`}
      items={options.map((o) => ({ label: o.label, mark: o.mark, meta: o.meta, checked: o.value === value, onSelect: () => onChange(o.value) }))}
      renderTrigger={({ open, toggle, ref }) => (
        <button ref={ref} type="button" className={`rg-select${open ? " is-open" : ""}`} onClick={toggle} aria-haspopup="menu" aria-expanded={open} aria-label={label}>
          {cur.mark}
          <span className="rg-select-l">{cur.label}</span>
          <Glyph d={G.down} size={14} className="rg-select-chev" />
        </button>
      )}
    />
  );
}

/* Disclosure that animates its height. children may be a function of `open`, so charts inside can grow on open. */
export function Disclosure({ head, meta, defaultOpen = false, open: ctrl, onToggle, className = "", children }) {
  const [own, setOwn] = useState(defaultOpen);
  const open = ctrl ?? own;
  const flip = () => (onToggle ? onToggle(!open) : setOwn(!open));
  return (
    <div className={`rg-disc${open ? " is-open" : ""} ${className}`}>
      <button type="button" className="rg-disc-head" onClick={flip} aria-expanded={open}>
        <span className="rg-disc-t">{head}</span>
        {meta && <span className="rg-disc-meta">{meta}</span>}
        <Glyph d={G.down} className="rg-disc-chev" />
      </button>
      <div className="rg-disc-body" aria-hidden={!open}>
        <div>{typeof children === "function" ? children(open) : children}</div>
      </div>
    </div>
  );
}

/* Horizontal bars. rows: [label, value]. Bars grow from zero when `on` turns true. */
export function HBars({ rows, on, hi, fmt = (v) => v, max }) {
  const top = max || Math.max(...rows.map((r) => r[1]), 1);
  return (
    <div className="rg-hbars">
      {rows.map(([l, v], i) => (
        <div key={l} className={`rg-hbar${hi === l ? " is-hi" : ""}`}>
          <span className="rg-hbar-l">{l}</span>
          <span className="rg-hbar-t"><i style={{ width: on ? `${(v / top) * 100}%` : 0, transitionDelay: `${i * 70}ms` }} /></span>
          <span className="rg-hbar-v">{on ? fmt(v) : "–"}</span>
        </div>
      ))}
    </div>
  );
}

/* Vertical columns, for histograms and weekly activity. */
export function Columns({ values, on, hi = -1, labels, height = 96 }) {
  const top = Math.max(...values, 1);
  return (
    <div className="rg-cols" style={{ height }}>
      {values.map((v, i) => (
        <div key={i} className={`rg-colc${i === hi ? " is-hi" : ""}`}>
          <div className="rg-colc-t"><i style={{ height: on ? `${Math.max(4, (v / top) * 100)}%` : "4%", transitionDelay: `${i * 45}ms` }} /></div>
          {labels && <span>{labels[i]}</span>}
        </div>
      ))}
    </div>
  );
}

/* Turns true one frame after mount, so CSS transitions can run from their empty state. */
export function useMounted(delay = 30) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOn(true), delay);
    return () => clearTimeout(id);
  }, [delay]);
  return on;
}

export function useNow(every = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}

/* Agent orbs: frosted, glassy spheres with a soft photographic texture, one tone per agent.
   Live agents drift very slowly inside their orb. */
const ORB_TONES = [
  ["#9cc3b1", "#4f7f6c"],
  ["#a9c8de", "#56809f"],
  ["#c2bcb0", "#77715f"],
  ["#93c2b2", "#447d6c"],
  ["#b4b4b1", "#575754"],
  ["#c4d9e8", "#7a9dba"],
];
const orbHash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export function Orb({ seed, size = 36, live = false, tone }) {
  const h = orbHash(seed);
  const [a, b] = ORB_TONES[(tone ?? h) % ORB_TONES.length];
  return (
    <span
      className={`rg-orb-ico${live ? " is-live" : ""}`}
      style={{ width: size, height: size, "--o1": a, "--o2": b, "--ang": `${(h >> 3) % 360}deg` }}
      aria-hidden="true"
    >
      <i />
    </span>
  );
}
