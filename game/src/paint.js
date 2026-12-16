// Procedural painters for Twinlight Atelier. Every scene is drawn twice
// from the same code: variant 0 is the original picture, variant 1 carries
// the planted differences listed in scenes.js. No images, no network.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}
function grad(ctx, x, y, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  stops.forEach(([at, colour]) => g.addColorStop(at, colour));
  return g;
}
// Deterministic scatter so both panels (and every screenshot) agree.
function scatter(seed, count) {
  let s = seed >>> 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const a = s / 4294967296;
    s = (s * 1664525 + 1013904223) >>> 0;
    out.push([a, s / 4294967296]);
  }
  return out;
}

class Panel {
  constructor(ctx, x, y, w, h, variant, t) {
    this.c = ctx; this.x = x; this.y = y; this.w = w; this.h = h;
    this.v = variant; this.t = t;
  }
  X(u) { return this.x + u * this.w; }
  Y(u) { return this.y + u * this.h; }
  S(u) { return u * this.w; }
  rect(u, v, w, h, fill) {
    this.c.fillStyle = fill;
    this.c.fillRect(this.X(u), this.Y(v), w * this.w, h * this.h);
  }
  rrect(u, v, w, h, r, fill) {
    rr(this.c, this.X(u), this.Y(v), w * this.w, h * this.h, r * this.w);
    this.c.fillStyle = fill;
    this.c.fill();
  }
  circ(u, v, r, fill) { circle(this.c, this.X(u), this.Y(v), r * this.w, fill); }
  ell(u, v, rx, ry, fill, rot = 0) {
    ellipse(this.c, this.X(u), this.Y(v), rx * this.w, ry * this.h, fill, rot);
  }
  tri(a, b, c, fill) {
    poly(this.c, [[this.X(a[0]), this.Y(a[1])], [this.X(b[0]), this.Y(b[1])], [this.X(c[0]), this.Y(c[1])]], fill);
  }
  seg(a, b, stroke, width) {
    line(this.c, this.X(a[0]), this.Y(a[1]), this.X(b[0]), this.Y(b[1]), stroke, width * this.w);
  }
  text(str, u, v, size, fill, align = 'center', weight = 700) {
    const c = this.c;
    c.fillStyle = fill;
    c.font = `${weight} ${size * this.w}px Georgia, 'Times New Roman', serif`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, this.X(u), this.Y(v));
  }
}

