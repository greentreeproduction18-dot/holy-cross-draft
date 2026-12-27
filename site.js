/* ---- Things you may want to change ---- */
const SITE = {
  // Drop the finished montage in as public/media/hero.mp4 and put "media/hero.mp4" here. The photos step aside.
  heroVideo: "",
  // The parish office already uploads the bulletin here each week, so the newest one shows by itself.
  bulletins: "https://holycrossnassaubahamas.org/wp-json/wp/v2/media?search=BULLETIN&per_page=10&_fields=date,source_url",
  // "Uploads" list for the church's YouTube channel: always starts with the newest video.
  videos: "https://www.youtube-nocookie.com/embed/videoseries?list=UUvcdnoNZwhDKXk3HCuQQmeQ&autoplay=1",
};

const Y = window.ChurchYear, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const params = new URLSearchParams(location.search);
if (params.has("preview")) sessionStorage.preview = "1";
if (params.get("day")) sessionStorage.day = params.get("day");
const previewing = sessionStorage.preview === "1";

const SYMBOL = {
  candle: '<path d="M14 24h12v32H14z"/><path d="M20 20c-6-5-1-10 0-15 1 5 6 10 0 15z"/>',
  star: '<path d="M20 4v52M4 28h32M9 17l22 22M31 17L9 39"/>',
  cross: '<path d="M20 5v50M8 20h24M16 5h8M16 55h8M8 16v8M32 16v8"/>',
  palm: '<path d="M20 57C22 40 20 20 20 5M20 46C12 42 7 36 5 28M20 46c8-4 13-10 15-18M20 34C13 30 9 25 8 17M20 34c7-4 11-9 12-17M20 22c-4-3-7-7-7-12M20 22c4-3 7-7 7-12"/>',
  flame: '<path d="M20 5c3 12 14 18 14 32a14 14 0 0 1-28 0C6 27 16 20 20 5zM20 32c1 6 6 8 6 13a6 6 0 0 1-12 0c0-5 5-7 6-13z"/>',
  sun: '<circle cx="20" cy="30" r="8"/><path d="M20 6v10M20 44v10M3 30h6M31 30h6M8 14l5 7M32 14l-5 7M8 46l5-7M32 46l-5-7"/>',
  leaf: '<path d="M20 57V22M20 40C8 38 5 30 5 22c9 0 15 6 15 18zM20 32c12-2 15-10 15-18-9 0-15 6-15 18z"/>',
};
const icon = (n) => `<svg viewBox="0 0 40 60" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SYMBOL[n]}</svg>`;
const fmt = (x, o = { month: "long", day: "numeric" }) => x.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/* ---- The season ---- */
let paused = false;
function apply() {
  const now = Y.nassauNow();
  if (previewing && /^\d{4}-\d{1,2}-\d{1,2}$/.test(sessionStorage.day || "")) now.date = Y.d(...sessionStorage.day.split("-").map(Number));
  const s = Y.seasonFor(now.date), root = document.documentElement;
  root.dataset.season = s.key; root.dataset.quiet = s.quiet;
  root.style.setProperty("--season", s.hex);
  root.style.setProperty("--thread", s.colour === "white" ? "#b8892f" : "#e2bd6b");
  $$(".stole i").forEach((i) => (i.innerHTML = icon(s.symbol)));
  const set = (sel, t) => $$(sel).forEach((e) => (e.textContent = t));
  set("[data-day]", s.day);
  const h1 = $("[data-h1]"); if (h1) h1.textContent = s.h1 || h1.dataset.h1;
  set("[data-title]", s.title); set("[data-text]", s.text);
  set("[data-colour]", `The colour in church today is ${s.colourName.toLowerCase()}.`);
  // On days with their own services, don't quote the ordinary weekly times
  const special = ["ashwednesday", "palmsunday", "holyweek", "maundythursday", "goodfriday", "holysaturday"].includes(s.key) || (s.key === "easter" && s.info.day === 1) || (s.key === "christmas" && s.info.day === 1);
  const n = Y.nextService(now);
  set("[data-next]", special ? "Service times are different this week. You'll find them in the bulletin." : `Next service: ${n.when}, ${n.time}, ${n.name}. Soldier Road at Highbury Park.`);
  count(s); ribbon(now.date, s);
  const has = !paused && Effects.start(s.effect); if (!has) Effects.stop();
  const b = $(".pause"); b.hidden = still || s.effect === "none"; b.textContent = paused ? "Play effects" : "Pause effects";
  $$(".preview button").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.d === (sessionStorage.day || ""))));
}

