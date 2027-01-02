/* Hinoki Izakaya & Sake Bar (demo) — one long page with its own behaviour:
   curtain-wipe hero, menu board with a cursor-following photo, ticket-stub events,
   drifting photo strips and a four-step booking ticket. Content comes from the shared Supabase project. */
(() => {
  const CFG = window.SOLA_CONFIG || {};
  const LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  const API = LIVE ? CFG.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" : "";
  const SITE = String(CFG.SITE || "hinoki");
  const HEAD = LIVE ? { apikey: CFG.SUPABASE_ANON_KEY } : {};
  if (LIVE && /^eyJ/.test(CFG.SUPABASE_ANON_KEY)) HEAD.Authorization = "Bearer " + CFG.SUPABASE_ANON_KEY;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (p) => (p === null || p === undefined || p === "" ? "" : "$" + (Number(p) % 1 ? Number(p).toFixed(2) : Number(p)));
  const lines = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const paras = (s) => String(s || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const safe = (u) => { u = String(u || "").trim(); return /^(https?:|mailto:|tel:|#|\/)/i.test(u) ? u : ""; };
  const isoDate = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  /* ---------------- data ---------------- */
  async function get(path) { const r = await fetch(API + path, { headers: HEAD }); if (!r.ok) throw new Error(await r.text()); return r.json(); }
  async function post(table, row) {
    const r = await fetch(API + table, { method: "POST", headers: { ...HEAD, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
    if (!r.ok && r.status !== 409) throw new Error(await r.text());
  }
  function defaults() {
    const D = window.SOLA_DEFAULT;
    const cats = D.categories.map((c, i) => ({ id: i + 1, ...c }));
    const items = D.items.map((it, i) => ({ id: i + 1, category_id: cats.find((c) => c.key === it.cat).id, available: true, image_url: "", tags: [], ...it }));
    return { settings: D.settings, slides: D.slides, cats, items, events: D.events, gallery: D.gallery, team: D.team || [], reviews: (D.reviews || []).filter((r) => r.approved) };
  }
  async function load() {
    const D = window.SOLA_DEFAULT, base = defaults();
    if (!LIVE) return base;
    const soft = (p, fb) => p.catch((e) => { console.warn("Using sample content for one section:", e); return fb; });
    try {
      const [st, slides, cats, items, events, gallery, team, reviews] = await Promise.all([
        get(`settings?site=eq.${SITE}&select=data`),
        get(`slides?site=eq.${SITE}&active=eq.true&order=sort.asc,id.asc`),
        get(`menu_categories?site=eq.${SITE}&active=eq.true&order=sort.asc,id.asc`),
        get(`menu_items?site=eq.${SITE}&order=sort.asc,id.asc`),
        get(`events?site=eq.${SITE}&active=eq.true&order=event_date.asc.nullslast,id.asc`),
        get(`gallery?site=eq.${SITE}&order=sort.asc,id.asc`),
        soft(get(`team_members?site=eq.${SITE}&active=eq.true&order=sort.asc,id.asc`), base.team),
        soft(get(`reviews?site=eq.${SITE}&approved=eq.true&order=created_at.desc&limit=24`), base.reviews)
      ]);
      return { settings: { ...D.settings, ...(st[0]?.data || {}) }, slides, cats, items, events, gallery, team, reviews };
    } catch (e) { console.warn("Could not load from Supabase, showing default content.", e); return base; }
  }

  /* ---------------- helpers: hours, calendar ---------------- */
  function closedDays(hours) {
    const set = new Set(), idx = (w) => DAYS.findIndex((d) => d.slice(0, 3).toLowerCase() === String(w).slice(0, 3).toLowerCase());
    lines(hours).forEach((l) => {
      const m = l.match(/^([A-Za-z]+)\s*(?:[–—-]|to)?\s*([A-Za-z]+)?\s*:\s*(.*)$/);
      if (!m || !/closed/i.test(m[3])) return;
      const a = idx(m[1]), b = m[2] ? idx(m[2]) : a; if (a < 0 || b < 0) return;
      for (let x = a; ; x = (x + 1) % 7) { set.add(x); if (x === b) break; }
    });
    return set;
  }
  function slotList(hours) {
    const m = String(hours).match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[–—-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
    const to24 = (h, mi, ap) => (+h % 12) + (/pm/i.test(ap) ? 12 : 0) + (+(mi || 0)) / 60;
    let a = 17, b = 22; if (m) { a = to24(m[1], m[2], m[3]); b = to24(m[4], m[5], m[6]); if (b <= a) b += 24; }
    const out = []; for (let t = a; t <= b - 1 + 1e-9; t += 0.5) { const h = Math.floor(t) % 24, mi = t % 1 ? "30" : "00", h12 = h % 12 || 12; out.push(`${h12}:${mi} ${h >= 12 ? "PM" : "AM"}`); }
    return out.length ? out : ["7:00 PM"];
  }
  const slotMinutes = (s) => { const m = s.match(/(\d+):(\d+)\s*(AM|PM)/i); return m ? ((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : 0; };
  const niceDate = (iso) => { const d = new Date(iso + "T00:00"); return DAYS[d.getDay()].slice(0, 3) + ", " + MONTHS[d.getMonth()] + " " + d.getDate(); };
  function download(name, text) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const ics = (title, body, startDate, time, where) => {
    const ymd = startDate.replace(/-/g, "");
    let s = "DTSTART;VALUE=DATE:" + ymd + "\r\nDTEND;VALUE=DATE:" + isoDate(new Date(new Date(startDate + "T00:00").getTime() + 864e5)).replace(/-/g, "");
    if (time) { const mins = slotMinutes(time), hh = String(Math.floor(mins / 60)).padStart(2, "0"), mm = String(mins % 60).padStart(2, "0"), e = mins + 120, eh = String(Math.floor(e / 60) % 24).padStart(2, "0");
      s = "DTSTART:" + ymd + "T" + hh + mm + "00\r\nDTEND:" + ymd + "T" + eh + mm + "00"; }
    const fold = (t) => String(t).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hinoki//EN", "BEGIN:VEVENT", "UID:" + Date.now() + "@hinoki", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), s, "SUMMARY:" + fold(title), "DESCRIPTION:" + fold(body), "LOCATION:" + fold(where || ""), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  };

  let DATA, S;

  /* ---------------- hero: curtain wipe ---------------- */
  function hero() {
    const slides = (DATA.slides || []).filter((s) => s.title || s.image_url);
    const list = slides.length ? slides : window.SOLA_DEFAULT.slides;
    $("#heroK").textContent = S.tagline || "";
    $("#layers").innerHTML = list.map((s, i) => `<div class="layer${i === 0 ? " on first" : ""}${s.image_url ? "" : " empty"}" data-i="${i}">${s.image_url ? `<img src="${esc(s.image_url)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>` : ""}</div>`).join("");
    $$("#layers img").forEach((im) => im.addEventListener("error", () => { im.remove(); }));
    $("#ticks").innerHTML = list.length > 1 ? list.map((s, i) => `<button type="button" role="tab" aria-label="Slide ${i + 1}" aria-selected="${i === 0}" data-i="${i}"><i></i></button>`).join("") : "";
    let cur = -1, timer = null;
    const words = (t) => String(t).split(/\s+/).filter(Boolean).map((w, k) => `<span class="ln"><span style="animation-delay:${(k * 0.06).toFixed(2)}s">${esc(w)}</span></span>`).join(" ");
    function show(i) {
      const s = list[i], layers = $$(".layer");
      $("#heroH").innerHTML = words(s.title || S.name);
      $("#heroP").textContent = s.subtitle || S.intro || "";
      $("#heroCta").innerHTML = (s.cta_label && safe(s.cta_link) ? `<a class="btn red" href="${esc(safe(s.cta_link))}">${esc(s.cta_label)}</a>` : "") + (s.cta2_label && safe(s.cta2_link) ? `<a class="btn ghost" href="${esc(safe(s.cta2_link))}">${esc(s.cta2_label)}</a>` : "");
      layers.forEach((l, k) => { l.classList.remove("was"); if (k === cur) l.classList.replace("on", "was"); });
      if (cur !== -1 || i !== 0) { const n = layers[i]; n.classList.remove("first"); n.classList.add("on"); }
      $$("#ticks button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
      cur = i;
    }
    function queue() { clearTimeout(timer); if (list.length > 1 && !REDUCED) timer = setTimeout(() => { show((cur + 1) % list.length); queue(); }, 6000); }
    $("#ticks").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || +b.dataset.i === cur) return; show(+b.dataset.i); queue(); });
    show(0); queue();
  }

  /* ---------------- rail, tab bar, progress ---------------- */
  function nav() {
    const has = { events: (DATA.events || []).length, gallery: (DATA.gallery || []).length };
    const items = [["menu", "Menu"], ["story", "Story"], ["events", "Events"], ["gallery", "Gallery"], ["visit", "Visit"]].filter(([k]) => has[k] === undefined || has[k]);
    $("#idx").innerHTML = items.map(([k, l]) => `<a href="#${k}" data-s="${k}">${l}</a>`).join("");
    const tabs = [["menu", "Menu"], ["events", "Events"], ["gallery", "Gallery"], ["visit", "Visit"]].filter(([k]) => has[k] === undefined || has[k]);
    $("#tabbar").innerHTML = tabs.map(([k, l]) => `<a href="#${k}" data-s="${k}">${l}</a>`).join("") + `<a href="#reserve" data-s="reserve">Reserve</a>`;
    const secs = ["menu", "story", "events", "gallery", "reviews", "reserve", "visit"].map((k) => $("#" + k)).filter((e) => e && !e.hidden);
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { $$("[data-s]").forEach((a) => a.classList.toggle("on", a.dataset.s === en.target.id)); if (window.__urlSpy) window.__urlSpy(en.target.id); } }), { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach((s) => io.observe(s));
    const bar = $("#prog i");
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.width = (h > 0 ? Math.min(100, (scrollY / h) * 100) : 0) + "%"; };
    addEventListener("scroll", upd, { passive: true }); upd();
  }

  /* ---------------- menu board ---------------- */
  function menu() {
    $("#menuIntro").textContent = S.intro || "";
    $("#menuNotes").textContent = S.menu_notes || "";
    const cats = DATA.cats.filter((c) => DATA.items.some((i) => i.category_id === c.id));
    const tagSet = []; DATA.items.forEach((i) => (i.tags || []).forEach((t) => { if (t && !tagSet.includes(t)) tagSet.push(t); }));
    tagSet.sort((a, b) => (b === "signature") - (a === "signature"));
    let active = "";
    const TAGC = { signature: "#ee5a3f", vegetarian: "#9cc57a", vegan: "#7fc49a", "gluten-free": "#e3bb5c", spicy: "#f08f45", seafood: "#6fb7d1", sake: "#c7a6e0" };
    const PAL = ["#6fb7d1", "#c7a6e0", "#e39aa8", "#8fd0c0", "#d6c16a"];
    /* drawn plates for dishes that have no photo yet: assets/img/dishes/<dish-name>.svg (a photo uploaded in the admin always wins) */
    const DISH_BASE = (() => { const sc = document.querySelector('script[src*="assets/js/site.js"]'); try { return new URL("../img/dishes/", sc ? sc.src : location.href).href; } catch (e) { return ""; } })();
    const DISH_HAVE = "agedashi-tofu asparagus-bacon black-sesame-pudding chicken-skin chicken-thigh-tare cucumber-salad edamame garden-ramen gyoza hamachi-crudo highball hojicha junmai-glass karaage matcha-ice-cream ochazuke pork-belly-miso shoyu-ramen potato-salad sake-flight salmon-sashimi sashimi-moriawase shiitake spicy-miso-ramen tsukune tuna-tataki yuzu-sour".split(" ");
    const dishPic = (name) => { const k = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); return DISH_BASE && DISH_HAVE.includes(k) ? DISH_BASE + k + ".svg" : ""; };
    const tagColor = (t) => TAGC[String(t).toLowerCase()] || PAL[[...String(t)].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length];
    $("#chips").innerHTML = tagSet.length ? `<button class="chip" type="button" aria-pressed="true" data-t="">All</button>` + tagSet.map((t) => `<button class="chip" type="button" aria-pressed="false" data-t="${esc(t)}" style="--tc:${tagColor(t)}">${esc(t)}</button>`).join("") : "";
    $("#cats").innerHTML = cats.map((c) => `<a href="#c${c.id}" data-c="c${c.id}">${esc(c.name)}</a>`).join("");
    { const m = String((DATA.settings || {}).menu_photos || "always"); $("#board").dataset.photos = ["always", "hover", "off"].includes(m) ? m : "always"; }
    $("#board").innerHTML = cats.map((c) => `<section class="mcat" id="c${c.id}"><h3>${esc(c.name)}</h3>${c.description ? `<p>${esc(c.description)}</p>` : ""}${DATA.items.filter((i) => i.category_id === c.id).map((i) => {
      const tg = (i.tags || []).filter(Boolean);
      const pic = i.image_url || dishPic(i.name); return `<article class="dish${pic ? " img" : ""}${i.available === false ? " out" : ""}" data-tags="${esc(tg.join("|"))}" data-img="${esc(pic)}">${pic ? `<img class="th" src="${esc(pic)}" alt="${esc(i.name)}" width="76" height="76" loading="lazy" data-f="${esc(dishPic(i.name))}" onerror="var f=this.dataset.f;if(f&&this.src!==f){this.src=f}else{this.closest('.dish').classList.remove('img');this.remove()}">` : ""}<h4><span>${esc(i.name)}${i.available === false ? '<em class="sold">Sold out</em>' : ""}</span><b></b><span class="pr">${money(i.price)}</span></h4>${i.description ? `<p>${esc(i.description)}</p>` : ""}${tg.length ? `<div class="tg">${tg.map((t) => `<i style="--tc:${tagColor(t)}">${esc(t)}</i>`).join("")}</div>` : ""}</article>`;
    }).join("")}</section>`).join("") || `<p class="empty-msg">The menu is being updated. Please check back soon.</p>`;
    $("#chips").insertAdjacentHTML("afterend", '<p class="fsum" id="fsum" hidden aria-live="polite"></p>');
    const fsum = $("#fsum"), board0 = $("#board");
    function applyFilter() {
      const on = !!active, col = on ? tagColor(active) : "";
      board0.classList.toggle("filtering", on); board0.style.setProperty("--tc", col || "transparent");
      let n = 0;
      $$(".dish").forEach((d) => {
        const hit = !on || d.dataset.tags.split("|").includes(active);
        d.hidden = !hit; d.classList.toggle("hit", on && hit);
        if (on && hit) { n++; d.style.animationDelay = Math.min(n, 12) * 0.04 + "s"; }
      });
      $$(".mcat").forEach((m) => { const show = !on || $$(".dish:not([hidden])", m).length > 0; m.hidden = !show; const a = $(`.cats a[data-c="${m.id}"]`); if (a) a.hidden = !show; });
      fsum.hidden = !on;
      if (on) { fsum.style.setProperty("--tc", col); fsum.innerHTML = `<b>${n}</b> ${n === 1 ? "dish" : "dishes"} tagged <em>${esc(active)}</em> <button type="button" class="fclear">Show everything</button>`; }
    }
    $("#chips").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return; active = b.dataset.t;
      $$(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      applyFilter();
    });
    fsum.addEventListener("click", (e) => { if (!e.target.closest(".fclear")) return; active = ""; $$(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.t === "")); applyFilter(); });
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (!en.isIntersecting) return; const a = $(`.cats a[data-c="${en.target.id}"]`); $$(".cats a").forEach((x) => x.classList.toggle("on", x === a));
      const row = $("#cats"); if (a && row.scrollWidth > row.clientWidth) row.scrollLeft = a.offsetLeft - 20;
    }), { rootMargin: "-25% 0px -65% 0px" });
    $$(".mcat").forEach((s) => io.observe(s));
  }

  /* ---------------- story, crew ---------------- */
  function story() {
    $("#aboutH").textContent = S.about_title || S.name;
    $("#aboutT").innerHTML = paras(S.about_text).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#know").innerHTML = lines(S.features).map((f) => `<li>${esc(f)}</li>`).join("");
    const team = (DATA.team || []);
    if (!team.length) { $("#crewWrap").hidden = true; return; }
    $("#crew").innerHTML = team.map((m) => `<article class="person"><div class="ph${m.image_url ? "" : " empty"}" data-i="${esc((m.name || "?")[0])}">${m.image_url ? `<img src="${esc(m.image_url)}" alt="${esc(m.name)}" loading="lazy">` : ""}</div><h3>${esc(m.name)}</h3><div class="rl">${esc(m.role)}</div><p>${esc(m.bio)}</p></article>`).join("");
    $$("#crew img").forEach((im) => im.addEventListener("error", () => { im.parentElement.classList.add("empty"); im.remove(); }));
    const row = $("#crew"); $("#crewPrev").onclick = () => row.scrollBy({ left: -320, behavior: "smooth" }); $("#crewNext").onclick = () => row.scrollBy({ left: 320, behavior: "smooth" });
  }

  /* ---------------- events: ticket stubs ---------------- */
  /* a ticket is "cut" from the moment the event starts, stays on the website until midnight, then disappears on its own.
     Start time = the first time found in the event time text ("7:00 PM", "19:00", "Two seatings, 6 PM and 8:30 PM"); no time = the day itself. */
  function startMin(t) {
    t = String(t || "");
    let m = t.match(/(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b/i);
    if (m) { let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; return h * 60 + (+m[2] || 0); }
    m = t.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    return m ? +m[1] * 60 + +m[2] : 0;
  }
  function evState(e, now) {
    if (!e.event_date) return "open";                                 // regular night: always on
    const today = isoDate(now);
    if (e.event_date > today) return "future";
    if (e.event_date < today) return "gone";
    return now.getHours() * 60 + now.getMinutes() >= startMin(e.event_time) ? "cut" : "today";
  }
  function events() {
    const now0 = new Date();
    const list = (DATA.events || []).filter((e) => evState(e, now0) !== "gone");
    if (!list.length) { $("#events").hidden = true; return; }
    $("#tickets").innerHTML = list.map((e, i) => {
      let left;
      if (e.event_date) { const d = new Date(e.event_date + "T00:00"); left = `<b>${d.getDate()}</b><span>${MONTHS[d.getMonth()]}</span><em>${DAYS[d.getDay()].slice(0, 3)}</em>`; }
      else left = `<b>&#8635;</b><span>Regular</span><em>night</em>`;
      return `<article class="ticket" data-i="${i}" data-st=""><div class="tk-d">${left}</div><div class="tk-b"><span class="flag" aria-hidden="true"></span><h3>${esc(e.title)}</h3>${e.event_time ? `<div class="tm">${esc(e.event_time)}</div>` : ""}<p>${esc(e.description)}</p><div class="acts"><a class="btn red sm" href="#reserve">Reserve</a>${e.event_date && e.show_calendar !== false ? `<button class="btn ghost sm" type="button" data-cal="${i}">Add to calendar</button>` : ""}</div></div></article>`;
    }).join("");
    const FLAG = { today: "Today", cut: "Started tonight" };
    const tick = () => {
      const now = new Date();
      $$("#tickets .ticket").forEach((el) => {
        const e = list[+el.dataset.i], st = evState(e, now);
        if (st === "gone") { el.classList.add("leaving"); setTimeout(() => { el.remove(); if (!$$("#tickets .ticket").length) $("#events").hidden = true; }, 700); return; }
        if (el.dataset.st === st) return;
        el.dataset.st = st; el.classList.toggle("is-today", st === "today"); el.classList.toggle("cut", st === "cut");
        el.querySelector(".flag").textContent = FLAG[st] || "";
        const cal = el.querySelector("[data-cal]"); if (cal) cal.hidden = st === "cut";
        const rs = el.querySelector('.acts a[href="#reserve"]'); if (rs) rs.hidden = st === "cut";
      });
    };
    tick(); setInterval(tick, 30000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
    $("#tickets").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-cal]"); if (!b) return; const e = list[+b.dataset.cal];
      download("hinoki-" + e.event_date + ".ics", ics(e.title + " at " + S.short_name, (e.event_time ? e.event_time + ". " : "") + e.description, e.event_date, "", S.address));
    });
    const row = $("#tickets"); $("#evPrev").onclick = () => row.scrollBy({ left: -460, behavior: "smooth" }); $("#evNext").onclick = () => row.scrollBy({ left: 460, behavior: "smooth" });
  }

  /* ---------------- gallery: drifting film strips + lightbox ---------------- */
  function gallery() {
    const g = (DATA.gallery || []).filter((x) => x.image_url);
    if (!g.length) { $("#gallery").hidden = true; return; }
    const rows = g.length > 3 ? [g.filter((_, i) => i % 2 === 0), g.filter((_, i) => i % 2 === 1)] : [g];
    const frame = (x, idx) => `<button type="button" class="frame" data-i="${idx}" aria-label="${esc(x.caption || "Photo")}"><img src="${esc(x.image_url)}" alt="${esc(x.caption || "")}" loading="lazy"></button>`;
    $("#strip").innerHTML = rows.map((r, k) => { const one = r.map((x) => frame(x, g.indexOf(x))).join(""); return `<div class="track">${one}${REDUCED ? "" : one.replace(/<button /g, '<button tabindex="-1" aria-hidden="true" ')}</div>`; }).join("");
    $$("#strip img").forEach((im) => im.addEventListener("error", () => im.closest(".frame").remove()));
    let cur = 0, opener = null; const lb = $("#lb");
    const open = (i) => { cur = (i + g.length) % g.length; $("#lbI").src = g[cur].image_url; $("#lbI").alt = g[cur].caption || ""; $("#lbC").textContent = g[cur].caption || ""; lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbX").focus(); };
    const close = () => { lb.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); };
    $("#strip").addEventListener("click", (e) => { const f = e.target.closest(".frame"); if (f) { opener = f; open(+f.dataset.i); } });
    $("#lbX").onclick = close; $("#lbP").onclick = () => open(cur - 1); $("#lbN").onclick = () => open(cur + 1);
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    addEventListener("keydown", (e) => { if (lb.hidden) return; if (e.key === "Escape") close(); if (e.key === "ArrowLeft") open(cur - 1); if (e.key === "ArrowRight") open(cur + 1); });
  }

  /* ---------------- guests write a review (shown after the owner approves it) ---------------- */
  function reviewForm() {
    const f = $("#revForm"); if (!f || f.dataset.ready) return; f.dataset.ready = "1";
    const openBtn = $("#revOpen"), wrap = $("#revWrap");
    openBtn.addEventListener("click", () => { const o = wrap.hidden; wrap.hidden = !o; openBtn.setAttribute("aria-expanded", String(o)); openBtn.textContent = o ? "Close" : "Write a review"; if (o) { wrap.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" }); setTimeout(() => $("#rvName").focus({ preventScroll: true }), 300); } });
    const m = $("#rvMsg"), say = (t, ok) => { m.className = "form-msg " + (ok ? "ok" : "err"); m.textContent = t; };
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#rvName").value.trim(), body = $("#rvBody").value.trim(), r = f.querySelector("input[name=rating]:checked");
      if ($("#rvHp").value) return;                                   // a robot filled the hidden field
      if (!r) return say("Please tap the stars to give a rating.");
      if (name.length < 2) return say("Please write your name.");
      if (body.length < 10) return say("Please write a few words about your visit (at least 10 characters).");
      let last = 0; try { last = +localStorage.getItem("hinoki_review_at") || 0; } catch (x) {}
      if (Date.now() - last < 60000) return say("Thank you! Please wait a minute before sending another review.");
      if (!LIVE) { say("Thanks! (Demo mode: connect Supabase to save reviews.)", true); f.reset(); return; }
      const btn = f.querySelector("button[type=submit]"); btn.disabled = true;
      try {
        await post("reviews", { site: SITE, name: name.slice(0, 60), rating: +r.value, body: body.slice(0, 600), approved: false });
        try { localStorage.setItem("hinoki_review_at", String(Date.now())); } catch (x) {}
        say("Thank you! Your review will appear on the website after we check it.", true); f.reset(); setTimeout(() => { if (wrap.hidden) return; wrap.hidden = true; openBtn.setAttribute("aria-expanded", "false"); openBtn.textContent = "Write a review"; m.textContent = ""; }, 3500);
      } catch (err) { console.error(err); say("Sorry, that did not work. Please try again."); }
      btn.disabled = false;
    });
  }

  /* ---------------- reviews ---------------- */
  function reviews() {
    const list = (DATA.reviews || []).filter((r) => r.body);
    reviewForm();
    if (!list.length) { $("#quote").innerHTML = `<p class="none">Be the first to write a review.</p>`; $("#rdots").innerHTML = ""; $("#score").innerHTML = ""; return; }
    const rate = (n) => { n = Math.max(0, Math.min(5, n)); return `<span class="on">${"★".repeat(n)}</span><span class="off">${"★".repeat(5 - n)}</span>`; };
    $("#quote").innerHTML = list.map((r, i) => `<div class="q${i === 0 ? " on" : ""}"><div class="rate" aria-label="${r.rating} out of 5">${rate(+r.rating || 5)}</div><blockquote>${esc(r.body)}</blockquote><div class="by">${esc(r.name)}</div></div>`).join("");
    $("#rdots").innerHTML = list.length > 1 ? list.map((_, i) => `<button type="button" aria-label="Review ${i + 1}" aria-current="${i === 0}"></button>`).join("") : "";
    const sc = []; if (S.google_rating) sc.push(`${esc(S.google_rating)} on Google${S.google_reviews ? " (" + esc(S.google_reviews) + " reviews)" : ""}`); if (S.facebook_rating) sc.push(`${esc(S.facebook_rating)} on Facebook`);
    $("#score").innerHTML = sc.join(" · ");
    let cur = 0, t = 0;
    const go = (i) => { cur = (i + list.length) % list.length; $$(".q").forEach((q, k) => q.classList.toggle("on", k === cur)); $$("#rdots button").forEach((b, k) => b.setAttribute("aria-current", k === cur)); };
    const queue = () => { clearInterval(t); if (list.length > 1 && !REDUCED) t = setInterval(() => go(cur + 1), 7000); };
    const many = list.length > 1;
    $("#qPrev").hidden = $("#qNext").hidden = !many;
    $("#qPrev").onclick = () => { go(cur - 1); queue(); }; $("#qNext").onclick = () => { go(cur + 1); queue(); };
    let sx = null; const qb = $("#quote");
    qb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    qb.addEventListener("touchend", (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { go(cur + (dx < 0 ? 1 : -1)); queue(); } });
    $("#rdots").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { go($$("#rdots button").indexOf(b)); queue(); } });
    queue();
  }

  /* ---------------- reservation: a four-step ticket ---------------- */
  function bookingInfo() {
    let raw = String(S.reservation_url || "").trim();
    const m = raw.match(/<iframe[^>]*?\ssrc\s*=\s*["']([^"']+)["']/i); if (m) raw = m[1];
    raw = raw.replace(/&amp;/g, "&"); if (raw.startsWith("//")) raw = "https:" + raw;
    const url = /^https:\/\//i.test(raw) ? raw : "";
    let host = ""; try { host = new URL(url).hostname; } catch (e) {}
    const isCal = /(^|\.)cal\.com$/i.test(host), isResmio = /(^|\.)resmio\.(com|de)$/i.test(host);
    const embed = !!url && !isCal && (S.reservation_embed === true || S.reservation_embed === "true" || isResmio || !!m);
    const h = Number(S.reservation_height);
    return { url, embed, height: h >= 300 && h <= 2000 ? h : isResmio ? 760 : 700 };
  }
  function reserve() {
    $("#resNote").textContent = S.reservation_note || "";
    const box = $("#resBox"), BK = bookingInfo();
    if (BK.url) {
      box.innerHTML = BK.embed
        ? `<div class="ext"><iframe title="Booking" src="${esc(BK.url)}" style="height:${BK.height}px" loading="lazy" allow="payment"></iframe></div><p class="ext-note">Booking not loading? <a target="_blank" rel="noopener" href="${esc(BK.url)}">Open the booking page</a> or call ${esc(S.phone)}.</p>`
        : `<p><a class="btn red" target="_blank" rel="noopener" href="${esc(BK.url)}">Book online</a></p><p class="ext-note">Or call ${esc(S.phone)}.</p>`;
      return;
    }
    const closed = closedDays(S.hours), slots = slotList(S.hours), today = new Date();
    const days = Array.from({ length: 21 }, (_, i) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i); return { iso: isoDate(d), d, off: closed.has(d.getDay()) }; });
    const left = (iso) => iso !== isoDate(new Date()) || slots.some((s) => slotMinutes(s) > new Date().getHours() * 60 + new Date().getMinutes() + 30);
    const R = { step: 1, guests: 2, date: (days.find((x) => !x.off && left(x.iso)) || days[0]).iso, time: "", name: "", phone: "", email: "", notes: "", done: false, busy: false, msg: "" };
    const freeSlots = () => slots.filter((s) => R.date !== isoDate(new Date()) || slotMinutes(s) > new Date().getHours() * 60 + new Date().getMinutes() + 30);
    const sum = () => `<aside class="ticket-sum" aria-label="Your booking"><h4>${esc(S.short_name || S.name)}</h4><dl><dt>Guests</dt><dd id="sG">${R.guests}</dd><dt>Date</dt><dd id="sD">${R.date ? niceDate(R.date) : "-"}</dd><dt>Time</dt><dd id="sT">${R.time || "-"}</dd><dt>Name</dt><dd id="sN">${esc(R.name) || "-"}</dd></dl>${R.done ? '<div class="stamp pop">REQUEST SENT</div>' : ""}</aside>`;
    const head = () => `<div class="steps" role="tablist">${["Party", "Day", "Time", "You"].map((l, i) => `<button type="button" data-step="${i + 1}" class="${R.step === i + 1 ? "on" : R.step > i + 1 ? "done" : ""}" ${i + 1 > R.step ? "disabled" : ""}><b>${i + 1}</b>${l}</button>`).join("")}</div>`;
    const nav = (back, next, nextLabel, off) => `<div class="wnav">${back ? '<button type="button" class="btn ghost" data-back>Back</button>' : ""}<button type="button" class="btn red" data-next ${off ? "disabled" : ""}>${nextLabel || "Next"}</button></div>`;
    function draw() {
      let pane = "";
      if (R.done) {
        const first = R.name.split(" ")[0];
        pane = `<div class="done-box"><h3>Thank you, ${esc(first)}.</h3><p>We received your request for ${R.guests} ${R.guests > 1 ? "guests" : "guest"} on ${niceDate(R.date)} at ${esc(R.time)}. We will confirm by email or phone.</p><div class="wnav"><button class="btn red" type="button" data-cal>Add to calendar</button><button class="btn ghost" type="button" data-again>Book another</button></div></div>`;
      } else if (R.step === 1) {
        pane = `<div class="pane"><h3>How many of you?</h3><div class="party"><button type="button" data-g="-1" aria-label="Fewer guests" ${R.guests <= 1 ? "disabled" : ""}>&minus;</button><output aria-live="polite">${R.guests}</output><button type="button" data-g="1" aria-label="More guests" ${R.guests >= 12 ? "disabled" : ""}>+</button><small>${R.guests >= 9 ? "For 9 or more, please also call " + esc(S.phone) + "." : "Up to 12 guests"}</small></div>${nav(false, true)}</div>`;
      } else if (R.step === 2) {
        pane = `<div class="pane"><h3>Which day?</h3><div class="days">${days.map((x) => `<button type="button" class="day" data-d="${x.iso}" aria-pressed="${R.date === x.iso}" ${x.off || !left(x.iso) ? 'disabled title="Closed"' : ""}><small>${DAYS[x.d.getDay()].slice(0, 3)}</small><b>${x.d.getDate()}</b><small>${MONTHS[x.d.getMonth()]}</small></button>`).join("")}</div>${nav(true, true, "Next", !R.date)}</div>`;
      } else if (R.step === 3) {
        const fs = freeSlots();
        pane = `<div class="pane"><h3>What time?</h3>${fs.length ? `<div class="slots">${fs.map((s) => `<button type="button" class="slot" data-t="${s}" aria-pressed="${R.time === s}">${s}</button>`).join("")}</div>` : `<p class="ext-note">No more tables today. Please choose another day.</p>`}${nav(true, true, "Next", !R.time)}</div>`;
      } else {
        pane = `<form class="pane" id="rf" novalidate><h3>Who is coming?</h3><div class="g2"><label class="field"><span>Name</span><input name="name" autocomplete="name" required value="${esc(R.name)}"></label><label class="field"><span>Phone</span><input name="phone" type="tel" autocomplete="tel" required value="${esc(R.phone)}"></label></div><label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" required value="${esc(R.email)}"></label><label class="field"><span>Allergies or notes (optional)</span><textarea name="notes" rows="2">${esc(R.notes)}</textarea></label><p class="form-msg ${R.msg ? "err" : ""}" id="rm" role="status">${esc(R.msg)}</p><div class="wnav"><button type="button" class="btn ghost" data-back>Back</button><button type="submit" class="btn red" id="rb">Request table</button></div></form>`;
      }
      box.innerHTML = `<div class="wiz"><div>${R.done ? "" : head()}${pane}</div>${sum()}</div>`;
    }
    const upd = () => { const set = (id, v) => { const e = $(id, box); if (e) e.textContent = v; }; set("#sG", R.guests); set("#sD", R.date ? niceDate(R.date) : "-"); set("#sT", R.time || "-"); set("#sN", R.name || "-"); };
    box.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return;
      if (t.dataset.g) { R.guests = Math.max(1, Math.min(12, R.guests + +t.dataset.g)); draw(); $(`[data-g="${t.dataset.g}"]`, box)?.focus(); }
      else if (t.dataset.d) { R.date = t.dataset.d; if (R.time && !freeSlots().includes(R.time)) R.time = ""; draw(); }
      else if (t.dataset.t) { R.time = t.dataset.t; draw(); }
      else if (t.dataset.step) { R.step = +t.dataset.step; draw(); }
      else if (t.hasAttribute("data-next")) { R.step = Math.min(4, R.step + 1); draw(); }
      else if (t.hasAttribute("data-back")) { R.step = Math.max(1, R.step - 1); draw(); }
      else if (t.hasAttribute("data-again")) { Object.assign(R, { step: 1, time: "", notes: "", done: false, msg: "" }); draw(); }
      else if (t.hasAttribute("data-cal")) download("hinoki-table.ics", ics("Table at " + (S.short_name || S.name), R.guests + " guests. " + S.phone, R.date, R.time, S.address));
    });
    box.addEventListener("input", (e) => { const n = e.target.name; if (n && n in R) { R[n] = e.target.value; e.target.classList.remove("invalid"); if (n === "name") upd(); } });
    box.addEventListener("submit", async (e) => {
      e.preventDefault(); const f = e.target;
      const ok = { name: R.name.trim().length > 1, phone: R.phone.replace(/\D/g, "").length >= 7, email: /^\S+@\S+\.\S+$/.test(R.email.trim()) };
      ["name", "phone", "email"].forEach((k) => f[k].classList.toggle("invalid", !ok[k]));
      if (!(ok.name && ok.phone && ok.email)) { $("#rm", box).className = "form-msg err"; $("#rm", box).textContent = "Please add your name, a phone number and a valid email."; return; }
      const data = { site: SITE, name: R.name.trim(), phone: R.phone.trim(), email: R.email.trim(), res_date: R.date, res_time: R.time, guests: R.guests, notes: R.notes.trim() };
      if (!LIVE) { location.href = `mailto:${S.email}?subject=${encodeURIComponent("Reservation request - " + data.name)}&body=${encodeURIComponent(`Name: ${data.name}\nPhone: ${data.phone}\nDate: ${data.res_date} at ${data.res_time}\nGuests: ${data.guests}\nNotes: ${data.notes}`)}`; return; }
      const b = $("#rb", box); b.disabled = true; b.textContent = "Sending...";
      try { await post("reservations", data); R.done = true; draw(); box.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "nearest" }); }
      catch (err) { console.error(err); b.disabled = false; b.textContent = "Request table"; $("#rm", box).className = "form-msg err"; $("#rm", box).textContent = `Sorry, something went wrong. Please call us at ${S.phone}.`; }
    });
    draw();
  }

  /* ---------------- visit, footer ---------------- */
  function visit() {
    const map = safe(S.maps_link) || "https://maps.google.com/?q=" + encodeURIComponent(S.address);
    const soc = [["Instagram", S.instagram_url], ["Facebook", S.facebook_url], ["Tripadvisor", S.tripadvisor_url]].filter(([, u]) => safe(u));
    $("#vdl").innerHTML = `<dt>Address</dt><dd><a target="_blank" rel="noopener" href="${esc(map)}">${esc(S.address)}</a><button class="copy" type="button" id="cp">Copy</button></dd><dt>Hours</dt><dd>${lines(S.hours).map(esc).join("<br>")}</dd><dt>Phone</dt><dd><a href="tel:${esc(String(S.phone).replace(/\s/g, ""))}">${esc(S.phone)}</a></dd><dt>Email</dt><dd><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></dd>${S.price_range ? `<dt>Price</dt><dd>${esc(S.price_range)}</dd>` : ""}`;
    $("#cp").onclick = async (e) => { const b = e.target; try { await navigator.clipboard.writeText(S.address); b.textContent = "Copied"; } catch (x) { b.textContent = "Select and copy"; } setTimeout(() => (b.textContent = "Copy"), 1800); };
    $("#vmap").innerHTML = `<iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(S.name + ", " + S.address)}&z=15&output=embed"></iframe>`;
    $("#fName").textContent = S.name;
    $("#fLinks").innerHTML = soc.map(([l, u]) => `<a target="_blank" rel="noopener" href="${esc(safe(u))}">${l}</a>`).join("") + `<a class="staff" href="${esc(safe(S.admin_url) || "https://erik172006.github.io/restaurant-website-demo/admin/")}">Staff login</a>`;
    $("#yr").textContent = new Date().getFullYear();
    const f = $("#newsForm"), m = $("#nMsg");
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const em = $("#nEmail").value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) { m.className = "form-msg err"; m.textContent = "Please enter a valid email."; return; }
      if (!LIVE) { m.className = "form-msg ok"; m.textContent = "Thanks! (Demo mode: connect Supabase to save subscribers.)"; f.reset(); return; }
      try { await post("subscribers", { site: SITE, email: em }); m.className = "form-msg ok"; m.textContent = "You are on the list. Kanpai!"; f.reset(); }
      catch (err) { console.error(err); m.className = "form-msg err"; m.textContent = "Sorry, that did not work. Please try again."; }
    });
  }

  function announce() {
    let gone = null; try { gone = sessionStorage.getItem("hk_ann"); } catch (e) {}
    if (!S.announcement_active || !S.announcement || gone === S.announcement) return;
    $("#annText").textContent = S.announcement; $("#ann").hidden = false;
    $("#annX").onclick = () => { $("#ann").hidden = true; try { sessionStorage.setItem("hk_ann", S.announcement); } catch (e) {} };
  }

  /* ---------------- visitor counter (no cookies, no IP stored; shown in the admin Dashboard) ---------------- */
  function track() {
    try {
      if (!LIVE || navigator.doNotTrack === "1" || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
      if (localStorage.getItem("sola_staff") === "1") return;               // staff who are logged in to the admin are not counted
      const KEY = "sola_vid_" + SITE; let vid = localStorage.getItem(KEY);
      if (!vid) { vid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, ""); localStorage.setItem(KEY, vid); }
      let ref = ""; try { const u = new URL(document.referrer); if (u.hostname !== location.hostname) ref = u.hostname; } catch (e) {}
      const w = Math.min(screen.width || 1024, innerWidth || 1024);
      const path = location.pathname.split("/").slice(2).join("/").replace(/index\.html$/, "");   // without the repository name
      fetch(CFG.SUPABASE_URL.replace(/\/$/, "") + "/functions/v1/track", {
        method: "POST", keepalive: true, headers: { "Content-Type": "application/json", apikey: CFG.SUPABASE_ANON_KEY },
        body: JSON.stringify({ site: SITE, path: "/" + path, ref, vid, device: w < 700 ? "mobile" : w < 1100 ? "tablet" : "desktop" }),
      }).catch(() => {});
    } catch (e) {}
  }

  (async () => {
    track();
    DATA = await load(); S = DATA.settings;
    document.title = S.name + (S.tagline ? " | " + S.tagline : "");
    const md = $('meta[name="description"]'); if (md && S.intro) md.content = S.intro;
    $("#railName").textContent = S.short_name || S.name;
    announce(); hero(); menu(); story(); events(); gallery(); reviews(); reserve(); visit(); nav();
    // Clean addresses: /hinoki-demo/menu/ , /events/ ... The address always matches the section on screen.
    (function () {
      const IDS = ["menu", "story", "events", "gallery", "reviews", "reserve", "visit"];
      const MAP = { menu: "menu", food: "menu", drinks: "menu", events: "events", gallery: "gallery", photos: "gallery", reserve: "reserve", reservations: "reserve", book: "reserve", booking: "reserve", visit: "visit", contact: "visit", find: "visit", story: "story", about: "story", "about-us": "story", "our-story": "story", reviews: "reviews" };
      const parts = location.pathname.split("/").filter(Boolean);
      const last = (parts[parts.length - 1] || "").replace(/\.html$/, "").toLowerCase();
      const onSection = !!MAP[last];
      const ROOT = onSection ? location.pathname.replace(/[^/]+\/?$/, "") : location.pathname.replace(/[^/]*$/, "");
      const want = () => location.hash.slice(1) || (onSection ? MAP[last] : "");
      const setUrl = (id, push) => { try { const u = ROOT + (id && id !== "top" ? id + "/" : ""); if (location.pathname !== u) history[push ? "pushState" : "replaceState"](null, "", u); } catch (e) {} };
      const target = (id) => { const el = id && document.getElementById(id); return el && !el.hidden ? el : null; };

      // tapping a link such as #menu: smooth scroll and show /menu/ in the address bar (no reload)
      document.addEventListener("click", (e) => {
        const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
        const id = a.getAttribute("href").slice(1);
        if (id === "top" || id === "") { e.preventDefault(); scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" }); setUrl("top", true); return; }
        const el = IDS.includes(id) && target(id); if (!el) return;
        e.preventDefault(); el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); setUrl(id, true);
      });

      // while scrolling, keep the address equal to the section on screen
      let settle = false;
      window.__urlSpy = (id) => { if (settle && IDS.includes(id)) setUrl(id, false); };
      addEventListener("scroll", () => { if (settle && scrollY < 120) setUrl("top", false); }, { passive: true });

      const id0 = want();
      if (!id0) { settle = true; return; }
      try { history.scrollRestoration = "manual"; } catch (e) {}
      let moved = false; const stop = () => { moved = true; };
      ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true }));
      const go = () => { const el = target(id0); if (el && !moved) el.scrollIntoView({ block: "start" }); };
      go();
      // pictures and fonts arrive later and push the page down: keep the section in place until the page settles
      const ro = "ResizeObserver" in window ? new ResizeObserver(go) : null; if (ro) ro.observe(document.body);
      const done = () => { if (ro) ro.disconnect(); settle = true; if (!moved && IDS.includes(id0)) setUrl(id0, false); };
      setTimeout(done, 2500);
    })();
  })();
})();
