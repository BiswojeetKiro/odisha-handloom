/* Content editor. Edits content/site.json, keeps a draft in this browser, publishes via the GitHub API. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };
  const clone = v => JSON.parse(JSON.stringify(v));
  const IMG_KEYS = ["image", "inset", "detail", "swatch", "living", "bedroom", "window", "dining", "lamp", "veranda"];
  const LONG = ["text", "story", "intro", "summary", "short", "footerNote"];
  const LABELS = { primaryLabel: "Main button text", primaryLink: "Main button link", secondaryLabel: "Second button text", secondaryLink: "Second button link", inset: "Small overlay photo", detail: "Close-up photo", swatch: "Round swatch photo", local: "Other name", short: "One-line description", image: "Photo", visible: "Show on website", linkLabel: "Link text", footerNote: "Footer note", hex: "Colour code" };
  const label = k => LABELS[k] || k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase());

  const SECTION = {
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
  const ITEM = {
    products: { id: "", category: "scarf", name: "New product", fibre: "tussar", image: "", detail: "", gallery: [], short: "", story: "", weave: "", colour: "" },
    fibres: { id: "", name: "New fibre", local: "", tagline: "", image: "", swatch: "", story: "", traits: [], uses: "", steps: [{ title: "", text: "" }] },
    images: { image: "", caption: "" }, gallery: "", items: { title: "", text: "" }, cards: clone(SECTION.cards.cards[0]),
    steps: { title: "", text: "", image: "", caption: "" }, looks: { name: "New weave", product: "", visible: true, swatch: "", views: { living: "", bedroom: "", window: "", dining: "", lamp: "", veranda: "" } },
    rooms: { key: "", name: "", text: "" }, words: "", bullets: "", traits: "", stages: "", colours: { name: "", hex: "#a9772f", meaning: "" }
  };
  const TABS = [
    ["Contact details", d => d, "settings", "Email used by the enquiry form, phone, WhatsApp and address. Leave a field empty to hide it."],
    ["Home page", d => d.pages.home, "sections", "Reorder, hide, edit or add sections."],
    ["Scarves page", d => d.pages, "scarves", "Heading area of the Scarves page."],
    ["Fabrics page", d => d.pages, "fabrics", "Heading area of the Fabrics page."],
    ["Craft page", d => d.pages.craft, "sections", "Sections of The Craft page."],
    ["About page", d => d.pages.about, "sections", "Sections of the About page."],
    ["Contact page", d => d.pages, "contact", "Heading area of the Contact page."],
    ["Room views", d => d, "studio", "The furnished rooms in “One fabric, many lives”. Rename, reorder, hide a weave, or upload your own photo for any room."],
    ["Products", d => d, "products", "Scarves and fabrics. Order here is the order on the site."],
    ["Fibres", d => d, "fibres", "The fibre stories shown under “Read more”."]
  ];

  let D, published, tab = 0;
  const open = new WeakSet();
  const state = msg => { $("#state").textContent = msg; };

  let timer;
  function changed() {
    state("Saving draft…");
    clearTimeout(timer);
    timer = setTimeout(save, 400);
  }
  function save() {
    clearTimeout(timer);
    try { localStorage.setItem("oh-draft", JSON.stringify(D)); state("Draft saved in this browser. Not yet published."); return true; }
    catch { state("Draft is too large to save here. Publish now, then add more photos."); return false; }
  }

  /* ---------- form builder ---------- */
  function shrink(file) {
    return new Promise((ok, bad) => {
      const img = new Image(), src = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = el("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(src); ok(c.toDataURL("image/jpeg", .82));
      };
      img.onerror = () => bad(new Error("This file is not a photo the browser can read."));
      img.src = src;
    });
  }
  function imageField(obj, key, name) {
    const val = obj[key] || "";
    const file = el("input", { type: "file", accept: "image/*", onchange: async () => {
      if (!file.files[0]) return;
      try { obj[key] = await shrink(file.files[0]); changed(); render(); } catch (e) { alert(e.message); }
    } });
    const path = el("input", { value: val.startsWith("data:") ? "" : val, placeholder: val.startsWith("data:") ? "New upload, saved when you publish" : "No photo", onchange: () => { obj[key] = path.value.trim(); changed(); render(); } });
    return el("div", { className: "img" },
      val ? el("img", { src: val, alt: "" }) : el("span", { className: "none", textContent: "No photo" }),
      el("div", { className: "ctl" }, el("label", { textContent: name + " (upload new)" }, file), el("label", { textContent: "or file path" }, path)));
  }
  function field(obj, key, parentKey) {
    const v = obj[key], name = typeof key === "number" ? `${label(parentKey).replace(/s$/, "")} ${key + 1}` : label(key);
    if (IMG_KEYS.includes(key) || parentKey === "gallery") return imageField(obj, key, name);
    if (Array.isArray(v)) return list(v, key, name);
    if (v && typeof v === "object") return el("fieldset", {}, el("legend", { textContent: name }), ...Object.keys(v).map(k => field(v, k, key)));
    if (typeof v === "boolean") {
      const c = el("input", { type: "checkbox", checked: v, onchange: () => { obj[key] = c.checked; changed(); } });
      return el("label", { className: "check" }, c, name);
    }
    if (key === "type") return el("p", { className: "hint", textContent: "Section type: " + v });
    let input;
    const choices = key === "category" ? [["", "All"], ["scarf", "Scarves"], ["fabric", "Fabrics"]] : key === "fibre" ? D.fibres.map(f => [f.id, f.name]) : null;
    if (choices) input = el("select", {}, ...choices.map(([value, textContent]) => el("option", { value, textContent })));
    else input = LONG.includes(key) ? el("textarea") : el("input", { type: typeof v === "number" ? "number" : key === "email" ? "email" : "text" });
    input.value = v ?? "";
    input.addEventListener("input", () => { obj[key] = typeof v === "number" ? Number(input.value) : input.value; changed(); });
    return el("label", { textContent: name }, input);
  }
  function tools(arr, i) {
    const btn = (textContent, title, fn, disabled) => el("button", { type: "button", textContent, title, disabled, onclick: e => { e.preventDefault(); if (fn() !== false) { changed(); render(); } } });
    const swap = j => [arr[i], arr[j]] = [arr[j], arr[i]];
    return [btn("↑", "Move up", () => { swap(i - 1); }, i === 0), btn("↓", "Move down", () => { swap(i + 1); }, i === arr.length - 1),
      btn("✕", "Remove", () => confirm("Remove this item?") ? void arr.splice(i, 1) : false)];
  }
  function card(arr, i, key) {
    const it = arr[i];
    const title = it.name || it.title || it.caption || it.type || "Item " + (i + 1);
    const d = el("details", { className: "item", open: open.has(it) },
      el("summary", {}, el("b", { textContent: (it.type ? it.type.toUpperCase() + " · " : "") + title + (it.visible === false ? " (hidden)" : "") }), ...tools(arr, i)),
      el("div", { className: "body" }, ...Object.keys(it).filter(k => k !== "id").map(k => field(it, k, key))));
    d.addEventListener("toggle", () => d.open ? open.add(it) : open.delete(it));
    return d;
  }
  function list(arr, key, name) {
    const box = el("fieldset", {}, el("legend", { textContent: name }));
    arr.forEach((it, i) => {
      if (it && typeof it === "object") box.append(card(arr, i, key));
      else box.append(el("div", {}, field(arr, i, key), el("div", { className: "add" }, ...tools(arr, i))));
    });
    const add = el("div", { className: "add" });
    if (key === "sections") {
      const sel = el("select", {}, ...Object.keys(SECTION).map(k => el("option", { value: k, textContent: label(k) })));
      add.append(sel, el("button", { type: "button", textContent: "+ Add section", onclick: () => { const s = clone(SECTION[sel.value]); arr.push(s); open.add(s); changed(); render(); } }));
    } else {
      add.append(el("button", { type: "button", textContent: "+ Add", onclick: () => {
        const tpl = ITEM[key] ?? "";
        const it = typeof tpl === "object" ? clone(tpl) : tpl;
        if (key === "products" || key === "fibres") it.id = key.slice(0, -1) + "-" + Date.now().toString(36);
        arr.push(it); if (typeof it === "object") open.add(it); changed(); render();
      } }));
    }
    box.append(add);
    return box;
  }

  function render() {
    const y = scrollY;
    $("#tabs").replaceChildren(...TABS.map((t, i) => {
      const b = el("button", { type: "button", textContent: t[0], onclick: () => { tab = i; render(); scrollTo(0, 0); } });
      if (i === tab) b.setAttribute("aria-current", "page");
      return b;
    }));
    const [title, get, key, hint] = TABS[tab], host = get(D), v = host[key];
    const body = Array.isArray(v) ? [list(v, key, title)] : Object.keys(v).filter(k => k !== "title" || key === "settings").map(k => field(v, k, key));
    $("#editor").replaceChildren(el("h1", { textContent: title }), el("p", { className: "hint", textContent: hint }), ...body);
    scrollTo(0, y);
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
  async function publish(cfg) {
    let n = 0;
    async function uploadPhotos(node) {
      for (const k of Object.keys(node)) {
        const v = node[k];
        if (typeof v === "string" && v.startsWith("data:image/")) {
          const path = `assets/img/uploads/${Date.now().toString(36)}-${++n}.jpg`;
          state(`Uploading photo ${n}…`);
          await api(cfg, path, { method: "PUT", body: JSON.stringify({ message: "Add photo from admin", content: v.split(",")[1], branch: cfg.branch }) });
          node[k] = path;
          save();
        } else if (v && typeof v === "object") await uploadPhotos(v);
      }
    }
    await uploadPhotos(D);
    state("Publishing…");
    const cur = await api(cfg, "content/site.json");
    await api(cfg, "content/site.json", { method: "PUT", body: JSON.stringify({ message: "Update website content from admin", content: b64(JSON.stringify(D, null, 2) + "\n"), sha: cur?.sha, branch: cfg.branch }) });
    published = clone(D);
    localStorage.removeItem("oh-draft");
    localStorage.removeItem("oh-base");
    state("Published. The live website updates in a minute or two.");
    render();
  }

  function guessRepo() {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    const saved = JSON.parse(localStorage.getItem("oh-repo") || "{}");
    return { owner: saved.owner || m?.[1] || "", repo: saved.repo || (m ? location.pathname.split("/")[1] : "") || "", branch: saved.branch || "main" };
  }
  $("#publish").onclick = () => {
    const f = $("#gh form"), g = guessRepo();
    f.owner.value = g.owner; f.repo.value = g.repo; f.branch.value = g.branch;
    f.token.value = sessionStorage.getItem("oh-token") || localStorage.getItem("oh-token") || "";
    f.remember.checked = !!localStorage.getItem("oh-token");
    $("#gh").returnValue = "";
    $("#gh").showModal();
  };
  $("#gh").addEventListener("close", async () => {
    if ($("#gh").returnValue !== "go") return;
    const f = $("#gh form");
    const cfg = { owner: f.owner.value.trim(), repo: f.repo.value.trim(), branch: f.branch.value.trim(), token: f.token.value.trim() };
    localStorage.setItem("oh-repo", JSON.stringify({ owner: cfg.owner, repo: cfg.repo, branch: cfg.branch }));
    sessionStorage.setItem("oh-token", cfg.token);
    f.remember.checked ? localStorage.setItem("oh-token", cfg.token) : localStorage.removeItem("oh-token");
    $("#publish").disabled = true;
    try { await publish(cfg); }
    catch (e) { state("Not published: " + e.message); alert("Not published.\n" + e.message + "\nYour draft is safe in this browser."); }
    finally { $("#publish").disabled = false; }
  });

  $("#preview").onclick = () => { if (save()) window.open("index.html?preview=1", "oh-preview"); };
  $("#export").onclick = () => {
    const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: "application/json" })), download: "odisha-handloom-backup.json" });
    a.click(); URL.revokeObjectURL(a.href);
  };
  $("#import").onchange = async e => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!data.settings || !data.pages || !Array.isArray(data.products) || !Array.isArray(data.fibres)) throw new Error("This is not a website backup file.");
      D = data; save(); render();
    } catch (err) { alert(err.message); }
    e.target.value = "";
  };
  $("#discard").onclick = () => {
    if (!confirm("Throw away unpublished changes and reload the published website content?")) return;
    clearTimeout(timer); localStorage.removeItem("oh-draft"); localStorage.removeItem("oh-base"); D = clone(published); render(); state("Draft discarded.");
  };

  fetch("content/site.json", { cache: "no-store" }).then(r => r.json()).then(data => {
    published = data;
    const draft = localStorage.getItem("oh-draft");
    const base = localStorage.getItem("oh-base");
    D = draft ? JSON.parse(draft) : clone(data);
    if (!draft) localStorage.setItem("oh-base", JSON.stringify(data));
    state(!draft ? "Showing the published website." : base && base !== JSON.stringify(data) ? "You have a draft, but the live site changed since you started it. Use More → Discard to reload." : "Restored your unpublished draft.");
    render();
  }).catch(() => { $("#editor").textContent = "Could not load the website content."; });
})();
