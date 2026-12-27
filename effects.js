/* The seasonal effects. One canvas over the page, never blocks clicks, paused when the tab is hidden.
   Off for anyone whose device asks for less motion, and there's a "Pause" button in the corner.
   Everything has depth: most pieces are small and far away, a few are close, bigger and out of focus,
   the way a camera would see them. Shapes are drawn once, slightly different each time, then reused. */
(function () {
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // dir: 1 falls, -1 rises. per: how many on a laptop-sized screen. size: far to near.
  const KINDS = {
    snow: { dir: 1, per: 62, v: [14, 58], size: [3, 17], sway: 22, spin: 0.25, colours: ["#b8892f", "#c99a3c", "#d6b063", "#c99a3c", "#cf3a3c"], draw: flake },
    candlelight: { dir: -1, per: 20, v: [6, 18], size: [3, 16], sway: 12, colours: ["#eaa63a", "#f2c06a"], draw: light, pulse: 1 },
    ash: { dir: 1, per: 90, v: [9, 34], size: [1, 5], sway: 24, spin: 0.7, colours: ["#4f484a", "#726a6c", "#8f8788"], draw: ash },
    ashlight: { dir: 1, per: 18, v: [7, 20], size: [1, 3.5], sway: 18, spin: 0.5, colours: ["#5d5659", "#8f8788"], draw: ash },
    light: { dir: -1, per: 34, v: [8, 30], size: [2, 18], sway: 12, colours: ["#efbf45", "#f6d885", "#e2a52c"], draw: light, pulse: 1 },
    embers: { dir: -1, per: 70, v: [50, 170], size: [0.8, 3.2], sway: 70, colours: ["#ff7a1a", "#ffa63d", "#f2541b"], ember: 1 },
    junkanoo: { dir: 1, per: 60, v: [40, 100], size: [5, 15], sway: 46, spin: 1.3, tumble: 1, colours: ["#00778b", "#1597a8", "#f2bd2c", "#161616"], draw: paper },
  };

  function light(c, s, col) {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, s);
    g.addColorStop(0, col + "e6"); g.addColorStop(0.18, col + "99"); g.addColorStop(0.5, col + "2e"); g.addColorStop(1, col + "00");
    c.fillStyle = g; c.fillRect(-s, -s, s * 2, s * 2);
  }
  // Ice crystals: every one gets its own branching, six arms alike
  function flake(c, s, col) {
    c.strokeStyle = c.fillStyle = col; c.lineCap = "round";
    if (s < 5) { c.beginPath(); c.arc(0, 0, s * 0.42, 0, 6.3); c.fill(); return; }
    const n = 3 + Math.floor(rand(0, 3)), br = Array.from({ length: n }, (_, i) => [0.24 + (i / n) * 0.66 + rand(-0.03, 0.03), rand(0.12, 0.34) * (1.1 - i / n / 1.6)]), hub = rand(0.1, 0.2);
    for (let a = 0; a < 6; a++) {
      c.save(); c.rotate((a * Math.PI) / 3);
      c.lineWidth = Math.max(0.7, s * 0.055); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s); c.stroke();
      c.lineWidth = Math.max(0.5, s * 0.038); c.beginPath();
      br.forEach(([at, l]) => [-1, 1].forEach((k) => { c.moveTo(0, -s * at); c.lineTo(k * s * l * 0.87, -s * (at + l * 0.5)); }));
      c.moveTo(0, -s * hub); c.lineTo(s * hub * 0.87, -s * hub * 0.5); c.stroke(); c.restore();
    }
  }
  function ash(c, s, col) {
    c.fillStyle = col; c.beginPath(); const n = 7;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, q = s * rand(0.45, 1.05); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.6); }
    c.closePath(); c.fill();
  }
  // Torn crepe paper with a soft fold
  function paper(c, s, col) {
    const w = s * rand(0.35, 0.6), q = () => rand(-0.08, 0.08) * s;
    c.beginPath(); c.moveTo(-w + q(), -s + q()); c.quadraticCurveTo(q() * 3, -s * 0.9, w + q(), -s + q()); c.quadraticCurveTo(w + s * 0.18, 0, w + q(), s + q()); c.lineTo(-w + q(), s + q()); c.quadraticCurveTo(-w + s * 0.18, 0, -w, -s); c.closePath();
    c.fillStyle = col; c.fill(); const g = c.createLinearGradient(-w, 0, w, 0);
    g.addColorStop(0, "rgba(0,0,0,0.25)"); g.addColorStop(0.45, "rgba(255,255,255,0.22)"); g.addColorStop(1, "rgba(0,0,0,0.12)"); c.fillStyle = g; c.fill();
  }

  // Draw a shape once onto its own small picture. Near ones are softened by drawing it, then scaling through a tiny copy.
  function sprite(kind, z, ratio) {
    const s = kind.size[0] + (kind.size[1] - kind.size[0]) * z, soft = kind.draw !== light && z > 0.82 ? 1 : 0;
    const half = Math.ceil(s * 1.25 + 4), px = Math.ceil(half * 2 * ratio);
    let cv = Object.assign(document.createElement("canvas"), { width: px, height: px }), c = cv.getContext("2d");
    c.scale(ratio, ratio); c.translate(half, half); kind.draw(c, s, pick(kind.colours));
    if (soft) {
      const m = Math.max(6, Math.ceil(px * 0.42)), a = Object.assign(document.createElement("canvas"), { width: m, height: m }), b = Object.assign(document.createElement("canvas"), { width: px, height: px });
      const ac = a.getContext("2d"), bc = b.getContext("2d"); ac.imageSmoothingQuality = bc.imageSmoothingQuality = "high";
      ac.drawImage(cv, 0, 0, m, m); bc.globalAlpha = 0.4;
      [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].forEach(([x, y]) => bc.drawImage(a, x * ratio, y * ratio, px, px)); cv = b;
    }
    return { cv, half };
  }

  let raf = 0, cv, cx, w, h, parts, kind, pool, ratio;
  function make(any) {
    const z = Math.pow(Math.random(), 2.1), p = { z, x: rand(0, w), y: any ? rand(0, h) : kind.dir > 0 ? -kind.size[1] * 1.3 : h + kind.size[1] * 1.3, v: kind.v[0] + (kind.v[1] - kind.v[0]) * z * rand(0.8, 1.2), phase: rand(0, 6.3), rate: rand(0.35, 1), rot: rand(0, 6.3), vr: rand(-1, 1) * (kind.spin || 0), alpha: rand(0.55, 0.95) * (z > 0.82 ? 0.6 : 1) };
    if (kind.ember) return Object.assign(p, { size: kind.size[0] + (kind.size[1] - kind.size[0]) * z, colour: pick(kind.colours), life: rand(0.35, 1) });
    p.s = pool.reduce((a, b) => (Math.abs(b.z - z) + Math.random() * 0.09 < Math.abs(a.z - z) + Math.random() * 0.09 ? b : a)); return p;
  }
  function fit() {
    ratio = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    cv.width = w * ratio; cv.height = h * ratio;
    parts = Array.from({ length: Math.round(kind.per * Math.min(1.3, Math.max(0.4, (w * h) / 1e6))) }, () => make(true));
  }
  // Pentecost: sparks blown up off a fire. Each one streaks along its own path and burns out on the way.
  function ember(p, dt, t) {
    const vx = Math.sin(p.phase + p.y * 0.012) * kind.sway * (0.4 + p.z), vy = -p.v, up = 1 - p.y / h;
    p.x += vx * dt; const fade = Math.max(0, 1 - up / p.life) * (0.7 + 0.3 * Math.sin(t * 9 + p.phase * 7)); if (up > p.life) return true;
    const L = 0.05 + p.z * 0.05;
    cx.globalCompositeOperation = "source-over"; cx.lineCap = "round"; cx.globalAlpha = 0.16 * fade; cx.strokeStyle = p.colour; cx.lineWidth = p.size * 5;
    cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - vx * L, p.y - vy * L); cx.stroke();
    cx.globalAlpha = 0.95 * fade; cx.lineWidth = p.size; cx.stroke();
    return false;
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; if (cx) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); } }
  function start(name) {
    stop(); kind = KINDS[name];
    if (!kind || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    cv = document.getElementById("effects"); cx = cv.getContext("2d"); ratio = Math.min(devicePixelRatio || 1, 2);
    pool = kind.ember ? [] : Array.from({ length: 26 }, (_, i) => { const z = Math.pow(i / 25, 1.6); return Object.assign(sprite(kind, z, ratio), { z }); });
    fit(); onresize = fit;
    let last = performance.now();
    (function tick(now) {
      raf = requestAnimationFrame(tick); now = now || last;
      const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000; last = now;
      cx.setTransform(ratio, 0, 0, ratio, 0, 0); cx.globalCompositeOperation = "source-over"; cx.clearRect(0, 0, w, h);
      parts.forEach((p, i) => {
        p.y += p.v * dt * kind.dir; const out = kind.size[1] * 1.4 + 8;
        if (p.y > h + out || p.y < -out || p.x < -out - 40 || p.x > w + out + 40) { parts[i] = make(false); return; }
        if (kind.ember) { if (ember(p, dt, t)) parts[i] = make(false); return; }
        p.phase += p.rate * dt; const lean = Math.sin(p.phase); p.x += lean * kind.sway * (0.35 + p.z) * dt; p.rot += p.vr * dt;
        cx.setTransform(ratio, 0, 0, ratio, p.x * ratio, p.y * ratio); cx.rotate(p.rot + (kind.spin ? lean * 0.35 : 0));
        if (kind.tumble) cx.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(p.phase * 2.3)));
        cx.globalAlpha = p.alpha * (kind.pulse ? 0.7 + 0.3 * Math.sin(t * 1.1 + p.phase * 4) : 1);
        cx.drawImage(p.s.cv, -p.s.half, -p.s.half, p.s.half * 2, p.s.half * 2);
      });
    })();
    return true;
  }
  window.Effects = { start, stop };
})();
