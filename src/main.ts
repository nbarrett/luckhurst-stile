import "./styles.css";
import {asset, designs, parsePath, photos, to, type Route} from "./content.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"})[c]!);

const navLink = (href: string, label: string, current: boolean): string =>
  `<a href="${href}"${current ? ` aria-current="page"` : ""}>${esc(label)}</a>`;

const chrome = (route: Route, body: string): string => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="bar-inner">
      <a class="brand" href="${to("/")}"><span class="brand-mark" aria-hidden="true"></span><span class="site-name">Stile by the oak</span></a>
      <nav aria-label="Primary">
        ${navLink(to("/"), "Overview", route.kind === "home")}
        ${navLink(to("/designs/1"), "Designs", route.kind === "design")}
        ${navLink(to("/photos/1"), "Site photos", route.kind === "photos")}
      </nav>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer><div class="wrap">Proposed stile designs for Juliet, so she no longer has to crawl under the barbed wire to get into New Luckhurst Wood beside the oak. Measurements in millimetres.</div></footer>`;

const homeView = (): string => `
  <div class="wrap">
    <section class="hero">
      <div class="kicker">Proposed designs</div>
      <h1>A stile for Juliet</h1>
      <p class="lede">Three ways to get Juliet safely over the barbed-wire fence into New Luckhurst Wood beside the oak, so she no longer has to crawl under the wire. The top wire is 980 from the ground and the bottom wire 580. Pick a design to see it large, with notes.</p>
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
    </div>
  </div>`;

const pager = (prefix: string, index: number, count: number, nextLabel: string): string => `
  <div class="pager">
    ${index > 0 ? `<a class="btn ghost" href="${to(`/${prefix}/${index}`)}">Previous</a>` : `<span></span>`}
    ${index < count - 1 ? `<a class="btn" href="${to(`/${prefix}/${index + 2}`)}">${nextLabel}</a>` : `<span></span>`}
  </div>`;

const designView = (index: number): string => {
  const d = designs[index];
  const viewer = d.kind === "image"
    ? `<img src="${asset(d.file)}" alt="${esc(d.title)}">`
    : `<iframe src="${asset(d.file)}" title="${esc(d.title)} 3D model" loading="lazy"></iframe>`;
  return `
  <div class="wrap wrap-fit">
    <div class="layout layout-boards">
      <nav class="side" aria-label="Designs">
        ${designs.map((x, i) => navLink(to(`/designs/${i + 1}`), x.title, i === index)).join("")}
        <a href="${to("/photos/1")}">Site photos</a>
      </nav>
      <article class="board-article">
        <div class="board-head">
          <div>
            <div class="kicker">${esc(d.kicker)}</div>
            <h1>${esc(d.title)}</h1>
          </div>
          <a class="btn ghost small" href="${asset(d.file)}" target="_blank" rel="noopener">Open full screen</a>
        </div>
        <div class="viewer${d.kind === "model" ? " viewer-model" : ""}">${viewer}</div>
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
  return `
  <div class="wrap wrap-fit">
    <div class="layout layout-boards">
      <nav class="side" aria-label="Photos">
        ${photos.map((_, i) => navLink(to(`/photos/${i + 1}`), `Photo ${i + 1}`, i === index)).join("")}
        <a href="${to("/designs/1")}">Back to designs</a>
      </nav>
      <article class="board-article">
        <div class="board-head">
          <div>
            <div class="kicker">Site photo ${index + 1} of ${photos.length}</div>
            <h1>${esc(p.caption)}</h1>
          </div>
          <a class="btn ghost small" href="${asset(p.file)}" target="_blank" rel="noopener">Open full size</a>
        </div>
        <div class="viewer"><img src="${asset(p.file)}" alt="${esc(p.alt)}"></div>
        ${pager("photos", index, photos.length, "Next photo")}
      </article>
    </div>
  </div>`;
};

const missingView = (): string => `
  <div class="wrap"><section class="hero"><h1>Page not found</h1><p class="lede"><a href="${to("/")}">Back to the overview</a></p></section></div>`;

const render = (route: Route): string => {
  switch (route.kind) {
    case "home": return chrome(route, homeView());
    case "design": return chrome(route, designView(route.index));
    case "photos": return chrome(route, photosView(route.index));
    case "missing": return chrome(route, missingView());
  }
};

const paint = (): void => {
  const route = parsePath(location.pathname);
  app.innerHTML = render(route);
  const title = route.kind === "design" ? designs[route.index].title
    : route.kind === "photos" ? `Site photo ${route.index + 1}` : "";
  document.title = title ? `${title} · Stile by the oak` : "Stile by the oak · proposed designs";
};

document.addEventListener("click", event => {
  const link = (event.target as Element).closest("a");
  if (!link || link.target || event.metaKey || event.ctrlKey || event.shiftKey) return;
  const url = new URL(link.href);
  const base = import.meta.env.BASE_URL;
  if (url.origin !== location.origin || !url.pathname.startsWith(base) || /\.(html|svg|png|jpg)$/.test(url.pathname) || url.hash) return;
  event.preventDefault();
  history.pushState({}, "", url.pathname);
  paint();
  window.scrollTo(0, 0);
});

window.addEventListener("popstate", paint);
paint();