function cloud(p, u, v, s, fill) {
  p.ell(u, v, 0.055 * s, 0.030 * s, fill);
  p.ell(u - 0.045 * s, v + 0.012 * s, 0.040 * s, 0.024 * s, fill);
  p.ell(u + 0.048 * s, v + 0.012 * s, 0.042 * s, 0.025 * s, fill);
}
function gull(p, u, v, s, stroke) {
  const c = p.c;
  c.beginPath();
  c.arc(p.X(u - 0.018 * s), p.Y(v), 0.018 * s * p.w, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(p.X(u + 0.018 * s), p.Y(v), 0.018 * s * p.w, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke;
  c.lineWidth = 0.004 * p.w;
  c.lineCap = 'round';
  c.stroke();
}
function pine(p, u, v, s, dark, snow) {
  p.rect(u - 0.006 * s, v - 0.05 * s, 0.012 * s, 0.05 * s, '#5b3a26');
  for (let i = 0; i < 3; i++) {
    const wdt = (0.045 - i * 0.010) * s;
    const top = v - (0.10 + i * 0.055) * s;
    p.tri([u - wdt, top + 0.075 * s], [u + wdt, top + 0.075 * s], [u, top], dark);
    if (snow) p.tri([u - wdt * 0.45, top + 0.034 * s], [u + wdt * 0.45, top + 0.034 * s], [u, top], '#f4f9ff');
  }
}
function lantern(p, u, v, s, body, glow) {
  p.ell(u, v, 0.030 * s, 0.040 * s, glow);
  p.ell(u, v, 0.021 * s, 0.031 * s, body);
  p.rect(u - 0.012 * s, v - 0.038 * s, 0.024 * s, 0.008 * s, '#3a2430');
  p.rect(u - 0.012 * s, v + 0.030 * s, 0.024 * s, 0.008 * s, '#3a2430');
  p.seg([u, v + 0.038 * s], [u, v + 0.070 * s], '#ffd166', 0.003);
  p.circ(u, v + 0.075 * s, 0.005 * s, '#ffd166');
}
function plantPot(p, u, v, s, pot, leaf, flower) {
  p.tri([u - 0.030 * s, v], [u + 0.030 * s, v], [u + 0.022 * s, v + 0.055 * s], pot);
  p.tri([u - 0.030 * s, v], [u - 0.022 * s, v + 0.055 * s], [u + 0.022 * s, v + 0.055 * s], pot);
  p.rect(u - 0.034 * s, v - 0.012 * s, 0.068 * s, 0.014 * s, pot);
  for (let i = -2; i <= 2; i++) {
    p.ell(u + i * 0.016 * s, v - 0.045 * s - Math.abs(i) * -0.006 * s, 0.014 * s, 0.030 * s, leaf, i * 0.45);
  }
  if (flower) {
    for (let i = -1; i <= 1; i++) p.circ(u + i * 0.026 * s, v - 0.075 * s, 0.010 * s, flower);
  }
}
function cat(p, u, v, s, fur, bow) {
  p.ell(u, v, 0.045 * s, 0.032 * s, fur);                 // body
  p.circ(u - 0.045 * s, v - 0.030 * s, 0.026 * s, fur);   // head
  p.tri([u - 0.066 * s, v - 0.045 * s], [u - 0.052 * s, v - 0.048 * s], [u - 0.062 * s, v - 0.072 * s], fur);
  p.tri([u - 0.040 * s, v - 0.050 * s], [u - 0.026 * s, v - 0.045 * s], [u - 0.034 * s, v - 0.072 * s], fur);
  const c = p.c;                                          // tail curl
  c.beginPath();
  c.arc(p.X(u + 0.052 * s), p.Y(v - 0.010 * s), 0.030 * s * p.w, -0.4, 2.2);
  c.strokeStyle = fur; c.lineWidth = 0.011 * s * p.w; c.lineCap = 'round'; c.stroke();
  p.circ(u - 0.053 * s, v - 0.032 * s, 0.0035 * s, '#1d1d26');
  p.circ(u - 0.037 * s, v - 0.032 * s, 0.0035 * s, '#1d1d26');
  if (bow) {
    p.tri([u - 0.045 * s, v - 0.058 * s], [u - 0.068 * s, v - 0.070 * s], [u - 0.066 * s, v - 0.044 * s], bow);
    p.tri([u - 0.045 * s, v - 0.058 * s], [u - 0.022 * s, v - 0.070 * s], [u - 0.024 * s, v - 0.044 * s], bow);
    p.circ(u - 0.045 * s, v - 0.058 * s, 0.006 * s, bow);
  }
}

function paintHarbor(p) {
  const c = p.c, v = p.v;
  p.rect(0, 0, 1, 0.62, grad(c, p.x, p.y, p.h * 0.62, [[0, '#2e4a7d'], [0.55, '#e88a5a'], [1, '#ffd9a0']]));
  // sun (difference 1: gold -> coral, rays shrink)
  p.circ(0.160, 0.180, 0.085, 'rgba(255,205,120,0.35)');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const r1 = 0.058, r2 = v ? 0.072 : 0.088;
    p.seg([0.160 + Math.cos(a) * r1, 0.180 + Math.sin(a) * r1 * 1.25],
          [0.160 + Math.cos(a) * r2, 0.180 + Math.sin(a) * r2 * 1.25],
          v ? '#ff8a70' : '#ffd166', 0.007);
  }
  p.circ(0.160, 0.180, 0.052, v ? '#ff7a5c' : '#ffcf5e');
  cloud(p, 0.38, 0.13, 1.1, 'rgba(255,235,220,0.9)');
  cloud(p, 0.78, 0.10, 0.9, 'rgba(255,225,205,0.85)');
  cloud(p, 0.55, 0.24, 0.7, 'rgba(255,240,225,0.7)');
  gull(p, 0.46, 0.20, 1, '#33415e');
  if (!v) gull(p, 0.620, 0.150, 1.25, '#26324e');        // difference 4
  gull(p, 0.70, 0.26, 0.8, '#33415e');
  gull(p, 0.30, 0.30, 0.7, '#3d4c6e');
  // distant headland + cottages
  poly(c, [[p.X(0), p.Y(0.62)], [p.X(0), p.Y(0.46)], [p.X(0.22), p.Y(0.40)],
           [p.X(0.42), p.Y(0.50)], [p.X(0.58), p.Y(0.62)]], '#4a5d7e');
  const cottage = (u, base, s, wall, roof) => {
    p.rect(u - 0.045 * s, base - 0.075 * s, 0.09 * s, 0.075 * s, wall);
    p.tri([u - 0.056 * s, base - 0.075 * s], [u + 0.056 * s, base - 0.075 * s], [u, base - 0.125 * s], roof);
    p.rect(u - 0.010 * s, base - 0.045 * s, 0.020 * s, 0.045 * s, '#4a3226');
  };
  cottage(0.115, 0.545, 1, '#f2e3c8', '#b5503c');
  cottage(0.255, 0.540, 1.15, '#e8d8f0', '#5a4a8a');
  cottage(0.385, 0.555, 0.9, '#d8ecd8', '#3c7a5a');
  p.rect(0.095, 0.495, 0.022, 0.028, '#ffd166');
  p.rect(0.242, 0.450, 0.026, 0.030, v ? '#2c3550' : '#ffd166'); // difference 5
  p.rect(0.268, 0.490, 0.020, 0.026, '#ffd166');
  p.rect(0.375, 0.508, 0.020, 0.024, '#ffe9a8');
  // lighthouse on its rock (difference 2: middle stripe)
  poly(c, [[p.X(0.76), p.Y(0.62)], [p.X(0.80), p.Y(0.54)], [p.X(0.90), p.Y(0.54)], [p.X(0.95), p.Y(0.62)]], '#3d4a63');
  const stripes = ['#f6f1e7', '#d84a3c', '#f6f1e7', v ? '#2a9d8f' : '#d84a3c', '#f6f1e7'];
  stripes.forEach((colour, i) => {
    const top = 0.235 + i * 0.062, wdt = 0.034 - i * 0.0022;
    poly(c, [[p.X(0.845 - wdt), p.Y(top + 0.062)], [p.X(0.845 + wdt), p.Y(top + 0.062)],
             [p.X(0.845 + wdt - 0.002), p.Y(top)], [p.X(0.845 - wdt + 0.002), p.Y(top)]], colour);
  });
  p.rect(0.818, 0.195, 0.054, 0.045, '#2c3550');
  p.circ(0.845, 0.217, 0.016, '#ffe9a8');
  p.tri([0.812, 0.198], [0.878, 0.198], [0.845, 0.150], '#22304a');
  p.rect(0.838, 0.470, 0.015, 0.030, '#22304a');
  // sea
  p.rect(0, 0.62, 1, 0.38, grad(c, p.x, p.Y(0.62), p.h * 0.38, [[0, '#3a7ca8'], [1, '#1d4e6e']]));
  scatter(7, 46).forEach(([a, b], i) => {
    const u = 0.02 + a * 0.96, w = 0.62 + b * 0.34;
    p.seg([u, w], [u + 0.028 + (i % 3) * 0.010, w], i % 4 ? 'rgba(190,230,250,0.5)' : 'rgba(255,214,150,0.75)', 0.004);
  });
  p.ell(0.160, 0.665, 0.045, 0.010, 'rgba(255,205,110,0.55)');
  p.ell(0.160, 0.720, 0.060, 0.010, 'rgba(255,205,110,0.35)');
  // boats
  const boat = (u, base, s, hull, sail, mastH) => {
    p.seg([u, base], [u, base - mastH * s], '#4a3226', 0.006);
    p.tri([u + 0.006 * s, base - mastH * s], [u + 0.006 * s, base - 0.02 * s], [u + 0.075 * s, base - 0.02 * s], sail);
    p.tri([u - 0.006 * s, base - mastH * 0.82 * s], [u - 0.006 * s, base - 0.02 * s], [u - 0.055 * s, base - 0.02 * s], '#f6f1e7');
    poly(c, [[p.X(u - 0.075 * s), p.Y(base)], [p.X(u + 0.085 * s), p.Y(base)],
             [p.X(u + 0.060 * s), p.Y(base + 0.038 * s)], [p.X(u - 0.050 * s), p.Y(base + 0.038 * s)]], hull);
  };
  boat(0.155, 0.700, 0.85, '#7a4a8a', '#f2e3c8', 0.20);
  boat(0.360, 0.715, 1.25, '#b5503c', v ? '#2a9d8f' : '#fff6e0', 0.24); // difference 3
  if (v) { // stripes appear on the changed sail
    p.seg([0.372, 0.520], [0.425, 0.660], '#ffd166', 0.010);
    p.seg([0.372, 0.585], [0.445, 0.690], '#ffd166', 0.010);
  }
  boat(0.600, 0.690, 0.7, '#2a6a8a', '#ffd9a0', 0.19);
  // dock, flag (difference 6), crates, barrels
  p.rect(0.62, 0.735, 0.38, 0.022, '#6e4a30');
  for (let i = 0; i < 5; i++) p.rect(0.645 + i * 0.085, 0.757, 0.016, 0.075, '#54382a');
  p.seg([0.700, 0.735], [0.700, 0.445], '#3a2c22', 0.006);
  poly(c, [[p.X(0.700), p.Y(0.445)], [p.X(0.765), p.Y(0.478)], [p.X(0.700), p.Y(0.518)]],
       v ? '#7a4ae0' : '#e04a6a');
  p.circ(0.718, 0.482, 0.009, '#fff6e0');
  p.rrect(0.795, 0.665, 0.062, 0.070, 0.006, '#a8743c');
  p.rrect(0.810, 0.600, 0.050, 0.065, 0.006, '#c08a4a');
  p.seg([0.795, 0.700], [0.857, 0.700], '#7a5528', 0.005);
  p.ell(0.925, 0.700, 0.026, 0.038, '#8a5a34');
  p.seg([0.900, 0.685], [0.950, 0.685], '#5e3d22', 0.006);
  p.seg([0.900, 0.720], [0.950, 0.720], '#5e3d22', 0.006);
  // buoy (difference 7) and jumping fish (difference 8)
  p.ell(0.905, 0.845, 0.035, 0.012, 'rgba(220,245,255,0.5)');
  p.tri([0.878, 0.835], [0.932, 0.835], [0.905, 0.745], '#e04a3c');
  if (!v) p.rect(0.888, 0.790, 0.034, 0.018, '#fff6e0');
  p.circ(0.905, 0.738, 0.010, '#ffd166');
  if (!v) {
    p.ell(0.530, 0.850, 0.038, 0.020, '#7fd0e0', -0.5);
    p.tri([0.492, 0.872], [0.478, 0.838], [0.505, 0.845], '#4aa8c0');
    p.circ(0.552, 0.838, 0.005, '#173a4a');
    p.ell(0.530, 0.905, 0.045, 0.011, 'rgba(220,245,255,0.65)');
  } else {
    p.ell(0.530, 0.905, 0.045, 0.011, 'rgba(220,245,255,0.35)');
  }
  p.rrect(0.035, 0.800, 0.070, 0.062, 0.006, '#a8743c');
  p.rrect(0.050, 0.745, 0.052, 0.055, 0.006, '#c08a4a');
  p.circ(0.070, 0.770, 0.012, '#e04a6a');
  p.circ(0.088, 0.782, 0.010, '#ffb454');
}

function paintGreenhouse(p) {
  const c = p.c, v = p.v;
  p.rect(0, 0, 1, 1, grad(c, p.x, p.y, p.h, [[0, '#bfe8d8'], [0.6, '#e8f4dc'], [1, '#c8a878']]));
  // glass roof panes
  for (let i = 0; i <= 6; i++) p.seg([i / 6, 0], [0.5 + (i / 6 - 0.5) * 0.55, 0.30], 'rgba(70,110,90,0.55)', 0.006);
  p.seg([0, 0.30], [1, 0.30], 'rgba(70,110,90,0.6)', 0.008);
  for (let i = 0; i <= 8; i++) p.seg([i / 8, 0.30], [i / 8, 0.86], 'rgba(70,110,90,0.28)', 0.004);
  p.circ(0.845, 0.120, 0.045, 'rgba(255,230,150,0.9)');
  cloud(p, 0.18, 0.12, 0.8, 'rgba(255,255,255,0.75)');
  // floor tiles
  p.rect(0, 0.86, 1, 0.14, '#b08954');
  for (let i = 0; i < 10; i++) p.seg([i / 10, 0.86], [i / 10 - 0.03, 1], 'rgba(120,85,45,0.6)', 0.004);
  p.seg([0, 0.925], [1, 0.925], 'rgba(120,85,45,0.6)', 0.004);
  // hanging lamp (difference 1)
  p.seg([0.500, 0], [0.500, 0.095], '#3a4a3a', 0.005);
  p.tri([0.452, 0.175], [0.548, 0.175], [0.500, 0.095], v ? '#7a4ae0' : '#e08a3c');
  p.circ(0.500, 0.185, 0.020, v ? '#c8b0ff' : '#ffe9a8');
  p.circ(0.500, 0.185, 0.045, v ? 'rgba(160,130,255,0.22)' : 'rgba(255,215,130,0.30)');
  // monstera left (difference 7: one big leaf)
  p.rrect(0.065, 0.720, 0.090, 0.140, 0.010, '#b5503c');
  p.rect(0.058, 0.705, 0.104, 0.028, '#9a4230');
  const leaf = (u, w, s, rot, colour) => p.ell(u, w, 0.035 * s, 0.075 * s, colour, rot);
  leaf(0.110, 0.560, 1.1, -0.25, '#2e7d4f');
  leaf(0.055, 0.600, 0.9, -0.7, '#35945e');
  leaf(0.165, 0.600, 0.9, 0.7, '#2a6e45');
  if (!v) leaf(0.110, 0.350, 1.15, 0.05, '#3aa868');
  leaf(0.075, 0.455, 0.85, -0.5, '#2e7d4f');
  leaf(0.150, 0.465, 0.8, 0.55, '#35945e');
  // shelves with jars and pots (difference 6: jar contents)
  const shelf = (base) => {
    p.rect(0.560, base, 0.330, 0.016, '#7a5528');
    p.tri([0.580, base + 0.016], [0.580, base + 0.055], [0.615, base + 0.016], '#5e3d22');
    p.tri([0.870, base + 0.016], [0.870, base + 0.055], [0.835, base + 0.016], '#5e3d22');
  };
  shelf(0.520); shelf(0.680);
  plantPot(p, 0.600, 0.455, 0.85, '#3c7a8a', '#35945e', '#ff7a9e');
  p.rrect(0.622, 0.432, 0.036, 0.088, 0.008, 'rgba(210,240,235,0.85)');
  if (!v) p.rect(0.626, 0.465, 0.028, 0.050, '#e08a3c');
  p.rect(0.620, 0.422, 0.040, 0.014, '#7a5528');
  plantPot(p, 0.715, 0.455, 0.8, '#b5503c', '#2e7d4f', '#ffd166');
  p.rrect(0.770, 0.445, 0.030, 0.075, 0.007, 'rgba(210,240,235,0.85)');
  p.rect(0.774, 0.478, 0.022, 0.038, '#7a4ae0');
  plantPot(p, 0.845, 0.458, 0.75, '#5a4a8a', '#35945e', null);
  plantPot(p, 0.615, 0.618, 0.9, '#c08a4a', '#2a6e45', '#ff9e5e');
  p.rrect(0.685, 0.600, 0.034, 0.080, 0.008, 'rgba(210,240,235,0.85)');
  p.rect(0.689, 0.632, 0.026, 0.044, '#3aa868');
  plantPot(p, 0.775, 0.618, 0.85, '#3c7a5a', '#35945e', '#ff7a9e');
  plantPot(p, 0.855, 0.620, 0.8, '#b5503c', '#2e7d4f', '#fff0f6');
  // wall clock (difference 8: hands move)
  p.circ(0.905, 0.420, 0.042, '#fff8ea');
  p.circ(0.905, 0.420, 0.042, 'rgba(0,0,0,0)');
  c.beginPath(); c.arc(p.X(0.905), p.Y(0.420), 0.042 * p.w, 0, Math.PI * 2);
  c.strokeStyle = '#5e3d22'; c.lineWidth = 0.007 * p.w; c.stroke();
  p.seg([0.905, 0.420], [0.905, 0.388], '#2c2c38', 0.006);
  p.seg([0.905, 0.420], v ? [0.880, 0.442] : [0.928, 0.435], '#2c2c38', 0.006);
  // bench, flower pots (difference 3), seedling trays
  p.rect(0.210, 0.735, 0.340, 0.020, '#7a5528');
  p.rect(0.230, 0.755, 0.018, 0.110, '#5e3d22');
  p.rect(0.510, 0.755, 0.018, 0.110, '#5e3d22');
  plantPot(p, 0.180, 0.700, 1.05, v ? '#2a9d8f' : '#e04a6a', '#35945e', '#ffd166');
  plantPot(p, 0.300, 0.668, 0.95, '#3c7a8a', '#2e7d4f', '#ff7a9e');
  plantPot(p, 0.410, 0.668, 0.95, '#c08a4a', '#3aa868', '#fff0f6');
  plantPot(p, 0.505, 0.672, 0.85, '#5a4a8a', '#2a6e45', '#ff9e5e');
  p.rrect(0.255, 0.800, 0.150, 0.035, 0.006, '#4a6a4a');
  for (let i = 0; i < 5; i++) p.ell(0.275 + i * 0.028, 0.792, 0.010, 0.018, '#3aa868', (i - 2) * 0.3);
  // cat with bow (difference 5) on a rug
  p.ell(0.350, 0.885, 0.130, 0.035, '#c85a7a');
  p.ell(0.350, 0.885, 0.100, 0.026, '#e08aa8');
  cat(p, 0.360, 0.845, 1.15, '#e8975a', v ? null : '#e04a6a');
  cat(p, 0.660, 0.855, 0.85, '#5a5a6e', null);
  // watering can (difference 4)
  const can = v ? '#e04a3c' : '#2a8a7a';
  p.rrect(0.825, 0.730, 0.075, 0.085, 0.012, can);
  p.tri([0.825, 0.760], [0.770, 0.700], [0.790, 0.685], can);
  p.circ(0.782, 0.692, 0.014, can);
  c.beginPath(); c.arc(p.X(0.905), p.Y(0.770), 0.032 * p.w, -1.2, 1.2);
  c.strokeStyle = can; c.lineWidth = 0.010 * p.w; c.stroke();
  p.rect(0.848, 0.712, 0.030, 0.020, can);
  // butterfly (difference 2), bees, hanging vines
  if (!v) {
    p.ell(0.745, 0.258, 0.020, 0.030, '#7a4ae0', -0.6);
    p.ell(0.775, 0.258, 0.020, 0.030, '#9a6aff', 0.6);
    p.ell(0.760, 0.272, 0.006, 0.026, '#2c2c38');
  }
  p.ell(0.300, 0.300, 0.012, 0.016, '#ffd166');
  p.seg([0.294, 0.300], [0.306, 0.300], '#2c2c38', 0.005);
  p.ell(0.295, 0.282, 0.014, 0.008, 'rgba(255,255,255,0.8)', -0.5);
  for (const u of [0.06, 0.30, 0.68, 0.94]) {
    p.seg([u, 0.30], [u + 0.01, 0.46], '#2e7d4f', 0.004);
    for (let i = 0; i < 4; i++) p.ell(u + 0.008 + (i % 2 ? 0.014 : -0.014), 0.345 + i * 0.038, 0.013, 0.020, '#35945e', i % 2 ? 0.7 : -0.7);
  }
  plantPot(p, 0.955, 0.800, 0.9, '#3c7a5a', '#2e7d4f', '#ffd166');
}

function paintMarket(p) {
  const c = p.c, v = p.v;
  p.rect(0, 0, 1, 1, grad(c, p.x, p.y, p.h, [[0, '#141a38'], [0.55, '#2c2350'], [1, '#4a2c4a']]));
  scatter(21, 70).forEach(([a, b]) => p.circ(0.01 + a * 0.98, 0.02 + b * 0.34, 0.0022, 'rgba(255,246,220,0.85)'));
  // moon (difference 2: crescent -> full)
  p.circ(0.500, 0.130, 0.055, 'rgba(255,240,200,0.22)');
  p.circ(0.500, 0.130, 0.038, '#ffeec2');
  if (!v) p.circ(0.522, 0.118, 0.034, '#1c2044');
  else { p.circ(0.488, 0.120, 0.007, '#e8d8a8'); p.circ(0.512, 0.145, 0.005, '#e8d8a8'); }
  // rooftops silhouette
  poly(c, [[p.X(0), p.Y(0.42)], [p.X(0), p.Y(0.30)], [p.X(0.16), p.Y(0.24)], [p.X(0.30), p.Y(0.32)],
           [p.X(0.44), p.Y(0.26)], [p.X(0.60), p.Y(0.34)], [p.X(0.74), p.Y(0.25)], [p.X(0.88), p.Y(0.32)],
           [p.X(1), p.Y(0.27)], [p.X(1), p.Y(0.42)]], '#1e1a36');
  scatter(33, 26).forEach(([a, b]) => p.rect(0.02 + a * 0.95, 0.30 + b * 0.10, 0.012, 0.016, 'rgba(255,209,102,0.8)'));
  // string lights (difference 3: one bulb out) + lanterns (difference 1)
  const wire = (y0, sag, seed, darkAt) => {
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, w = y0 + Math.sin(u * Math.PI) * sag;
      i ? c.lineTo(p.X(u), p.Y(w)) : c.moveTo(p.X(u), p.Y(w));
    }
    c.strokeStyle = 'rgba(20,16,34,0.9)'; c.lineWidth = 0.004 * p.w; c.stroke();
    const cols = ['#ffd166', '#ff7a9e', '#7fe0d8', '#ffb454', '#c8a8ff'];
    for (let i = 1; i < 12; i++) {
      const u = i / 12, w = y0 + Math.sin(u * Math.PI) * sag + 0.018;
      const out = darkAt === i;
      p.circ(u, w, out ? 0.007 : 0.011, out ? '#3a3650' : cols[(i + seed) % cols.length]);
      if (!out) p.circ(u, w, 0.020, 'rgba(255,220,160,0.16)');
    }
  };
  wire(0.155, 0.055, 0, -1);
  wire(0.235, 0.045, 2, v ? 10 : -1);   // bulb near x=0.835
  lantern(p, 0.140, 0.200, 1.15, v ? '#2a9d8f' : '#e04a3c', v ? 'rgba(90,220,200,0.20)' : 'rgba(255,120,90,0.22)');
  lantern(p, 0.360, 0.255, 0.95, '#ffb454', 'rgba(255,190,100,0.20)');
  lantern(p, 0.640, 0.250, 0.95, '#ff7a9e', 'rgba(255,140,175,0.20)');
  lantern(p, 0.920, 0.310, 1.0, '#7a4ae0', 'rgba(170,140,255,0.20)');
  lantern(p, 0.055, 0.360, 0.85, '#ffd166', 'rgba(255,220,130,0.20)');
  // ground
  p.rect(0, 0.82, 1, 0.18, '#33243e');
  for (let i = 0; i < 12; i++) p.ell(0.04 + i * 0.082, 0.885 + (i % 2) * 0.045, 0.034, 0.016, '#413052');
  // stalls
  const stall = (u, base, s, awningA, awningB, sign, signInk) => {
    p.rect(u - 0.115 * s, base - 0.300 * s, 0.018 * s, 0.300 * s, '#5e3d22');
    p.rect(u + 0.097 * s, base - 0.300 * s, 0.018 * s, 0.300 * s, '#5e3d22');
    for (let i = 0; i < 6; i++) {
      poly(c, [[p.X(u - 0.135 * s + i * 0.045 * s), p.Y(base - 0.315 * s)],
               [p.X(u - 0.090 * s + i * 0.045 * s), p.Y(base - 0.315 * s)],
               [p.X(u - 0.100 * s + i * 0.045 * s), p.Y(base - 0.385 * s)],
               [p.X(u - 0.125 * s + i * 0.045 * s), p.Y(base - 0.385 * s)]],
           i % 2 ? awningB : awningA);
    }
    p.rect(u - 0.125 * s, base - 0.120 * s, 0.250 * s, 0.120 * s, '#6e4a30');
    p.rect(u - 0.125 * s, base - 0.135 * s, 0.250 * s, 0.018 * s, '#8a5f3a');
    if (sign) {
      p.seg([u - 0.085 * s, base - 0.315 * s], [u - 0.085 * s, base - 0.290 * s], '#c8a878', 0.004);
      p.rrect(u - 0.130 * s, base - 0.290 * s, 0.090 * s, 0.075 * s, 0.008 * s, '#fff3d8');
      p.text(sign, u - 0.085 * s, base - 0.250 * s, 0.052 * s, signInk);
    }
  };
  stall(0.270, 0.830, 1.05, v ? '#2a9d8f' : '#e04a6a', '#fff3d8', '麺', '#b5503c'); // diff 4 awning
  stall(0.690, 0.830, 1.05, '#3c6ab0', '#fff3d8', v ? '酒' : '茶', '#2c4a7a');       // diff 5 sign
  // goods on counters
  for (let i = 0; i < 5; i++) p.circ(0.185 + i * 0.042, 0.685, 0.016, ['#ff9e5e', '#ffd166', '#ff7a9e'][i % 3]);
  for (let i = 0; i < 4; i++) p.rrect(0.600 + i * 0.050, 0.655, 0.034, 0.045, 0.005, ['#7fe0d8', '#ffd166', '#ff9e5e', '#c8a8ff'][i]);
  p.ell(0.330, 0.660, 0.040, 0.018, '#e8e0d0');
  p.ell(0.330, 0.650, 0.030, 0.014, '#ffb454');
  // vendor silhouettes
  const vendor = (u, base, s, robe) => {
    p.circ(u, base - 0.235 * s, 0.026 * s, '#e8b890');
    p.ell(u, base - 0.262 * s, 0.034 * s, 0.012 * s, '#3a2c22');
    poly(c, [[p.X(u - 0.040 * s), p.Y(base - 0.120 * s)], [p.X(u + 0.040 * s), p.Y(base - 0.120 * s)],
             [p.X(u + 0.028 * s), p.Y(base - 0.210 * s)], [p.X(u - 0.028 * s), p.Y(base - 0.210 * s)]], robe);
  };
  vendor(0.270, 0.830, 1, '#7a3a5a');
  vendor(0.690, 0.830, 1, '#2c5a6a');
  // fruit crate centre (difference 6: oranges -> plums)
  p.rrect(0.385, 0.745, 0.130, 0.085, 0.008, '#a8743c');
  p.seg([0.385, 0.788], [0.515, 0.788], '#7a5528', 0.006);
  for (let i = 0; i < 4; i++) p.circ(0.410 + i * 0.028, 0.738, 0.016, v ? '#7a4ae0' : '#ff9e3c');
  for (let i = 0; i < 3; i++) p.circ(0.424 + i * 0.028, 0.712, 0.015, v ? '#9a6aff' : '#ffb454');
  p.rrect(0.540, 0.760, 0.105, 0.070, 0.008, '#8a5f3a');
  for (let i = 0; i < 4; i++) p.circ(0.562 + i * 0.026, 0.755, 0.014, '#e04a3c');
  // paper fan (difference 7)
  if (!v) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.38;
      p.tri([0.120, 0.845], [0.120 + Math.cos(a - 0.16) * 0.075, 0.845 + Math.sin(a - 0.16) * 0.095],
            [0.120 + Math.cos(a + 0.16) * 0.075, 0.845 + Math.sin(a + 0.16) * 0.095],
            i % 2 ? '#ffd9e8' : '#ff9ec0');
    }
    p.circ(0.120, 0.845, 0.008, '#7a3a5a');
  }
  p.rrect(0.045, 0.855, 0.150, 0.020, 0.006, '#5e3d22');
  // drum (difference 8: tassel)
  p.ell(0.890, 0.760, 0.055, 0.028, '#f2e3c8');
  p.rect(0.835, 0.760, 0.110, 0.075, '#c03a3a');
  p.ell(0.890, 0.835, 0.055, 0.024, '#9a2c2c');
  for (let i = 0; i < 5; i++) p.circ(0.850 + i * 0.020, 0.798, 0.005, '#ffd166');
  p.seg([0.855, 0.840], [0.845, 0.895], '#ffd166', 0.006);
  if (!v) p.seg([0.925, 0.840], [0.935, 0.895], '#ffd166', 0.006);
  p.circ(0.845, 0.900, 0.009, '#ff7a9e');
  if (!v) p.circ(0.935, 0.900, 0.009, '#ff7a9e');
  p.seg([0.845, 0.720], [0.890, 0.752], '#c8a878', 0.007);
  p.seg([0.935, 0.720], [0.890, 0.752], '#c8a878', 0.007);
  // cat silhouette (difference 9: sits left vs right of the crate)
  const catX = v ? 0.640 : 0.560;
  p.ell(0.600, 0.898, 0.085, 0.020, 'rgba(255,220,170,0.16)');
  p.ell(catX, 0.875, 0.030, 0.022, '#2a1e40');
  p.circ(catX - 0.028, 0.852, 0.017, '#2a1e40');
  p.tri([catX - 0.042, 0.842], [catX - 0.032, 0.840], [catX - 0.040, 0.822], '#2a1e40');
  p.tri([catX - 0.024, 0.840], [catX - 0.014, 0.842], [catX - 0.018, 0.822], '#2a1e40');
  p.circ(catX - 0.033, 0.852, 0.0028, '#ffd166');
  p.circ(catX - 0.023, 0.852, 0.0028, '#ffd166');
}

