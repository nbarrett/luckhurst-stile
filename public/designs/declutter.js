// Keeps 3D labels from overlapping. Each dot stays on its anchor point; only the
// text box moves (up, down or to the left), with a thin leader line back to its dot.
// Labels declared first get first pick of the space.
const GAP = 5, PAD = 3;
const DYS = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6];

function overlaps(a, b){
  return a.l < b.r + PAD && a.r + PAD > b.l && a.t < b.b + PAD && a.b + PAD > b.t;
}
function box(r){ return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }

export function declutter(labels){
  const W = innerWidth, H = innerHeight;
  const taken = [];
  for (const sel of ['.panel', '#site-back']){
    const el = document.querySelector(sel);
    if (el && el.offsetParent !== null) taken.push(box(el.getBoundingClientRect()));
  }
  const live = labels.filter(o => o.visible && o.element.style.display !== 'none');
  // every dot, and every centred side tag, is fixed: claim those first
  const movable = [];
  for (const o of live){
    const el = o.element, dot = el.querySelector('i'), span = el.querySelector('span');
    if (!dot){ span.style.transform = ''; taken.push(box(span.getBoundingClientRect())); continue; }
    const d = dot.getBoundingClientRect();
    taken.push(box(d));
    movable.push({ o, el, dot, span, d });
  }
  for (const m of movable){
    const { el, span, d } = m;
    const w = span.offsetWidth, h = span.offsetHeight;
    const cy = (d.top + d.bottom) / 2;
    const step = h + PAD;
    const sides = [{ side: 'r', x: d.right + GAP }, { side: 'l', x: d.left - GAP - w }];
    const cands = [];
    for (const dy of DYS) for (const s of sides) cands.push({ ...s, dy: dy * step });
    const prev = el._place;
    if (prev) cands.unshift({ ...sides.find(s => s.side === prev.side), dy: prev.dy * step });
    let pick = null, fallback = null;
    for (const c of cands){
      const r = { l: c.x, r: c.x + w, t: cy - h / 2 + c.dy, b: cy + h / 2 + c.dy };
      const onScreen = r.l >= 0 && r.r <= W && r.t >= 0 && r.b <= H;
      if (taken.some(t => overlaps(r, t))) continue;
      if (onScreen){ pick = { c, r }; break; }
      if (!fallback) fallback = { c, r };
    }
    pick = pick || fallback || { c: sides[0] && { ...sides[0], dy: 0 }, r: null };
    const c = pick.c;
    el._place = { side: c.side, dy: Math.round(c.dy / step) };
    if (pick.r) taken.push(pick.r);
    const dx = c.side === 'r' ? 0 : -(w + 2 * GAP + d.width);
    span.style.transform = dx || c.dy ? `translate(${dx}px,${c.dy}px)` : '';
    // leader line from the dot to the near edge of the moved text
    let lead = el.querySelector('b.lead');
    if (!c.dy){ if (lead) lead.style.display = 'none'; continue; }
    if (!lead){ lead = document.createElement('b'); lead.className = 'lead'; el.appendChild(lead); }
    const ox = m.dot.offsetLeft + m.dot.offsetWidth / 2, oy = m.dot.offsetTop + m.dot.offsetHeight / 2;
    const tx = c.side === 'r' ? ox + d.width / 2 + GAP : ox - d.width / 2 - GAP;
    const ty = oy + c.dy;
    const len = Math.hypot(tx - ox, ty - oy), ang = Math.atan2(ty - oy, tx - ox);
    Object.assign(lead.style, { display: 'block', left: ox + 'px', top: oy + 'px', width: len + 'px', transform: `rotate(${ang}rad)` });
  }
}
