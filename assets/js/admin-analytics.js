/* Analytics page of the admin. Visits are counted by Google Analytics; the report is a
   Looker Studio report shown inside this page. The report link stays in this browser only. */
window.AnalyticsPage = (() => {
  "use strict";

  // accepts the embed link or the whole <iframe> code that Looker Studio gives
  const embedUrl = value => {
    const text = String(value || "").trim(), src = (text.match(/src="([^"]+)"/) || [])[1] || text;
    return /^https:\/\/(lookerstudio|datastudio)\.google\.com\/embed\/[\w\-/?=&%.]+$/.test(src) ? src : "";
  };

  function view(ui) {
    const { el, ico, head, field, toast, settings, changed, rerender } = ui;
    const report = embedUrl(localStorage.getItem("oh-report"));

    const id = el("input", { class: "in", value: settings.gaId || "", placeholder: "G-XXXXXXXXXX", spellcheck: false });
    const link = el("textarea", { class: "in", value: report, placeholder: "https://lookerstudio.google.com/embed/reporting/…" });

    const step = (title, lines) => el("li", {}, el("b", {}, title), el("span", {}, lines));
    const setup = el("details", { class: "card an-setup", open: !report },
      el("summary", {}, ico("gear"), "Setup", el("small", {}, settings.gaId ? (report ? "Tracking ID and report saved" : "Tracking ID saved, add your report") : "Not switched on yet")),
      el("div", { class: "pad f" },
        el("ol", { class: "wa-steps" },
          step("Create the counter. ", "In Google Analytics, create a property for this website, add a Web data stream and copy its Measurement ID."),
          step("Switch it on. ", "Paste the ID below, press Save, then press Publish at the top."),
          step("Make the report. ", "In Looker Studio, create a report from your Google Analytics property. Add Active users, User engagement (total time spent), a map by Country, a table with Country, Region and City, and a Date range control starting from today's date so it shows all time by default."),
          step("Show it here. ", "In the report choose File, Embed report, Enable embedding, copy the link and paste it below.")),
        el("div", { class: "in-row wrap" },
          el("a", { class: "btn", href: "https://analytics.google.com", target: "_blank", rel: "noopener" }, ico("ext"), "Google Analytics"),
          el("a", { class: "btn", href: "https://lookerstudio.google.com", target: "_blank", rel: "noopener" }, ico("ext"), "Looker Studio")),
        field("Measurement ID", id, "Goes on the public website after you publish."),
        field("Report embed link", link, "Kept in this browser only. Leave the report private and stay signed in to Google to see it."),
        el("div", { class: "in-row wrap" }, el("button", { class: "btn dark", type: "button", onclick: () => {
          const gaId = id.value.trim().toUpperCase(), url = embedUrl(link.value);
          if (gaId && !/^G-[A-Z0-9]{4,}$/.test(gaId)) return toast("A Measurement ID looks like G-XXXXXXXXXX.", "bad");
          if (link.value.trim() && !url) return toast("Paste the embed link from File, Embed report.", "bad");
          url ? localStorage.setItem("oh-report", url) : localStorage.removeItem("oh-report");
          if ((settings.gaId || "") !== gaId) { settings.gaId = gaId; changed(); toast("Saved. Press Publish to put the ID on the website."); }
          else toast("Saved");
          rerender();
        } }, ico("check"), "Save"))));

    const frame = report
      ? el("section", { class: "card an-report" }, el("iframe", { src: report, title: "Website visitors", allowFullscreen: true, sandbox: "allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms" }))
      : el("section", { class: "card" }, el("div", { class: "empty" }, el("b", {}, "No report yet"), "Visitors by country, state and city, and the total time spent, appear here once the setup above is done."));

    return [head("Analytics", "Who visits the website and how long they stay. Pick the period with the date control inside the report."), setup, frame];
  }

  return { view };
})();
