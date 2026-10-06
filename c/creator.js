// Renders a creator partner page from ./creator.json (the folder the page lives in).
// Text fields in the JSON may be a plain string or { "en": "...", "de": "..." }.
(function () {
  const APP_ID = "6740248018";

  const UI = {
    en: {
      partner: "ReciPics partner",
      offerDoodle: "for {name}'s community",
      redeem: "Get it in the App Store",
      fine: "Code {code} · for new subscribers · redeemed in the App Store, then ReciPics installs.",
      recipesTitle: "{name}'s recipes",
      recipesSub: "Tap a recipe to open it in ReciPics: ingredients, steps and your shopping list, ready to cook.",
      open: "Open in ReciPics",
      noApp: "Get ReciPics first with the orange button, then tap the recipe again.",
      desktop: "Open this page on your iPhone to add the recipe to ReciPics.",
      disclosure: "{name} is a ReciPics partner and receives a share of subscriptions made with this code. Recipes © {name}, shown with permission.",
      privacy: "Privacy", terms: "Terms",
      demo: "Demo page with a placeholder creator. Not a real offer.",
      missing: "This creator page doesn't exist.",
      other: "Deutsch",
    },
    de: {
      partner: "ReciPics-Partner",
      offerDoodle: "für die Community von {name}",
      redeem: "Im App Store einlösen",
      fine: "Code {code} · für Neuabonnenten · wird im App Store eingelöst, danach wird ReciPics installiert.",
      recipesTitle: "Rezepte von {name}",
      recipesSub: "Tippe auf ein Rezept, um es in ReciPics zu öffnen: Zutaten, Schritte und deine Einkaufsliste, bereit zum Kochen.",
      open: "In ReciPics öffnen",
      noApp: "Hol dir zuerst ReciPics über den orangen Button und tippe dann erneut auf das Rezept.",
      desktop: "Öffne diese Seite auf deinem iPhone, um das Rezept zu ReciPics hinzuzufügen.",
      disclosure: "{name} ist ReciPics-Partner und erhält einen Anteil an Abos, die mit diesem Code abgeschlossen werden. Rezepte © {name}, mit Erlaubnis gezeigt.",
      privacy: "Datenschutz", terms: "AGB",
      demo: "Demoseite mit Platzhalter-Creator. Kein echtes Angebot.",
      missing: "Diese Creator-Seite gibt es nicht.",
      other: "English",
    },
  };

  const params = new URLSearchParams(location.search);
  const lang = (params.get("lang") || navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
  const t = (key, vars = {}) => UI[lang][key].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  const pick = (v) => (v && typeof v === "object" ? v[lang] || v.en || "" : v || "");
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else n.setAttribute(k, v);
    }
    for (const kid of kids) if (kid) n.append(kid);
    return n;
  };
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const note = el("div", { class: "note", role: "status" });
  let noteTimer;
  function showNote(text) {
    note.textContent = text;
    note.classList.add("show");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => note.classList.remove("show"), 5000);
  }

  // The custom scheme opens the app's existing URL import (recipics://import?url=…).
  // If the page is still visible shortly after, the app isn't installed.
  function openInApp(sourceURL) {
    if (!isIOS) { showNote(t("desktop")); return; }
    let left = false;
    const onHide = () => { left = true; };
    document.addEventListener("visibilitychange", onHide, { once: true });
    location.href = "recipics://import?url=" + encodeURIComponent(sourceURL);
    setTimeout(() => {
      document.removeEventListener("visibilitychange", onHide);
      if (!left && document.visibilityState === "visible") showNote(t("noApp"));
    }, 1600);
  }

  function render(c) {
    const name = pick(c.name);
    const code = String(c.code || "").toUpperCase();
    document.title = `${name} × ReciPics`;
    document.documentElement.lang = lang;

    const root = document.getElementById("app");
    const otherLang = lang === "de" ? "en" : "de";

    root.append(
      el("div", { class: "topbar" },
        el("a", { class: "brand", href: "../../" },
          el("img", { src: "../../resources/appIcon.png", alt: "" }), el("span", { text: "ReciPics" })),
        el("a", { class: "lang", href: `?lang=${otherLang}`, text: t("other") })),
    );
    if (c.demo) root.append(el("div", { class: "demo-flag", text: t("demo") }));

    const links = el("div", { class: "links" });
    for (const l of c.links || []) {
      links.append(el("a", { href: l.url, target: "_blank", rel: "noopener", text: pick(l.label) }));
    }
    root.append(el("section", { class: "creator" },
      el("img", { class: "avatar", src: c.avatar, alt: name, width: "96", height: "96" }),
      el("div", {},
        el("span", { class: "badge", text: t("partner") }),
        el("h1", { text: name }),
        c.handle ? el("div", { class: "handle", text: c.handle }) : null),
      c.bio ? el("p", { class: "bio", text: pick(c.bio) }) : null,
      (c.links || []).length ? links : null));

    const fine = el("p", { class: "fine" });
    fine.textContent = t("fine", { code });
    root.append(el("section", { class: "offer" },
      el("div", { class: "doodle", text: t("offerDoodle", { name }) }),
      el("h2", { text: pick(c.offer) }),
      el("a", { class: "cta", href: `https://apps.apple.com/redeem?ctx=offercodes&id=${APP_ID}&code=${encodeURIComponent(code)}`, text: t("redeem") }),
      fine));

    root.append(el("h2", { class: "section-title", text: t("recipesTitle", { name }) }),
      el("p", { class: "section-sub", text: t("recipesSub") }));
    const grid = el("div", { class: "recipes" });
    for (const r of c.recipes || []) {
      const btn = el("button", { class: "open", type: "button", text: t("open") });
      btn.addEventListener("click", () => openInApp(r.source));
      grid.append(el("article", { class: "recipe" },
        el("img", { src: r.image, alt: pick(r.title), loading: "lazy", width: "400", height: "300" }),
        el("div", { class: "body" },
          el("h3", { text: pick(r.title) }),
          r.time ? el("div", { class: "meta", text: pick(r.time) }) : null,
          btn)));
    }
    root.append(grid);

    root.append(el("footer", { class: "disclosure" },
      el("div", { text: t("disclosure", { name }) }),
      el("div", {}, el("a", { href: "../../privacy-page.html", text: t("privacy") }), " · ",
        el("a", { href: "../../terms-page.html", text: t("terms") }))));
    root.append(note);
  }

  fetch("creator.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(() => {
      document.getElementById("app").append(el("p", { class: "error", text: t("missing") }));
    });
})();