function count(s) {
  const el = $("[data-count]"); if (!el) return;
  const dots = (done, of, words) => `<div class="count ${of < 13 ? "few" : ""}" role="img" aria-label="${words}">${Array.from({ length: of }, (_, i) => `<b class="${i < done ? "done" : ""}"></b>`).join("")}</div>`;
  if (s.key === "advent") {
    const c = ["#5b3596", "#5b3596", "#d0698f", "#5b3596"];
    el.innerHTML = `<div class="wreath">${["Hope", "Peace", "Joy", "Love"].map((w, i) => `<span><svg viewBox="0 0 40 76" aria-hidden="true"><path d="M12 28h16v48H12z" fill="${c[i]}"/>${i < s.info.week ? '<path d="M20 24c-8-6-2-13 0-22 2 9 8 16 0 22z" fill="#eda52f"/>' : '<path d="M20 28v-6" stroke="#221314" stroke-width="2"/>'}</svg>${w}</span>`).join("")}</div>`;
  } else if (s.key === "christmas") el.innerHTML = dots(s.info.day, 12, `Day ${s.info.day} of 12`);
  else if (s.key === "lent") el.innerHTML = dots(s.info.day, 40, `Day ${s.info.day} of 40`);
  else if (s.key === "easter") el.innerHTML = dots(s.info.day, 50, `Day ${s.info.day} of 50`);
  else el.innerHTML = "";
}

function ribbon(date, s) {
  const el = $(".ribbon"); if (!el) return;
  const yr = Y.yearFor(date), total = (yr.end - yr.start) / 864e5;
  el.innerHTML = "";
  const show = (r, btn, lead = "") => {
    $$("button", el).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const one = +r.start === +r.end;
    $(".about-season").innerHTML = `<div><h3></h3><p class="dates">${fmt(r.start)}${one ? "" : " to " + fmt(r.end)}. ${r.colourName}.</p></div><p></p>`;
    $(".about-season h3").textContent = lead + r.name; $(".about-season > p").textContent = r.text;
  };
  let current;
  yr.runs.forEach((r) => {
    const b = document.createElement("button"); b.type = "button";
    b.style.setProperty("--n", (r.end - r.start) / 864e5 + 1); b.style.setProperty("--c", r.hex);
    b.setAttribute("aria-label", `${r.name}, from ${fmt(r.start)}`); b.title = r.name;
    b.onclick = () => show(r, b); b.onmouseenter = () => show(r, b); b.onfocus = () => show(r, b);
    el.append(b); if (date >= r.start && date <= r.end) current = [r, b];
  });
  // The panel opens on what's coming next; tapping any colour changes it
  const next = yr.runs[yr.runs.indexOf(current[0]) + 1];
  if (next) { show(next, current[1], "Coming next: "); } else show(...current);
  const place = () => {
    const [r, b] = current, f = ((date - r.start) / 864e5 + 0.5) / ((r.end - r.start) / 864e5 + 1), x = b.offsetLeft + b.offsetWidth * f;
    const n = $(".now"); n.style.left = x + "px"; n.className = "now" + (x < 70 ? " start" : x > el.offsetWidth - 70 ? " end" : "");
    n.textContent = "Today, " + fmt(date);
  };
  if (!$(".now")) { const n = document.createElement("div"); n.className = "now"; el.parentNode.style.position = "relative"; el.before(n); }
  el.append($(".now")); place(); ribbon.place = place;
}

/* ---- Hero: photos until the montage arrives ---- */
function hero() {
  const box = $(".slides"); if (!box) return;
  if (SITE.heroVideo) {
    box.innerHTML = `<video src="${SITE.heroVideo}" muted loop playsinline ${still ? "" : "autoplay"} poster="img/palm-4320.webp"></video>`; return;
  }
  const im = $$("img", box); let i = 0;
  if (still) return;
  setInterval(() => {
    if (document.hidden || document.documentElement.dataset.quiet === "2") return;
    im[i].classList.remove("on"); i = (i + 1) % im.length;
    if (im[i].dataset.src) { im[i].src = im[i].dataset.src; delete im[i].dataset.src; }
    im[i].classList.add("on");
    const nx = im[(i + 1) % im.length]; if (nx.dataset.src) { nx.src = nx.dataset.src; delete nx.dataset.src; }
  }, 4200);
  if (im[1].dataset.src) { im[1].src = im[1].dataset.src; delete im[1].dataset.src; }
}

