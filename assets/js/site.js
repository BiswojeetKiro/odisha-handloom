/* Renders every public page from content/site.json. The admin panel edits that file. */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = v => { const s = String(v ?? "").trim(); return /^\s*(javascript|vbscript|data:(?!image\/))/i.test(s) ? "#" : esc(s); };
  const params = new URLSearchParams(location.search);

  /* ---------- data (published file, or the admin's unpublished draft) ---------- */
  if (params.has("preview")) sessionStorage.setItem("oh-preview", params.get("preview"));
  const previewing = sessionStorage.getItem("oh-preview") === "1";
  let D;

  async function load() {
    if (previewing) {
      const draft = localStorage.getItem("oh-draft");
      if (draft) return JSON.parse(draft);
    }
    const r = await fetch("content/site.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("content " + r.status);
    return r.json();
  }

  /* ---------- ornaments ---------- */
  const logo = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="#1d1915"/><path fill="#d8b878" d="M4 31h32v3H4zM8 29l4-4v-3l4-3v-3l4-6 4 6v3l4 3v3l4 4z"/><circle cx="20" cy="23" r="2.4" fill="#8c2d21"/></svg>';
  // the Konark Sun Temple wheel, traced from a photograph of the stone
  const wheel = () => '<img class="wheel" src="assets/img/konark-chakra.webp" alt="" aria-hidden="true">';
  const threads = () => `<svg class="threads" viewBox="0 0 1440 56" preserveAspectRatio="none" aria-hidden="true">${["#a9772f", "#8c2d21", "#232a48", "#d8b878"].map((c, i) => `<path stroke="${c}" style="animation-delay:${i * .25}s" d="M0 ${14 + i * 10} C 240 ${-6 + i * 14}, 480 ${50 - i * 6}, 720 ${20 + i * 8} S 1200 ${i * 12}, 1440 ${24 + i * 7}"/>`).join("")}</svg>`;
  const icons = [
    '<path d="M4 8h24M4 16h24M4 24h24M9 3v26M16 3v26M23 3v26"/>',
    '<circle cx="16" cy="16" r="12"/><path d="M16 4c6 7 6 17 0 24M16 4c-6 7-6 17 0 24M4 16h24"/>',
    '<path d="M6 26 22 10a4 4 0 0 1 6 6L12 30H6zM19 13l6 6"/>',
    '<circle cx="16" cy="16" r="12"/><path d="m10 16 4 4 8-9"/>',
    '<path d="M16 4C8 12 6 18 8 23s14 7 17-3c2-7-3-12-9-16zM16 12v18"/>',
    '<path d="M4 7h24v17H14l-7 5v-5H4z"/>'
  ];
  const eyebrow = t => t ? `<p class="eyebrow">${esc(t)}</p>` : "";
  const head = s => `<header class="head rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2>${s.text ? `<p class="lead">${esc(s.text)}</p>` : ""}</header>`;

  /* ---------- reusable pieces ---------- */
  const fibreOf = id => D.fibres.find(f => f.id === id);
  // silent loop: the file is only fetched once it is near the screen (see wireMedia)
  const clipTag = (src, poster) => `<video data-src="${url(src)}" poster="${url(poster || src.replace(/\.mp4$/, ".webp"))}" muted loop playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>`;
  const productCard = p => `<a class="card rv" href="product.html?id=${encodeURIComponent(p.id)}">
      <figure><img src="${url(p.image)}" alt="${esc(p.name)}">${p.video ? clipTag(p.video, p.image) : p.detail ? `<img class="alt" src="${url(p.detail)}" alt="">` : ""}</figure>
      <h3>${esc(p.name)}</h3><p>${esc(p.short)}</p><span class="more">View more</span></a>`;
  const fibreTile = f => `<a class="fibre" data-peek="${esc(f.id)}" href="product.html?fibre=${encodeURIComponent(f.id)}">
      ${f.swatch || f.image ? `<img class="swatch" src="${url(f.swatch || f.image)}" alt="">` : '<span class="swatch woven"></span>'}
      <small>${esc(f.local)}</small><h3>${esc(f.name)}</h3><p>${esc(f.tagline)}</p><span class="more">Read more</span></a>`;

  function enquiryForm(subject) {
    const opts = ["Scarves & stoles", "Fabrics", "Custom development", "Samples / swatches", "Other"];
    return `<form class="enq" novalidate>
      <label class="field">Your name *<input name="name" required autocomplete="name"></label>
      <label class="field">Email *<input name="email" type="email" required autocomplete="email"></label>
      <label class="field">Company<input name="company" autocomplete="organization"></label>
      <label class="field">Country<input name="country" autocomplete="country-name"></label>
      <label class="field">Phone / WhatsApp<input name="phone" type="tel" autocomplete="tel"></label>
      <label class="field">Interested in<select name="interest">${opts.map(o => `<option>${esc(o)}</option>`).join("")}</select></label>
      <label class="field full">Approximate quantity<input name="quantity" placeholder="e.g. 200 stoles, 500 metres"></label>
      <label class="field full">Message *<textarea name="message" required>${subject ? esc(`I am interested in ${subject}. `) : ""}</textarea></label>
      <input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="full"><button class="btn" type="submit">Send enquiry</button></div>
      <p class="status full" role="status" aria-live="polite"></p>
    </form>`;
  }
  function contactLines() {
    const s = D.settings, wa = String(s.whatsapp || "").replace(/\D/g, "");
    return `<div class="contact-lines">
      ${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}
      ${s.phone ? `<a href="tel:${esc(s.phone.replace(/[^\d+]/g, ""))}">${esc(s.phone)}</a>` : ""}
      ${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp us</a>` : ""}
      <span>${esc(s.address)}</span></div>`;
  }

  /* ---------- section renderers (the admin can add, hide and reorder these) ---------- */
  const R = {
    films: s => `<section class="band films-band"><div class="wrap">${head(s)}<div class="films">${(s.items || []).map(f => `<figure class="film rv">${f.video ? clipTag(f.video) : ""}<figcaption><b>${esc(f.title)}</b><span>${esc(f.text)}</span></figcaption></figure>`).join("")}</div></div></section>`,
    hero: s => s.video ? `<section class="hero-film">
        <video data-src="${url(s.video)}" data-tall="${url(s.videoTall || s.video)}" poster="${url(s.image)}" muted loop playsinline preload="auto" disablepictureinpicture aria-hidden="true"></video>
        <div class="wrap"><div>${eyebrow(s.eyebrow)}<h1>${esc(s.title)}</h1><p class="lead">${esc(s.text)}</p>
          <div class="btns">${s.primaryLabel ? `<a class="btn" href="${url(s.primaryLink)}">${esc(s.primaryLabel)}</a>` : ""}${s.secondaryLabel ? `<a class="btn ghost" href="${url(s.secondaryLink)}">${esc(s.secondaryLabel)}</a>` : ""}</div></div></div>
      </section><div class="temple" aria-hidden="true"></div>` : `<section class="hero">${wheel()}<div class="wrap">
        <div>${eyebrow(s.eyebrow)}<h1>${esc(s.title)}</h1><p class="lead">${esc(s.text)}</p>
          <div class="btns">${s.primaryLabel ? `<a class="btn" href="${url(s.primaryLink)}">${esc(s.primaryLabel)}</a>` : ""}${s.secondaryLabel ? `<a class="btn ghost" href="${url(s.secondaryLink)}">${esc(s.secondaryLabel)}</a>` : ""}</div></div>
        <div class="hero-art"><div class="arch"><img src="${url(s.image)}" alt="Handloom weaving in Odisha" fetchpriority="high"></div>${s.inset ? `<img class="inset" src="${url(s.inset)}" alt="">` : ""}</div>
      </div>${threads()}</section><div class="temple" aria-hidden="true"></div>`,
    marquee: s => { const w = (s.words || []).map(x => `<span>${esc(x)}</span>`).join(""); return `<div class="marquee" aria-hidden="true"><div>${w}${w}${w}${w}</div></div>`; },
    statement: s => `<section class="band statement"><div class="wrap">${wheel()}<div class="rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p></div></div></section>`,
    cards: s => `<section class="band"><div class="wrap">${head(s)}<div class="lines">${(s.cards || []).map(c => `<a class="line-card rv" href="${url(c.link)}"><img src="${url(c.image)}" alt=""><div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><span class="more">${esc(c.linkLabel || "View more")}</span></div></a>`).join("")}</div></div></section>`,
    fibres: s => `<section class="band dark" id="fibres"><div class="wrap">${head(s)}<div class="fibres rv">${D.fibres.map(fibreTile).join("")}</div></div></section>`,
    products: s => {
      const all = D.products.filter(p => !s.category || p.category === s.category);
      return `<section class="band"><div class="wrap">${head(s)}<div class="grid">${all.slice(0, +s.limit || 8).map(productCard).join("")}</div>${s.linkLabel ? `<p class="center"><a class="btn ghost" href="${url(s.link)}">${esc(s.linkLabel)}</a></p>` : ""}</div></section>`;
    },
    process: s => `<section class="band"><div class="wrap">${head(s)}<ol class="steps">${(s.steps || []).map(t => `<li class="step rv"><figure><img src="${url(t.image)}" alt="${esc(t.caption || t.title)}">${t.caption ? `<figcaption>${esc(t.caption)}</figcaption>` : ""}</figure><div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></li>`).join("")}</ol></div></section>`,
    studio: s => `<section class="band dark studio-band" id="rooms"><div class="wrap">${head(s)}<div class="studio rv">
        <div class="studio-bar"><div class="rooms" role="group" aria-label="Choose a room"></div></div>
        <div class="stage"><img alt="" decoding="async"><span class="stage-load" aria-hidden="true"></span>
          <button type="button" class="stage-nav prev" data-step="-1" aria-label="Previous room">&#8249;</button><button type="button" class="stage-nav next" data-step="1" aria-label="Next room">&#8250;</button>
          <button type="button" class="stage-zoom" aria-label="Enlarge this room view">Enlarge &#10530;</button></div>
        <div class="stage-info"><div><h3 class="fab-name" aria-live="polite"></h3><p class="fab-note"></p></div><a class="btn ghost fab-link" href="fabrics.html">View this weave</a></div>
        <div class="rail-head"><h4>Choose a weave</h4><div><button type="button" data-scroll="-1" aria-label="Scroll weaves left">&#8249;</button><button type="button" data-scroll="1" aria-label="Scroll weaves right">&#8250;</button></div></div>
        <div class="rail" role="group" aria-label="Choose a weave"></div>
      </div></div></section>`,
    split: s => `<section class="band"><div class="wrap split"><figure class="rv"><img src="${url(s.image)}" alt="${esc(s.caption || "")}">${s.caption ? `<figcaption>${esc(s.caption)}</figcaption>` : ""}</figure>
        <div class="rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p><ul class="ticks">${(s.bullets || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul>${s.linkLabel ? `<a class="more" href="${url(s.link)}">${esc(s.linkLabel)}</a>` : ""}</div></div></section>`,
    heritage: s => `<div class="temple" aria-hidden="true"></div><section class="band heritage"><div class="wrap split"><div class="rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p>
        <div class="legend">${(s.colours || []).map(c => `<span><i style="background:${esc(c.hex)}"></i>${esc(c.name)}: ${esc(c.meaning)}</span>`).join("")}</div></div>
        <div class="rv">${weaveArt(s.colours || [])}<figcaption style="color:rgba(247,242,232,.55)">Artwork: the tussar cocoon and its stalk, our striped weaves and the temple border on our eri stole.</figcaption></div></div></section><div class="temple flip" aria-hidden="true"></div>`,
    swatchbook: s => `<div class="temple" aria-hidden="true"></div><section class="band heritage book-band"><div class="wrap split"><div class="rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p></div>
        <div class="rv swatchbook" tabindex="0" role="group" aria-label="Fabric sample book">
          <div class="book"><div class="page" aria-live="polite"></div></div>
          <div class="book-bar"><button type="button" data-turn="-1" aria-label="Previous fabric">&#8249;</button><span class="book-count"></span><button type="button" data-turn="1" aria-label="Next fabric">&#8250;</button></div>
          <input class="book-jump" type="range" min="1" value="1" aria-label="Jump to a page">
        </div></div></section><div class="temple flip" aria-hidden="true"></div>`,
    features: s => `<section class="band"><div class="wrap">${head(s)}<div class="features">${(s.items || []).map((f, i) => `<div class="feature rv"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[i % icons.length]}</svg><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join("")}</div></div></section>`,
    gallery: s => `<section class="band tint"><div class="wrap">${head(s)}<div class="gallery">${(s.images || []).map(g => `<figure class="rv"><button type="button" data-zoom="${url(g.image)}" aria-label="Enlarge ${esc(g.caption)}"><img src="${url(g.image)}" alt="${esc(g.caption)}"></button><figcaption>${esc(g.caption)}</figcaption></figure>`).join("")}</div></div></section>`,
    enquiry: s => `<section class="band" id="enquiry"><div class="wrap enquiry"><div class="rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p>${contactLines()}</div><div class="rv">${enquiryForm()}</div></div></section>`,
    pagehead: s => `<section class="pagehead"><div>${eyebrow(s.eyebrow)}<h1>${esc(s.title)}</h1><p>${esc(s.text)}</p></div><figure><img src="${url(s.image)}" alt=""></figure></section><div class="temple" aria-hidden="true"></div>`,
    lifecycle: s => {
      const st = s.stages || [], n = st.length || 1;
      const nodes = st.map((t, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = 250 + 180 * Math.cos(a), y = 250 + 180 * Math.sin(a); return `<circle class="node" cx="${x}" cy="${y}" r="48"/><text x="${x}" y="${y + 6}" text-anchor="middle">${esc(t)}</text>`; }).join("");
      return `<section class="band tint"><div class="wrap">${head(s)}<div class="cycle rv"><svg viewBox="0 0 500 500" role="img" aria-label="${esc(st.join(", then "))}"><circle class="orbit" cx="250" cy="250" r="180"/><g transform="translate(150 150) scale(.5)"><image href="assets/img/konark-chakra.webp" width="400" height="400"/></g>${nodes}</svg></div></div></section>`;
    },
    text: s => `<section class="band statement"><div class="wrap rv">${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p class="lead">${esc(s.text)}</p></div></section>`,
    banner: s => `<section class="pagehead"><div>${eyebrow(s.eyebrow)}<h2>${esc(s.title)}</h2><p>${esc(s.text)}</p>${s.linkLabel ? `<a class="btn ghost" style="color:inherit;border-color:currentColor" href="${url(s.link)}">${esc(s.linkLabel)}</a>` : ""}</div><figure><img src="${url(s.image)}" alt=""></figure></section>`
  };

  // cocoon on its stalk, a striped weave, and the temple border: drawn in the colours listed beside it
  function weaveArt(colours) {
    const c = i => esc(colours[i % (colours.length || 1)]?.hex || "#d8b878");
    let top = "", cloth = "", border = "";
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 62, m = x + 31;
      top += `<path d="M${m} 28V46" stroke="${c(1)}"/><circle cx="${m}" cy="51" r="5" stroke="${c(1)}"/><ellipse cx="${m}" cy="78" rx="16" ry="22" stroke="${c(0)}"/><ellipse cx="${m}" cy="78" rx="8" ry="13" stroke="${c(0)}"/><path d="M${m} 72l6 6-6 6-6-6z" stroke="${c(1)}"/>`;
      border += `<path d="M${x + 2} 272H${x + 12}V258H${x + 19}V246Q${x + 22} 228 ${m} 219Q${x + 40} 228 ${x + 43} 246V258H${x + 50}V272H${x + 60}" stroke="${c(2)}"/><path d="M${x + 25} 272V259Q${m} 246 ${x + 37} 259V272" stroke="${c(2)}"/><circle cx="${m}" cy="212" r="3.5" stroke="${c(2)}"/>`;
    }
    for (let x = 36; x < 578; x += 31) cloth += `<path d="M${x} 118V188" stroke="${c(1)}" stroke-width="1.2" opacity=".55"/>`;
    [[124, 0, 7], [138, 1, 2], [152, 0, 7], [181, 0, 7]].forEach(([y, k, w]) => cloth += `<path d="M20 ${y}H578" stroke="${c(k)}" stroke-width="${w}"/>`);
    [[166, "26 5 9 4"], [194, "14 4 30 6"]].forEach(([y, d]) => cloth += `<path d="M20 ${y}H578" stroke="#2b2a33" stroke-width="3" stroke-dasharray="${d}"/>`);
    let dots = "";
    for (let x = 24; x <= 576; x += 16) dots += `<circle cx="${x}" cy="291" r="2.6" fill="${c(2)}" stroke="none"/>`;
    return `<svg class="shawl" viewBox="0 0 600 320" role="img" aria-label="Tussar cocoons on their stalks, a striped weave and a temple border"><rect width="600" height="320" fill="#efe7d4"/><g fill="none" stroke-width="3">${`<path d="M20 28Q160 20 300 28T578 28" stroke="${c(1)}"/>`}${top}${cloth}${border}<path d="M20 281H578M20 301H578" stroke="${c(2)}"/>${dots}</g></svg>`;
  }

  /* ---------- fabric studio: every weave rendered into furnished rooms ---------- */
  function wireStudio() {
    $$(".studio").forEach(box => {
      const rooms = D.studio?.rooms || [], looks = (D.studio?.looks || []).filter(l => l.visible !== false);
      if (!rooms.length || !looks.length) { box.closest("section").remove(); return; }
      let room = 0, look = 0, wanted = "";
      const stage = $(".stage", box), img = $("img", stage), rail = $(".rail", box), tabs = $(".rooms", box);
      tabs.innerHTML = rooms.map((r, i) => `<button type="button" data-room="${i}">${esc(r.name)}</button>`).join("");
      rail.innerHTML = looks.map((l, i) => `<button type="button" data-look="${i}"><img src="${url(l.swatch)}" alt=""><span>${esc(l.name)}</span></button>`).join("");
      const source = (l, r) => (l.views || {})[r.key] || "";
      const setSrc = (el, src) => {
        // the half-width copy only exists for the built-in renders, not for photos uploaded in the editor
        if (src.startsWith("assets/img/rooms/")) {
          el.sizes = "(max-width: 1180px) 100vw, 1180px";
          el.srcset = `${url(src.replace(/\.(jpg|webp)$/, "-s.$1"))} 800w, ${url(src)} 1440w`;
        } else el.removeAttribute("srcset");
        el.src = url(src);
      };
      const keep = (strip, el) => strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2, top: el.offsetTop - (strip.clientHeight - el.offsetHeight) / 2, behavior: "smooth" });
      const paint = first => {
        const l = looks[look], r = rooms[room], src = source(l, r) || Object.values(l.views || {})[0] || "";
        $$("[data-room]", tabs).forEach((b, i) => b.setAttribute("aria-pressed", i === room));
        $$("[data-look]", rail).forEach((b, i) => b.setAttribute("aria-pressed", i === look));
        if (!first) { keep(tabs, tabs.children[room]); keep(rail, rail.children[look]); }
        $(".fab-name", box).textContent = l.name;
        $(".fab-note", box).textContent = `${r.name}. ${r.text || ""} Visualisation rendered from photographs of our weave.`;
        const link = $(".fab-link", box);
        link.hidden = !l.product;
        link.href = "product.html?id=" + encodeURIComponent(l.product || "");
        img.alt = `${l.name} in the ${r.name.toLowerCase()}`;
        wanted = src;
        if (first) return setSrc(img, src);   // show the first view straight away, no preload
        stage.classList.add("loading");
        const next = new Image();
        setSrc(next, src);
        const show = () => {
          if (wanted !== src) return;
          setSrc(img, src);
          stage.classList.remove("loading");
          img.classList.remove("swap");
          void img.offsetWidth;
          img.classList.add("swap");
        };
        next.decode().then(show, show);
      };
      box.addEventListener("click", e => {
        const r = e.target.closest("[data-room]"), l = e.target.closest("[data-look]"), step = e.target.closest("[data-step]"), sc = e.target.closest("[data-scroll]");
        if (sc) {
          // the strip runs sideways on phones and top to bottom beside the picture on laptops
          const down = rail.scrollHeight > rail.clientHeight + 4;
          return rail.scrollBy({ [down ? "top" : "left"]: +sc.dataset.scroll * (down ? rail.clientHeight : rail.clientWidth) * .8, behavior: "smooth" });
        }
        if (e.target.closest(".stage-zoom")) {
          const dlg = $("#lightbox");
          $("img", dlg).src = url(source(looks[look], rooms[room]));
          $("img", dlg).alt = img.alt;
          return dlg.showModal();
        }
        if (r) room = +r.dataset.room;
        else if (l) look = +l.dataset.look;
        else if (step) room = (room + +step.dataset.step + rooms.length) % rooms.length;
        else return;
        paint();
      });
      let x0 = null;
      stage.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
      stage.addEventListener("touchend", e => {
        const d = x0 === null ? 0 : e.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(d) > 45) { room = (room + (d < 0 ? 1 : -1) + rooms.length) % rooms.length; paint(); }
      });
      paint(true);
    });
  }

  /* ---------- pages ---------- */
  const sections = list => (list || []).filter(s => s.visible !== false).map(s => (R[s.type] || R.text)(s)).join("");

  function listing(key, category) {
    const pg = D.pages[key], items = D.products.filter(p => p.category === category);
    const used = D.fibres.filter(f => items.some(p => p.fibre === f.id));
    const extra = category === "fabric"
      ? R.studio({ eyebrow: "Home furnishing & value addition", title: "Imagine it made up", text: "Sofa cushions, bed linen, curtains, table cloths and lampshades. Choose a weave and walk it through six rooms." })
      : "";
    return R.pagehead({ eyebrow: pg.eyebrow, title: pg.heading, text: pg.intro, image: pg.image }) +
      `<section class="band"><div class="wrap"><div class="filters" data-filters><button type="button" class="chip" aria-pressed="true" data-f="">All</button>${used.map(f => `<button type="button" class="chip" aria-pressed="false" data-f="${esc(f.id)}">${esc(f.name)}</button>`).join("")}</div>
       <div class="grid" data-grid>${items.map(p => productCard(p).replace('class="card rv"', `class="card rv" data-fibre="${esc(p.fibre)}"`)).join("")}</div></div></section>` +
      extra + R.fibres({ eyebrow: "Know your fibre", title: "Choose by character", text: "Every fibre behaves differently. Read before you specify." }) +
      R.enquiry({ eyebrow: "Wholesale & samples", title: "Ask for swatches and volume pricing", text: "Tell us the pieces or metres you need and we will reply by email." });
  }

  const flow = steps => `<div class="flow rv">${(steps || []).map(s => `<div><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>`).join("")}</div>`;
  const enquiryBand = name => `<section class="band tint" id="enquiry"><div class="wrap enquiry"><div>${eyebrow("Enquire")}<h2>Ask about ${esc(name)}</h2><p class="lead">Samples, sizes, custom colours and volume pricing.</p>${contactLines()}</div><div>${enquiryForm(name)}</div></div></section>`;

  function detail() {
    const fid = params.get("fibre");
    if (fid) {
      const f = fibreOf(fid);
      if (!f) return missing();
      document.title = `${f.name} | ${D.settings.brand}`;
      const made = D.products.filter(p => p.fibre === f.id);
      return `<div class="wrap crumbs"><a href="index.html">Home</a> / <a href="craft.html">The craft</a> / ${esc(f.name)}</div>
        <section class="band"><div class="wrap split"><div>${eyebrow(f.local)}<h1>${esc(f.name)}</h1><p class="lead"><em>${esc(f.tagline)}.</em></p><p>${esc(f.story)}</p>
          <ul class="ticks">${(f.traits || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul><p><strong>Best for:</strong> ${esc(f.uses)}</p></div>
          <figure>${f.image ? `<img src="${url(f.image)}" alt="${esc(f.name)}">` : weaveArt([{ hex: "#d8b878" }, { hex: "#a9772f" }])}</figure></div></section>
        <section class="band tint"><div class="wrap">${head({ eyebrow: "How it is made", title: "Step by step" })}${flow(f.steps)}</div></section>
        ${made.length ? `<section class="band"><div class="wrap">${head({ eyebrow: "Made with " + f.name, title: "In our collection" })}<div class="grid">${made.map(productCard).join("")}</div></div></section>` : ""}` + enquiryBand(f.name);
    }
    const p = D.products.find(x => x.id === params.get("id"));
    if (!p) return missing();
    document.title = `${p.name} | ${D.settings.brand}`;
    const f = fibreOf(p.fibre), shots = [p.image, p.detail, ...(p.gallery || [])].filter(Boolean), v = p.video;
    const related = D.products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
    const cat = p.category === "fabric" ? ["fabrics.html", "Fabrics"] : ["scarves.html", "Scarves"];
    return `<div class="wrap crumbs"><a href="index.html">Home</a> / <a href="${cat[0]}">${cat[1]}</a> / ${esc(p.name)}</div>
      <section class="band" style="padding-top:28px"><div class="wrap detail">
        <div class="viewer${v ? " playing" : ""}"><button type="button" class="main" data-zoom="${url(shots[0])}" aria-label="Enlarge photo"><img src="${url(shots[0])}" alt="${esc(p.name)}">${v ? clipTag(v, p.image) : ""}</button>
          <div class="thumbs">${v ? `<button type="button" class="play" data-clip aria-pressed="true" aria-label="Video"><img src="${url(p.image)}" alt=""></button>` : ""}${shots.map((s, i) => `<button type="button" data-shot="${url(s)}" aria-pressed="${!v && i === 0}" aria-label="Photo ${i + 1}"><img src="${url(s)}" alt=""></button>`).join("")}</div></div>
        <div>${eyebrow(f ? f.name : cat[1])}<h1 style="font-size:clamp(2.2rem,4.4vw,3.6rem)">${esc(p.name)}</h1><p class="lead">${esc(p.story || p.short)}</p>
          <table class="specs">${[["Fibre", f?.name], ["Weave", p.weave], ["Colour", p.colour], ["Best for", f?.uses], ["Origin", "Handwoven in Odisha, India"], ["Price", "On enquiry. We discuss it when you contact us."], ["Order", "Wholesale and custom. Samples on request."]].filter(r => r[1]).map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table>
          <div class="btns"><a class="btn" href="#enquiry">Request a quote</a>${f ? `<a class="btn ghost" href="product.html?fibre=${encodeURIComponent(f.id)}">The fibre story</a>` : ""}</div></div></div></section>
      ${f ? `<section class="band tint"><div class="wrap">${head({ eyebrow: "The story behind it", title: f.tagline, text: f.story })}${flow(f.steps)}</div></section>` : ""}
      <section class="band"><div class="wrap">${head({ eyebrow: "More to see", title: "You may also like" })}<div class="grid">${related.map(productCard).join("")}</div></div></section>` + enquiryBand(p.name);
  }

  const missing = () => `<section class="band statement"><div class="wrap"><h1>This thread has come loose</h1><p class="lead">We could not find that page.</p><a class="btn" href="index.html">Back home</a></div></section>`;

  const PAGES = {
    home: () => sections(D.pages.home.sections),
    craft: () => sections(D.pages.craft.sections),
    about: () => sections(D.pages.about.sections),
    scarves: () => listing("scarves", "scarf"),
    fabrics: () => listing("fabrics", "fabric"),
    product: detail,
    contact: () => { const c = D.pages.contact; return `<section class="band"><div class="wrap enquiry"><div>${eyebrow(c.eyebrow)}<h1>${esc(c.heading)}</h1><p class="lead">${esc(c.intro)}</p>${contactLines()}</div><div>${enquiryForm()}</div></div></section><div class="temple" aria-hidden="true"></div>`; },
    missing
  };

  function chrome(page) {
    const s = D.settings;
    const links = [["index.html", "Home", "home"], ["scarves.html", "Scarves", "scarves"], ["fabrics.html", "Fabrics", "fabrics"], ["craft.html", "The Craft", "craft"], ["about.html", "About", "about"], ["contact.html", "Contact", "contact"]];
    const nav = links.map(l => `<a href="${l[0]}"${l[2] === page ? ' aria-current="page"' : ""}>${l[1]}</a>`).join("");
    $("#top").innerHTML = `<div class="wrap"><a class="logo" href="index.html">${logo}<span>${esc(s.brand)}</span></a>
      <nav class="nav" id="nav" aria-label="Main">${nav}</nav>
      <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button></div>`;
    $("#foot").innerHTML = `<div class="wrap"><div class="cols"><div><a class="logo" href="index.html">${logo}<span>${esc(s.brand)}</span></a><p>${esc(s.tagline)}</p><p>${esc(s.footerNote)}</p></div>
      <div><h4>Explore</h4>${links.slice(1).map(l => `<a href="${l[0]}">${l[1]}</a>`).join("")}</div>
      <div><h4>Reach us</h4>${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}${s.phone ? `<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ""}<p>${esc(s.address)}</p></div></div>
      <div class="legal"><span>© ${new Date().getFullYear()} ${esc(s.brand)}, ${esc(s.city)}</span><span><a href="credits.html">Photo credits</a> · <a href="admin.html">Admin</a></span></div></div>`;
    const b = $(".burger"), n = $("#nav");
    b.addEventListener("click", () => b.setAttribute("aria-expanded", n.classList.toggle("open")));
    n.addEventListener("click", () => { n.classList.remove("open"); b.setAttribute("aria-expanded", "false"); });
  }

  /* ---------- behaviour ---------- */
  async function send(form) {
    const status = $(".status", form), btn = $("button[type=submit]", form);
    status.className = "status full";
    if (!form.checkValidity()) { status.textContent = "Please fill your name, a valid email and a message."; status.classList.add("bad"); form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;
    if (previewing) { status.textContent = "Preview mode: nothing was sent."; return; }
    btn.disabled = true; status.textContent = "Sending…";
    try {
      const r = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(D.settings.email), {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: `Website enquiry from ${data.name}`, _template: "table", _replyto: data.email, page: location.href })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === "false") throw new Error(j.message || r.status);
      form.reset(); status.textContent = "Thank you. Your enquiry has been sent and we will reply by email."; status.classList.add("ok");
    } catch (e) {
      const body = Object.entries(data).filter(([k, v]) => k !== "_honey" && v).map(([k, v]) => `${k}: ${v}`).join("\n");
      status.innerHTML = `We could not send it from here. <a href="mailto:${esc(D.settings.email)}?subject=Website%20enquiry&body=${encodeURIComponent(body)}">Send it from your email app instead</a>.`;
      status.classList.add("bad");
    } finally { btn.disabled = false; }
  }

  /* "Read more" on a fibre: a scrollable card first, the full page only if asked. */
  function peek(id) {
    const f = fibreOf(id);
    let dlg = $("#peek");
    if (!dlg) {
      document.body.insertAdjacentHTML("beforeend", '<dialog class="peek" id="peek" aria-labelledby="peek-title"></dialog>');
      dlg = $("#peek");
      dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
      dlg.addEventListener("close", () => document.documentElement.classList.remove("locked"));
    }
    const made = D.products.filter(p => p.fibre === f.id);
    const full = "product.html?fibre=" + encodeURIComponent(f.id);
    dlg.innerHTML = `<div class="peek-card">
      <button type="button" class="peek-x" data-close aria-label="Close">&#10005;</button>
      <div class="peek-scroll" tabindex="0">
        <div class="peek-hero${f.image ? "" : " plain"}">${f.image ? `<img src="${url(f.image)}" alt="">` : ""}<div>${eyebrow(f.local)}<h2 id="peek-title">${esc(f.name)}</h2><p>${esc(f.tagline)}</p></div></div>
        <div class="temple" aria-hidden="true"></div>
        <div class="peek-body">
          <p class="peek-story">${esc(f.story)}</p>
          <h3>What makes it special</h3><ul class="ticks">${(f.traits || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          <h3>How it is made</h3><ol class="peek-steps">${(f.steps || []).map(t => `<li><h4>${esc(t.title)}</h4><p>${esc(t.text)}</p></li>`).join("")}</ol>
          <p><strong>Best for:</strong> ${esc(f.uses)}</p>
          ${made.length ? `<h3>In our collection</h3><div class="peek-row">${made.map(p => `<a href="product.html?id=${encodeURIComponent(p.id)}"><img src="${url(p.image)}" alt=""><span>${esc(p.name)}</span></a>`).join("")}</div>` : ""}
        </div>
      </div>
      <div class="peek-foot"><a class="btn" href="${full}">Open full page</a><button type="button" class="btn ghost" data-close>Close</button></div>
    </div>`;
    document.documentElement.classList.add("locked");
    dlg.showModal();
    $(".peek-scroll", dlg).scrollTop = 0;
    $(".peek-scroll", dlg).focus({ preventScroll: true });
  }

  // phones show two lines of each description; "Read more" appears only when text is actually cut
  function clampText() {
    $$("#main .lead, #main .pagehead > div > p:not(.eyebrow)").forEach(p => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "readmore"; b.hidden = true; b.textContent = "Read more";
      b.setAttribute("aria-expanded", "false");
      p.classList.add("clamp"); p.after(b);
      b.addEventListener("click", () => { const open = p.classList.toggle("open"); b.textContent = open ? "Read less" : "Read more"; b.setAttribute("aria-expanded", open); });
      new ResizeObserver(() => { b.hidden = !p.classList.contains("open") && p.scrollHeight <= p.clientHeight + 2; }).observe(p);
    });
  }

  // the fabric book: each page is a cut piece; a swipe slides the page straight across
  function wireBook() {
    const root = $(".swatchbook");
    if (!root) return;
    const list = (D.swatches || []).filter(x => x.image);
    if (!list.length) { root.hidden = true; return; }
    const book = $(".book", root), base = $(".page", root), count = $(".book-count", root);
    let at = 0, busy = false;
    // everything about a fabric sits on its own page, so picture and words are seen together
    const leaf = x => {
      const fibre = (fibreOf(x.fibre) || {}).name, made = D.products.find(p => p.id === x.product);
      return `<div class="cut"><div class="cloth" style="background-image:url('${url(x.image)}')"></div></div><div class="note"><h3>${esc(x.name)}</h3>${x.text ? `<p>${esc(x.text)}</p>` : ""}<dl>${[["Fibre", fibre], ["Weave", x.weave], ["Colour", x.colour], ["Best for", x.uses]].filter(r => r[1]).map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>${made ? `<a href="product.html?id=${encodeURIComponent(made.id)}">View this piece</a>` : `<a href="contact.html">Ask for a swatch</a>`}</div>`;
    };
    const jump = $(".book-jump", root);
    jump.max = list.length;
    const details = () => {
      count.textContent = `${at + 1} / ${list.length}`; jump.value = at + 1;
      [1, 2, -1].forEach(n => { new Image().src = url(list[(at + n + list.length) % list.length].image); });
    };
    jump.addEventListener("input", () => { if (busy) return; at = jump.value - 1; base.innerHTML = leaf(list[at]); details(); });
    // one flat page slides over the other and follows the finger; nothing lifts, bends or changes shade
    const sheet = document.createElement("div"), win = document.createElement("div");
    sheet.className = "page turning"; win.className = "page-window"; win.hidden = true;
    win.append(sheet); book.append(win);
    let step = 0, x = 0;
    const next = () => (at + step + list.length) % list.length;
    const lift = dir => {                       // dir 1: this page leaves to the left; -1: the previous one comes back
      step = dir;
      sheet.innerHTML = leaf(list[dir > 0 ? at : next()]);
      if (dir > 0) base.innerHTML = leaf(list[next()]);
      win.hidden = false;
    };
    const place = p => { x = p; sheet.style.transform = `translate3d(${(step > 0 ? -p : p - 1) * 101}%,0,0)`; };
    const settle = done => {
      busy = true;
      const from = x, to = done ? 1 : 0, ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 120 + 260 * Math.abs(to - from);
      let start;
      const frame = t => {
        start ??= t;
        const k = ms ? Math.min(1, (t - start) / ms) : 1;
        place(from + (to - from) * (1 - (1 - k) ** 3));
        if (k < 1) return requestAnimationFrame(frame);
        if (done) { at = next(); details(); }
        base.innerHTML = leaf(list[at]); win.hidden = true; busy = false; step = 0;
      };
      requestAnimationFrame(frame);
    };
    const turn = dir => { if (busy || step || list.length < 2) return; lift(dir); place(0); settle(true); };

    let drag = null, moved = false;
    book.addEventListener("pointerdown", e => { moved = false; if (!busy && e.button === 0 && list.length > 1) drag = { x: e.clientX, y: e.clientY, t: e.timeStamp }; });
    book.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!step) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        moved = true; book.setPointerCapture(e.pointerId); lift(dx < 0 ? 1 : -1);
      }
      place(Math.min(1, Math.max(0, -step * dx / book.offsetWidth)));
    });
    const release = e => {
      if (!drag) return;
      const quick = e.timeStamp - drag.t < 300 && x > .04;
      drag = null;
      if (step) settle(e.type !== "pointercancel" && (x > .3 || quick));
    };
    book.addEventListener("pointerup", release);
    book.addEventListener("pointercancel", release);
    book.addEventListener("dragstart", e => e.preventDefault());
    root.addEventListener("click", e => { const b = e.target.closest("[data-turn]"); if (b) turn(+b.dataset.turn); else if (!moved && e.target.closest(".book") && !e.target.closest("a")) turn(1); });
    root.addEventListener("keydown", e => { if (e.target.type === "range") return; if (e.key === "ArrowRight") turn(1); else if (e.key === "ArrowLeft") turn(-1); });
    base.innerHTML = leaf(list[0]); details();
  }

  function wireMedia() {
    // respect "reduce motion" and data saver: the posters stay as still pictures
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;
    const tall = matchMedia("(max-width: 700px)").matches;
    // every clip is fetched as the page opens, so none has to load mid-scroll; only the ones on screen play
    const videos = $$("video[data-src]");
    videos.forEach(v => { v.muted = true; v.src = (tall && v.dataset.tall) || v.dataset.src; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause();
    }), { rootMargin: "25% 0px" });
    videos.forEach(v => io.observe(v));
  }

  function wire() {
    wireMedia();
    wireBook();
    clampText();
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-peek]");
      // leave modified clicks alone so "open in new tab" keeps working
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || !fibreOf(a.dataset.peek)) return;
      e.preventDefault();
      peek(a.dataset.peek);
    });
    wireStudio();
    document.addEventListener("submit", e => { if (e.target.matches("form.enq")) { e.preventDefault(); send(e.target); } });
    const box = $("#lightbox");
    document.addEventListener("click", e => {
      const chip = e.target.closest("[data-filters] [data-f]");
      if (chip) {
        $$("[data-filters] .chip").forEach(c => c.setAttribute("aria-pressed", c === chip));
        $$("[data-grid] .card").forEach(c => { c.hidden = !!chip.dataset.f && c.dataset.fibre !== chip.dataset.f; c.classList.add("in"); });
      }
      if (e.target.closest("[data-clip]")) { $(".viewer").classList.add("playing"); $$(".thumbs button").forEach(b => b.setAttribute("aria-pressed", b.hasAttribute("data-clip"))); }
      const shot = e.target.closest("[data-shot]");
      if (shot) {
        const main = $(".viewer .main");
        $(".viewer").classList.remove("playing");
        $("img", main).src = shot.dataset.shot; main.dataset.zoom = shot.dataset.shot;
        $$(".thumbs button").forEach(b => b.setAttribute("aria-pressed", b === shot));
      }
      const zoom = e.target.closest("[data-zoom]");
      if (zoom && !zoom.closest(".viewer.playing")) { $("img", box).src = zoom.dataset.zoom; box.showModal(); }
      else if (e.target.closest("#lightbox")) box.close();
    });
    const main = $(".viewer .main");
    if (main && matchMedia("(hover: hover)").matches) {
      const img = $("img", main);
      main.addEventListener("mousemove", e => { const r = main.getBoundingClientRect(); img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; img.style.transform = "scale(2)"; });
      main.addEventListener("mouseleave", () => { img.style.transform = ""; });
    }
    $$(".rv").forEach(el => el.classList.add("in"));
  }

  // visitor counting: only on the published site, never in preview or on this computer
  function track(id) {
    if (previewing || !/^G-[A-Z0-9]{4,}$/.test(id || "") || ["localhost", "127.0.0.1"].includes(location.hostname)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", id);
    document.head.append(Object.assign(document.createElement("script"), { async: true, src: "https://www.googletagmanager.com/gtag/js?id=" + id }));
  }

  load().then(data => {
    D = data;
    const page = document.body.dataset.page;
    chrome(page);
    $("#main").innerHTML = (PAGES[page] || missing)();
    const title = D.pages[page]?.title;
    if (title && D.pages[page].sections !== undefined) document.title = title;
    wire();
    const later = [...(D.swatches || []).map(x => x.image), ...(D.studio?.looks || []).flatMap(l => Object.values(l.views || {}))].filter(Boolean);
    const warm = () => later.forEach(src => {
      const i = new Image();
      if (src.startsWith("assets/img/rooms/")) { i.sizes = "(max-width: 1180px) 100vw, 1180px"; i.srcset = `${url(src.replace(/\.(jpg|webp)$/, "-s.$1"))} 800w, ${url(src)} 1440w`; }
      i.src = url(src);
    });
    if (document.readyState === "complete") warm(); else addEventListener("load", warm, { once: true });
    if (previewing) document.body.insertAdjacentHTML("beforeend", '<a class="preview-flag" href="index.html?preview=0">Previewing unpublished draft · Exit</a>');
    track(data.settings.gaId);
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }).catch(err => {
    console.error(err);
    $("#main").innerHTML = '<div class="wrap band"><h2>Content could not be loaded</h2><p>Please refresh in a moment.</p></div>';
  });
})();
