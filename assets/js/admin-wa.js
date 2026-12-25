/* WhatsApp page of the admin: connection tab and customer list (CRM).
   The API key and the customers stay in this browser only. They are never part of
   site.json, because that file is public. */
window.WhatsAppPage = (() => {
  "use strict";

  const STAGES = ["New", "Contacted", "Sample sent", "Ordered"];
  const COLUMNS = ["name", "phone", "country", "interest", "stage", "notes"];
  const DEFAULT_URL = "https://www.autometick.com";

  const read = (key, empty) => { try { return JSON.parse(localStorage.getItem(key)) || empty; } catch { return empty; } };
  const cfg = () => read("oh-wa", {});
  const saveCfg = c => localStorage.setItem("oh-wa", JSON.stringify(c));
  const people = () => read("oh-crm", []);
  const savePeople = list => localStorage.setItem("oh-crm", JSON.stringify(list));

  let tab = "connect", query = "", stageFilter = "", templates = null;
  const picked = new Set();

  // digits with country code; a bare 10 digit number is taken as Indian
  function cleanPhone(value) {
    const raw = String(value || "").trim(), digits = raw.replace(/\D/g, "").replace(/^00/, "");
    if (!raw.startsWith("+") && digits.length === 10) return "91" + digits;
    return digits.length >= 8 && digits.length <= 15 ? digits : "";
  }

  // the bare domain redirects, and a browser will not follow a redirect on a cross-site check
  const cleanUrl = value => (String(value || "").trim() || DEFAULT_URL).replace(/\/+$/, "").replace(/\/api\/platform(\/.*)?$/, "").replace("//autometick.com", "//www.autometick.com");

  async function call(c, path, options = {}) {
    let r;
    try {
      r = await fetch(`${c.url}/api/platform/${path}`, { ...options, headers: { "x-api-key": c.key, ...(options.body ? { "Content-Type": "application/json" } : {}) } });
    } catch {
      throw new Error("blocked");
    }
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 || r.status === 403) throw new Error("The API key was not accepted.");
    if (!r.ok) throw new Error(data.error || `The server replied ${r.status}.`);
    return data;
  }

  function view(ui) {
    const { el, head } = ui;
    const tabs = el("div", { class: "tabs", role: "tablist" }, [["connect", "WhatsApp"], ["crm", `Customers (${people().length})`]].map(([id, text]) =>
      el("button", { type: "button", role: "tab", "aria-selected": String(tab === id), onclick: () => { tab = id; ui.rerender(); } }, text)));
    return [head("WhatsApp CRM", "Connect your number and keep track of the people who enquire."), tabs, ...(tab === "connect" ? connectTab(ui) : crmTab(ui))];
  }

  /* ---------- tab 1: connect ---------- */
  function connectTab(ui) {
    const { el, ico, field, toast, confirmBox } = ui;
    const c = cfg();

    const number = el("input", { class: "in", type: "tel", value: c.number ? "+" + c.number : "", placeholder: "+91 98765 43210" });
    const numberCard = el("section", { class: "card" },
      el("header", { class: "wa-head" }, el("div", {}, el("h2", {}, "Your WhatsApp number"), el("p", {}, "Chat with customers from your own WhatsApp. Works today, no API needed."))),
      el("div", { class: "pad f" },
        field("Business number", number, "With country code."),
        el("div", { class: "in-row wrap" },
          el("button", { class: "btn dark", type: "button", onclick: () => {
            const n = cleanPhone(number.value);
            if (!n) return toast("Enter a full phone number with country code.", "bad");
            saveCfg({ ...cfg(), number: n }); toast("Number saved"); ui.rerender();
          } }, ico("check"), "Save number"),
          el("a", { class: "btn", href: "https://web.whatsapp.com", target: "_blank", rel: "noopener" }, ico("ext"), "Open WhatsApp Web"))));

    const url = el("input", { class: "in", type: "url", value: c.url || DEFAULT_URL });
    const key = el("input", { class: "in", type: "password", value: c.key || "", placeholder: "Paste the key from Autometick", autocomplete: "off" });
    const status = el("div", { class: "wa-status", role: "status" });
    const show = (kind, text) => { status.className = "wa-status " + kind; status.textContent = text; };
    if (c.connectedAt) show("ok", `Connected. ${c.templateCount} message template${c.templateCount === 1 ? "" : "s"} found.`);
    else show("", "Not connected yet.");

    const connect = el("button", { class: "btn primary", type: "button", onclick: async () => {
      const next = { ...cfg(), url: cleanUrl(url.value), key: key.value.trim() };
      delete next.connectedAt;
      if (!next.url.startsWith("https://")) return show("bad", "The address must start with https://");
      if (!next.key) return show("bad", "Paste your API key first.");
      saveCfg(next); templates = null; connect.disabled = true; show("", "Testing the connection…");
      try {
        const data = await call(next, "templates");
        templates = data.templates || [];
        saveCfg({ ...next, connectedAt: Date.now(), templateCount: templates.length });
        toast("WhatsApp API connected"); ui.rerender();
      } catch (err) {
        show("bad", err.message === "blocked"
          ? `The browser could not reach ${next.url}. Either the address is wrong, or Autometick does not yet allow calls from ${location.origin}. Your key is saved; press Connect again once that is allowed.`
          : err.message);
      }
      connect.disabled = false;
    } }, ico("check"), "Connect");

    const apiCard = el("section", { class: "card" },
      el("header", { class: "wa-head" }, el("div", {}, el("h2", {}, "Automatic messages (Autometick API)"), el("p", {}, "Send approved WhatsApp templates to your customers from this page."))),
      el("div", { class: "pad f" },
        el("ol", { class: "wa-steps" },
          el("li", {}, "Open Autometick, sign in and connect your WhatsApp Business number there."),
          el("li", {}, "In its Platform API settings, create an API key and copy it."),
          el("li", {}, "Paste it below and press Connect.")),
        el("a", { class: "btn", href: DEFAULT_URL, target: "_blank", rel: "noopener" }, ico("ext"), "Open Autometick"),
        field("Autometick address", url),
        field("API key", key, "Kept in this browser only. It is never published with the website. Do not save it on a shared computer."),
        status,
        el("div", { class: "in-row wrap" }, connect,
          c.key ? el("button", { class: "btn danger", type: "button", onclick: async () => {
            if (!(await confirmBox("Disconnect the API?", "The saved key is removed from this browser.", "Disconnect", true))) return;
            const { number: kept } = cfg(); saveCfg({ number: kept }); templates = null; ui.rerender();
          } }, "Disconnect") : null)));

    return [el("div", { class: "wa-grid" }, numberCard, apiCard)];
  }

  /* ---------- tab 2: customers ---------- */
  function crmTab(ui) {
    const { el, ico, toast, confirmBox } = ui;
    const list = people(), c = cfg();
    const body = el("tbody");
    const sendBtn = el("button", { class: "btn dark", type: "button", onclick: () => sendTemplate(ui) }, ico("upload"), "Send template");
    const count = el("span", { class: "count" });

    const shown = () => list.filter(p => (!stageFilter || p.stage === stageFilter) && (!query || COLUMNS.map(k => p[k] || "").join(" ").toLowerCase().includes(query.toLowerCase())));
    const paintSend = () => { sendBtn.disabled = !c.connectedAt || !picked.size; sendBtn.title = c.connectedAt ? "Tick customers first" : "Connect the API on the WhatsApp tab first"; };
    const paint = () => {
      const rows = shown();
      count.textContent = `${rows.length} of ${list.length}`;
      body.replaceChildren(...rows.map(p => {
        const tick = el("input", { type: "checkbox", checked: picked.has(p.phone), "aria-label": "Select " + p.name, onclick: e => e.stopPropagation(), onchange: () => { tick.checked ? picked.add(p.phone) : picked.delete(p.phone); paintSend(); } });
        const stage = el("select", { class: "in sm", "aria-label": "Stage", onclick: e => e.stopPropagation(), onchange: () => { p.stage = stage.value; savePeople(list); } }, STAGES.map(s => el("option", { value: s }, s)));
        stage.value = STAGES.includes(p.stage) ? p.stage : STAGES[0];
        return el("tr", { onclick: () => edit(ui, p) },
          el("td", { class: "end", onclick: e => e.stopPropagation() }, tick),
          el("td", {}, el("div", { class: "who" }, el("div", {}, el("b", {}, p.name), el("small", {}, p.notes || "")))),
          el("td", {}, "+" + p.phone, el("br"), el("small", {}, p.country || "")),
          el("td", {}, p.interest || ""),
          el("td", {}, stage),
          el("td", { class: "end", onclick: e => e.stopPropagation() },
            el("a", { class: "btn sm", href: `https://wa.me/${p.phone}`, target: "_blank", rel: "noopener" }, "Chat"),
            el("button", { class: "icon-btn", type: "button", "aria-label": "Delete " + p.name, onclick: async () => {
              if (!(await confirmBox("Delete this customer?", `${p.name} will be removed from this browser's list.`, "Delete", true))) return;
              savePeople(people().filter(x => x.phone !== p.phone)); picked.delete(p.phone); ui.rerender();
            } }, ico("trash"))));
      }));
      paintSend();
    };

    const search = el("input", { type: "search", value: query, placeholder: "Search name, phone, country…", "aria-label": "Search customers", oninput: () => { query = search.value; paint(); } });
    const filter = el("select", { "aria-label": "Filter by stage", onchange: () => { stageFilter = filter.value; paint(); } }, el("option", { value: "" }, "All stages"), STAGES.map(s => el("option", { value: s }, s)));
    filter.value = stageFilter;
    const file = el("input", { type: "file", accept: ".csv,text/csv", hidden: true, onchange: async () => {
      if (!file.files[0]) return;
      const added = importCsv(await file.files[0].text());
      toast(added < 0 ? "The file needs a header row with name and phone columns." : `${added} customer${added === 1 ? "" : "s"} added`, added < 0 ? "bad" : "ok");
      ui.rerender();
    } });

    const card = el("section", { class: "card" },
      el("div", { class: "bar" }, el("div", { class: "field" }, ico("search"), search), filter, count,
        el("button", { class: "btn", type: "button", onclick: () => file.click() }, ico("upload"), "Import CSV"), file,
        el("button", { class: "btn", type: "button", disabled: !list.length, onclick: exportCsv }, ico("download"), "Export CSV"),
        sendBtn,
        el("button", { class: "btn primary", type: "button", onclick: () => edit(ui) }, ico("plus"), "Add customer")),
      list.length
        ? el("div", { class: "scroll-x" }, el("table", { class: "t" }, el("thead", {}, el("tr", {}, ["", "Customer", "Phone", "Interested in", "Stage", ""].map(h => el("th", {}, h)))), body))
        : el("div", { class: "empty" }, el("b", {}, "No customers yet"), "Add one, or import a CSV with name and phone columns."));
    paint();
    return [card, el("p", { class: "hint" }, "This list is saved in this browser only, so customer numbers never appear on the public website. Use Export CSV to back it up.")];
  }

  function edit(ui, person) {
    const { el, field, modal, toast } = ui;
    modal("", (d, close) => {
      const input = (key, props = {}) => el("input", { class: "in", value: person?.[key] || "", ...props });
      const name = input("name"), phone = input("phone", { type: "tel", value: person ? "+" + person.phone : "", placeholder: "+91 98765 43210" });
      const country = input("country"), interest = input("interest", { placeholder: "Eri stoles, fabric by the metre…" });
      const notes = el("textarea", { class: "in", value: person?.notes || "" });
      const stage = el("select", { class: "in" }, STAGES.map(s => el("option", { value: s }, s)));
      stage.value = person?.stage || STAGES[0];
      d.append(el("header", {}, el("div", {}, el("h2", {}, person ? "Edit customer" : "Add customer"))),
        el("div", { class: "pad f modal-body" }, field("Name", name), field("WhatsApp number", phone, "With country code."), field("Country", country), field("Interested in", interest), field("Stage", stage), field("Notes", notes)),
        el("footer", {}, el("button", { class: "btn", type: "button", onclick: close }, "Cancel"),
          el("button", { class: "btn dark", type: "button", onclick: () => {
            const number = cleanPhone(phone.value), list = people();
            if (!name.value.trim() || !number) return toast("Enter a name and a full phone number.", "bad");
            if (list.some(x => x.phone === number && x.phone !== person?.phone)) return toast("That number is already in the list.", "bad");
            const next = { name: name.value.trim(), phone: number, country: country.value.trim(), interest: interest.value.trim(), stage: stage.value, notes: notes.value.trim() };
            const at = person ? list.findIndex(x => x.phone === person.phone) : -1;
            at >= 0 ? (list[at] = next) : list.unshift(next);
            if (person) picked.delete(person.phone);
            savePeople(list); close(); ui.rerender();
          } }, "Save")));
    });
  }

  function parseCsv(text) {
    const rows = [[]];
    let cell = "", quoted = false;
    const src = text.replace(/^﻿/, "");
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch !== '"') cell += ch;
        else if (src[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { rows.at(-1).push(cell); cell = ""; }
      else if (ch === "\n") { rows.at(-1).push(cell); cell = ""; rows.push([]); }
      else if (ch !== "\r") cell += ch;
    }
    rows.at(-1).push(cell);
    return rows.filter(r => r.some(v => v.trim()));
  }

  function importCsv(text) {
    const [header = [], ...rows] = parseCsv(text);
    const at = COLUMNS.map(k => header.findIndex(h => h.trim().toLowerCase() === k));
    if (at[0] < 0 || at[1] < 0) return -1;
    const list = people();
    let added = 0;
    for (const row of rows) {
      const p = Object.fromEntries(COLUMNS.map((k, i) => [k, at[i] < 0 ? "" : (row[at[i]] || "").trim()]));
      p.phone = cleanPhone(p.phone);
      p.stage = STAGES.find(s => s.toLowerCase() === p.stage.toLowerCase()) || STAGES[0];
      if (!p.name || !p.phone || list.some(x => x.phone === p.phone)) continue;
      list.push(p); added++;
    }
    savePeople(list);
    return added;
  }

  // a leading = + - @ would run as a formula when the file is opened in a spreadsheet
  const csvCell = v => { const s = String(v || ""); return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };

  function exportCsv() {
    const csv = [COLUMNS.join(","), ...people().map(p => COLUMNS.map(k => csvCell(p[k])).join(","))].join("\r\n");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })), download: "odisha-handloom-customers.csv" });
    a.click(); URL.revokeObjectURL(a.href);
  }

  async function sendTemplate(ui) {
    const { el, field, modal, toast } = ui;
    const c = cfg(), to = people().filter(p => picked.has(p.phone));
    try { templates = templates || (await call(c, "templates")).templates || []; }
    catch (err) { return toast(err.message === "blocked" ? "Could not reach Autometick." : err.message, "bad"); }
    if (!templates.length) return toast("No message templates found. Create and get one approved in Autometick first.", "bad");
    modal("", (d, close) => {
      const pick = el("select", { class: "in" }, templates.map(t => el("option", { value: t.meta_template_name }, t.name || t.meta_template_name)));
      const language = el("input", { class: "in", value: "en" });
      const progress = el("div", { class: "wa-status", role: "status" }, "WhatsApp may charge for each message. Send only to people who agreed to hear from you.");
      const go = el("button", { class: "btn primary", type: "button", onclick: async () => {
        go.disabled = true;
        let sent = 0;
        const failed = [];
        for (const p of to) {
          if (!d.isConnected) return; // closing the box stops the sending
          progress.textContent = `Sending ${sent + failed.length + 1} of ${to.length}…`;
          try {
            const data = await call(c, "broadcast", { method: "POST", body: JSON.stringify({ phone: p.phone, template_name: pick.value, language_code: language.value.trim() || "en", variables: { customer_name: p.name } }) });
            if (data.success) sent++; else failed.push(`${p.name}: ${data.error || "not sent"}`);
          } catch (err) { failed.push(`${p.name}: ${err.message === "blocked" ? "no connection" : err.message}`); }
        }
        progress.className = "wa-status " + (failed.length ? "bad" : "ok");
        progress.textContent = `${sent} sent, ${failed.length} failed. ${failed.slice(0, 5).join("; ")}`;
        go.remove();
      } }, `Send to ${to.length}`);
      d.append(el("header", {}, el("div", {}, el("h2", {}, "Send a WhatsApp template"), el("p", {}, `${to.length} selected: ${to.slice(0, 3).map(p => p.name).join(", ")}${to.length > 3 ? "…" : ""}`))),
        el("div", { class: "pad f modal-body" }, field("Template", pick), field("Language code", language), progress),
        el("footer", {}, el("button", { class: "btn", type: "button", onclick: close }, "Close"), go));
    });
  }

  return { view };
})();