function paintAlpine(p) {
  const c = p.c, v = p.v;
  p.rect(0, 0, 1, 1, grad(c, p.x, p.y, p.h, [[0, '#0e1838'], [0.5, '#24365e'], [1, '#dfeaf4']]));
  scatter(41, 90).forEach(([a, b], i) => {
    if (i === 0) return;
    p.circ(0.01 + a * 0.98, 0.02 + b * 0.42, i % 9 ? 0.0020 : 0.0032, 'rgba(255,250,235,0.9)');
  });
  if (!v) { // difference 9: one bright star with rays
    p.circ(0.500, 0.120, 0.006, '#fff6d8');
    p.seg([0.478, 0.120], [0.522, 0.120], 'rgba(255,246,216,0.8)', 0.003);
    p.seg([0.500, 0.092], [0.500, 0.148], 'rgba(255,246,216,0.8)', 0.003);
  }
  p.circ(0.110, 0.110, 0.032, '#f4ecd8');
  p.circ(0.125, 0.100, 0.028, '#16224a');
  // aurora ribbons (difference 1: green -> violet)
  const aurora = v ? ['rgba(170,120,255,0.45)', 'rgba(255,120,200,0.32)']
                   : ['rgba(90,255,180,0.42)', 'rgba(90,200,255,0.30)'];
  aurora.forEach((colour, band) => {
    c.beginPath();
    for (let i = 0; i <= 28; i++) {
      const u = 0.42 + (i / 28) * 0.58;
      const w = 0.06 + band * 0.07 + Math.sin(i * 0.55 + band * 2) * 0.035 + (i / 28) * 0.10;
      i ? c.lineTo(p.X(u), p.Y(w)) : c.moveTo(p.X(u), p.Y(w));
    }
    for (let i = 28; i >= 0; i--) {
      const u = 0.42 + (i / 28) * 0.58;
      const w = 0.13 + band * 0.07 + Math.sin(i * 0.55 + band * 2) * 0.035 + (i / 28) * 0.10;
      c.lineTo(p.X(u), p.Y(w));
    }
    c.closePath();
    c.fillStyle = colour;
    c.fill();
  });
  // mountain ranges
  poly(c, [[p.X(0), p.Y(0.58)], [p.X(0.14), p.Y(0.34)], [p.X(0.30), p.Y(0.50)], [p.X(0.46), p.Y(0.30)],
           [p.X(0.62), p.Y(0.48)], [p.X(0.78), p.Y(0.32)], [p.X(0.92), p.Y(0.46)], [p.X(1), p.Y(0.40)],
           [p.X(1), p.Y(0.58)]], '#5a7396');
  [[0.14, 0.34], [0.46, 0.30], [0.78, 0.32]].forEach(([u, w]) => {
    p.tri([u - 0.045, w + 0.075], [u + 0.045, w + 0.075], [u, w], '#eef6fc');
  });
  poly(c, [[p.X(0), p.Y(0.72)], [p.X(0.20), p.Y(0.52)], [p.X(0.40), p.Y(0.66)], [p.X(0.60), p.Y(0.50)],
           [p.X(0.82), p.Y(0.64)], [p.X(1), p.Y(0.56)], [p.X(1), p.Y(0.72)]], '#3d5878');
  // snow field
  p.rect(0, 0.70, 1, 0.30, grad(c, p.x, p.Y(0.70), p.h * 0.30, [[0, '#eef6fc'], [1, '#c4d8ea']]));
  scatter(53, 30).forEach(([a, b]) => p.ell(0.02 + a * 0.96, 0.73 + b * 0.25, 0.030, 0.008, 'rgba(255,255,255,0.7)'));
  // observatory (difference 2: dome slit swings)
  p.rect(0.215, 0.470, 0.170, 0.190, '#8a9ab0');
  p.rect(0.215, 0.470, 0.170, 0.022, '#6e8098');
  for (let i = 0; i < 4; i++) p.rect(0.235 + i * 0.040, 0.515, 0.022, 0.030, i === 1 ? '#ffd166' : '#2c3e58');
  p.rect(0.285, 0.585, 0.032, 0.075, '#4a3226');
  c.beginPath();
  c.arc(p.X(0.300), p.Y(0.470), 0.095 * p.w, Math.PI, 0);
  c.closePath();
  c.fillStyle = '#d8e4ee';
  c.fill();
  c.beginPath();
  c.arc(p.X(0.300), p.Y(0.470), 0.095 * p.w, Math.PI, 0);
  c.strokeStyle = '#8aa2ba'; c.lineWidth = 0.006 * p.w; c.stroke();
  const slitA = v ? -0.55 : -1.95;   // slit direction from dome centre
  const sx = 0.300 + Math.cos(slitA) * 0.055, sy = 0.470 + Math.sin(slitA) * 0.088;
  p.seg([0.300, 0.470], [sx, sy], '#22304a', 0.030);
  p.seg([0.300, 0.470], [0.300 + Math.cos(slitA) * 0.125, 0.470 + Math.sin(slitA) * 0.150], '#3a4a63', 0.016);
  p.circ(0.300 + Math.cos(slitA) * 0.128, 0.470 + Math.sin(slitA) * 0.153, 0.012, '#8fd0ff');
  // cabin (difference 4: window)
  p.rect(0.500, 0.555, 0.135, 0.105, '#7a5232');
  for (let i = 0; i < 4; i++) p.seg([0.500, 0.580 + i * 0.022], [0.635, 0.580 + i * 0.022], '#5e3d22', 0.004);
  p.tri([0.488, 0.558], [0.647, 0.558], [0.567, 0.485], '#eef6fc');
  p.tri([0.500, 0.555], [0.635, 0.555], [0.567, 0.500], '#9a3a3a');
  p.rect(0.545, 0.500, 0.022, 0.045, '#6e6e7a');
  p.ell(0.556, 0.478, 0.016, 0.012, 'rgba(240,246,252,0.85)');
  p.ell(0.570, 0.452, 0.022, 0.015, 'rgba(240,246,252,0.65)');
  p.rect(0.520, 0.585, 0.030, 0.035, v ? '#2c3e58' : '#ffd166');
  p.rect(0.585, 0.585, 0.030, 0.035, '#ffd166');
  p.rect(0.553, 0.600, 0.028, 0.060, '#4a3226');
  // pines (difference 3: snow cap on the left pine)
  pine(p, 0.120, 0.720, 1.5, '#1e4a3a', !v);
  pine(p, 0.045, 0.745, 1.1, '#265a45', true);
  pine(p, 0.700, 0.715, 1.3, '#1e4a3a', true);
  pine(p, 0.770, 0.745, 1.0, '#265a45', true);
  pine(p, 0.955, 0.730, 1.4, '#1e4a3a', true);
  pine(p, 0.430, 0.730, 0.9, '#265a45', true);
  // owl on a branch (difference 5)
  p.seg([0.825, 0.520], [0.935, 0.495], '#4a3226', 0.010);
  if (!v) {
    p.ell(0.880, 0.460, 0.026, 0.038, '#8a6a4a');
    p.circ(0.880, 0.432, 0.024, '#a8845e');
    p.circ(0.871, 0.430, 0.008, '#fff6e0');
    p.circ(0.889, 0.430, 0.008, '#fff6e0');
    p.circ(0.871, 0.430, 0.0035, '#1d1d26');
    p.circ(0.889, 0.430, 0.0035, '#1d1d26');
    p.tri([0.876, 0.440], [0.884, 0.440], [0.880, 0.448], '#ffb454');
    p.ell(0.880, 0.472, 0.016, 0.024, '#e8d8bc');
  }
  // sled (difference 6: colour)
  const sled = v ? '#2a9d8f' : '#c03a3a';
  p.rrect(0.355, 0.745, 0.130, 0.028, 0.008, sled);
  p.rrect(0.370, 0.712, 0.100, 0.020, 0.006, sled);
  p.seg([0.375, 0.773], [0.375, 0.800], '#5e3d22', 0.007);
  p.seg([0.465, 0.773], [0.465, 0.800], '#5e3d22', 0.007);
  p.seg([0.345, 0.802], [0.500, 0.802], '#8a5a34', 0.008);
  c.beginPath(); c.arc(p.X(0.500), p.Y(0.788), 0.016 * p.w, Math.PI * 0.5, Math.PI * 1.6);
  c.strokeStyle = '#8a5a34'; c.lineWidth = 0.007 * p.w; c.stroke();
  p.rrect(0.395, 0.680, 0.055, 0.034, 0.006, '#3c6ab0');
  p.seg([0.395, 0.697], [0.450, 0.697], '#ffd166', 0.005);
  // snowman (difference 7: a button)
  p.circ(0.180, 0.905, 0.045, '#ffffff');
  p.circ(0.180, 0.830, 0.032, '#ffffff');
  p.circ(0.180, 0.775, 0.024, '#ffffff');
  p.rect(0.158, 0.735, 0.044, 0.010, '#2c2c38');
  p.rect(0.166, 0.700, 0.028, 0.038, '#2c2c38');
  p.tri([0.180, 0.778], [0.180, 0.786], [0.212, 0.784], '#ff8a3c');
  p.circ(0.172, 0.768, 0.003, '#1d1d26');
  p.circ(0.188, 0.768, 0.003, '#1d1d26');
  p.seg([0.152, 0.825], [0.112, 0.785], '#5e3d22', 0.006);
  p.seg([0.208, 0.825], [0.248, 0.790], '#5e3d22', 0.006);
  p.circ(0.180, 0.820, 0.005, '#2c2c38');
  if (!v) p.circ(0.180, 0.845, 0.005, '#2c2c38');
  p.circ(0.180, 0.895, 0.005, '#2c2c38');
  p.rect(0.160, 0.792, 0.040, 0.012, '#e04a6a');
  // path lantern (difference 8: lit -> out)
  p.seg([0.790, 0.905], [0.790, 0.790], '#3a2c22', 0.008);
  p.rrect(0.762, 0.745, 0.056, 0.065, 0.008, '#2c3550');
  p.rrect(0.770, 0.753, 0.040, 0.049, 0.006, v ? '#46506a' : '#ffd166');
  if (!v) p.circ(0.790, 0.777, 0.055, 'rgba(255,214,120,0.28)');
  p.tri([0.755, 0.748], [0.825, 0.748], [0.790, 0.715], '#22304a');
  // footprints + fence
  for (let i = 0; i < 6; i++) p.ell(0.600 + i * 0.032, 0.860 + (i % 2) * 0.028, 0.011, 0.006, 'rgba(150,180,210,0.8)', 0.4);
  for (let i = 0; i < 4; i++) p.rect(0.860 + i * 0.038, 0.800, 0.010, 0.070, '#6e4a30');
  p.seg([0.855, 0.820], [0.985, 0.812], '#7a5232', 0.007);
  p.seg([0.855, 0.850], [0.985, 0.842], '#7a5232', 0.007);
}

const PAINTERS = {
  harbor: paintHarbor,
  greenhouse: paintGreenhouse,
  market: paintMarket,
  alpine: paintAlpine,
};

// Draw one picture panel with a soft frame. t is seconds for gentle motion
// (frozen by the caller in screenshot mode).
export function paintPicture(ctx, sceneId, variant, x, y, w, h, t) {
  ctx.save();
  rr(ctx, x, y, w, h, 18);
  ctx.clip();
  PAINTERS[sceneId](new Panel(ctx, x, y, w, h, variant, t));
  ctx.restore();
  rr(ctx, x, y, w, h, 18);
  ctx.strokeStyle = 'rgba(255,244,220,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  rr(ctx, x - 5, y - 5, w + 10, h + 10, 22);
  ctx.strokeStyle = 'rgba(20,22,40,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
