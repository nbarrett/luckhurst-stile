import "./styles.css";
import {asset, designs, parsePath, photos, to, type Route} from "./content.ts";
import {costings, unitPrices} from "./costs.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"})[c]!);

const navLink = (href: string, label: string, current: boolean): string =>
  `<a href="${href}"${current ? ` aria-current="page"` : ""}>${esc(label)}</a>`;

const REPO_URL = "https://github.com/nbarrett/luckhurst-stile";

const githubMark = (size: number): string =>
  `<svg viewBox="0 0 16 16" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>`;

const externalMark = `<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`;

const chrome = (route: Route, body: string): string => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="bar-inner">
      <a class="brand" href="${to("/")}"><span class="brand-mark" aria-hidden="true"></span><span class="site-name">A stile for Juliet</span></a>
      <nav aria-label="Primary">
        ${navLink(to("/"), "Overview", route.kind === "home")}
        ${navLink(to("/designs/1"), "Designs", route.kind === "design")}
        ${navLink(to("/photos/1"), "Site photos", route.kind === "photos")}
        ${navLink(to("/costs"), "Costs", route.kind === "costs")}
        <a class="nav-github" href="${REPO_URL}" target="_blank" rel="noopener" title="Source on GitHub">${githubMark(18)}<span>GitHub</span></a>
      </nav>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer><div class="wrap">Proposed stile designs for Juliet, so she no longer has to crawl under the barbed wire to get into New Luckhurst Wood beside the oak. Measurements in millimetres.
    <p class="credit">Designed and built by Nick Barrett.
      <a class="repo-link" href="${REPO_URL}" target="_blank" rel="noopener">${githubMark(20)}<span>${REPO_URL.replace("https://", "")}</span>${externalMark}</a>
    </p></div></footer>`;

const homeView = (): string => `
  <div class="wrap">
    <section class="hero">
      <p class="lede">Some ways to get Juliet safely over the barbed-wire fence into New Luckhurst Wood beside the oak, so she no longer has to crawl under the wire.</p>
      <p class="lede">The top wire is 980&nbsp;mm from the ground and the bottom wire 580&nbsp;mm. Pick a design to see it large, with notes and a dimensioned drawing.</p>
    </section>
    <div class="cards">
      ${designs.map((d, i) => `
        <a class="card" href="${to(`/designs/${i + 1}`)}">
          <div class="kicker">${esc(d.kicker)}</div>
          <h2>${esc(d.title)}</h2>
          <p>${esc(d.summary)}</p>
          <span class="card-go">View design</span>
        </a>`).join("")}
      <a class="card" href="${to("/photos/1")}">
        <img class="card-thumb" src="${asset(photos[0].file)}" alt="">
        <div class="kicker">Site</div>
        <h2>Site photos</h2>
        <p>Three photos of the fence where it meets the oak.</p>
        <span class="card-go">View photos</span>
      </a>
      <a class="card" href="${to("/costs")}">
        <div class="kicker">Costs</div>
        <h2>Costings and recommendation</h2>
        <p>Materials for each design, including VAT, with shopping lists and which one to build first.</p>
        <span class="card-go">View costs</span>
      </a>
    </div>
  </div>`;

const pager = (prefix: string, index: number, count: number, nextLabel: string): string => `
  <div class="pager">
    ${index > 0 ? `<a class="btn ghost" href="${to(`/${prefix}/${index}`)}">Previous</a>` : `<span></span>`}
    ${index < count - 1 ? `<a class="btn" href="${to(`/${prefix}/${index + 2}`)}">${nextLabel}</a>` : `<span></span>`}
  </div>`;

const backBar = (section: string, title: string): string => `
  <div class="crumbs">
    <button type="button" class="btn ghost small" data-back>&larr; Back</button>
    <nav aria-label="Breadcrumb"><a href="${to("/")}">Overview</a><span aria-hidden="true">›</span>${esc(section)}<span aria-hidden="true">›</span><span aria-current="page">${esc(title)}</span></nav>
  </div>`;

const store = {
  get: (key: string): string | null => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set: (key: string, value: string): void => {
    try { localStorage.setItem(key, value); } catch { /* storage unavailable */ }
  }
};

const toggle = (name: string, options: [string, string][], current: string): string => `
  <div class="toggle" role="group" aria-label="${esc(name)}">
    ${options.map(([value, label]) => `<button type="button" data-toggle="${esc(name)}" data-value="${value}" aria-pressed="${value === current}">${esc(label)}</button>`).join("")}
  </div>`;

const designView = (index: number): string => {
  const d = designs[index];
  const showDrawing = Boolean(d.drawing) && d.kind === "model" && store.get("design-view") === "drawing";
  const main = d.kind === "image"
    ? `<img src="${asset(d.file)}" alt="${esc(d.title)}">`
    : `<iframe src="${asset(d.file)}" title="${esc(d.title)} 3D model" loading="lazy"${showDrawing ? " hidden" : ""} data-pane="model"></iframe>`;
  const drawing = d.drawing && d.kind === "model"
    ? `<img class="drawing" src="${asset(d.drawing)}" alt="Dimensioned drawing, ${esc(d.title)}: front, side and plan views with a cut list"${showDrawing ? "" : " hidden"} data-pane="drawing">`
    : "";
  const openHref = showDrawing && d.drawing ? d.drawing : d.file;
  return `
  <div class="wrap wrap-fit">
    <div class="layout layout-boards">
      <nav class="side" aria-label="Designs">
        ${designs.map((x, i) => navLink(to(`/designs/${i + 1}`), x.title, i === index)).join("")}
        <a href="${to("/photos/1")}">Site photos</a>
      </nav>
      <article class="board-article">
        ${backBar("Designs", d.title)}
        <div class="board-head">
          <div>
            <div class="kicker">${esc(d.kicker)}</div>
            <h1>${esc(d.title)}</h1>
          </div>
          <div class="head-tools">
            ${drawing ? toggle("design-view", [["model", "3D model"], ["drawing", "Drawing"]], showDrawing ? "drawing" : "model") : ""}
            <a class="btn ghost small" data-open href="${asset(openHref)}" data-model="${asset(d.file)}"${d.drawing ? ` data-drawing="${asset(d.drawing)}"` : ""}>Open full screen</a>
          </div>
        </div>
        <div class="viewer${d.kind === "model" && !showDrawing ? " viewer-model" : ""}">${main}${drawing}</div>
        <div class="notes-inline">
          ${d.notes.map(n => `<section><h3>${esc(n.heading)}</h3><ul>${n.items.map(i => `<li>${esc(i)}</li>`).join("")}</ul></section>`).join("")}
        </div>
        ${pager("designs", index, designs.length, "Next design")}
      </article>
    </div>
  </div>`;
};

const photosView = (index: number): string => {
  const p = photos[index];
  const grid = store.get("photos-view") === "grid";
  const stage = grid
    ? `<div class="photo-grid">${photos.map((x, i) => `
        <a class="photo-tile" href="${to(`/photos/${i + 1}`)}" data-tile="${i}">
          <img src="${asset(x.file)}" alt="${esc(x.alt)}" loading="lazy">
          <span>${esc(x.caption)}</span>
        </a>`).join("")}</div>`
    : `<div class="carousel" data-carousel tabindex="0" aria-roledescription="carousel" aria-label="Site photos">
        ${photos.map((x, i) => `<figure class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${photos.length}"><img src="${asset(x.file)}" alt="${esc(x.alt)}" draggable="false"></figure>`).join("")}
      </div>
      <button type="button" class="nudge prev" data-nudge="-1" aria-label="Previous photo">&larr;</button>
      <button type="button" class="nudge next" data-nudge="1" aria-label="Next photo">&rarr;</button>
      <div class="dots" aria-hidden="true">${photos.map((_, i) => `<span${i === index ? ` class="on"` : ""}></span>`).join("")}</div>`;
  return `
  <div class="wrap wrap-fit">
    <div class="layout layout-boards">
      <nav class="side" aria-label="Photos">
        ${photos.map((_, i) => navLink(to(`/photos/${i + 1}`), `Photo ${i + 1}`, i === index)).join("")}
        <a href="${to("/designs/1")}">Back to designs</a>
      </nav>
      <article class="board-article">
        ${backBar("Site photos", grid ? "All photos" : `Photo ${index + 1}`)}
        <div class="board-head">
          <div>
            <div class="kicker" data-photo-kicker>${grid ? `${photos.length} site photos` : `Site photo ${index + 1} of ${photos.length}`}</div>
            <h1 data-photo-caption>${grid ? "All site photos" : esc(p.caption)}</h1>
          </div>
          <div class="head-tools">
            ${toggle("photos-view", [["carousel", "Carousel"], ["grid", "Grid"]], grid ? "grid" : "carousel")}
            ${grid ? "" : `<a class="btn ghost small" data-photo-open href="${asset(p.file)}">Open full size</a>`}
          </div>
        </div>
        <div class="viewer${grid ? " viewer-grid" : " viewer-carousel"}">${stage}</div>
      </article>
    </div>
  </div>`;
};

const costsView = (): string => `
  <div class="wrap costs">
    <section class="hero">
      <div class="kicker">Costs</div>
      <h1>Costings and recommendation</h1>
      <p class="lede">What each design would cost in materials, bought in standard merchant lengths, and which one to build first.</p>
      <p class="note"><strong>Where the prices come from.</strong> Timber, postcrete and fixings are Travis Perkins' own retail prices from their website, including VAT, as of December 2026. Round posts, anti-slip mesh, coach bolts, pipe and screws are not listed online, so those are estimates to confirm at the counter. With a trade account the branch price is often lower.</p>
    </section>

    <section class="tp">
      <h2>Bought from Travis Perkins</h2>
      <p>Juliet's late husband, Jim, was a director of Travis Perkins. We want to recognise that, so every price on this page comes from Travis Perkins and the materials for the stile will be bought from them.</p>
      <p>Juliet may be able to get a discount through Jim's connection with the company, so treat these prices as the most it should cost.</p>
    </section>

    <section class="rec">
      <h2>Recommended approach</h2>
      <p class="vat">All prices include VAT at 20%.</p>
      <ol>
        <li><b>Now, for about £12:</b> sleeve the top wire with slit 40&nbsp;mm pipe and cable ties (<a href="${to("/designs/1")}">design 1</a>). It takes ten minutes and makes the current crossing safer while the proper stile is built.</li>
        <li><b>First proper stile: the <a href="${to("/designs/2")}">two-step</a>, about £227.</b> Same climb from both sides (ground, 250, 500), no wires cut, the two upper steps tied together across the fence.</li>
        <li><b>The cheaper alternative: the <a href="${to("/designs/5")}">crossed diagonal</a>, about £186.</b> The same 250 / 500 climb for about £40 less, with one fewer bag of postcrete. The boards are angled, so each step is taken at a slant with only the post tops to hold; a good choice if Juliet is steady on her feet.</li>
        <li><b>If Juliet wants more to hold on to: the <a href="${to("/designs/3")}">simple stile</a>, about £260.</b> Around £33 more buys tall posts on both sides to grip.</li>
        <li><b>If the ground is soft by the oak: the <a href="${to("/designs/6")}">strapped stile</a>, about £279.</b> It braces against the trunk with padded ratchet straps, so nothing is screwed or nailed into the tree.</li>
      </ol>
      <p>The ladder is the most expensive and the bulkiest; worth it only if the shallower climb matters more than cost.</p>
    </section>

    <section>
      <h2>At a glance</h2>
      <div class="scroll"><table>
        <thead><tr><th>Design</th><th>What it is</th><th class="num">Postcrete</th><th class="num">Total inc VAT</th></tr></thead>
        <tbody>${[...costings].sort((a, b) => parseFloat(a.total.slice(1)) - parseFloat(b.total.slice(1))).map(c => `
          <tr><td><a href="${to(`/designs/${c.design}`)}">${esc(c.name)}</a>${c.recommended ? ` <span class="pill">recommended</span>` : c.alternative ? ` <span class="pill">cheaper alternative</span>` : ""}</td><td>${esc(c.what)}</td><td class="num">${c.postcrete}</td><td class="num">${c.estimate}</td></tr>`).join("")}
        </tbody>
      </table></div>
    </section>

    <section>
      <h2>Buy list per design</h2>
      <p>All prices include VAT at 20%. Timber is listed in the stock lengths to order; the cut sizes from the drawings come out of these with offcuts to spare. 100 × 100 posts are treated (UC4, ground contact).</p>
      <div class="buy-lists">${costings.map(c => `
        <article class="buy">
          <header><h2><a href="${to(`/designs/${c.design}`)}">${esc(c.name)}</a></h2><span class="price">${c.estimate}</span></header>
          <div class="scroll"><table><tbody>
            ${c.lines.map(([item, qty, price]) => `<tr><td>${esc(item)}</td><td class="num">${qty}</td><td class="num">${price}</td></tr>`).join("")}
            <tr class="total"><td>Total inc VAT</td><td></td><td class="num">${c.total}</td></tr>
          </tbody></table></div>
          <p class="cut">Cuts: ${esc(c.cuts)}</p>
        </article>`).join("")}
      </div>
    </section>

    <section>
      <h2>Unit prices used</h2>
      <div class="scroll"><table>
        <thead><tr><th>Item</th><th class="num">Price inc VAT</th><th>Source</th></tr></thead>
        <tbody>${unitPrices.map(([item, price, listed]) => `<tr><td>${esc(item)}</td><td class="num">${price}</td><td>${listed ? "Travis Perkins website" : "Estimate, ask at the branch"}</td></tr>`).join("")}</tbody>
      </table></div>
    </section>

    <section>
      <h2>Getting the Travis Perkins quote</h2>
      <p>Take the two-step list above (or whichever design you pick) to the nearest Travis Perkins branch, or phone it through, and ask for a price including VAT, delivered or for collection. Ask about the items marked as estimates, and mention Jim: Juliet may get a discount. Straps and rubber pads are not a timber merchant item; get those from Toolstation or Halfords.</p>
      <ul>
        <li><a href="https://www.travisperkins.co.uk/branch-locator" target="_blank" rel="noopener">Find the nearest branch</a> (opening hours and phone numbers)</li>
        <li><a href="https://www.travisperkins.co.uk/" target="_blank" rel="noopener">travisperkins.co.uk</a></li>
      </ul>
    </section>
  </div>`;

const missingView = (): string => `
  <div class="wrap"><section class="hero"><h1>Page not found</h1><p class="lede"><a href="${to("/")}">Back to the overview</a></p></section></div>`;

const render = (route: Route): string => {
  switch (route.kind) {
    case "home": return chrome(route, homeView());
    case "design": return chrome(route, designView(route.index));
    case "photos": return chrome(route, photosView(route.index));
    case "costs": return chrome(route, costsView());
    case "missing": return chrome(route, missingView());
  }
};

const photoAt = (track: HTMLElement): number =>
  Math.max(0, Math.min(photos.length - 1, Math.round(track.scrollLeft / track.clientWidth)));

const showPhoto = (index: number): void => {
  const p = photos[index];
  const kicker = app.querySelector("[data-photo-kicker]");
  const caption = app.querySelector("[data-photo-caption]");
  const open = app.querySelector<HTMLAnchorElement>("[data-photo-open]");
  if (kicker) kicker.textContent = `Site photo ${index + 1} of ${photos.length}`;
  if (caption) caption.textContent = p.caption;
  if (open) open.href = asset(p.file);
  app.querySelectorAll(".side a").forEach((a, i) => {
    if (i < photos.length) {
      if (i === index) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  });
  app.querySelectorAll(".dots span").forEach((dot, i) => dot.classList.toggle("on", i === index));
  const crumb = app.querySelector(".crumbs [aria-current]");
  if (crumb) crumb.textContent = `Photo ${index + 1}`;
  const path = to(`/photos/${index + 1}`);
  if (location.pathname !== path) history.replaceState(history.state, "", path);
  document.title = `Site photo ${index + 1} · A stile for Juliet`;
};

const wireCarousel = (index: number): void => {
  const track = app.querySelector<HTMLElement>("[data-carousel]");
  if (!track) return;
  track.scrollLeft = index * track.clientWidth;
  let settle = 0;
  track.addEventListener("scroll", () => {
    window.clearTimeout(settle);
    settle = window.setTimeout(() => showPhoto(photoAt(track)), 90);
  }, {passive: true});
  let drag: {x: number; left: number; id: number} | null = null;
  track.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = {x: event.clientX, left: track.scrollLeft, id: event.pointerId};
    track.setPointerCapture(event.pointerId);
    track.classList.add("dragging");
  });
  track.addEventListener("pointermove", event => {
    if (drag && event.pointerId === drag.id) track.scrollLeft = drag.left - (event.clientX - drag.x);
  });
  const release = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.id) return;
    const moved = drag.x - event.clientX;
    const from = Math.round(drag.left / track.clientWidth);
    const target = Math.abs(moved) > track.clientWidth * 0.12 ? from + Math.sign(moved) : from;
    drag = null;
    track.classList.remove("dragging");
    track.scrollTo({left: Math.max(0, Math.min(photos.length - 1, target)) * track.clientWidth, behavior: "smooth"});
  };
  track.addEventListener("pointerup", release);
  track.addEventListener("pointercancel", release);
  track.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    nudge(event.key === "ArrowLeft" ? -1 : 1);
  });
};

const nudge = (step: number): void => {
  const track = app.querySelector<HTMLElement>("[data-carousel]");
  if (!track) return;
  const target = Math.max(0, Math.min(photos.length - 1, photoAt(track) + step));
  track.scrollTo({left: target * track.clientWidth, behavior: "smooth"});
};

const paint = (): void => {
  const route = parsePath(location.pathname);
  app.innerHTML = render(route);
  const title = route.kind === "design" ? designs[route.index].title
    : route.kind === "photos" ? `Site photo ${route.index + 1}`
    : route.kind === "costs" ? "Costings" : "";
  document.title = title ? `${title} · A stile for Juliet` : "A stile for Juliet";
  if (route.kind === "photos") wireCarousel(route.index);
};

const applyToggle = (button: HTMLButtonElement): void => {
  const name = button.dataset.toggle!;
  const value = button.dataset.value!;
  store.set(name, value);
  if (name === "photos-view") {
    const track = app.querySelector<HTMLElement>("[data-carousel]");
    const route = parsePath(location.pathname);
    const index = track ? photoAt(track) : route.kind === "photos" ? route.index : 0;
    history.replaceState(history.state, "", to(`/photos/${index + 1}`));
    paint();
    return;
  }
  app.querySelectorAll<HTMLButtonElement>(`[data-toggle="${name}"]`).forEach(b => b.setAttribute("aria-pressed", String(b === button)));
  app.querySelectorAll<HTMLElement>("[data-pane]").forEach(pane => { pane.hidden = pane.dataset.pane !== value; });
  app.querySelector(".viewer")?.classList.toggle("viewer-model", value === "model");
  const open = app.querySelector<HTMLAnchorElement>("[data-open]");
  if (open) open.href = (value === "drawing" ? open.dataset.drawing : open.dataset.model) ?? open.href;
};

const closeFullView = (): boolean => {
  const view = document.querySelector(".fullview");
  if (!view) return false;
  view.remove();
  document.body.classList.remove("fullview-open");
  return true;
};

const openFullView = (href: string, title: string): void => {
  closeFullView();
  const page = /\.html$/.test(new URL(href, location.href).pathname);
  const view = document.createElement("div");
  view.className = "fullview";
  view.setAttribute("role", "dialog");
  view.setAttribute("aria-modal", "true");
  view.setAttribute("aria-label", title);
  view.innerHTML = `
    <div class="fullview-bar">
      <button type="button" class="btn small" data-fullview-close>&larr; Back</button>
      <span class="fullview-title">${esc(title)}</span>
      <a class="btn ghost small" href="${href}" target="_blank" rel="noopener">Open in new tab</a>
    </div>
    <div class="fullview-body">${page ? `<iframe src="${href}" title="${esc(title)}"></iframe>` : `<img src="${href}" alt="${esc(title)}">`}</div>`;
  document.body.append(view);
  document.body.classList.add("fullview-open");
  history.pushState({inApp: true, fullView: true}, "", location.pathname);
  view.querySelector<HTMLButtonElement>("[data-fullview-close]")?.focus();
};

const go = (path: string): void => {
  history.pushState({inApp: true}, "", path);
  paint();
  window.scrollTo(0, 0);
};

const goBack = (): void => {
  if (history.state?.inApp) history.back();
  else go(to("/"));
};

document.addEventListener("click", event => {
  const target = event.target as Element;
  if (target.closest("[data-fullview-close]")) {
    history.back();
    return;
  }
  const fullLink = target.closest<HTMLAnchorElement>("[data-open], [data-photo-open]");
  if (fullLink && !(event as MouseEvent).metaKey && !(event as MouseEvent).ctrlKey && !(event as MouseEvent).shiftKey) {
    event.preventDefault();
    const heading = app.querySelector("h1")?.textContent?.trim() || document.title;
    openFullView(fullLink.href, heading);
    return;
  }
  if (target.closest("[data-back]")) {
    goBack();
    return;
  }
  const toggleButton = target.closest<HTMLButtonElement>("[data-toggle]");
  if (toggleButton) {
    applyToggle(toggleButton);
    return;
  }
  const nudgeButton = target.closest<HTMLButtonElement>("[data-nudge]");
  if (nudgeButton) {
    nudge(Number(nudgeButton.dataset.nudge));
    return;
  }
  const tile = target.closest<HTMLElement>("[data-tile]");
  if (tile && !(event as MouseEvent).metaKey && !(event as MouseEvent).ctrlKey) {
    event.preventDefault();
    store.set("photos-view", "carousel");
    go(to(`/photos/${Number(tile.dataset.tile) + 1}`));
    return;
  }
  const link = target.closest("a");
  if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const url = new URL(link.href);
  const base = import.meta.env.BASE_URL;
  if (url.origin !== location.origin || !url.pathname.startsWith(base) || /\.(html|svg|png|jpg)$/.test(url.pathname) || url.hash) return;
  event.preventDefault();
  go(url.pathname);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && document.querySelector(".fullview")) {
    history.back();
    return;
  }
  if (event.key !== "Escape" || parsePath(location.pathname).kind === "home") return;
  go(to("/"));
});

window.addEventListener("popstate", () => {
  if (closeFullView() && !history.state?.fullView) return;
  paint();
});
paint();