/* ---- Scrolling photographs ---- */
function shots() {
  const sec = $(".shots"); if (!sec) return;
  const chapters = $$(".chapter", sec), figs = $$("figure", sec).map((el) => ({ el, c: +el.dataset.c, x: +el.dataset.x, y: +el.dataset.y, w: +el.dataset.w, s: +el.dataset.s, mx: +el.dataset.mx, mw: +el.dataset.mw }));
  let vh, phone, queued;
  const size = () => {
    vh = innerHeight; phone = innerWidth <= 820;
    sec.style.height = (chapters.length * 1.2 + 0.7) * vh + "px";
    figs.forEach((f) => { f.el.style.left = (phone ? f.mx : f.x) + "%"; f.el.style.width = (phone ? f.mw : f.w) + "%"; f.h = 0; });
    figs.forEach((f) => (f.h = f.el.offsetHeight)); draw();
  };
  const draw = () => {
    queued = 0; const at = -sec.getBoundingClientRect().top; if (at < -vh * 1.2 || at > sec.offsetHeight) return;
    let best = 0, gap = 1e9;
    chapters.forEach((c, i) => { const g = Math.abs(at - mid(i)); if (g < gap) { gap = g; best = i; } });
    chapters.forEach((c, i) => c.classList.toggle("on", i === best));
    figs.forEach((f) => {
      const y = vh * (phone ? 0.62 : 0.5) + (f.y / 100) * vh + (mid(f.c) - at) * f.s * (still ? 0.8 : 1) - f.h / 2;
      f.el.style.visibility = y < vh && y + f.h > 0 ? "visible" : "hidden";
      f.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    });
  };
  const mid = (i) => (i * 1.2 + 0.35) * vh;
  addEventListener("scroll", () => (queued ||= requestAnimationFrame(draw)), { passive: true });
  addEventListener("resize", size); size();
}

/* ---- Gallery page ---- */
function gallery() {
  const strips = $$(".strip");
  if (strips.length) {
    const go = () => strips.forEach((s, i) => { const over = s.scrollWidth - innerWidth, p = Math.min(1, scrollY / (innerHeight * 1.5)); s.style.transform = `translate3d(${-(i % 2 ? 1 - p : p) * Math.min(over, innerWidth * 1.1)}px,0,0)`; });
    addEventListener("scroll", () => requestAnimationFrame(go), { passive: true }); addEventListener("resize", go); go();
  }
  const dlg = $("dialog"); if (!dlg) return;
  const all = $$(".wall button"), im = $("img", dlg); let i = 0;
  const show = (n) => { i = (n + all.length) % all.length; const t = $("img", all[i]); im.src = t.src.replace("-s.webp", ".webp"); im.alt = t.alt; };
  all.forEach((b, n) => (b.onclick = () => { show(n); dlg.showModal(); }));
  $("[data-prev]", dlg).onclick = () => show(i - 1); $("[data-nextpic]", dlg).onclick = () => show(i + 1); $("[data-close]", dlg).onclick = () => dlg.close();
  dlg.addEventListener("close", () => all[i].focus());
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
}

/* ---- Newest bulletin, video, menu ---- */
async function bulletin() {
  const a = $("[data-bulletin]"); if (!a) return;
  try {
    const list = await (await fetch(SITE.bulletins, { signal: AbortSignal.timeout(8000), credentials: "omit" })).json();
    const b = list.find((x) => /\.pdf$/i.test(x.source_url) && x.source_url.startsWith("https://holycrossnassaubahamas.org/")); if (!b) return;
    a.href = b.source_url; a.textContent = "Open the latest bulletin";
    $("[data-posted]").textContent = "Posted " + new Date(b.date + "Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) + ".";
  } catch { /* the link still goes to the bulletin page */ }
}
const play = $(".player button");
if (play) play.onclick = () => { play.parentNode.innerHTML = `<iframe src="${SITE.videos}" title="Latest videos from Holy Cross" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`; };
const menu = $(".menu"), nav = $(".top nav");
menu.onclick = () => menu.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
$(".pause").onclick = () => { paused = !paused; apply(); };

if (previewing) {
  document.body.classList.add("previewing");
  const bar = document.createElement("div"); bar.className = "preview"; bar.innerHTML = "<b>Preview a day:</b>";
  [["Today", ""], ["Advent", "2026-12-20"], ["Christmas", "2026-12-25"], ["Epiphany", "2027-1-6"], ["Ash Wednesday", "2027-2-10"], ["Lent", "2027-3-3"], ["Palm Sunday", "2027-3-21"], ["Good Friday", "2027-3-26"], ["Easter", "2027-3-28"], ["Pentecost", "2027-5-16"], ["Ordinary time", "2027-6-10"], ["Independence", "2027-7-10"], ["Holy Cross Day", "2027-9-14"], ["All Saints", "2027-11-1"], ["Harvest", "2027-11-14"]]
    .forEach(([t, day]) => { const b = document.createElement("button"); b.textContent = t; b.dataset.d = day; b.onclick = () => { sessionStorage.day = day; paused = false; apply(); }; bar.append(b); });
  const x = document.createElement("button"); x.textContent = "Close preview"; x.onclick = () => { sessionStorage.clear(); location.href = location.pathname; }; bar.append(x);
  document.body.append(bar);
}

apply(); hero(); shots(); gallery(); bulletin();
addEventListener("resize", () => ribbon.place && ribbon.place());
// Roll over at midnight if the page is left open
let day = +Y.nassauNow().date; setInterval(() => { const t = +Y.nassauNow().date; if (t !== day) { day = t; apply(); } }, 60000);
