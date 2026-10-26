// Fig. 1: a synthetic phase-folded transit light curve, drawn once on load.
(function () {
  const svg = document.getElementById("lightcurve");
  if (!svg) return;
  const NS = "http://www.w3.org/2000/svg";
  const W = 560, H = 320, L = 50, R = 12, T = 16, B = 30;

  // Deterministic noise so the figure is the same on every visit.
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => {
    const u = rand() || 1e-9, v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // Trapezoid-with-limb-darkening-ish transit: depth 900 ppm, total width 0.08 in phase.
  const depth = 900e-6, half = 0.04, ingress = 0.012;
  const model = (p) => {
    const x = Math.abs(p);
    if (x >= half) return 1;
    if (x > half - ingress) return 1 - depth * (half - x) / ingress * 0.85;
    const c = x / (half - ingress);
    return 1 - depth * (1 - 0.15 * c * c);
  };

  const xmin = -0.15, xmax = 0.15, ymin = 1 - 1500e-6, ymax = 1 + 500e-6;
  const sx = (p) => L + (p - xmin) / (xmax - xmin) * (W - L - R);
  const sy = (f) => T + (ymax - f) / (ymax - ymin) * (H - T - B);

  const el = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  // Axes and ticks.
  svg.appendChild(el("line", { class: "axis", x1: L, y1: H - B, x2: W - R, y2: H - B }));
  svg.appendChild(el("line", { class: "axis", x1: L, y1: T, x2: L, y2: H - B }));
  [1, 1 - 500e-6, 1 - 1000e-6].forEach((f) => {
    svg.appendChild(el("line", { class: "axis", x1: L - 4, y1: sy(f), x2: L, y2: sy(f) }));
    const t = el("text", { class: "tick", x: L - 8, y: sy(f) + 3, "text-anchor": "end" });
    t.textContent = f === 1 ? "0" : "−" + Math.round((1 - f) * 1e6);
    svg.appendChild(t);
  });
  [-0.1, 0, 0.1].forEach((p) => {
    const t = el("text", { class: "tick", x: sx(p), y: H - B + 18, "text-anchor": "middle" });
    t.textContent = p === 0 ? "0" : (p > 0 ? "+" : "−") + Math.abs(p).toFixed(1);
    svg.appendChild(t);
  });

  // Data points.
  const g = el("g", {});
  for (let i = 0; i < 420; i++) {
    const p = xmin + rand() * (xmax - xmin);
    const f = model(p) + gauss() * 230e-6;
    if (f < ymin || f > ymax) continue;
    g.appendChild(el("circle", { class: "pt", cx: sx(p).toFixed(1), cy: sy(f).toFixed(1), r: 1.6 }));
  }
  svg.appendChild(g);

  // Model line, drawn in.
  let d = "";
  for (let i = 0; i <= 600; i++) {
    const p = xmin + (xmax - xmin) * i / 600;
    d += (i ? "L" : "M") + sx(p).toFixed(1) + " " + sy(model(p)).toFixed(1);
  }
  const path = el("path", { class: "model", d });
  svg.appendChild(path);

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && path.getTotalLength) {
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    path.getBoundingClientRect();
    path.style.transition = "stroke-dashoffset 2.2s cubic-bezier(.6,.1,.2,1) .3s";
    path.style.strokeDashoffset = 0;
  }
})();
