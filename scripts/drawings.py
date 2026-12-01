"""Generate dimensioned front / side / plan drawings for each stile design.

Geometry mirrors public/designs/*.html (metres; x along the fence, z across it,
Side A is +z, y up). Run: python3 scripts/drawings.py
"""
import math
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "designs" / "drawings"
CX = -0.55
CZ = -0.40   # the oak sits on Side B: the wires run hard against its back edge
WZ = 0.07
WIRES = [0.98, 0.83, 0.64, 0.58]
K = 250  # px per metre (1:4 of the 0.25 px/mm scale)
W, H = 1340, 1280

# view origins
FX0, FX1 = -0.8, 1.6          # front / plan x range
FL = 40                        # left px of front & plan
GY = 520                       # ground line px (front & side)
SC = 960                       # side view centre px (z = 0)
PC = 990                       # plan centre px (z = 0)


def fx(x): return FL + (x - FX0) * K
def fy(y): return GY - y * K
def sx(z): return SC - z * K   # looking from the field end (+x) towards the oak: Side A on the left
def py(z): return PC + z * K   # plan: Side A at the bottom


def trunk_base(th, y):
    rb = 0.47 - 0.02 * y
    lobes = 1 + 0.05 * math.sin(3 * th + 1) + 0.03 * math.sin(5 * th + 2)
    flare = 0.45 * math.exp(-3.5 * y) * (0.6 + 0.4 * max(0, math.sin(4 * th + 0.5)))
    return rb * lobes * (1 + flare)


def trunk_extent(y):
    pts = [(CX + trunk_base(t, y) * math.cos(t), CZ + trunk_base(t, y) * math.sin(t))
           for t in (i / 180 * math.pi for i in range(360))]
    return max(p[0] for p in pts), min(p[0] for p in pts), max(p[1] for p in pts), min(p[1] for p in pts)


