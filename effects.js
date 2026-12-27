/* The seasonal effects. One canvas over the page, never blocks clicks, paused when the tab is hidden.
   Off for anyone whose device asks for less motion, and there's a "Pause" button in the corner. */
(function () {
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const GOLD = ["#b8892f", "#c99a3c", "#d9b25c"], RED = ["#d0080b", "#e2393b"];

  // dir: 1 falls, -1 rises. per: how many for a laptop-sized screen.
  const KINDS = {
    snow: { dir: 1, per: 36, v: [16, 34], size: [6, 14], sway: 20, spin: 0.3, colours: [...GOLD, ...GOLD, ...RED], draw: flake, extra: { per: 36, size: [1.2, 2.6], draw: dot, colours: GOLD } },
    candlelight: { dir: -1, per: 26, v: [8, 18], size: [2, 4.5], sway: 12, spin: 0, colours: ["#e8a93c", "#f0c265", "#d98a26"], draw: glow },
    ash: { dir: 1, per: 70, v: [10, 24], size: [1.5, 4], sway: 16, spin: 0.5, colours: ["#5d5659", "#7b7376", "#3b3537"], draw: ash },
    ashlight: { dir: 1, per: 16, v: [8, 16], size: [1.2, 3], sway: 14, spin: 0.4, colours: ["#5d5659", "#7b7376"], draw: ash },
    palms: { dir: 1, per: 10, v: [22, 42], size: [34, 64], sway: 34, spin: 0.35, colours: ["#2f7a3d", "#4c9546", "#1f5f35"], draw: palm },
    light: { dir: -1, per: 54, v: [14, 34], size: [2, 5.5], sway: 10, spin: 0, colours: ["#e9b93f", "#f3d070", "#d79c22"], draw: glow },
    flames: { dir: -1, per: 24, v: [30, 62], size: [9, 18], sway: 18, spin: 0, colours: ["#ee5a1c", "#f07d1f", "#e8431a"], draw: flame },
    junkanoo: { dir: 1, per: 60, v: [30, 58], size: [8, 16], sway: 30, spin: 1.6, colours: ["#00778b", "#0aa3b8", "#ffc72c", "#111111"], draw: crepe },
    festival: { dir: 1, per: 52, v: [28, 54], size: [8, 15], sway: 28, spin: 1.5, colours: ["#d0080b", "#e2393b", "#c99a3c", "#ffffff"], draw: crepe },
    grain: { dir: 1, per: 44, v: [20, 40], size: [4, 7], sway: 16, spin: 0.7, colours: ["#c8922b", "#ddb04a", "#a8741f"], draw: grain },
  };

  function dot(c, p) { c.beginPath(); c.arc(0, 0, p.size, 0, 6.3); c.fill(); }
  function glow(c, p, t) {
    c.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(t * 1.8 + p.phase * 3));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, p.size * 3.4);
    g.addColorStop(0, p.colour); g.addColorStop(0.28, p.colour + "aa"); g.addColorStop(1, p.colour + "00");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.size * 3.4, 0, 6.3); c.fill();
  }
  function flake(c, p) {
    const s = p.size; c.lineWidth = Math.max(1, s / 9); c.lineCap = "round"; c.beginPath();
    for (let a = 0; a < 6; a++) {
      c.save(); c.rotate((a * Math.PI) / 3); c.moveTo(0, 0); c.lineTo(0, -s);
      [[0.45, 0.32], [0.72, 0.22]].forEach(([at, l]) => { c.moveTo(s * l, -s * (at + l * 0.8)); c.lineTo(0, -s * at); c.lineTo(-s * l, -s * (at + l * 0.8)); });
      c.restore();
    }
    c.stroke();
  }
  function ash(c, p) { const s = p.size; c.beginPath(); c.moveTo(-s, -s * 0.3); c.lineTo(s * 0.2, -s * 0.8); c.lineTo(s, s * 0.1); c.lineTo(-s * 0.1, s * 0.7); c.fill(); }
  function palm(c, p) {
    const s = p.size; c.lineCap = "round"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, s * 0.55); c.quadraticCurveTo(s * 0.1, 0, 0, -s * 0.5); c.stroke();
    for (let i = 0; i < 9; i++) {
      const y = s * (0.32 - i * 0.09), l = s * (0.42 - Math.abs(i - 3) * 0.035);
      [-1, 1].forEach((k) => { c.beginPath(); c.moveTo(s * 0.03, y); c.quadraticCurveTo(k * l * 0.6, y - s * 0.16, k * l, y - s * 0.12); c.quadraticCurveTo(k * l * 0.55, y - s * 0.08, s * 0.03, y + s * 0.035); c.fill(); });
    }
  }
  // A tongue of fire: glow, red-orange body, yellow heart, tip that flickers
  function flame(c, p, t) {
    const s = p.size, a = p.alpha, w = Math.sin(t * 6 + p.phase * 4) * s * 0.35;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, s * 2.4);
    g.addColorStop(0, "rgba(245,130,30,0.35)"); g.addColorStop(1, "rgba(245,130,30,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 2.4, 0, 6.3); c.fill();
    const tongue = (k, colour) => {
      c.fillStyle = colour; c.beginPath(); c.moveTo(w * k, -s * 1.7 * k);
      c.bezierCurveTo(s * 0.1 * k, -s * 0.8 * k, s * 0.95 * k, -s * 0.35 * k, s * 0.7 * k, s * 0.45 * k);
      c.bezierCurveTo(s * 0.55 * k, s * 1.05 * k, -s * 0.6 * k, s * 1.05 * k, -s * 0.7 * k, s * 0.35 * k);
      c.bezierCurveTo(-s * 0.75 * k, -s * 0.05 * k, -s * 0.42 * k, -s * 0.2 * k, -s * 0.38 * k, -s * 0.62 * k);
      c.bezierCurveTo(-s * 0.12 * k, -s * 0.45 * k, -s * 0.2 * k, -s * 1.1 * k, w * k, -s * 1.7 * k); c.fill();
    };
    c.globalAlpha = a; tongue(1, p.colour); c.translate(0, s * 0.28); tongue(0.55, "#ffd257");
  }
  function crepe(c, p, t) { c.scale(Math.cos(t * 2.4 + p.phase * 5), 1); c.fillRect(-p.size * 0.22, -p.size * 0.6, p.size * 0.44, p.size * 1.2); }
  function grain(c, p) { c.beginPath(); c.ellipse(0, 0, p.size * 0.45, p.size, 0, 0, 6.3); c.fill(); }

  let raf = 0, cv, cx, w, h, parts, kind;
  function make(k, any) {
    return { k, x: rand(0, w), y: any ? rand(0, h) : kind.dir > 0 ? -70 : h + 40, size: rand(...k.size), v: rand(...kind.v), phase: rand(0, 6.3), rate: rand(0.3, 0.9), rot: kind.spin ? rand(0, 6.3) : 0, vr: rand(-kind.spin, kind.spin), alpha: k === KINDS.palms ? rand(0.35, 0.7) : rand(0.55, 0.95), colour: pick(k.colours) };
  }
  function fit() {
    const r = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    cv.width = w * r; cv.height = h * r; cx.setTransform(r, 0, 0, r, 0, 0);
    const f = Math.min(1.3, Math.max(0.35, (w * h) / 1e6));
    parts = Array.from({ length: Math.round(kind.per * f) }, () => make(kind, true));
    if (kind.extra) parts.push(...Array.from({ length: Math.round(kind.extra.per * f) }, () => make(kind.extra, true)));
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (cx) cx.clearRect(0, 0, w, h); }
  function start(name) {
    stop(); kind = KINDS[name];
    if (!kind || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    cv = document.getElementById("effects"); cx = cv.getContext("2d"); fit(); onresize = fit;
    let last = performance.now();
    (function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(((now || last) - last) / 1000, 0.05), t = (now || last) / 1000; last = now || last;
      cx.clearRect(0, 0, w, h);
      parts.forEach((p, i) => {
        p.y += p.v * dt * kind.dir; p.phase += p.rate * dt; p.x += Math.sin(p.phase) * kind.sway * dt; p.rot += p.vr * dt;
        if (p.y > h + 75 || p.y < -75 || p.x < -80 || p.x > w + 80) p = parts[i] = make(p.k, false);
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = p.alpha; cx.fillStyle = cx.strokeStyle = p.colour; p.k.draw(cx, p, t); cx.restore();
      });
    })();
    return true;
  }
  window.Effects = { start, stop };
})();
