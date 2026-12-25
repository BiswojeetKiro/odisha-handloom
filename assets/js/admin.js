/* Admin dashboard for content/site.json.
   Edits stay in this browser as a draft until Publish writes them to the GitHub repository. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = v => JSON.parse(JSON.stringify(v));
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "dataset") Object.assign(n.dataset, v);
      else if (k === "style") n.style.cssText = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k in n && k !== "list") n[k] = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };

  /* ---------- icons (static markup only) ---------- */
  const PATHS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    home: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    scarf: '<path d="M3 7c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 19c3-3 6 3 9 0s6 3 9 0"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5M3 17.5l9 5 9-5"/>',
    loom: '<path d="M4 4v16M8 4v16M12 4v16M16 4v16M20 4v16M4 10h16M4 15h16"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    leaf: '<path d="M5 21c0-9 5-16 16-17 0 10-6 16-14 16"/><path d="M5 21c3-6 6-9 10-12"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    grip: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    warn: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v5M12 18v.01"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
    dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z"/>',
    grid2: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/>',
    quote: '<path d="M5 7h5v5H7a2 2 0 0 0 2 3M14 7h5v5h-3a2 2 0 0 0 2 3"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    chat: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.6 2.9 5.2 5.5 5.5l1-1.3-1.8-1-.8.8c-.9-.4-2-1.5-2.4-2.4l.8-.8-1-1.8z"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-7"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>'
  };
  const ico = n => { const t = document.createElement("template"); t.innerHTML = `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n] || PATHS.info}</svg>`; return t.content.firstChild; };
  const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#d8b878" d="M4 31h32v3H4zM8 29l4-4v-3l4-3v-3l4-6 4 6v3l4 3v3l4 4z"/><circle cx="20" cy="23" r="2.4" fill="#8c2d21"/></svg>';
  const html = s => { const t = document.createElement("template"); t.innerHTML = s; return t.content.firstChild; };

  /* ---------- vocabulary ---------- */
  const IMG_KEYS = ["image", "inset", "detail", "poster", "swatch", "living", "bedroom", "window", "dining", "lamp", "veranda"];
  const LONG = ["text", "story", "intro", "summary", "short", "footerNote", "meaning", "uses", "weave", "colour"];
  const LABELS = {
    primaryLabel: "Main button text", primaryLink: "Main button link", secondaryLabel: "Second button text", secondaryLink: "Second button link",
    inset: "Small overlay photo", detail: "Close-up photo", swatch: "Round swatch photo", local: "Other name", short: "One-line description",
    image: "Photo", visible: "Show on website", linkLabel: "Link text", link: "Link address", footerNote: "Footer note", hex: "Colour",
    eyebrow: "Small label above heading", title: "Heading", text: "Text", heading: "Page heading", intro: "Introduction", tagline: "Tagline",
    whatsapp: "WhatsApp number", phone: "Phone number", email: "Enquiry email", city: "City", address: "Address", brand: "Brand name",
    traits: "What makes it special", uses: "Best for", steps: "How it is made", story: "Story", fibre: "Fibre", category: "Type", weave: "Weave", colour: "Colour notes",
    gallery: "More photos", bullets: "Bullet points", words: "Words", stages: "Stages", colours: "Colours", cards: "Cards", items: "Items", images: "Photos",
    looks: "Weaves", rooms: "Rooms", views: "Room photos", product: "Linked product", key: "Short code", caption: "Caption", name: "Name", meaning: "Meaning", limit: "How many to show"
  };
  const HINTS = {
    short: "Shown on product cards. Keep it to one line.", story: "Shown on the detail page after “Read more”.", eyebrow: "Optional. A few capital letters above the heading.",
    email: "Enquiries from the contact form are sent to this address.", phone: "Leave empty to hide it on the website.", whatsapp: "Digits with country code, e.g. 919876543210. Empty hides it.",
    link: "A page such as contact.html or a full web address.", image: "JPG or PNG. Large photos are shrunk automatically.", visible: "Switch off to hide without deleting.",
    product: "Opens this product when someone clicks “View this weave”.", limit: "Number of items shown on the home page.", category: "Scarves and fabrics appear on separate pages.",
    detail: "A close-up of the weave. Used in galleries and the detail page.", tagline: "Shown under the brand name in the footer.", key: "Used inside the website. Not shown to visitors."
  };
  const label = (k, parent) => {
    if (parent === "views" && ROOM_NAME[k]) return ROOM_NAME[k];
    if (typeof k === "number") return `${(LABELS[parent] || parent).replace(/s$/, "")} ${k + 1}`;
    return LABELS[k] || String(k).replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());
  };
  const ROOM_NAME = {};

  const SEC = {
    hero: ["Hero banner", "image", "The big opening banner"], marquee: ["Scrolling words", "list", "A moving line of short words"], statement: ["Statement", "quote", "A large statement on a dark background"],
    cards: ["Card row", "grid2", "A row of cards with a photo and link"], fibres: ["Fibre showcase", "leaf", "All fibres with “Read more”"], products: ["Product grid", "box", "A selection of your products"],
    process: ["Step by step", "loom", "Numbered story with photos"], studio: ["Room views", "image", "One fabric in many rooms"], split: ["Photo and text", "image", "A photo beside a heading and text"],
    heritage: ["Story band", "book", "A dark band with story and artwork"], features: ["Highlights", "star", "Short points with icons"], gallery: ["Photo gallery", "grid", "A grid of enlargeable photos"],
    enquiry: ["Enquiry form", "mail", "Contact details and the enquiry form"], lifecycle: ["Cycle diagram", "loom", "A circle of stages"], pagehead: ["Page header", "flag", "Heading with a photo"],
    swatchbook: ["Fabric book", "book", "Turning pages of cut fabric pieces (edit the pieces under Fabric book)"],
    films: ["Video clips", "image", "Short silent loops with a title"],
    text: ["Heading and text", "quote", "A centred heading and paragraph"], banner: ["Banner", "flag", "A call-to-action banner with photo"]
  };
  const TEMPLATES = {
    swatchbook: { type: "swatchbook", visible: true, eyebrow: "The fabric book", title: "Turn the pages", text: "" },
    films: { type: "films", visible: true, eyebrow: "On film", title: "See the cloth move", text: "", items: [{ video: "assets/video/by-hand.mp4", title: "New clip", text: "" }] },
    text: { type: "text", visible: true, eyebrow: "", title: "New heading", text: "" },
    split: { type: "split", visible: true, eyebrow: "", title: "New section", text: "", image: "", caption: "", bullets: [], linkLabel: "", link: "" },
    banner: { type: "banner", visible: true, eyebrow: "", title: "New banner", text: "", image: "", linkLabel: "", link: "contact.html" },
    gallery: { type: "gallery", visible: true, eyebrow: "", title: "Gallery", images: [{ image: "", caption: "" }] },
    features: { type: "features", visible: true, eyebrow: "", title: "Highlights", items: [{ title: "", text: "" }] },
    cards: { type: "cards", visible: true, eyebrow: "", title: "Cards", cards: [{ title: "", text: "", image: "", link: "", linkLabel: "View more" }] },
    process: { type: "process", visible: true, eyebrow: "", title: "Steps", steps: [{ title: "", text: "", image: "", caption: "" }] },
    products: { type: "products", visible: true, eyebrow: "", title: "Products", category: "fabric", limit: 8, linkLabel: "", link: "" },
    enquiry: { type: "enquiry", visible: true, eyebrow: "Enquire", title: "Write to us", text: "" }
  };
  const BLANK = {
    products: { id: "", category: "scarf", name: "New product", fibre: "tussar", image: "", video: "", detail: "", gallery: [], short: "", story: "", weave: "", colour: "" },
    fibres: { id: "", name: "New fibre", local: "", tagline: "", image: "", swatch: "", story: "", traits: [], uses: "", steps: [{ title: "", text: "" }] },
    images: { image: "", caption: "" }, items: { title: "", text: "" }, cards: { title: "", text: "", image: "", link: "", linkLabel: "View more" },
    steps: { title: "", text: "", image: "", caption: "" }, colours: { name: "", hex: "#a9772f", meaning: "" },
    swatches: { name: "New fabric", image: "", fibre: "tussar", weave: "", colour: "", uses: "", text: "", product: "" },
    looks: { name: "New weave", product: "", visible: true, swatch: "", views: { living: "", bedroom: "", window: "", dining: "", lamp: "", veranda: "" } },
    rooms: { key: "", name: "", text: "" }
  };

  /* ---------- state ---------- */
  let D, published, route = "overview", timer, savedAt = null, drawerCtx = null;
  const NAV = [
    { items: [{ id: "overview", label: "Overview", icon: "grid" }] },
    { group: "Website pages", items: [
      { id: "home", label: "Home page", icon: "home", sections: () => D.pages.home },
      { id: "scarves", label: "Scarves page", icon: "scarf", form: () => D.pages.scarves },
      { id: "fabrics", label: "Fabrics page", icon: "layers", form: () => D.pages.fabrics },
      { id: "craft", label: "The Craft page", icon: "loom", sections: () => D.pages.craft },
      { id: "about", label: "About page", icon: "info", sections: () => D.pages.about },
      { id: "contact", label: "Contact page", icon: "mail", form: () => D.pages.contact }] },
    { group: "Catalogue", items: [
      { id: "products", label: "Products", icon: "box", count: () => D.products.length },
      { id: "fibres", label: "Fibres", icon: "leaf", count: () => D.fibres.length },
      { id: "book", label: "Fabric book", icon: "book", count: () => (D.swatches || []).length },
      { id: "rooms", label: "Room views", icon: "image", count: () => (D.studio?.looks || []).length }] },
    { group: "Visitors", items: [{ id: "analytics", label: "Analytics", icon: "chart" }] },
    { group: "Customers", items: [{ id: "whatsapp", label: "WhatsApp CRM", icon: "chat" }] },
    { group: "Settings", items: [{ id: "settings", label: "Business details", icon: "gear", form: () => D.settings }] }
  ];
  const flatNav = NAV.flatMap(g => g.items);
  const navItem = id => flatNav.find(n => n.id === id);

  /* ---------- draft, changes, activity ---------- */
  const fmtTime = d => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  function leaves(v, path = "", out = new Map()) {
    if (v && typeof v === "object") Object.keys(v).forEach(k => leaves(v[k], path ? path + "/" + k : k, out));
    else out.set(path, v);
    return out;
  }
  const AREA = p => {
    const s = p.split("/");
    if (s[0] === "pages") return { home: "Home page", craft: "The Craft page", about: "About page", scarves: "Scarves page", fabrics: "Fabrics page", contact: "Contact page" }[s[1]] || "Pages";
    return { products: "Products", fibres: "Fibres", studio: "Room views", swatches: "Fabric book", settings: "Business details" }[s[0]] || s[0];
  };
  let diffCache = { json: "", map: null };
  function changes() {
    const now = JSON.stringify(D);
    if (diffCache.json === now) return diffCache.map;
    const a = leaves(published), b = leaves(D), keys = new Set([...a.keys(), ...b.keys()]), by = {};
    let n = 0;
    keys.forEach(k => { if (a.get(k) !== b.get(k)) { n++; by[AREA(k)] = (by[AREA(k)] || 0) + 1; } });
    diffCache = { json: now, map: { n, by } };
    return diffCache.map;
  }
  const activity = () => JSON.parse(localStorage.getItem("oh-activity") || "[]");
  function log(text) {
    const a = activity(); a.unshift({ t: Date.now(), text }); localStorage.setItem("oh-activity", JSON.stringify(a.slice(0, 12)));
  }
  const ago = t => { const s = (Date.now() - t) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : new Date(t).toLocaleDateString([], { day: "numeric", month: "short" }); };

  function save() {
    clearTimeout(timer);
    try { localStorage.setItem("oh-draft", JSON.stringify(D)); savedAt = new Date(); paintStatus(); return true; }
    catch { toast("The draft is too large to keep in this browser. Publish now, then add more photos.", "bad"); return false; }
  }
  function changed() {
    clearTimeout(timer);
    timer = setTimeout(() => { save(); if (drawerCtx) { drawerCtx.dirty = true; $(".saved", drawerEl).replaceChildren(ico("check"), "Saved to draft " + fmtTime(new Date())); } }, 350);
  }

  /* ---------- UI helpers ---------- */
  let toastBox;
  function toast(msg, kind = "ok") {
    const t = el("div", { class: "toast " + kind, role: "status" }, ico(kind === "ok" ? "check" : "warn"), el("span", {}, msg));
    toastBox.append(t); setTimeout(() => t.remove(), kind === "ok" ? 3600 : 7000);
  }
  function modal(cls, build) {
    const d = el("dialog", { class: "modal " + cls });
    document.body.append(d);
    const close = () => { d.close(); };
    build(d, close);
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    d.showModal();
    return d;
  }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(res => modal("", (d, close) => {
      let ok = false;
      d.append(el("header", {}, el("div", {}, el("h2", {}, title), el("p", {}, text))),
        el("footer", {}, el("button", { class: "btn", type: "button", onclick: close }, "Cancel"),
          el("button", { class: "btn " + (danger ? "primary" : "dark"), type: "button", onclick: () => { ok = true; close(); } }, okLabel)));
      d.addEventListener("close", () => res(ok));
    }));
  }
  const field = (name, input, hint, count) => el("div", { class: "fld" }, name ? el("label", {}, name, count || "") : null, input, hint ? el("div", { class: "hint" }, hint) : null);

  /* ---------- images ---------- */
  function shrink(file) {
    return new Promise((ok, bad) => {
      const img = new Image(), src = URL.createObjectURL(file);
      img.onload = () => {
        // aim for about 150 KB: lower the quality first, then the size
        const draw = scale => {
          const k = Math.min(1, 1600 / Math.max(img.width, img.height)) * scale;
          const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          return c;
        };
        let out = "";
        for (const [scale, q] of [[1, .82], [1, .72], [.85, .74], [.7, .72], [.55, .7]]) {
          const c = draw(scale);
          out = c.toDataURL("image/webp", q);
          if (!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
          if (out.length < 200000) break;
        }
        URL.revokeObjectURL(src); ok(out);
      };
      img.onerror = () => bad(new Error("This file is not a photo the browser can read."));
      img.src = src;
    });
  }
  const imgUrl = v => (v && !v.startsWith("data:") && !/^https?:/.test(v) ? v : v);
  function library() {
    const seen = new Map();
    (function walk(n) {
      if (typeof n === "string") { if (/^assets\/img\/.+\.(jpe?g|png|webp)$/i.test(n) || n.startsWith("data:image/")) seen.set(n, (seen.get(n) || 0) + 1); }
      else if (n && typeof n === "object") Object.values(n).forEach(walk);
    })(D);
    return [...seen.keys()].filter(p => !/-s\.(jpg|webp)$/.test(p));
  }
  function pickFromLibrary() {
    return new Promise(res => modal("wide", (d, close) => {
      let pick = null;
      const all = library();
      const grid = el("div", { class: "picker" }, all.map(p => el("button", { type: "button", title: p.startsWith("data:") ? "New upload" : p, onclick: () => { pick = p; close(); } }, el("img", { src: p, alt: "", loading: "lazy" }))));
      d.append(el("header", {}, el("div", {}, el("h2", {}, "Photo library"), el("p", {}, `${all.length} photos already used on the website. Pick one to reuse it.`)),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: close }, ico("x"))), el("div", { class: "mb" }, grid));
      d.addEventListener("close", () => res(pick));
    }));
  }
  function imageField(obj, key, name, hint, render) {
    const val = obj[key] || "";
    const pv = el("div", { class: "pv" + (val ? " has" : ""), style: val ? `background-image:url("${val.replace(/"/g, "%22")}")` : "" }, val ? "" : "No photo");
    const take = async f => {
      if (!f) return;
      try { obj[key] = await shrink(f); changed(); render(); } catch (e) { toast(e.message, "bad"); }
    };
    const file = el("input", { type: "file", accept: "image/*", hidden: true, onchange: () => take(file.files[0]) });
    pv.addEventListener("dragover", e => { e.preventDefault(); pv.classList.add("drop"); });
    pv.addEventListener("dragleave", () => pv.classList.remove("drop"));
    pv.addEventListener("drop", e => { e.preventDefault(); pv.classList.remove("drop"); take(e.dataTransfer.files[0]); });
    const ctl = el("div", { class: "ctl" },
      el("div", { class: "btns" },
        el("button", { class: "btn sm", type: "button", onclick: () => file.click() }, ico("upload"), val ? "Replace" : "Upload"),
        el("button", { class: "btn sm", type: "button", onclick: async () => { const p = await pickFromLibrary(); if (p) { obj[key] = p; changed(); render(); } } }, ico("image"), "Library"),
        val ? el("button", { class: "btn sm ghost danger", type: "button", onclick: () => { obj[key] = ""; changed(); render(); } }, ico("trash"), "Remove") : null),
      el("small", {}, val ? (val.startsWith("data:") ? "New upload, saved when you publish" : val.split("/").pop()) : "Drag a photo here or upload"), file);
    return field(name, el("div", { class: "img" }, pv, ctl), hint);
  }

  /* ---------- generic editor ---------- */
  const HIDE = new Set(["id", "type", "gaId"]);
  function textInput(obj, key, name, hint) {
    const v = obj[key], long = LONG.includes(key) && typeof v === "string" && (v.length > 70 || key === "story" || key === "text" || key === "intro" || key === "summary");
    let input;
    const choices = key === "category" ? [["scarf", "Scarf"], ["fabric", "Fabric"]] : key === "fibre" ? D.fibres.map(f => [f.id, f.name]) :
      key === "product" ? [["", "None"], ...D.products.map(p => [p.id, p.name])] : null;
    if (choices) { input = el("select", { class: "in" }, choices.map(([value, t]) => el("option", { value }, t))); input.value = v ?? ""; }
    else if (key === "hex") {
      const c = el("input", { class: "colour", type: "color", value: /^#[0-9a-f]{6}$/i.test(v) ? v : "#a9772f", "aria-label": "Pick colour" });
      const t = el("input", { class: "in", value: v ?? "", spellcheck: false });
      c.oninput = () => { t.value = c.value; obj[key] = c.value; changed(); };
      t.oninput = () => { obj[key] = t.value; if (/^#[0-9a-f]{6}$/i.test(t.value)) c.value = t.value; changed(); };
      return field(name, el("div", { class: "in-row" }, c, t), hint);
    } else {
      input = long ? el("textarea", { class: "in" }) : el("input", { class: "in", type: typeof v === "number" ? "number" : key === "email" ? "email" : "text", spellcheck: key !== "email" });
      input.value = v ?? "";
    }
    const cnt = long ? el("span", { class: "cnt" }, `${(v || "").length} characters`) : null;
    input.addEventListener("input", () => {
      obj[key] = typeof v === "number" ? Number(input.value) : input.value; changed();
      if (cnt) cnt.textContent = `${input.value.length} characters`;
    });
    return field(name, input, hint, cnt);
  }
  function stringList(arr, key, render) {
    const box = el("div", { class: "strs" });
    arr.forEach((s, i) => {
      const inp = el("input", { class: "in", value: s, placeholder: "Type here", oninput: () => { arr[i] = inp.value; changed(); } });
      box.append(el("div", { class: "in-row" }, inp,
        el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changed(); render(); } }, ico("up")),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changed(); render(); } }, ico("down")),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Remove", onclick: () => { arr.splice(i, 1); changed(); render(); } }, ico("x"))));
    });
    box.append(el("div", {}, el("button", { class: "btn sm", type: "button", onclick: () => { arr.push(""); changed(); render(); } }, ico("plus"), "Add")));
    return box;
  }
  const openItems = new WeakSet();
  const chevron = () => { const c = ico("chev"); c.classList.add("chev"); return c; };
  function objectList(arr, key, render) {
    const box = el("div", { class: "list" });
    const blankFor = BLANK[key];
    arr.forEach((it, i) => {
      const title = it.name || it.title || it.caption || it.meaning || `${label(i, key)}`;
      const wrap = el("div", { class: "item" + (openItems.has(it) ? "" : " closed") },
        el("div", { class: "ih", onclick: e => { if (e.target.closest("button")) return; wrap.classList.toggle("closed"); openItems.has(it) ? openItems.delete(it) : openItems.add(it); } },
          chevron(),
          el("b", {}, title),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changed(); render(); } }, ico("up")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changed(); render(); } }, ico("down")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Remove", onclick: async () => { if (await confirmBox("Remove this item?", `“${title}” will be removed from the list.`, "Remove", true)) { arr.splice(i, 1); changed(); render(); } } }, ico("trash"))),
        el("div", { class: "ib" }, fields(it, key, render)));
      box.append(wrap);
    });
    if (blankFor) box.append(el("div", {}, el("button", { class: "btn sm", type: "button", onclick: () => { const n = clone(blankFor); arr.push(n); openItems.add(n); changed(); render(); } }, ico("plus"), "Add " + (label(0, key).replace(/ 1$/, "").toLowerCase()))));
    return box;
  }
  function fields(obj, parentKey, render) {
    const out = [];
    for (const key of Object.keys(obj)) {
      if (HIDE.has(key)) continue;
      const v = obj[key], name = label(key, parentKey), hint = HINTS[key];
      if (IMG_KEYS.includes(key) || (parentKey === "gallery" && typeof v === "string")) out.push(imageField(obj, key, name, hint, render));
      else if (Array.isArray(v)) {
        const body = v.length && typeof v[0] === "object" ? objectList(v, key, render) : v.length === 0 && BLANK[key] ? objectList(v, key, render) : stringList(v, key, render);
        out.push(el("div", { class: "fld" }, el("div", { class: "lab" }, name), body));
      } else if (v && typeof v === "object") {
        const set = el("div", { class: "set" }, el("div", { class: "sh" }, name), el("div", { class: "sb" }, ...fields(v, key, render)));
        out.push(set);
      } else if (typeof v === "boolean") {
        const c = el("input", { type: "checkbox", checked: v, "aria-label": name, onchange: () => { obj[key] = c.checked; changed(); } });
        out.push(el("div", { class: "fld" }, el("div", { class: "in-row" }, el("span", { class: "sw" }, c, el("i")), el("label", {}, name)), hint ? el("div", { class: "hint" }, hint) : null));
      } else out.push(textInput(obj, key, name, hint));
    }
    return out;
  }

  /* ---------- slide-over editor ---------- */
  let drawerEl, scrim;
  function openEditor(opts) {
    drawerCtx = { ...opts, dirty: false };
    const body = el("div", { class: "body" });
    const paint = () => { const y = body.scrollTop; body.replaceChildren(el("div", { class: "f" }, ...fields(opts.obj, opts.key, paint))); body.scrollTop = y; };
    paint();
    drawerEl.replaceChildren(
      el("header", {}, el("div", { class: "tt" }, el("h2", {}, opts.title), el("small", {}, opts.subtitle || "")),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: closeEditor }, ico("x"))),
      body,
      el("footer", {}, el("span", { class: "saved" }, ico("check"), "Changes save to your draft automatically"),
        el("div", { class: "in-row" }, ...(opts.footer || []), el("button", { class: "btn dark", type: "button", onclick: closeEditor }, "Done"))));
    scrim.classList.add("on"); drawerEl.classList.add("on");
    drawerEl.setAttribute("aria-hidden", "false");
    body.scrollTop = 0; setTimeout(() => $(".icon-btn", drawerEl)?.focus(), 250);
  }
  function closeEditor() {
    if (!drawerCtx) return;
    const ctx = drawerCtx; drawerCtx = null;
    clearTimeout(timer); save();
    scrim.classList.remove("on"); drawerEl.classList.remove("on"); drawerEl.setAttribute("aria-hidden", "true");
    if (ctx.dirty) log(`Edited ${ctx.logName || ctx.title}`);
    if (ctx.after) ctx.after();
    render();
  }

  /* ---------- views ---------- */
  const view = () => $("#view");
  const head = (title, desc, ...acts) => el("div", { class: "ph" }, el("div", {}, el("h1", {}, title), desc ? el("p", {}, desc) : null), el("div", { class: "acts" }, ...acts));
  const addBtn = (text, fn) => el("button", { class: "btn dark", type: "button", onclick: fn }, ico("plus"), text);
  const goto = id => { location.hash = "#/" + id; };

  function overview() {
    const ch = changes(), health = [];
    const s = D.settings, noPhoto = D.products.filter(p => !p.image), hidden = D.pages.home.sections.filter(x => x.visible === false);
    health.push(s.email ? ["ok", "Enquiry email is set", `Form enquiries go to ${s.email}.`, null] : ["warn", "Add an enquiry email", "Without it the contact form cannot send messages.", "settings"]);
    health.push(noPhoto.length ? ["warn", `${noPhoto.length} product${noPhoto.length > 1 ? "s" : ""} without a photo`, noPhoto.slice(0, 3).map(p => p.name).join(", "), "products"] : ["ok", "Every product has a photo", `${D.products.length} products checked.`, null]);
    health.push(s.phone || s.whatsapp ? ["ok", "A phone or WhatsApp number is shown", "Buyers can reach you quickly.", null] : ["info", "No phone or WhatsApp number yet", "Optional. Buyers will use the email form until you add one.", "settings"]);
    health.push(hidden.length ? ["info", `${hidden.length} home page section${hidden.length > 1 ? "s are" : " is"} hidden`, hidden.map(x => x.title).filter(Boolean).slice(0, 3).join(", "), "home"] : ["ok", "All home page sections are visible", `${D.pages.home.sections.length} sections.`, null]);
    health.push(ch.n ? ["warn", `${ch.n} unpublished change${ch.n > 1 ? "s" : ""}`, Object.entries(ch.by).map(([k, v]) => `${k} (${v})`).join(", "), "publish"] : ["ok", "The live website is up to date", "No unpublished changes.", null]);
    const stat = (id, icon, l, v, s2) => el("a", { class: "card stat", href: "#/" + id }, el("div", { class: "l" }, ico(icon), l), el("div", { class: "v" }, String(v)), el("div", { class: "s" }, s2));
    const looks = D.studio?.looks || [];
    const feed = activity();
    return [
      el("div", { class: "hello" }, el("div", {}, el("h1", {}, `Welcome back to ${D.settings.brand}`), el("p", {}, "Edit pages, manage products and publish to your live website from one place.")),
        el("div", { class: "acts" }, el("a", { class: "btn", href: "index.html?preview=1", target: "oh-preview", onclick: e => { if (!save()) e.preventDefault(); } }, ico("eye"), "Preview changes"),
          el("button", { class: "btn primary", type: "button", onclick: openPublish }, ico("upload"), "Publish"))),
      el("div", { class: "grid g4", style: "margin-bottom:18px" },
        stat("products", "box", "Products", D.products.length, `${D.products.filter(p => p.category === "scarf").length} scarves · ${D.products.filter(p => p.category === "fabric").length} fabrics`),
        stat("fibres", "leaf", "Fibres", D.fibres.length, "Stories behind each yarn"),
        stat("home", "home", "Home sections", D.pages.home.sections.length, `${D.pages.home.sections.filter(x => x.visible !== false).length} visible`),
        stat("rooms", "image", "Room views", looks.length * (D.studio?.rooms || []).length, `${looks.length} weaves in ${(D.studio?.rooms || []).length} rooms`)),
      el("div", { class: "grid g2" },
        el("div", { class: "stack" },
          el("section", { class: "card" }, el("header", {}, el("div", {}, el("h2", {}, "Website health"), el("p", {}, "Quick checks before you share the link"))),
            el("ul", { class: "checks" }, health.map(([k, t, d, to]) => el("li", {}, el("span", { class: "dot " + k }, ico(k === "ok" ? "check" : k === "warn" ? "warn" : "info")), el("div", {}, el("b", {}, t), el("span", {}, d)),
              to ? (to === "publish" ? el("a", { href: "#", onclick: e => { e.preventDefault(); openPublish(); } }, "Publish") : el("a", { href: "#/" + to }, "Review")) : null)))),
          el("section", { class: "card" }, el("header", {}, el("h2", {}, "Recent activity")),
            feed.length ? el("ul", { class: "feed" }, feed.slice(0, 7).map(f => el("li", {}, ico("check"), f.text, el("time", {}, ago(f.t))))) : el("div", { class: "empty" }, el("b", {}, "Nothing yet"), "Your edits and publishes will be listed here."))),
        el("div", { class: "stack" },
          el("section", { class: "card" }, el("header", {}, el("h2", {}, "Quick actions")),
            el("div", { class: "tiles" },
              tile("box", "Add a product", "Scarf or fabric", () => { goto("products"); setTimeout(addProduct, 60); }),
              tile("home", "Add a home section", "Text, photos, gallery", () => { goto("home"); setTimeout(addSectionModal, 60); }),
              tile("mail", "Change contact email", "Where enquiries go", () => goto("settings")),
              tile("image", "Manage room views", "Photos per weave", () => goto("rooms")))),
          el("section", { class: "card" }, el("header", {}, el("h2", {}, "Live website")),
            el("div", { class: "pad f" }, el("div", {}, el("div", { class: "hint" }, "Public address"), el("b", {}, location.host + location.pathname.replace(/admin\.html$/, ""))),
              el("div", { class: "in-row" }, el("a", { class: "btn", href: "index.html", target: "_blank", rel: "noopener" }, ico("ext"), "Open website"),
                el("button", { class: "btn", type: "button", onclick: () => { navigator.clipboard?.writeText(location.href.replace(/admin\.html.*$/, "")); toast("Link copied"); } }, ico("copy"), "Copy link"))))))
    ];
  }
  const tile = (icon, t, s, fn) => el("button", { class: "tile", type: "button", onclick: fn }, el("span", { class: "ti" }, ico(icon)), el("span", {}, t, el("small", {}, s)));

  function sectionsView(page, pageName) {
    const list = page.sections;
    const rows = el("ul", { class: "rows" });
    let from = null;
    list.forEach((s, i) => {
      const [tname, ticon] = SEC[s.type] || [s.type, "info"];
      const title = s.title || s.heading || tname;
      const sub = s.text || s.eyebrow || (s.cards || s.items || s.steps || s.images || s.stages || s.words || []).length + " items" || "";
      const row = el("li", { class: "row" + (s.visible === false ? " hid" : ""), draggable: true },
        el("span", { class: "grip", title: "Drag to reorder" }, ico("grip")), el("span", { class: "ri" }, ico(ticon)),
        el("div", { class: "tx", onclick: () => editSection(s, pageName) }, el("b", {}, title), el("small", {}, `${tname}${typeof sub === "string" && sub ? " · " + sub : ""}`)),
        el("div", { class: "ra" },
          el("span", { class: "sw", title: s.visible === false ? "Hidden" : "Visible" }, el("input", { type: "checkbox", checked: s.visible !== false, "aria-label": `Show ${title}`, onchange: e => { s.visible = e.target.checked; save(); log(`${s.visible ? "Showed" : "Hid"} “${title}”`); render(); } }), el("i")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); render(); } }, ico("up")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === list.length - 1, onclick: () => { [list[i + 1], list[i]] = [list[i], list[i + 1]]; save(); render(); } }, ico("down")),
          menu([["Edit", "gear", () => editSection(s, pageName)], ["Duplicate", "copy", () => { list.splice(i + 1, 0, clone(s)); save(); log(`Duplicated “${title}”`); render(); }],
            ["Delete", "trash", async () => { if (await confirmBox("Delete this section?", `“${title}” will disappear from the ${pageName}. You can still discard your draft to bring it back.`, "Delete", true)) { list.splice(i, 1); save(); log(`Deleted “${title}”`); render(); } }, true]])));
      row.addEventListener("dragstart", e => { from = i; row.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; });
      row.addEventListener("dragend", () => { row.classList.remove("drag"); $$(".row.over", rows).forEach(r => r.classList.remove("over")); });
      row.addEventListener("dragover", e => { e.preventDefault(); $$(".row.over", rows).forEach(r => r.classList.remove("over")); row.classList.add("over"); });
      row.addEventListener("drop", e => { e.preventDefault(); if (from === null || from === i) return; const [m] = list.splice(from, 1); list.splice(i, 0, m); from = null; save(); render(); });
      rows.append(row);
    });
    return [head(pageName, "Reorder sections by dragging. Switch a section off to hide it without deleting.",
      el("a", { class: "btn", href: (route === "home" ? "index" : route) + ".html?preview=1", target: "oh-preview", onclick: e => { if (!save()) e.preventDefault(); } }, ico("eye"), "Preview"), addBtn("Add section", addSectionModal)),
    el("section", { class: "card" }, list.length ? rows : el("div", { class: "empty" }, el("b", {}, "No sections yet"), "Add your first section."))];
  }
  function editSection(s, pageName) {
    const [tname] = SEC[s.type] || [s.type];
    openEditor({ title: s.title || tname, subtitle: `${tname} · ${pageName}`, obj: s, key: "section", logName: `“${s.title || tname}”` });
  }
  function addSectionModal() {
    const item = navItem(route);
    if (!item?.sections) return;
    modal("wide", (d, close) => {
      d.append(el("header", {}, el("div", {}, el("h2", {}, "Add a section"), el("p", {}, `Choose a layout for the ${item.label.toLowerCase()}. You can fill it in right after.`)),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: close }, ico("x"))),
        el("div", { class: "mb" }, el("div", { class: "types" }, Object.keys(TEMPLATES).map(k => el("button", { class: "type", type: "button", onclick: () => {
          const s = clone(TEMPLATES[k]); item.sections().sections.push(s); save(); log(`Added a ${SEC[k][0].toLowerCase()} section`); close(); render(); editSection(s, item.label);
        } }, el("span", { class: "ri", style: "width:36px;height:36px;border-radius:9px;background:#f6ebd3;color:#7a5a1d;display:grid;place-items:center" }, ico(SEC[k][1])), el("div", {}, el("b", {}, SEC[k][0]), el("small", {}, SEC[k][2])))))));
    });
  }
  function menu(items) {
    const wrap = el("div", { class: "rel" });
    const pop = el("div", { class: "pop", hidden: true });
    items.forEach(([t, icon, fn, danger]) => pop.append(el("button", { type: "button", class: danger ? "danger" : "", style: danger ? "color:var(--bad)" : "", onclick: () => { pop.hidden = true; fn(); } }, ico(icon), t)));
    const b = el("button", { class: "icon-btn", type: "button", "aria-label": "More actions", onclick: e => { e.stopPropagation(); const open = !pop.hidden; closePops(); pop.hidden = open; } }, ico("dots"));
    wrap.append(b, pop);
    return wrap;
  }
  const closePops = () => $$(".pop").forEach(p => p.hidden = true);

  function formView(obj, name, desc, key) {
    const wrap = el("section", { class: "card" }, el("header", {}, el("div", {}, el("h2", {}, name), el("p", {}, "Changes save to your draft as you type."))), el("div", { class: "pad" }));
    const paint = () => $(".pad", wrap).replaceChildren(el("div", { class: "f", style: "max-width:720px" }, ...fields(obj, key, paint)));
    paint();
    return [head(name, desc, el("a", { class: "btn", href: "index.html?preview=1", target: "oh-preview", onclick: e => { if (!save()) e.preventDefault(); } }, ico("eye"), "Preview")), wrap];
  }

  function productsView() {
    const bar = el("div", { class: "bar" });
    const q = el("input", { type: "search", placeholder: "Search products", "aria-label": "Search products" });
    const cat = el("select", { "aria-label": "Filter by type" }, el("option", { value: "" }, "All types"), el("option", { value: "scarf" }, "Scarves"), el("option", { value: "fabric" }, "Fabrics"));
    const count = el("span", { class: "count" });
    bar.append(el("div", { class: "field" }, ico("search"), q), cat, count);
    const holder = el("div");
    const paint = () => {
      const t = q.value.trim().toLowerCase();
      const rows = D.products.map((p, i) => [p, i]).filter(([p]) => (!cat.value || p.category === cat.value) && (!t || (p.name + " " + p.short + " " + p.fibre).toLowerCase().includes(t)));
      count.textContent = `${rows.length} of ${D.products.length}`;
      if (!rows.length) return holder.replaceChildren(el("div", { class: "empty" }, el("b", {}, "No products match"), "Try another search or clear the filter."));
      holder.replaceChildren(el("table", { class: "t" }, el("thead", {}, el("tr", {}, el("th", {}, "Product"), el("th", {}, "Type"), el("th", {}, "Fibre"), el("th", {}, "Photos"), el("th", { class: "end" }, ""))),
        el("tbody", {}, rows.map(([p, i]) => el("tr", { onclick: () => editProduct(p) },
          el("td", {}, el("div", { class: "who" }, p.image ? el("img", { class: "thumb", src: p.image, alt: "", loading: "lazy" }) : el("span", { class: "thumb" }, ico("image")), el("div", {}, el("b", {}, p.name), el("small", {}, p.short || "No description yet")))),
          el("td", {}, el("span", { class: "badge " + (p.category === "fabric" ? "blue" : "brass") }, p.category === "fabric" ? "Fabric" : "Scarf")),
          el("td", {}, (D.fibres.find(f => f.id === p.fibre) || {}).name || p.fibre),
          el("td", {}, String((p.image ? 1 : 0) + (p.detail ? 1 : 0) + (p.gallery || []).length)),
          el("td", { class: "end", onclick: e => e.stopPropagation() },
            el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [D.products[i - 1], D.products[i]] = [D.products[i], D.products[i - 1]]; save(); render(); } }, ico("up")),
            el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === D.products.length - 1, onclick: () => { [D.products[i + 1], D.products[i]] = [D.products[i], D.products[i + 1]]; save(); render(); } }, ico("down")),
            menu([["Edit", "gear", () => editProduct(p)], ["Duplicate", "copy", () => { const c = clone(p); c.id = "product-" + Date.now().toString(36); c.name += " (copy)"; D.products.splice(i + 1, 0, c); save(); log(`Duplicated “${p.name}”`); render(); }],
              ["Delete", "trash", async () => { if (await confirmBox("Delete this product?", `“${p.name}” will be removed from the website.`, "Delete", true)) { D.products.splice(i, 1); save(); log(`Deleted “${p.name}”`); render(); } }, true]])))))));
    };
    q.oninput = cat.onchange = paint;
    paint();
    return [head("Products", "Everything you show to buyers. Click a product to edit its photos and story.", addBtn("Add product", addProduct)), el("section", { class: "card" }, bar, holder)];
  }
  function editProduct(p) { openEditor({ title: p.name || "Product", subtitle: p.category === "fabric" ? "Fabric" : "Scarf", obj: p, key: "products", logName: `“${p.name}”` }); }
  function addProduct() {
    const p = clone(BLANK.products); p.id = "product-" + Date.now().toString(36); D.products.unshift(p); save(); log("Added a product"); render(); editProduct(p);
  }

  function fibresView() {
    const grid = el("div", { class: "cards" }, D.fibres.map((f, i) => el("button", { class: "pcard", type: "button", onclick: () => editFibre(f) },
      el("div", { class: "ph2" }, f.image ? el("img", { src: f.image, alt: "", loading: "lazy" }) : ico("leaf")),
      el("div", { class: "pb" }, el("b", {}, f.name), el("small", {}, f.local || f.tagline || ""), el("div", { style: "margin-top:8px" }, el("span", { class: "badge" }, `${D.products.filter(p => p.fibre === f.id).length} products`))))));
    grid.append(el("button", { class: "pcard", type: "button", style: "display:grid;place-items:center;min-height:210px;border-style:dashed;color:var(--muted);font-weight:600", onclick: addFibre }, el("span", { style: "display:grid;gap:6px;justify-items:center" }, ico("plus"), "Add a fibre")));
    return [head("Fibres", "The stories behind each yarn. Visitors read them under “Read more”.", addBtn("Add fibre", addFibre)), el("section", { class: "card" }, grid)];
  }
  function editFibre(f) {
    openEditor({ title: f.name || "Fibre", subtitle: "Fibre story", obj: f, key: "fibres", logName: `“${f.name}”`, footer: [el("button", { class: "btn ghost danger", type: "button", onclick: async () => {
      if (!(await confirmBox("Delete this fibre?", `“${f.name}” and its story will be removed. Products using it keep working but lose the link.`, "Delete", true))) return;
      D.fibres.splice(D.fibres.indexOf(f), 1); drawerCtx.dirty = false; closeEditor(); log(`Deleted “${f.name}”`); render();
    } }, ico("trash"), "Delete")] });
  }
  function addFibre() { const f = clone(BLANK.fibres); f.id = "fibre-" + Date.now().toString(36); D.fibres.push(f); save(); log("Added a fibre"); render(); editFibre(f); }

  function bookView() {
    const list = D.swatches = D.swatches || [];
    const move = (i, by) => { [list[i], list[i + by]] = [list[i + by], list[i]]; save(); render(); };
    const cards = el("div", { class: "cards" }, list.map((x, i) => el("div", { class: "pcard", role: "button", tabIndex: 0, onclick: () => editSwatch(x), onkeydown: e => { if (e.key === "Enter" && e.target === e.currentTarget) editSwatch(x); } },
      el("div", { class: "ph2" }, x.image ? el("img", { src: x.image, alt: "", loading: "lazy" }) : ico("image")),
      el("div", { class: "pb" }, el("b", {}, `${i + 1}. ${x.name}`), el("small", {}, x.weave || "No weave noted"),
        el("div", { style: "display:flex;gap:2px;margin-top:8px", onclick: e => e.stopPropagation() },
          el("button", { class: "icon-btn", type: "button", "aria-label": "Earlier page", disabled: i === 0, onclick: () => move(i, -1) }, ico("up")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Later page", disabled: i === list.length - 1, onclick: () => move(i, 1) }, ico("down")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Delete", onclick: async () => { if (await confirmBox("Remove this page?", `“${x.name}” will leave the fabric book.`, "Remove", true)) { list.splice(i, 1); save(); log(`Removed “${x.name}” from the fabric book`); render(); } } }, ico("trash")))))));
    return [head("Fabric book", "The turning sample book on the home page. Each card is one page, in this order. Use a close, flat photo of the cloth.", addBtn("Add fabric", addSwatch)),
      el("section", { class: "card" }, list.length ? cards : el("div", { class: "empty" }, el("b", {}, "The book is empty"), "Add your first piece of fabric."))];
  }
  function editSwatch(x) { openEditor({ title: x.name || "Fabric", subtitle: "Fabric book page", obj: x, key: "swatches", logName: `fabric “${x.name}”` }); }
  function addSwatch() { const x = clone(BLANK.swatches); D.swatches.push(x); save(); log("Added a page to the fabric book"); render(); editSwatch(x); }

  function roomsView() {
    D.studio = D.studio || { rooms: [], looks: [] };
    const rooms = D.studio.rooms, looks = D.studio.looks;
    const done = l => rooms.filter(r => (l.views || {})[r.key]).length;
    const weaves = el("table", { class: "t" }, el("thead", {}, el("tr", {}, el("th", {}, "Weave"), el("th", {}, "Rooms"), el("th", {}, "Linked product"), el("th", {}, "Visible"), el("th", { class: "end" }, ""))),
      el("tbody", {}, looks.map((l, i) => el("tr", { onclick: () => editLook(l) },
        el("td", {}, el("div", { class: "who" }, l.swatch ? el("img", { class: "thumb", src: l.swatch, alt: "" }) : el("span", { class: "thumb" }, ico("image")), el("div", {}, el("b", {}, l.name)))),
        el("td", {}, el("span", { class: "badge " + (done(l) === rooms.length ? "green" : "red") }, `${done(l)} of ${rooms.length}`)),
        el("td", {}, (D.products.find(p => p.id === l.product) || {}).name || "None"),
        el("td", { onclick: e => e.stopPropagation() }, el("span", { class: "sw" }, el("input", { type: "checkbox", checked: l.visible !== false, "aria-label": `Show ${l.name}`, onchange: e => { l.visible = e.target.checked; save(); } }), el("i"))),
        el("td", { class: "end", onclick: e => e.stopPropagation() },
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [looks[i - 1], looks[i]] = [looks[i], looks[i - 1]]; save(); render(); } }, ico("up")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === looks.length - 1, onclick: () => { [looks[i + 1], looks[i]] = [looks[i], looks[i + 1]]; save(); render(); } }, ico("down")),
          el("button", { class: "icon-btn", type: "button", "aria-label": "Delete", onclick: async () => { if (await confirmBox("Delete this weave?", `“${l.name}” will be removed from the room views.`, "Delete", true)) { looks.splice(i, 1); save(); log(`Deleted weave “${l.name}”`); render(); } } }, ico("trash")))))));
    const roomRows = el("ul", { class: "rows" }, rooms.map((r, i) => el("li", { class: "row" },
      el("span", { class: "ri" }, ico("home")), el("div", { class: "tx", onclick: () => openEditor({ title: r.name, subtitle: "Room", obj: r, key: "rooms", logName: `room “${r.name}”` }) }, el("b", {}, r.name), el("small", {}, r.text)),
      el("div", { class: "ra" }, el("button", { class: "icon-btn", type: "button", "aria-label": "Move up", disabled: i === 0, onclick: () => { [rooms[i - 1], rooms[i]] = [rooms[i], rooms[i - 1]]; save(); render(); } }, ico("up")),
        el("button", { class: "icon-btn", type: "button", "aria-label": "Move down", disabled: i === rooms.length - 1, onclick: () => { [rooms[i + 1], rooms[i]] = [rooms[i], rooms[i + 1]]; save(); render(); } }, ico("down"))))));
    return [head("Room views", "“One fabric, many lives”: each weave shown in furnished rooms. Replace any photo with your own.", addBtn("Add weave", () => { const l = clone(BLANK.looks); D.studio.looks.push(l); save(); render(); editLook(l); })),
      el("section", { class: "card", style: "margin-bottom:18px" }, el("header", {}, el("div", {}, el("h2", {}, "Weaves"), el("p", {}, "Click a weave to change its name, swatch and room photos."))), weaves),
      el("section", { class: "card" }, el("header", {}, el("div", {}, el("h2", {}, "Rooms"), el("p", {}, "Names and captions shown above the picture."))), roomRows)];
  }
  function editLook(l) { openEditor({ title: l.name || "Weave", subtitle: "Room views", obj: l, key: "looks", logName: `weave “${l.name}”` }); }

  /* ---------- routing and render ---------- */
  function render() {
    D.studio?.rooms?.forEach(r => { ROOM_NAME[r.key] = r.name; });
    const item = navItem(route) || navItem("overview");
    $$(".nav a").forEach(a => { a.toggleAttribute("aria-current", a.dataset.id === item.id); if (a.dataset.id === item.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    $$(".nav a .n").forEach(n => { const it = navItem(n.parentElement.dataset.id); n.textContent = it.count(); });
    $(".crumbs small").textContent = (NAV.find(g => g.items.includes(item))?.group) || "Dashboard";
    $(".crumbs b").textContent = item.label;
    document.title = `${item.label} | Admin | ${D.settings.brand}`;
    let content;
    if (item.id === "overview") content = overview();
    else if (item.sections) content = sectionsView(item.sections(), item.label);
    else if (item.form) content = formView(item.form(), item.label, item.id === "settings" ? "Contact details used across the website and by the enquiry form." : `Heading area of the ${item.label.replace(" page", "")} page.`, item.id);
    else if (item.id === "products") content = productsView();
    else if (item.id === "fibres") content = fibresView();
    else if (item.id === "book") content = bookView();
    else if (item.id === "analytics") content = window.AnalyticsPage.view({ el, ico, head, field, toast, settings: D.settings, changed, rerender: render });
    else if (item.id === "whatsapp") content = window.WhatsAppPage.view({ el, ico, head, field, modal, toast, confirmBox, rerender: render });
    else content = roomsView();
    view().replaceChildren(el("div", { class: "inner" }, ...content));
    paintStatus();
  }
  function paintStatus() {
    const ch = changes(), chip = $("#chip");
    chip.className = "chip hide-s " + (ch.n ? "warn" : "ok");
    chip.textContent = ch.n ? `${ch.n} unpublished change${ch.n > 1 ? "s" : ""}` : "Live site up to date";
    chip.title = savedAt ? "Draft saved " + fmtTime(savedAt) : "";
    $("#discard").hidden = !ch.n;
  }

  /* ---------- publishing ---------- */
  const b64 = str => { const bytes = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(s); };
  async function api(cfg, path, options = {}) {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${path}${options.method ? "" : "?ref=" + encodeURIComponent(cfg.branch)}`, {
      ...options, cache: "no-store", headers: { Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github+json" }
    });
    if (r.status === 404 && !options.method) return null;
    if (!r.ok) {
      const why = { 401: "The token was not accepted. Create a new one.", 403: "The token may not have write access to this repository.", 404: "Repository or branch not found. Check the names and the token's access.", 409: "The website changed while publishing. Press Publish again." }[r.status];
      throw new Error(why || `GitHub replied ${r.status}`);
    }
    return r.json();
  }
  async function publish(cfg, progress) {
    let n = 0;
    const cur = await api(cfg, "content/site.json"), base = localStorage.getItem("oh-base");
    if (cur?.content && base) {
      const live = new TextDecoder().decode(Uint8Array.from(atob(cur.content.replace(/\s/g, "")), c => c.charCodeAt(0)));
      if (JSON.stringify(JSON.parse(live)) !== base) throw new Error("The website changed after you opened this page. Reload the admin, make your edit again, then publish.");
    }
    async function uploadPhotos(node) {
      for (const k of Object.keys(node)) {
        const v = node[k];
        if (typeof v === "string" && v.startsWith("data:image/")) {
          const path = `assets/img/uploads/${Date.now().toString(36)}-${++n}.${v.startsWith("data:image/webp") ? "webp" : "jpg"}`;
          progress(`Uploading photo ${n}…`);
          await api(cfg, path, { method: "PUT", body: JSON.stringify({ message: "Add photo from admin", content: v.split(",")[1], branch: cfg.branch }) });
          node[k] = path; save();
        } else if (v && typeof v === "object") await uploadPhotos(v);
      }
    }
    await uploadPhotos(D);
    progress("Publishing your changes…");
    await api(cfg, "content/site.json", { method: "PUT", body: JSON.stringify({ message: "Update website content from admin", content: b64(JSON.stringify(D, null, 2) + "\n"), sha: cur?.sha, branch: cfg.branch }) });
    published = clone(D);
    localStorage.removeItem("oh-draft"); localStorage.setItem("oh-base", JSON.stringify(D));
  }
  function guessRepo() {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    const saved = JSON.parse(localStorage.getItem("oh-repo") || "{}");
    return { owner: saved.owner || m?.[1] || "", repo: saved.repo || (m ? location.pathname.split("/")[1] : "") || "", branch: saved.branch || "main" };
  }
  function openPublish() {
    if (!save()) return;
    const ch = changes();
    if (!ch.n) return toast("Nothing to publish. The live site already matches.");
    const g = guessRepo();
    modal("", (d, close) => {
      const f = el("form", { method: "dialog", class: "f", style: "gap:14px" },
        el("div", { class: "grid2" }, field("GitHub username", el("input", { class: "in", name: "owner", required: true, autocomplete: "off", value: g.owner })), field("Repository", el("input", { class: "in", name: "repo", required: true, autocomplete: "off", value: g.repo }))),
        field("Access token", el("input", { class: "in", name: "token", type: "password", required: true, autocomplete: "off", value: sessionStorage.getItem("oh-token") || localStorage.getItem("oh-token") || "" }),
          "Create once: GitHub → Settings → Developer settings → Fine-grained tokens. Give it this repository only, with Contents: Read and write."),
        el("label", { class: "in-row", style: "font-weight:400" }, el("input", { type: "checkbox", name: "remember", checked: !!localStorage.getItem("oh-token") }), "Remember the token on this device (only on your own computer)"));
      const sum = el("div", { class: "summary" }, Object.entries(ch.by).map(([k, v]) => el("div", {}, el("span", {}, k), el("b", {}, `${v} change${v > 1 ? "s" : ""}`))));
      const status = el("div", { hidden: true }, el("p", { class: "hint", style: "margin:0 0 8px" }), el("div", { class: "progress" }, el("i")));
      const go = el("button", { class: "btn primary", type: "button" }, ico("upload"), `Publish ${ch.n} change${ch.n > 1 ? "s" : ""}`);
      go.onclick = async () => {
        if (!f.reportValidity()) return;
        const cfg = { owner: f.owner.value.trim(), repo: f.repo.value.trim(), branch: g.branch, token: f.token.value.trim() };
        localStorage.setItem("oh-repo", JSON.stringify({ owner: cfg.owner, repo: cfg.repo, branch: cfg.branch }));
        sessionStorage.setItem("oh-token", cfg.token);
        f.remember.checked ? localStorage.setItem("oh-token", cfg.token) : localStorage.removeItem("oh-token");
        go.disabled = true; f.hidden = true; sum.hidden = true; status.hidden = false;
        try {
          await publish(cfg, t => { $("p", status).textContent = t; });
          log(`Published ${ch.n} change${ch.n > 1 ? "s" : ""}`); close(); render();
          toast("Published. The live website updates within a minute or two.");
        } catch (e) { go.disabled = false; f.hidden = false; sum.hidden = false; status.hidden = true; toast("Not published: " + e.message + " Your draft is safe.", "bad"); }
      };
      d.append(el("header", {}, el("div", {}, el("h2", {}, "Publish to the live website"), el("p", {}, "These changes will go live for every visitor."))),
        el("div", { class: "mb" }, sum, f, status), el("footer", {}, el("button", { class: "btn", type: "button", onclick: close }, "Cancel"), go));
    });
  }

  /* ---------- command palette ---------- */
  function palette() {
    const items = [
      ...flatNav.map(n => ({ t: n.label, k: "Go to", fn: () => goto(n.id) })),
      ...D.products.map(p => ({ t: p.name, k: "Product", fn: () => { goto("products"); setTimeout(() => editProduct(p), 50); } })),
      ...D.fibres.map(f => ({ t: f.name, k: "Fibre", fn: () => { goto("fibres"); setTimeout(() => editFibre(f), 50); } })),
      ...(D.swatches || []).map(x => ({ t: x.name, k: "Fabric book", fn: () => { goto("book"); setTimeout(() => editSwatch(x), 50); } })),
      ...D.pages.home.sections.map(s => ({ t: s.title || SEC[s.type]?.[0] || s.type, k: "Home section", fn: () => { goto("home"); setTimeout(() => editSection(s, "Home page"), 50); } })),
      { t: "Publish changes", k: "Action", fn: openPublish }, { t: "Preview the website", k: "Action", fn: () => { if (save()) window.open("index.html?preview=1", "oh-preview"); } }
    ];
    modal("pal", (d, close) => {
      const inp = el("input", { type: "search", placeholder: "Search products, fibres, sections, pages…", "aria-label": "Search" });
      const ul = el("ul");
      let sel = 0, shown = [];
      const paint = () => {
        const t = inp.value.trim().toLowerCase();
        shown = items.filter(i => !t || (i.t + " " + i.k).toLowerCase().includes(t)).slice(0, 30);
        sel = Math.min(sel, Math.max(shown.length - 1, 0));
        ul.replaceChildren(...(shown.length ? shown.map((i, n) => el("li", {}, el("button", { type: "button", class: n === sel ? "sel" : "", onclick: () => { close(); i.fn(); } }, i.t, el("small", {}, i.k)))) : [el("li", { class: "empty" }, "Nothing found")]));
      };
      inp.oninput = () => { sel = 0; paint(); };
      inp.onkeydown = e => {
        if (e.key === "ArrowDown") { sel = Math.min(sel + 1, shown.length - 1); paint(); e.preventDefault(); }
        else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); paint(); e.preventDefault(); }
        else if (e.key === "Enter" && shown[sel]) { close(); shown[sel].fn(); }
      };
      d.append(inp, ul); paint(); inp.focus();
    });
  }

  /* ---------- shell ---------- */
  function buildShell() {
    const nav = el("nav", { class: "nav", "aria-label": "Dashboard" });
    NAV.forEach(g => {
      if (g.group) nav.append(el("h6", {}, g.group));
      g.items.forEach(it => nav.append(el("a", { href: "#/" + it.id, dataset: { id: it.id }, onclick: () => side.classList.remove("on") }, ico(it.icon), it.label, it.count ? el("span", { class: "n" }) : null)));
    });
    const side = el("aside", { class: "side" },
      el("div", { class: "brand" }, el("span", { class: "mark", innerHTML: MARK }), el("div", {}, el("b", {}, "Odisha Handloom"), el("small", {}, "Admin"))), nav,
      el("div", { class: "side-foot" },
        el("a", { href: "index.html", target: "_blank", rel: "noopener" }, ico("ext"), "View website"),
        el("button", { type: "button", onclick: () => { const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: "application/json" })), download: "odisha-handloom-backup.json" }); a.click(); URL.revokeObjectURL(a.href); toast("Backup downloaded"); } }, ico("download"), "Download backup"),
        el("label", { class: "rel", style: "display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:8px;cursor:pointer;color:#b9b09d;font-weight:500" }, ico("upload"), "Restore backup",
          el("input", { type: "file", accept: "application/json", hidden: true, onchange: async e => {
            try {
              const data = JSON.parse(await e.target.files[0].text());
              if (!data.settings || !data.pages || !Array.isArray(data.products) || !Array.isArray(data.fibres)) throw new Error("This is not a website backup file.");
              D = data; save(); log("Restored a backup"); render(); toast("Backup restored to your draft");
            } catch (err) { toast(err.message, "bad"); }
            e.target.value = "";
          } }))));
    const top = el("header", { class: "top" },
      el("button", { class: "burger", type: "button", "aria-label": "Open menu", onclick: () => side.classList.add("on") }, ico("menu")),
      el("div", { class: "crumbs" }, el("small"), el("b")), el("span", { class: "spacer" }),
      el("button", { class: "search", type: "button", onclick: palette, "aria-label": "Search everything" }, ico("search"), "Search…", el("kbd", {}, "Ctrl K")),
      el("span", { id: "chip", class: "chip ok hide-s" }),
      el("button", { class: "btn ghost", id: "discard", type: "button", title: "Throw away unpublished changes", onclick: async () => {
        if (!(await confirmBox("Discard unpublished changes?", "Your draft will be thrown away and the live website content reloaded.", "Discard draft", true))) return;
        clearTimeout(timer); localStorage.removeItem("oh-draft"); localStorage.setItem("oh-base", JSON.stringify(published)); D = clone(published); log("Discarded the draft"); render(); toast("Draft discarded");
      } }, ico("undo"), el("span", {}, "Discard")),
      el("a", { class: "btn hide-s", href: "index.html?preview=1", target: "oh-preview", onclick: e => { if (!save()) e.preventDefault(); } }, ico("eye"), el("span", {}, "Preview")),
      el("button", { class: "btn primary", type: "button", onclick: openPublish }, ico("upload"), el("span", {}, "Publish")));
    drawerEl = el("aside", { class: "drawer", role: "dialog", "aria-modal": "true", "aria-hidden": "true", "aria-label": "Editor" });
    scrim = el("div", { class: "scrim", onclick: closeEditor });
    toastBox = el("div", { class: "toasts" });
    $("#app").replaceChildren(el("div", { class: "shell" }, side, el("div", { class: "work" }, top, el("main", { class: "page", id: "view" }))), scrim, drawerEl, toastBox);
    document.addEventListener("click", closePops);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && drawerCtx && !$("dialog[open]")) closeEditor();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (!$("dialog[open]")) palette(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (save()) toast("Draft saved"); }
    });
    window.addEventListener("hashchange", () => { if (drawerCtx) closeEditor(); route = location.hash.replace(/^#\//, "") || "overview"; render(); $("#view").scrollTop = 0; });
    window.addEventListener("beforeunload", e => { if (D && changes().n && !localStorage.getItem("oh-draft")) e.preventDefault(); });
  }

  fetch("content/site.json", { cache: "no-store" }).then(r => r.json()).then(data => {
    published = data;
    let draft = localStorage.getItem("oh-draft");
    const stale = !!draft && localStorage.getItem("oh-base") !== JSON.stringify(data);
    if (stale) {
      try { localStorage.setItem("oh-draft-old", draft); } catch { /* no room for a backup copy */ }
      localStorage.removeItem("oh-draft"); draft = null;
    }
    D = draft ? JSON.parse(draft) : clone(data);
    if (!draft) localStorage.setItem("oh-base", JSON.stringify(data));
    route = location.hash.replace(/^#\//, "") || "overview";
    buildShell(); render();
    if (stale) toast("The website was updated, so your older draft was set aside. You are now editing the live version.");
    else if (draft && changes().n) toast("Restored your unpublished draft.");
  }).catch(err => { $("#app").textContent = "Could not load the website content. " + err; });
})();