def hull(pts):
    pts = sorted(set(pts))
    def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cross(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cross(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]


def f(v): return f"{v:.1f}"


# ---------------------------------------------------------------- parts
class Box:
    def __init__(self, c, size, rot=0.0, cls="timber", bury=0.0, name=None):
        self.c, self.size, self.rot, self.cls, self.bury, self.name = c, size, rot, cls, bury, name

    def top(self): return self.c[1] + self.size[1] / 2

    def bottom(self): return self.c[1] - self.size[1] / 2

    def wx(self):
        lx, _, lz = self.size
        return abs(lx * math.cos(self.rot)) + abs(lz * math.sin(self.rot))

    def wz(self):
        lx, _, lz = self.size
        return abs(lx * math.sin(self.rot)) + abs(lz * math.cos(self.rot))

    def corners(self):
        x, _, z = self.c
        lx, _, lz = self.size
        c, s = math.cos(self.rot), math.sin(self.rot)
        ax, az = c * lx / 2, -s * lx / 2
        bx, bz = s * lz / 2, c * lz / 2
        return [(x + ax + bx, z + az + bz), (x + ax - bx, z + az - bz),
                (x - ax - bx, z - az - bz), (x - ax + bx, z - az + bz)]


class Cyl:
    def __init__(self, r, y0, y1, x, z, bury=0.45):
        self.r, self.y0, self.y1, self.x, self.z, self.bury = r, y0, y1, x, z, bury
        self.cls = "round"

    def top(self): return self.y1


def timber(l, h, w, pos, rot=0.0, cls="timber"):
    return Box(pos, (l, h, w), rot, cls)


def post(x, z, top, size=0.1, bury=None):
    if bury is None:
        bury = 0.6 if top > 1 else 0.45
    return Box((x, top / 2, z), (size, top, size), 0, "timber", bury)


# ---------------------------------------------------------------- svg pieces
def header():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Helvetica, Arial, sans-serif">
  <defs>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <pattern id="earth" width="10" height="10" patternUnits="userSpaceOnUse">
      <path d="M0,10 L10,0" stroke="#b9a37a" stroke-width="1"/>
    </pattern>
    <style>
      .timber {{ fill:#d9b07a; stroke:#7a5530; stroke-width:1.3 }}
      .plank {{ fill:#c8955a; stroke:#6b4423; stroke-width:1.3 }}
      .round {{ fill:#b98a55; stroke:#6b4423; stroke-width:1.3 }}
      .buried {{ fill:none; stroke:#7a5530; stroke-width:1.1; stroke-dasharray:5 4 }}
      .trunk {{ fill:#e8e0d4; stroke:#8a7660; stroke-width:1.4 }}
      .flare {{ fill:none; stroke:#8a7660; stroke-width:1; stroke-dasharray:4 4 }}
      .wire {{ stroke:#444; stroke-width:1.6; stroke-dasharray:10 3 2 3; fill:none }}
      .cutwire {{ stroke:#999; stroke-width:1; stroke-dasharray:2 4; fill:none }}
      .tube {{ stroke:#2b7bd1; stroke-width:12; stroke-linecap:round; fill:none }}
      .tube-blk {{ stroke:#1c1c1c; stroke-width:12; stroke-linecap:round; fill:none }}
      .strap {{ fill:#e08a1e; stroke:#9a5a0c; stroke-width:1 }}
      .strap-line {{ fill:none; stroke:#e08a1e; stroke-width:3 }}
      .dim {{ stroke:#c0392b; stroke-width:1; fill:none }}
      .ext {{ stroke:#c0392b; stroke-width:0.7; stroke-dasharray:3 3 }}
      .cl {{ stroke:#2e7d32; stroke-width:1; stroke-dasharray:14 4 3 4 }}
      .dt {{ fill:#c0392b; font-size:12px }}
      .lab {{ fill:#222; font-size:12px }}
      .side {{ fill:#5b6770; font-size:13px; font-weight:bold; letter-spacing:1px }}
      .h {{ fill:#111; font-size:15px; font-weight:bold }}
      .note {{ fill:#222; font-size:12.5px }}
      .ground {{ stroke:#5d7f2e; stroke-width:3 }}
    </style>
  </defs>
  <rect width="{W}" height="{H}" fill="#fff"/>
'''


def esc(t): return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text(x, y, t, cls="lab", anchor="start", extra=""):
    return f'  <text x="{f(x)}" y="{f(y)}" class="{cls}" text-anchor="{anchor}"{extra}>{esc(t)}</text>\n'


def rect(x0, y0, x1, y1, cls):
    x, y = min(x0, x1), min(y0, y1)
    return f'  <rect x="{f(x)}" y="{f(y)}" width="{f(abs(x1 - x0))}" height="{f(abs(y1 - y0))}" class="{cls}"/>\n'


def line(x0, y0, x1, y1, cls):
    return f'  <line x1="{f(x0)}" y1="{f(y0)}" x2="{f(x1)}" y2="{f(y1)}" class="{cls}"/>\n'


def hdim(x0, x1, y, label, ext_from=None, below=False):
    """Horizontal dimension between screen x0..x1 at screen y."""
    s = ""
    if ext_from is not None:
        for x, e in zip((x0, x1), ext_from):
            s += line(x, e, x, y + (4 if y > e else -4), "ext")
    s += f'  <line x1="{f(x0)}" y1="{f(y)}" x2="{f(x1)}" y2="{f(y)}" class="dim" marker-start="url(#ar)" marker-end="url(#ar)"/>\n'
    s += text((x0 + x1) / 2, y + (15 if below else -5), label, "dt", "middle")
    return s


def vdim(y0, y1, x, label, ext_from=None, left=False):
    s = ""
    if ext_from is not None:
        for y, e in zip((y0, y1), ext_from):
            s += line(e, y, x + (4 if x > e else -4), y, "ext")
    s += f'  <line x1="{f(x)}" y1="{f(y0)}" x2="{f(x)}" y2="{f(y1)}" class="dim" marker-start="url(#ar)" marker-end="url(#ar)"/>\n'
    s += text(x + (-6 if left else 6), (y0 + y1) / 2 + 4, label, "dt", "end" if left else "start")
    return s


def earth(x0, x1):
    return (f'  <rect x="{f(x0)}" y="{GY}" width="{f(x1 - x0)}" height="{0.68 * K:.0f}" fill="url(#earth)" opacity="0.45"/>\n'
            + line(x0, GY, x1, GY, "ground"))


# ---------------------------------------------------------------- views
def front_view(d):
    s = text(FL, 86, "FRONT VIEW - from Side A, looking along the fence line towards the field", "h")
    s += earth(fx(FX0), fx(FX1))
    # trunk silhouette
    ys = [i * 0.05 for i in range(0, 32)]
    right = [(trunk_extent(y)[0], y) for y in ys]
    pts = [(fx(FX0), fy(ys[-1]))] + [(fx(min(x, FX1)), fy(y)) for x, y in reversed(right)] + [(fx(FX0), fy(0))]
    s += '  <polygon points="' + " ".join(f"{f(a)},{f(b)}" for a, b in pts) + '" class="trunk"/>\n'
    s += text(fx(-0.55), fy(1.15), "OAK", "side", "middle")
    for st in d.get("straps", []):
        xr = max([trunk_extent(st)[0]] + [x + 0.05 for x, _ in d.get("strap_posts", [])])
        s += rect(fx(FX0), fy(st + 0.025), fx(xr + 0.01), fy(st - 0.025), "strap")
    s += wires_front(d)
    for p in sorted(d["parts"], key=lambda p: p.z if isinstance(p, Cyl) else p.c[2]):
        s += part_elev(p, "front")
    s += tubes_front(d)
    s += d.get("front_extra", "")
    s += text(fx(FX1) - 4, fy(-0.62), "dashed = in the ground", "lab", "end")
    return s


def wires_front(d):
    s = ""
    cut = d.get("cut", lambda h: None)
    for h in WIRES:
        x0 = fx(FX0)
        span = cut(h)
        if span:
            s += line(x0, fy(h), fx(span[0]), fy(h), "wire")
            s += line(fx(span[0]), fy(h), fx(span[1]), fy(h), "cutwire")
            s += line(fx(span[1]), fy(h), fx(FX1), fy(h), "wire")
        else:
            s += line(x0, fy(h), fx(FX1), fy(h), "wire")
        s += text(fx(FX1) + 4, fy(h) + 4, f"{h * 1000:.0f}", "lab")
    return s


def tubes_front(d):
    s = ""
    for t in d.get("tubes", []):
        s += line(fx(t["x0"]), fy(t["h"]), fx(t["x1"]), fy(t["h"]), t.get("cls", "tube"))
    return s


def part_elev(p, view):
    if isinstance(p, Cyl):
        c = fx(p.x) if view == "front" else sx(p.z)
        y0 = max(p.y0, 0)
        s = rect(c - p.r * K, fy(y0), c + p.r * K, fy(p.y1), "round")
        if p.bury and p.y0 <= 0.01:
            s += rect(c - p.r * K, fy(0), c + p.r * K, fy(-p.bury), "buried")
        return s
    if view == "front":
        c, w = fx(p.c[0]), p.wx() * K
    else:
        c, w = sx(p.c[2]), p.wz() * K
    y0 = max(p.bottom(), 0)
    s = rect(c - w / 2, fy(y0), c + w / 2, fy(p.top()), p.cls)
    if p.bury and p.bottom() <= 0.01:
        s += rect(c - w / 2, fy(0), c + w / 2, fy(-p.bury), "buried")
    return s


def side_view(d):
    s = text(SC - 270, 86, "SIDE VIEW - across the fence, oak behind", "h")
    s += earth(sx(1.05), sx(-1.05))
    ys = [i * 0.05 for i in range(0, 32)]
    left = [(trunk_extent(y)[2], y) for y in ys]
    rightz = [(trunk_extent(y)[3], y) for y in ys]
    pts = [(sx(z), fy(y)) for z, y in left] + [(sx(z), fy(y)) for z, y in reversed(rightz)]
    s += '  <polygon points="' + " ".join(f"{f(a)},{f(b)}" for a, b in pts) + '" class="trunk" opacity="0.7"/>\n'
    s += text(SC - 70, fy(1.5), "OAK (behind)", "side", "end")
    for st in d.get("straps", []):
        e = trunk_extent(st)
        s += rect(sx(e[2]), fy(st + 0.025), sx(e[3]), fy(st - 0.025), "strap")
    for p in sorted(d["parts"], key=lambda p: p.x if isinstance(p, Cyl) else p.c[0]):
        s += part_elev(p, "side")
    tubed = {t["h"]: t.get("cls", "tube") for t in d.get("tubes", [])}
    cut = d.get("cut", lambda h: None)
    for h in WIRES:
        if h in tubed:
            col = "#2b7bd1" if tubed[h] == "tube" else "#1c1c1c"
            s += f'  <circle cx="{f(sx(WZ))}" cy="{f(fy(h))}" r="12" fill="none" stroke="{col}" stroke-width="3"/>\n'
        s += f'  <circle cx="{f(sx(WZ))}" cy="{f(fy(h))}" r="2.6" fill="{"#aaa" if cut(h) else "#444"}"/>\n'
    s += text(sx(1.0), GY + 20, "SIDE A", "side", "start")
    s += text(sx(-1.0), GY + 20, "SIDE B", "side", "end")
    s += d.get("side_extra", "")
    return s


def plan_view(d):
    top = 700
    s = text(FL, top + 8, "PLAN - from above", "h")
    # flare (ground) dashed, trunk at 1 m solid
    for y, cls in ((0.0, "flare"), (1.0, "trunk")):
        pts = []
        for i in range(181):
            t = i / 90 * math.pi
            r = trunk_base(t, y)
            x, z = CX + r * math.cos(t), CZ + r * math.sin(t)
            pts.append((fx(max(x, FX0)), py(z)))
        s += '  <polygon points="' + " ".join(f"{f(a)},{f(b)}" for a, b in pts) + f'" class="{cls}"/>\n'
    s += text(fx(-0.55), py(CZ) + 4, "OAK", "side", "middle")
    s += text(fx(-0.55), py(CZ) + 20, "(dashed: root flare)", "lab", "middle")
    for st in d.get("straps", [])[1:2]:
        raw = []
        for i in range(180):
            t = i / 90 * math.pi
            r = trunk_base(t, st) + 0.01
            raw.append((CX + r * math.cos(t), CZ + r * math.sin(t)))
        for x, z in d.get("strap_posts", []):
            raw += [(x + a * 0.06, z + b * 0.06) for a in (-1, 1) for b in (-1, 1)]
        pts = [(fx(max(x, FX0)), py(z)) for x, z in hull(raw)]
        s += '  <polygon points="' + " ".join(f"{f(a)},{f(b)}" for a, b in pts) + '" class="strap-line"/>\n'
    # fence line
    cut = d.get("cut", lambda h: None)
    span = cut(0.58)
    x0 = fx(FX0)
    if span and cut(0.98):
        s += line(x0, py(WZ), fx(span[0]), py(WZ), "wire") + line(fx(span[0]), py(WZ), fx(span[1]), py(WZ), "cutwire") + line(fx(span[1]), py(WZ), fx(FX1), py(WZ), "wire")
    else:
        s += line(x0, py(WZ), fx(FX1), py(WZ), "wire")
    s += text(fx(FX1), py(WZ) - 6, "fence wires", "lab", "end")
    for p in sorted(d["parts"], key=lambda p: p.top()):
        if isinstance(p, Cyl):
            s += f'  <circle cx="{f(fx(p.x))}" cy="{f(py(p.z))}" r="{f(p.r * K)}" class="round"/>\n'
        else:
            pts = [(fx(a), py(b)) for a, b in p.corners()]
            s += '  <polygon points="' + " ".join(f"{f(a)},{f(b)}" for a, b in pts) + f'" class="{p.cls}"/>\n'
    for t in d.get("tubes", []):
        s += line(fx(t["x0"]), py(WZ), fx(t["x1"]), py(WZ), t.get("cls", "tube"))
    s += text(fx(FX1), py(1.0) + 4, "SIDE A", "side", "end")
    s += text(fx(FX1), py(-1.0) + 4, "SIDE B", "side", "end")
    # tree-face datum
    s += line(fx(0), py(-1.05), fx(0), py(1.08), "ext")
    s += text(fx(0) + 3, py(-1.05) - 4, "tree face at step height (datum)", "dt")
    s += d.get("plan_extra", "")
    return s


def cut_list(parts):
    rows = {}
    for p in parts:
        if isinstance(p, Cyl):
            ln = round((p.y1 - min(p.y0, 0) + (p.bury if p.y0 <= 0.01 else 0)) * 1000, -1)
            key = f"Round post Ø{p.r * 2000:.0f} × {ln:.0f}"
        else:
            lx, ly, lz = (round(v * 1000) for v in p.size)
            if getattr(p, "name", None):
                key = p.name
            elif p.bury or ly > max(lx, lz):  # vertical post
                ln = round(ly + (p.bury * 1000 if p.bury else 0), -1)
                key = f"Post {lx} × {lz} × {ln:.0f}"
            else:
                L, A, B = sorted((lx, ly, lz), reverse=True)
                key = f"{L} × {A} × {B}"
        rows[key] = rows.get(key, 0) + 1
    return [f"{n} × {k}" if n > 1 else k for k, n in rows.items()]


def notes_block(d):
    x, y = 700, 728
    s = text(x, y, "CUT LIST (lengths include the part in the ground)", "h")
    y += 22
    for r in cut_list(d["parts"]) + d.get("extra_cut", []):
        s += text(x + 6, y, "• " + r, "note")
        y += 18
    y += 14
    s += text(x, y, "NOTES", "h")
    y += 22
    for n in d["notes"]:
        for i, ln in enumerate(wrap(n, 86)):
            s += text(x + 6, y, ("• " if i == 0 else "   ") + ln, "note")
            y += 17
        y += 3
    return s


def wrap(t, n):
    out, cur = [], ""
    for w in t.split():
        if len(cur) + len(w) + 1 > n:
            out.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    return out + [cur]


def build(d):
    s = header()
    s += text(30, 34, d["title"], extra=' font-size="22" font-weight="bold" fill="#111"').replace('class="lab" ', '')
    s += text(30, 56, d["sub"], "lab")
    s += front_view(d) + side_view(d) + plan_view(d) + notes_block(d)
    s += text(W - 30, H - 14, "All dimensions in mm. Drawn to scale. Wire heights estimated from photos; check on site.", "lab", "end")
    return s + "</svg>\n"


# ---------------------------------------------------------------- common dimension sets
def wire_heights_side():
    return ""


def cl_front(xc):
    return line(fx(xc), fy(1.5), fx(xc), fy(-0.66), "cl") + text(fx(xc), fy(1.5) - 4, "step centre line", "lab", "middle")


def cl_plan(xc, label="500"):
    return (line(fx(xc), py(-1.0), fx(xc), py(1.08), "cl")
            + hdim(fx(0), fx(xc), py(1.08), label))


def tread_vdims_front(x_line, levels, ext):
    s, prev = "", 0.0
    for lv in levels:
        s += vdim(fy(prev), fy(lv), x_line, f"{(lv - prev) * 1000:.0f}", ext_from=(ext, ext))
        prev = lv
    return s


# ---------------------------------------------------------------- designs
def tubed():
    tubes = [dict(h=0.64, x0=0.02, x1=1.22, cls="tube-blk"), dict(h=0.58, x0=0.02, x1=1.22, cls="tube-blk")]
    fe = (hdim(fx(0.02), fx(1.22), fy(0.4), "about 1200 of pipe on each wire", ext_from=(fy(0.58), fy(0.58)), below=True)
          + vdim(fy(0), fy(0.58), fx(1.4), "580")
          + vdim(fy(0.58), fy(0.64), fx(1.4), "60")
          + vdim(fy(0.64), fy(0.83), fx(1.4), "190")
          + text(fx(0.62), fy(0.7), "slit 40 mm pipe, cable-tied", "lab", "middle"))
    return dict(slug="tubed", title="The minimum viable proposition",
                sub="Slit pipe over the bottom two wires. No stile, minimum engineering, minimum decorum.",
                parts=[], tubes=tubes, front_extra=fe,
                extra_cut=["2 × 1300 pipe, 40 bore (waste pipe, ducting or suction hose), slit along its length",
                           "10 × UV-stable cable ties"],
                notes=["Slit the pipe along one side, press it over the wire from the fence end nearest the oak, then cable-tie every 250 or so.",
                       "Barbs can be 20 to 25 across, so it needs a 40 bore: garden hose is too small. The barbs sit inside the pipe, so a hand, a back or a coat that touches the wire won't catch.",
                       "Nothing goes in the ground and nothing touches the oak. Fit it in ten minutes; remove it in five.",
                       "Gap between the bottom two strands is small, so crossing is still a stoop under or a step over: this is the minimum viable proposition, not the dignified one."])


def two_step():
    XC = 0.5
    parts = [timber(1.5, 0.05, 0.225, (XC, 0.225, 0), math.pi / 2, "plank"),
             Cyl(0.05, 0, 0.2, XC, -0.65), Cyl(0.05, 0, 0.2, XC, 0.65)]
    for s in (1, -1):
        z = 0.27 * s
        parts += [post(XC - 0.2, z, 0.45), post(XC + 0.2, z, 0.45),
                  timber(0.5, 0.075, 0.05, (XC, 0.4125, z - 0.075 * s)),
                  timber(0.6, 0.05, 0.2, (XC, 0.475, z))]
    # tie rails across the fence on the outer faces of the step posts bind the two upper steps together
    for dx in (-0.275, 0.275):
        parts.append(timber(0.05, 0.1, 0.7, (XC + dx, 0.33, 0)))
    parts.append(post(0.95, 0, 1.4))
    tubes = [dict(h=0.98, x0=0.08, x1=0.88)]
    fe = (cl_front(XC) + tread_vdims_front(fx(1.3), [0.25, 0.5], fx(1.0))
          + vdim(fy(0), fy(1.4), fx(1.12), "1400", ext_from=(fx(1.0), fx(1.0)))
          + hdim(fx(0.2), fx(0.8), fy(0.56), "600 tread", ext_from=(fy(0.5), fy(0.5)))
          + text(fx(0.95), fy(1.42) - 4, "handpost", "lab", "middle"))
    se = (hdim(sx(0.75), sx(-0.75), fy(0.12), "1500 lower step", ext_from=(fy(0.2), fy(0.2)))
          + hdim(sx(0.37), sx(0.17), fy(0.56), "200", ext_from=(fy(0.5), fy(0.5)))
          + vdim(fy(0), fy(0.25), sx(-0.9), "250", ext_from=(sx(-0.75), sx(-0.75)))
          + vdim(fy(0.25), fy(0.5), sx(-0.9), "250", ext_from=(sx(-0.37), sx(-0.37)))
          + vdim(fy(0.5), fy(0.98), sx(-0.9), "480 to top wire", ext_from=(sx(-0.37), sx(WZ)))
          + text(sx(0.27), fy(0.66), "upper step", "lab", "middle") + text(sx(-0.27), fy(0.66), "upper step", "lab", "middle")
          + text(sx(-0.55), fy(0.33) + 4, "tie rail", "lab", "middle"))
    pe = (cl_plan(XC)
          + hdim(fx(0.2), fx(0.8), py(0.5), "600", below=True)
          + vdim(py(-0.75), py(0.75), fx(1.12), "1500", ext_from=(fx(0.62), fx(0.62))))
    return dict(slug="two-step", title="Two-step stile, crossing at 90° to the wire",
                sub="Lower step: one plank under the bottom wire. Upper steps either side, below the wires. Every wire stays; the top one in a slit pipe.",
                parts=parts, tubes=tubes, front_extra=fe, side_extra=se, plan_extra=pe,
                extra_cut=["Slit 40 bore blue pipe about 800 over the top wire", "Coach bolts M10 × 120 for the bearers, M10 × 160 for the tie rails",
                           "Anti-slip mesh on all three treads"],
                notes=["Step centre line 500 from the tree face, so the posts clear the root flare.",
                       "Rises: ground to 250, 250 to 500, then about 480 over the tubed top wire. The same from both sides.",
                       "The lower step plank passes under the bottom wire (580) with 330 clear; no wire is cut.",
                       "Two tie rails 700 × 100 × 50 run across the fence under the bottom wire, one on each outer face of the step posts, bolted to all four posts. They bind the two upper steps together so neither can rock or fall over.",
                       "Handpost 1400 high on the field side of the step, set 600 into the ground."])


def simple():
    parts = [timber(1.5, 0.05, 0.225, (0.5, 0.225, 0), math.pi / 2, "plank"),
             Cyl(0.05, 0, 0.2, 0.5, 0.7), Cyl(0.05, 0, 0.2, 0.5, -0.7),
             post(0.15, 0, 1.45), post(0.95, 0, 1.45),
             timber(0.9, 0.075, 0.05, (0.55, 0.1625, -0.075))]
    for x in (0.225, 0.875):
        parts += [timber(0.05, 0.1, 0.9, (x, 0.4, 0)), post(x, 0.4, 0.35), post(x, -0.4, 0.35)]
    for s in (1, -1):
        parts.append(timber(0.7, 0.05, 0.225, (0.55, 0.475, 0.3 * s)))
    parts += [timber(0.9, 0.075, 0.05, (0.55, 0.9225, 0.075)),
              timber(0.45, 0.1, 0.05, (-0.025, 1.2, -0.075))]
    tubes = [dict(h=0.98, x0=0.1, x1=1.0)]
    fe = (cl_front(0.5) + tread_vdims_front(fx(1.3), [0.25, 0.5], fx(1.0))
          + vdim(fy(0), fy(1.45), fx(1.12), "1450", ext_from=(fx(1.0), fx(1.0)))
          + hdim(fx(0.15), fx(0.95), fy(1.56), "800 between posts", ext_from=(fy(1.45), fy(1.45)))
          + text(fx(-0.025), fy(1.28), "oak batten (optional)", "lab", "middle"))
    se = (hdim(sx(0.75), sx(-0.75), fy(0.31), "1500 lower step", ext_from=(fy(0.25), fy(0.25)))
          + vdim(fy(0), fy(0.25), sx(-0.9), "250", ext_from=(sx(-0.75), sx(-0.75)))
          + vdim(fy(0.25), fy(0.5), sx(-0.9), "250", ext_from=(sx(-0.41), sx(-0.41)))
          + vdim(fy(0.5), fy(0.98), sx(-0.9), "480 to top wire", ext_from=(sx(-0.41), sx(WZ)))
          + text(sx(0.3), fy(0.6), "upper step", "lab", "middle") + text(sx(-0.3), fy(0.6), "upper step", "lab", "middle"))
    pe = (cl_plan(0.5) + hdim(fx(0.15), fx(0.95), py(0.5), "800", below=True)
          + vdim(py(-0.75), py(0.75), fx(1.12), "1500", ext_from=(fx(0.62), fx(0.62))))
    return dict(slug="simple", title="Simple stile in the fence line",
                sub="Two posts carrying the top wire, an upper step either side at 500, a cross plank at 250. Every wire stays.",
                parts=parts, tubes=tubes, front_extra=fe, side_extra=se, plan_extra=pe,
                extra_cut=["Slit 40 bore blue pipe about 900 over the top wire", "Coach bolts M10 for rails and bearers"],
                notes=["Lower step centre line 500 from the tree face.",
                       "All four wires stay. The bearers and the lower plank pass under the bottom wire (580); the top wire runs over the top rail in a slit pipe.",
                       "Each upper step sits on two bearers bolted to the posts, with a short post under each bearer end. The lower plank rests on a bottom rail and two round posts.",
                       "Top and bottom rails are 900 long, bolted across the faces of both posts (top rail Side A, bottom rail Side B), one M10 × 160 at each post.",
                       "Rises: ground to 250, 250 to 500, then about 480 over the tubed top wire.",
                       "The oak batten is optional: a handhold nailed to the oak, or screwed to the near post."])


def ladder():
    PA, PB = 0.15, 0.95
    XM = (PA + PB) / 2
    parts = [post(PA, 0, 1.45), post(PB, 0, 1.45),
             timber(0.9, 0.075, 0.05, (XM, 0.9225, 0.075))]
    for x in (PA + 0.075, PB - 0.075):
        parts += [timber(0.05, 0.1, 0.9, (x, 0.4, 0)), post(x, 0.4, 0.35), post(x, -0.4, 0.35)]
    for s in (1, -1):
        parts += [timber(0.9, 0.05, 0.225, (XM, 0.475, 0.3 * s)),
                  post(XM - 0.3, 0.6 * s, 0.2), post(XM + 0.3, 0.6 * s, 0.2),
                  timber(0.9, 0.05, 0.225, (XM, 0.225, 0.6 * s))]
    tubes = [dict(h=0.98, x0=PA + 0.02, x1=PB - 0.02)]
    fe = (cl_front(XM) + tread_vdims_front(fx(1.3), [0.25, 0.5], fx(1.0))
          + vdim(fy(0), fy(1.45), fx(1.12), "1450", ext_from=(fx(1.0), fx(1.0)))
          + hdim(fx(PA), fx(PB), fy(1.56), "800 between posts", ext_from=(fy(1.45), fy(1.45))))
    se = (vdim(fy(0), fy(0.25), sx(-0.9), "250", ext_from=(sx(-0.71), sx(-0.71)))
          + vdim(fy(0.25), fy(0.5), sx(-0.9), "250", ext_from=(sx(-0.41), sx(-0.41)))
          + vdim(fy(0.5), fy(0.98), sx(-0.9), "480 to top wire", ext_from=(sx(-0.41), sx(WZ)))
          + hdim(sx(0.41), sx(0.19), fy(0.56), "225", ext_from=(fy(0.5), fy(0.5)))
          + text(sx(0.6), fy(0.33), "outer", "lab", "middle") + text(sx(0.3), fy(0.6), "inner", "lab", "middle"))
    pe = (cl_plan(XM, "550") + hdim(fx(XM - 0.45), fx(XM + 0.45), py(0.82), "900", below=True)
          + vdim(py(-0.71), py(0.71), fx(1.12), "1425", ext_from=(fx(1.0), fx(1.0))))
    return dict(slug="ladder", title="Step-ladder stile",
                sub="Two posts and a top rail carrying the top wire, with two treads each side at 250 and 500. Every wire stays.",
                parts=parts, tubes=tubes, front_extra=fe, side_extra=se, plan_extra=pe,
                extra_cut=["Slit 40 bore blue pipe about 800 over the top wire", "Coach bolts M10 for the top rail and bearers",
                           "Anti-slip mesh on all four treads"],
                notes=["Centre line about 550 from the tree face: a post any nearer would sit on the root flare.",
                       "All four wires stay. The bearers pass under the bottom wire (580); the top wire runs over the top rail in a slit pipe.",
                       "Inner treads (top 500) sit on bearers bolted to both posts, with a short post under each bearer end. Outer treads (top 250) sit on two short posts each.",
                       "The top rail is 900 long, bolted across the Side A faces of both posts with one M10 × 160 at each post.",
                       "Climb: ground to 250, up to 500, over the tubed top wire at 980, then down the same way."])


def diagonal():
    PA, PB, XM = 0.15, 0.95, 0.5
    TH = math.radians(20)
    SN, CS = math.sin(TH), math.cos(TH)
    lo = lambda d: (XM + d * SN, d * CS)
    hi = lambda d: (XM + d * SN, -d * CS)
    ROT_LO, ROT_HI = -(math.pi / 2 - TH), math.pi / 2 - TH
    parts = [post(PA, 0, 1.45), post(PB, 0, 1.45),
             timber(0.9, 0.075, 0.05, ((PA + PB) / 2, 0.9225, 0.075)),
             timber(1.6, 0.05, 0.225, (XM, 0.225, 0), ROT_LO, "plank")]
    for d in (0.62, -0.62):
        x, z = lo(d)
        parts.append(Cyl(0.05, 0, 0.2, x, z))
    parts.append(timber(0.1, 0.2, 0.1, (XM, 0.35, 0)))
    parts.append(timber(1.2, 0.05, 0.225, (XM, 0.475, 0), ROT_HI, "plank"))
    for d in (0.45, -0.45):
        x, z = hi(d)
        parts.append(Cyl(0.05, 0, 0.45, x, z))
    tubes = [dict(h=0.98, x0=PA + 0.02, x1=PB - 0.02)]
    fe = (cl_front(XM) + tread_vdims_front(fx(1.3), [0.25, 0.5], fx(1.0))
          + vdim(fy(0), fy(1.45), fx(1.12), "1450", ext_from=(fx(1.0), fx(1.0)))
          + hdim(fx(PA), fx(PB), fy(1.56), "800 between posts", ext_from=(fy(1.45), fy(1.45))))
    se = (vdim(fy(0), fy(0.25), sx(-0.9), "250", ext_from=(sx(-0.6), sx(-0.6)))
          + vdim(fy(0.25), fy(0.5), sx(-0.9), "250", ext_from=(sx(-0.5), sx(-0.5)))
          + vdim(fy(0.5), fy(0.98), sx(-0.9), "480 to top wire", ext_from=(sx(-0.5), sx(WZ))))
    lx0, lz0 = lo(0.8)
    hx0, hz0 = hi(0.6)
    pe = (cl_plan(XM)
          + f'  <path d="M {f(fx(XM))} {f(py(0.55))} A 137.5 137.5 0 0 0 {f(fx(XM + 0.55 * SN))} {f(py(0.55 * CS))}" class="dim"/>\n'
          + text(fx(XM) + 6, py(0.62), "20°", "dt")
          + text(fx(lx0) + 8, py(lz0) + 4, "low board, top 250", "lab")
          + text(fx(hx0) + 8, py(hz0) - 14, "high board, top 500", "lab")
          + text(fx(hx0) + 8, py(hz0) + 2, "on a 100 × 100 block at the crossing", "lab"))
    return dict(slug="diagonal", title="Crossed boards at 20°",
                sub="Two boards crossing under the bottom wire, each 20° off square to the fence: low board at 250, high board at 500. Every wire stays.",
                parts=parts, tubes=tubes, front_extra=fe, side_extra=se, plan_extra=pe,
                extra_cut=["Slit 40 bore blue pipe about 800 over the top wire", "Coach screws for the block, the board ends and the top rail (one into each post)"],
                notes=["Crossing point on a centre line 500 from the tree face; every post clears the trunk.",
                       "The low board (1600) runs out towards Side A, the high board (1200) towards Side B, so each side climbs onto a low then a high board.",
                       "The high board sits on a 100 × 100 block at the crossing and on two round posts at its ends.",
                       "All four wires stay. Both boards pass under the bottom wire (580); the top wire runs over the top rail in a slit pipe.",
                       "Rises: ground to 250, 250 to 500, then about 480 over the tubed top wire."])


def strapped():
    # Tree posts stand against the Side B face of the oak, which is where the trunk is
    TP1, TP2 = (0.045, -0.25), (-0.09, -0.05)
    parts = [timber(1.5, 0.05, 0.225, (0.5, 0.275, 0), math.pi / 2, "plank"),
             Cyl(0.05, 0, 0.25, 0.5, 0.7), Cyl(0.05, 0, 0.25, 0.5, -0.7)]
    for s in (1, -1):
        for x in (0.3375, 0.6625):
            parts.append(Box((x, 0.281, 0.25 * s), (0.1, 0.562, 0.1), 0, "timber", 0.45))
        parts.append(timber(0.6, 0.038, 0.2, (0.5, 0.581, 0.25 * s)))
    TPN = "Tree post 100 × 100 × 565, scribed to the bark at its foot"
    for x, z in (TP1, TP2):
        parts.append(Box((x, 0.6815, z), (0.1, 0.563, 0.1), 0, "timber", 0, TPN))
    parts.append(timber(0.425, 0.075, 0.05, (0.5, 0.49, 0.325)))           # Side A bearer
    parts.append(timber(0.6675, 0.075, 0.05, (0.37875, 0.49, -0.325)))     # Side B tie rail to the tree post
    dx, dz = TP2[0] - TP1[0], TP2[1] - TP1[1]
    parts += [timber(math.hypot(dx, dz) + 0.1, 0.09, 0.1, ((TP1[0] + TP2[0]) / 2, 0.918, (TP1[1] + TP2[1]) / 2), -math.atan2(dz, dx)),
              timber(1.09, 0.09, 0.075, (0.405, 0.918, 0.0425)),
              Box((0.9, 0.725, -0.045), (0.1, 1.45, 0.1), 0, "timber", 0.6)]
    tubes = [dict(h=0.98, x0=0.04, x1=0.88)]
    fe = (cl_front(0.5) + tread_vdims_front(fx(1.3), [0.3, 0.6], fx(1.0))
          + vdim(fy(0), fy(1.45), fx(1.12), "1450", ext_from=(fx(1.0), fx(1.0)))
          + text(fx(-0.62), fy(0.3) + 4, "ratchet straps", "lab", "end")
          + text(fx(0.9), fy(1.47) - 4, "handpost", "lab", "middle"))
    se = (hdim(sx(0.75), sx(-0.75), fy(0.36), "1500 lower step", ext_from=(fy(0.3), fy(0.3)))
          + vdim(fy(0), fy(0.3), sx(-0.9), "300", ext_from=(sx(-0.75), sx(-0.75)))
          + vdim(fy(0.3), fy(0.6), sx(-0.9), "300", ext_from=(sx(-0.35), sx(-0.35)))
          + vdim(fy(0.6), fy(0.98), sx(-0.9), "380 to top wire", ext_from=(sx(-0.35), sx(WZ)))
          + hdim(sx(0.35), sx(0.15), fy(0.66), "200", ext_from=(fy(0.6), fy(0.6))))
    pe = (cl_plan(0.5) + vdim(py(-0.75), py(0.75), fx(1.12), "1500", ext_from=(fx(0.62), fx(0.62)))
          + hdim(fx(0.2), fx(0.8), py(0.52), "600", below=True)
          + text(fx(0.2), py(-0.5), "two tree posts on the Side B face of the oak", "lab")
          + text(fx(0.2), py(-0.5) + 16, "straps go right round the trunk and both posts", "lab"))
    return dict(slug="strapped", title="Strapped to the oak",
                sub="The two-step stile, braced back to posts against the trunk with ratchet straps. Nothing is screwed into the tree.",
                parts=parts, tubes=tubes, straps=[0.3, 0.7, 0.918], strap_posts=[TP1, TP2],
                front_extra=fe, side_extra=se, plan_extra=pe,
                extra_cut=["3 × ratchet strap, 50 wide, long enough to go round the trunk with rubber pads under",
                           "Slit 40 bore blue pipe about 850 over the top wire", "Coach bolts M10 for the rails, header and under-rail"],
                notes=["Lower step centre line 500 from the tree face.",
                       "The oak stands on Side B with the wires against its back edge, so both tree posts go on the Side B face, scribed to the bark at their feet and joined by a header at 918. Three ratchet straps go round the trunk and both posts. Nothing pierces the bark.",
                       "A tie rail bolts the Side B step posts back to the near tree post, so the steps cannot rock. On Side A a short bearer braces the two step posts.",
                       "The under-rail runs from the far tree post to the handpost and carries the top wire across the stile; check the straps each season and slacken as the tree grows."])


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for d in (tubed(), two_step(), simple(), ladder(), diagonal(), strapped()):
        (OUT / f"{d['slug']}.svg").write_text(build(d))
        print("wrote", d["slug"])


if __name__ == "__main__":
    main()
