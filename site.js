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

const fmt = (x, o = { month: "long", day: "numeric" }) => x.toLocaleDateString("en-US", { ...o, timeZone: "UTC" });

/* ---- The season ---- */
let paused = false;
function apply() {
  const now = Y.nassauNow();
  if (previewing && /^\d{4}-\d{1,2}-\d{1,2}$/.test(sessionStorage.day || "")) now.date = Y.d(...sessionStorage.day.split("-").map(Number));
  const s = Y.seasonFor(now.date), root = document.documentElement;
  root.dataset.season = s.key; root.dataset.quiet = s.quiet;
  root.style.setProperty("--season", s.hex);
  root.style.setProperty("--season-ink", s.colour === "white" ? "#221314" : "#fff");
  const set = (sel, t) => $$(sel).forEach((e) => (e.textContent = t));
  set("[data-day]", s.day);
  const h1 = $("[data-h1]"); if (h1) h1.textContent = s.h1 || h1.dataset.h1;
  set("[data-title]", s.title); set("[data-text]", s.text);
  set("[data-colour]", `The colour in church today is ${s.colourName.toLowerCase()}.`);
  // On days with their own services, don't quote the ordinary weekly times
  const special = ["ashwednesday", "palmsunday", "holyweek", "maundythursday", "goodfriday", "holysaturday"].includes(s.key) || (s.key === "easter" && s.info.day === 1) || (s.key === "christmas" && s.info.day === 1);
  const n = Y.nextService(now);
  set("[data-next]", special ? "Service times are different this week. You'll find them in the bulletin." : `Next service: ${n.when}, ${n.time}, ${n.name}. Holy Cross Way, Soldier Road at Highbury Park.`);
  count(s); ribbon(now.date, s);
  hero(s.key);
  const has = !paused && Effects.start(s.effect); if (!has) Effects.stop();
  const b = $(".pause"); b.hidden = still || s.effect === "none"; b.textContent = paused ? "Play effects" : "Pause effects";
  $$(".preview button").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.d === (sessionStorage.day || ""))));
}

function count(s) {
  const el = $("[data-count]"); if (!el) return;
  const dots = (done, of, words) => `<div class="count" role="img" aria-label="${words}">${Array.from({ length: of }, (_, i) => `<b class="${i < done ? "done" : ""}"></b>`).join("")}</div>`;
  if (s.key === "advent") {
    el.innerHTML = `<p class="weeks">${["Hope", "Peace", "Joy", "Love"].map((w, i) => `<span class="${i < s.info.week ? "lit" : ""}${i === 2 ? " rose" : ""}">${w}</span>`).join("")}</p>`;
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
// Days that open with their own pictures. Add a season's key from calendar.js and a list of photo names.
const DAY_PHOTOS = {
  palmsunday: ["palm-4351", "palm-4284", "palm-4336", "palm-4369", "palm-4372"],
  holyweek: ["palm-4515"], maundythursday: ["palm-4515"], goodfriday: ["palm-4515"], holysaturday: ["palm-4515"],
  holycross: ["red-62614dab", "red-0562f3be", "red-1be14e6b", "red-53e0599a"],
};
let usual, turning;
function hero(key) {
  const box = $(".slides"); if (!box) return;
  if (SITE.heroVideo) {
    if (!$("video", box)) box.innerHTML = `<video src="${SITE.heroVideo}" muted loop playsinline ${still ? "" : "autoplay"} poster="img/palm-4320.webp"></video>`;
    return;
  }
  usual = usual || $$("img", box).map((e) => (e.dataset.src || e.getAttribute("src")).replace(/^img\/|\.webp$/g, ""));
  const list = DAY_PHOTOS[key] || usual; if (box.dataset.list === list.join()) return;
  box.dataset.list = list.join(); clearInterval(turning);
  if ($("img", box).getAttribute("src") !== `img/${list[0]}.webp` || $$("img", box).length !== list.length) box.innerHTML = list.map((n, i) => (i ? `<img data-src="img/${n}.webp" alt="">` : `<img class="on" src="img/${n}.webp" alt="">`)).join("");
  const im = $$("img", box), load = (e) => { if (e.dataset.src) { e.src = e.dataset.src; delete e.dataset.src; } }; let i = 0;
  if (still || im.length < 2) return;
  load(im[1]);
  turning = setInterval(() => {
    if (document.hidden) return;
    im[i].classList.remove("on"); i = (i + 1) % im.length; load(im[i]); im[i].classList.add("on"); load(im[(i + 1) % im.length]);
  }, 4200);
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

apply(); shots(); gallery(); bulletin();
addEventListener("resize", () => ribbon.place && ribbon.place());
// Roll over at midnight if the page is left open
let day = +Y.nassauNow().date; setInterval(() => { const t = +Y.nassauNow().date; if (t !== day) { day = t; apply(); } }, 60000);
