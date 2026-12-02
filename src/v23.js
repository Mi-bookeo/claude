/* Vídeo 23 — «Se acabó comprar a ciegas» (para comercios). Se carga DESPUÉS de v22.js: reutiliza sus piezas
   (fondo crema con semitono, cajas rojas, fuentes de datos, móviles, escaparates, tarjetas, destellos, init/renderFrame)
   y sustituye las escenas S[0]…S[6] y S[9]; S[7] (PRUÉBALO GRATIS) y S[8] (CTA) son las del vídeo 22 con los textos de
   config23.json. Personas: solo siluetas genéricas sin rasgos (mismo gris #5B5050 que las siluetas del vídeo 21),
   con el contorno y la sombra dura de la serie. Render determinista a partir de (t local, T global).
   Zona de subtítulos (y ≥ 1400) libre; fuentes pequeñas justo encima de y=1400; margen superior 10 % (y ≥ 192). */
'use strict';

const K3 = { sil: '#5B5050', silB: '#463C3C', silL: '#7A6E6E', silLB: '#625757', glow: '#FFF1A6',
  wall: ['#F7E7D7', '#FAD3CC', '#E6D9D3', '#FFE9B8', '#F3DCCB'], house: '#FAD3CC', roof: '#A52222' };

/* ===================== SILUETA GENÉRICA (sin rasgos) ===================== */
// Unidades locales: alto 100, pies en y=0, mirando a +x. o = { x, base, h, dir (1 derecha / -1 izquierda; valores
// intermedios = giro con aplastamiento), phase (paso), amp (0 = de pie), armF/armB y elbF/elbB (grados desde «abajo»,
// positivo = hacia delante), tilt (cabeza, + = mirando abajo), lean, col/colB, propF/propB(hx, hy) -> svg local,
// blind (progreso 0..1 de la venda desintegrándose; null = sin venda), pocket (0..1 brillo del móvil del bolsillo) }
const D23 = a => [Math.sin(a * PI / 180), Math.cos(a * PI / 180)];
function silPose23(o) {
  const p = o.phase || 0, amp = o.amp === undefined ? 1 : o.amp;
  const bob = -1.6 * (0.5 + 0.5 * Math.cos(2 * p)) * amp;
  const hip = [0, -46 + bob], sh = [0, -77 + bob];
  const leg = ph => {
    const th = 26 * Math.sin(ph) * amp, bend = (4 + 36 * Math.max(0, Math.cos(ph))) * amp;
    const d1 = D23(th), kn = [hip[0] + d1[0] * 23, hip[1] + d1[1] * 23];
    const a2 = th - bend, d2 = D23(a2), an = [kn[0] + d2[0] * 23, kn[1] + d2[1] * 23];
    const d3 = D23(a2 + 90), toe = [an[0] + d3[0] * 7, an[1] + d3[1] * 7];
    return [hip, kn, an, toe];
  };
  const arm = (a, e) => {
    const d1 = D23(a), el = [sh[0] + d1[0] * 16, sh[1] + d1[1] * 16];
    const d2 = D23(a + e), hd = [el[0] + d2[0] * 15, el[1] + d2[1] * 15];
    return [sh, el, hd];
  };
  const sw = 22 * Math.sin(p) * amp;
  return { bob, hip, sh, legF: leg(p), legB: leg(p + PI),
    armF: arm(o.armF !== undefined ? o.armF : -sw, o.elbF !== undefined ? o.elbF : 18),
    armB: arm(o.armB !== undefined ? o.armB : sw, o.elbB !== undefined ? o.elbB : 18) };
}
// punto local -> mundo
function silWorld23(o, lx, ly) {
  const s = o.h / 100, dir = o.dir === undefined ? 1 : o.dir;
  return [o.x + lx * s * dir, o.base + ly * s];
}
function sil23(o) {
  const s = o.h / 100, dir = o.dir === undefined ? 1 : o.dir;
  const lw = SW * (o.lw || 0.8) / s;
  const col = o.col || K3.sil, colB = o.colB || K3.silB;
  const P = silPose23(o);
  const pts = a => a.map(([x, y], i) => (i ? 'L' : 'M') + f(x) + ' ' + f(y)).join(' ');
  const limb = (a, wd, c) => `<path d="${pts(a)}" stroke="${INK}" stroke-width="${f(wd + lw * 2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${pts(a)}" stroke="${c}" stroke-width="${wd}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const stl = v => `stroke="${INK}" stroke-width="${f(lw * v)}" stroke-linejoin="round"`;
  const hb = P.armB[2], hf = P.armF[2];
  let g = '';
  // brazo y pierna de atrás
  g += limb(P.armB, 8, colB);
  if (o.propB) g += o.propB(hb[0], hb[1], lw);
  g += limb(P.legB, 11, colB);
  // tronco
  const b = P.bob;
  g += `<path d="M-8 ${f(-84 + b)} Q-12 ${f(-84 + b)} -12 ${f(-79 + b)} L-10.5 ${f(-46 + b)} Q-10 ${f(-41 + b)} -5 ${f(-41 + b)} L6 ${f(-41 + b)} Q11 ${f(-41 + b)} 11 ${f(-46 + b)} L12.5 ${f(-79 + b)} Q12.5 ${f(-84 + b)} 8 ${f(-84 + b)} Z" fill="${col}" ${stl(1)}/>`;
  // móvil en el bolsillo de atrás (escena 6)
  if (o.pocket !== undefined) {
    const lit = clamp(o.pocket);
    if (lit > 0.01) g += `<circle cx="-12" cy="${f(-52 + b)}" r="${f(9 + 3 * lit)}" fill="${K3.glow}" opacity="${f(0.75 * lit)}"/>`;
    g += `<rect x="-15.5" y="${f(-58 + b)}" width="6.5" height="11" rx="1.4" fill="#2B2626" ${stl(0.7)}/>`;
    g += `<rect x="-14.6" y="${f(-56.8 + b)}" width="4.7" height="6.5" rx="0.8" fill="${lit > 0.01 ? K3.glow : '#6E6E6E'}"/>`;
    g += `<path d="M-17 ${f(-50 + b)} H-5" stroke="${INK}" stroke-width="${f(lw * 0.7)}" stroke-linecap="round"/>`;
  }
  // cabeza (inclinable) + venda
  const tilt = o.tilt || 0, nk = [0, -83 + b];
  let hd = `<rect x="-4" y="${f(-89 + b)}" width="8" height="8" fill="${col}" ${stl(0.8)}/>`;
  hd += `<circle cx="1.5" cy="${f(-95 + b)}" r="10.5" fill="${col}" ${stl(1)}/>`;
  if (o.blind !== undefined && o.blind !== null) hd += blindfold23(o.blind, o.T || 0, b, lw);
  g += `<g transform="rotate(${f(tilt)} ${f(nk[0])} ${f(nk[1])})">${hd}</g>`;
  // pierna y brazo de delante
  g += limb(P.legF, 11, col);
  g += limb(P.armF, 8, col);
  if (o.propF) g += o.propF(hf[0], hf[1], lw);
  let out = `<g transform="translate(${f(o.x)} ${f(o.base)}) scale(${f(s * dir)} ${f(s)})${o.lean ? ` rotate(${f(o.lean)} 0 -46)` : ''}">${g}</g>`;
  // sombra en el suelo (no se gira con la silueta)
  if (o.shadow !== false) out = `<ellipse cx="${f(o.x)}" cy="${f(o.base + 2 * s)}" rx="${f(22 * s)}" ry="${f(3.6 * s)}" fill="${INK}" opacity="0.2"/>` + out;
  return out;
}
// venda blanca sobre los ojos con nudo detrás; u = progreso de la desintegración (0 entera, 1 desaparecida)
function blindfold23(u, T, b, lw) {
  let g = '';
  const n = 9, x0 = -9.8, x1 = 12.4, wd = (x1 - x0) / n, y = -99 + b;
  // nudo y puntas (ondean)
  const ku = 1 - clamp(u * 1.6);
  if (ku > 0.01) {
    const fl = 2.2 * Math.sin(T * 9);
    g += `<g opacity="${f(ku)}"><path d="M-9 ${f(y + 2)} Q-15 ${f(y + 3 + fl)} -19 ${f(y + 7 + fl)} L-17 ${f(y + 9 + fl)} Q-13 ${f(y + 6)} -9 ${f(y + 5)} Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(lw * 0.6)}" stroke-linejoin="round"/>` +
      `<path d="M-9 ${f(y + 4)} Q-14 ${f(y + 9 - fl)} -16 ${f(y + 14 - fl)} L-13.5 ${f(y + 14.5 - fl)} Q-12 ${f(y + 9)} -8 ${f(y + 6)} Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(lw * 0.6)}" stroke-linejoin="round"/>` +
      `<circle cx="-9.5" cy="${f(y + 3.5)}" r="2.3" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(lw * 0.6)}"/></g>`;
  }
  for (let i = 0; i < n; i++) {
    const t0 = 0.55 * hash(i * 2.3 + 1), q = clamp((u - t0) / 0.45);
    const x = x0 + i * wd;
    if (q <= 0) {
      g += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd + 0.15)}" height="6.6" fill="#FFFFFF"/>`;
      continue;
    }
    // la tira se rompe en partículas que suben y se desvanecen
    for (let j = 0; j < 3; j++) {
      const h1 = hash(i * 7.1 + j * 3.3), h2 = hash(i * 1.9 + j * 5.7);
      const px = x + wd / 2 + (h1 - 0.6) * 22 * q, py = y + 1 + j * 2.2 - (10 + 18 * h2) * q;
      const r = (1.6 + h2) * (1 - q);
      if (r > 0.05) g += `<rect x="${f(px - r)}" y="${f(py - r)}" width="${f(r * 2)}" height="${f(r * 2)}" fill="${j % 2 ? '#FFFFFF' : K.yel}" opacity="${f(1 - q)}" transform="rotate(${f(q * 160 + i * 20)} ${f(px)} ${f(py)})"/>`;
    }
  }
  if (u < 0.999) g += `<path d="M${x0} ${f(y)} H${x1} M${x0} ${f(y + 6.6)} H${x1}" stroke="${INK}" stroke-width="${f(lw * 0.6)}" opacity="${f(1 - clamp(u * 2))}"/>`;
  return g;
}
// accesorios en la mano (coordenadas locales de la silueta)
const phoneProp23 = (lit = 0, sc = 1) => (hx, hy, lw) => {
  let g = '';
  if (lit > 0.01) g += `<circle cx="${f(hx + 2)}" cy="${f(hy - 5)}" r="${f(14 * sc * lit)}" fill="${K3.glow}" opacity="${f(0.7 * clamp(lit))}"/>`;
  g += `<g transform="translate(${f(hx + 1)} ${f(hy - 4)}) scale(${f(sc)})"><rect x="-5" y="-9" width="10" height="17" rx="2" fill="#2B2626" stroke="${INK}" stroke-width="${f(lw * 0.8 / sc)}"/>` +
    `<rect x="-3.6" y="-7.2" width="7.2" height="12" rx="1" fill="${lit > 0.01 ? '#FFFFFF' : '#8A8A8A'}"/>` +
    (lit > 0.01 ? `<rect x="-3.6" y="-7.2" width="7.2" height="2.6" fill="${C.red}"/><rect x="-2.6" y="-3.4" width="5.2" height="2" rx="0.8" fill="#E8E1DF"/><rect x="-2.6" y="-0.4" width="5.2" height="2" rx="0.8" fill="#E8E1DF"/>` : '') + `</g>`;
  return g;
};
const listProp23 = () => (hx, hy, lw) =>
  `<g transform="translate(${f(hx + 1)} ${f(hy - 3)}) rotate(-12)"><rect x="-6" y="-12" width="12" height="16" rx="1" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(lw * 0.7)}"/>` +
  [-8.5, -5, -1.5].map(y => `<path d="M-3.8 ${y} H4" stroke="${C.red}" stroke-width="1.5" stroke-linecap="round"/>`).join('') + `</g>`;

/* ===================== CALLE, CASA Y TIENDAS ===================== */
// calle: cielo, fachadas lejanas y acera con semitono; gy = línea del suelo
function street23(gy, T, o = {}) {
  let s = `<rect x="-400" y="-400" width="${W + 800}" height="${gy + 400}" fill="${K.sky}"/>`;
  s += cloud(170, gy - 760, 0.9) + cloud(860, gy - 820, 0.75);
  const blds = o.blds || [[-60, 260, 560], [200, 230, 470], [430, 250, 620], [680, 240, 500], [920, 260, 580]];
  blds.forEach(([x, wd, ht], i) => {
    const y = gy - ht;
    s += `<rect x="${x + 10}" y="${y + 10}" width="${wd}" height="${ht}" fill="${INK}" opacity="0.15"/>`;
    s += `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${K3.wall[i % 5]}" ${st(0.8)}/>`;
    s += `<rect x="${x - 8}" y="${y - 6}" width="${wd + 16}" height="22" fill="${['#E9A79C', '#D9C2B5', '#F0C27A'][i % 3]}" ${st(0.7)}/>`;
    for (let r = 0; r < Math.floor((ht - 120) / 130); r++) for (let cI = 0; cI < 2; cI++) {
      const wx = x + wd * (0.2 + 0.4 * cI), wy = y + 60 + r * 130;
      s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(wd * 0.22)}" height="80" rx="4" fill="${K.glass}" ${st(0.55)}/>`;
      s += `<path d="M${f(wx + wd * 0.11)} ${f(wy)} V${f(wy + 80)}" stroke="${INK}" stroke-width="${f(SW * 0.4)}"/>`;
    }
  });
  s += bg22(K.ground, '#E2CDBB').replace(/y="-400"/g, `y="${gy}"`);
  s += `<line x1="-200" y1="${gy}" x2="${W + 200}" y2="${gy}" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  return s;
}
// casa (x = izquierda, base = suelo) con puerta que se abre (open 0..1)
function house23(x, base, wd, ht, open) {
  const y = base - ht;
  let s = `<path d="M${x - 30 + 12} ${y + 12} L${x + wd / 2 + 12} ${y - ht * 0.36 + 12} L${x + wd + 30 + 12} ${y + 12} Z" fill="${INK}"/>`;
  s += `<rect x="${x + 12}" y="${y + 12}" width="${wd}" height="${ht}" fill="${INK}"/>`;
  s += `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${K3.house}" ${st(1)}/>`;
  s += `<path d="M${x - 30} ${y} L${x + wd / 2} ${y - ht * 0.36} L${x + wd + 30} ${y} Z" fill="${K3.roof}" ${st(1)}/>`;
  s += `<rect x="${x + wd * 0.6}" y="${f(y - ht * 0.3)}" width="${wd * 0.12}" height="${ht * 0.22}" fill="${K.wood}" ${st(0.7)}/>`;
  // ventana con cortina
  const wx = x + wd * 0.1, wy = y + ht * 0.2, ww = wd * 0.34, wh = ht * 0.32;
  s += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(ww)}" height="${f(wh)}" fill="${K.glass}" ${st(0.8)}/>`;
  s += `<path d="M${f(wx)} ${f(wy)} H${f(wx + ww * 0.4)} Q${f(wx + ww * 0.2)} ${f(wy + wh * 0.5)} ${f(wx)} ${f(wy + wh)} Z" fill="${K.yel}" ${st(0.5)}/>`;
  s += `<path d="M${f(wx + ww / 2)} ${f(wy)} V${f(wy + wh)} M${f(wx)} ${f(wy + wh / 2)} H${f(wx + ww)}" stroke="${INK}" stroke-width="${f(SW * 0.5)}"/>`;
  s += `<rect x="${f(wx - 8)}" y="${f(wy + wh)}" width="${f(ww + 16)}" height="14" fill="#FFFFFF" ${st(0.6)}/>`;
  // puerta: hueco oscuro + hoja que gira (se estrecha)
  const dx = x + wd * 0.56, dy = y + ht * 0.36, dw = wd * 0.32, dh = ht * 0.64;
  s += `<rect x="${f(dx)}" y="${f(dy)}" width="${f(dw)}" height="${f(dh)}" fill="#3A2F2F" ${st(0.9)}/>`;
  const lw2 = dw * (1 - 0.82 * clamp(open));
  s += `<rect x="${f(dx)}" y="${f(dy)}" width="${f(lw2)}" height="${f(dh)}" fill="${K.wood}" ${st(0.9)}/>`;
  s += `<circle cx="${f(dx + lw2 * 0.8)}" cy="${f(dy + dh * 0.55)}" r="${f(Math.max(3, 7 * (1 - open)))}" fill="${K.yel}"/>`;
  s += `<rect x="${f(dx - 14)}" y="${f(base - 12)}" width="${f(dw + 28)}" height="12" fill="#D9C2B5" ${st(0.6)}/>`;
  return s;
}
// tienda con rótulo propio que se ilumina (cx = centro, base = suelo, lit 0..1)
function shopLit23(cx, base, wd, ht, label, lit, T) {
  const x = cx - wd / 2, y = base - ht;
  let s = '';
  if (lit > 0.01) s += `<g opacity="${f(0.6 * clamp(lit))}">${rays(cx, y + ht * 0.45, 14, T * 20, K3.glow, wd * 1.05)}</g>`;
  s += `<rect x="${f(x + 10)}" y="${f(y + 10)}" width="${f(wd)}" height="${f(ht)}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" fill="#F7E7D7" ${st(0.9)}/>`;
  const sb = 1 + 0.12 * (lit > 0.01 ? Math.max(0, damp(lit * 1.2, 14, 6)) : 0);
  const sg = `<rect x="${f(-wd / 2 - 12)}" y="${f(-ht * 0.14)}" width="${f(wd + 24)}" height="${f(ht * 0.28)}" rx="10" fill="${K.red}" ${st(0.9)}/>` +
    text(label, 0, 2, { size: fit(label, ht * 0.15, wd * 0.88), stroke: lit > 0.5 ? INK : null, shadow: lit > 0.5, sw: SW * 1.2, sd: 4, fill: lit > 0.5 ? K.yel : '#FFFFFF' });
  s += at(cx, y + ht * 0.04, sb, sg);
  const ay = y + ht * 0.18 + 4, n = 6, bw = wd / n;
  for (let i = 0; i < n; i++) s += `<path d="M${f(x + i * bw)} ${f(ay)} H${f(x + (i + 1) * bw)} V${f(ay + ht * 0.08)} Q${f(x + (i + 0.5) * bw)} ${f(ay + ht * 0.16)} ${f(x + i * bw)} ${f(ay + ht * 0.08)} Z" fill="${i % 2 ? '#FFFFFF' : K.red}" ${st(0.6)}/>`;
  const glass = lit > 0.5 ? K3.glow : K.glass;
  s += `<rect x="${f(x + wd * 0.08)}" y="${f(y + ht * 0.42)}" width="${f(wd * 0.46)}" height="${f(ht * 0.4)}" fill="${glass}" ${st(0.7)}/>`;
  s += `<path d="M${f(x + wd * 0.4)} ${f(y + ht * 0.46)} L${f(x + wd * 0.28)} ${f(y + ht * 0.78)}" stroke="#FFFFFF" stroke-width="10" opacity="0.6" stroke-linecap="round"/>`;
  s += `<rect x="${f(x + wd * 0.62)}" y="${f(y + ht * 0.4)}" width="${f(wd * 0.28)}" height="${f(ht * 0.6)}" fill="${lit > 0.5 ? '#FFE680' : K.wood}" ${st(0.7)}/>`;
  s += `<circle cx="${f(x + wd * 0.67)}" cy="${f(y + ht * 0.72)}" r="6" fill="${lit > 0.5 ? K.red : K.yel}"/>`;
  return s;
}
// tienda gris genérica, sin rótulo («otra tienda»)
function greyShop23(x, base, wd, ht) {
  const y = base - ht;
  let s = `<rect x="${f(x + 8)}" y="${f(y + 8)}" width="${f(wd)}" height="${f(ht)}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" fill="#E6E1DF" ${st(0.8)}/>`;
  const n = 4, bw = (wd + 16) / n;
  for (let i = 0; i < n; i++) s += `<path d="M${f(x - 8 + i * bw)} ${f(y - 4)} H${f(x - 8 + (i + 1) * bw)} V${f(y + ht * 0.13)} Q${f(x - 8 + (i + 0.5) * bw)} ${f(y + ht * 0.22)} ${f(x - 8 + i * bw)} ${f(y + ht * 0.13)} Z" fill="${i % 2 ? '#FFFFFF' : K.grey}" ${st(0.6)}/>`;
  s += `<rect x="${f(x + wd * 0.22)}" y="${f(y + ht * 0.34)}" width="${f(wd * 0.56)}" height="${f(ht * 0.66)}" fill="#BDB6B4" ${st(0.7)}/>`;
  s += `<circle cx="${f(x + wd * 0.7)}" cy="${f(y + ht * 0.68)}" r="5" fill="${K.greyS}"/>`;
  return s;
}

/* ===================== ICONOS ===================== */
// etiqueta de precio con texto (centro 0,0; ancho ~ 2*r)
function tag23(label, r, fill, col) {
  const w = r, h = r * 0.62;
  const d = `M${f(-w * 0.62)} ${f(-h)} H${f(w * 0.9)} Q${f(w)} ${f(-h)} ${f(w)} ${f(-h * 0.8)} V${f(h * 0.8)} Q${f(w)} ${f(h)} ${f(w * 0.9)} ${f(h)} H${f(-w * 0.62)} L${f(-w)} 0 Z`;
  return `<path d="${d}" transform="translate(9 9)" fill="${INK}"/><path d="${d}" fill="${fill}" ${st(0.9)}/>` +
    `<circle cx="${f(-w * 0.66)}" r="${f(r * 0.1)}" fill="#FFFFFF" ${st(0.5)}/>` +
    text(label, w * 0.12, 3, { size: fit(label, h * 1.15, w * 1.35), fill: col, sw: SW * 1.4, sd: 4, stroke: col === '#FFFFFF' ? INK : null, shadow: col === '#FFFFFF' });
}
// cartel de oferta colgado de un clavo (centro del cartel 0,0)
function offerSign23(r, sway = 0) {
  let g = `<path d="M${f(-r * 0.55)} ${f(-r * 0.62)} L0 ${f(-r * 1.15)} L${f(r * 0.55)} ${f(-r * 0.62)}" fill="none" stroke="${INK}" stroke-width="${f(SW * 0.7)}" stroke-linejoin="round"/>`;
  g += `<circle cy="${f(-r * 1.15)}" r="${f(r * 0.09)}" fill="${K.grey}" ${st(0.5)}/>`;
  g += at(0, 0, 1, box22(r * 2, r * 1.3, K.red, { r: 12, sd: 7, sw: 0.8 }) + text(TX('tagPct', '%'), 0, 3, { size: r * 0.95, sw: SW * 1.3, sd: 4 }), sway);
  return g;
}
// auriculares (centro 0,0; r = radio de la diadema)
function headphones23(r) {
  const band = `M${f(-r)} ${f(r * 0.15)} Q${f(-r)} ${f(-r * 1.05)} 0 ${f(-r * 1.05)} Q${f(r)} ${f(-r * 1.05)} ${f(r)} ${f(r * 0.15)}`;
  let g = `<path d="${band}" transform="translate(10 10)" fill="none" stroke="${INK}" stroke-width="${f(r * 0.26 + SW * 2)}" stroke-linecap="round"/>`;
  g += `<path d="${band}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.26 + SW * 2)}" stroke-linecap="round"/>`;
  g += `<path d="${band}" fill="none" stroke="${C.red}" stroke-width="${f(r * 0.26)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-r * 0.7)} ${f(-r * 0.72)} Q${f(-r * 0.35)} ${f(-r * 0.95)} 0 ${f(-r * 0.96)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.06)}" stroke-linecap="round" opacity="0.6"/>`;
  [-1, 1].forEach(sd => {
    const cx = sd * r * 0.98, cw = r * 0.42, ch = r * 0.78;
    g += `<rect x="${f(cx - cw / 2 + 10)}" y="${f(-ch * 0.25 + 10)}" width="${f(cw)}" height="${f(ch)}" rx="${f(cw * 0.42)}" fill="${INK}"/>`;
    g += `<rect x="${f(cx - cw / 2)}" y="${f(-ch * 0.25)}" width="${f(cw)}" height="${f(ch)}" rx="${f(cw * 0.42)}" fill="#2B2626" ${st(1)}/>`;
    g += `<rect x="${f(cx - cw * 0.3 - sd * cw * 0.12)}" y="${f(-ch * 0.12)}" width="${f(cw * 0.6)}" height="${f(ch * 0.74)}" rx="${f(cw * 0.28)}" fill="${C.red}" ${st(0.6)}/>`;
  });
  return g;
}
// pantalla genérica de búsqueda: cabecera roja, buscador con lupa y filas
function searchScreen23(x, y, w2, h2, extra = '') {
  let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.14)}" fill="${C.red}"/>`;
  q += `<rect x="${f(x + 10)}" y="${f(y + h2 * 0.18)}" width="${f(w2 - 20)}" height="${f(h2 * 0.1)}" rx="${f(h2 * 0.05)}" fill="#F1ECEA" ${st(0.35)}/>`;
  q += at(x + 28, y + h2 * 0.23, 1, lupa22(h2 * 0.026, { handle: K.grey, ring: K.grey }));
  [0.34, 0.54, 0.74].forEach(r => { q += `<rect x="${f(x + 10)}" y="${f(y + h2 * r)}" width="${f(w2 - 20)}" height="${f(h2 * 0.15)}" rx="10" fill="#EEE7E5"/>`; });
  return q + extra;
}
// cruz roja en círculo (centro 0,0)
function cross23(r) {
  return `<circle cx="${f(r * 0.1)}" cy="${f(r * 0.1)}" r="${r}" fill="${INK}"/><circle r="${r}" fill="${C.red}" ${st(Math.min(1, r / 40))}/>` +
    `<path d="M${f(-r * 0.38)} ${f(-r * 0.38)} L${f(r * 0.38)} ${f(r * 0.38)} M${f(r * 0.38)} ${f(-r * 0.38)} L${f(-r * 0.38)} ${f(r * 0.38)}" stroke="#FFFFFF" stroke-width="${f(r * 0.26)}" stroke-linecap="round"/>`;
}
// puntos que avanzan a lo largo de una curva cuadrática (p0 -> p2 con control p1), progreso u
function dots23(p0, p1, p2, u, n = 16, r = 7, col = C.red) {
  let s = '';
  const P = q => [(1 - q) * (1 - q) * p0[0] + 2 * (1 - q) * q * p1[0] + q * q * p2[0], (1 - q) * (1 - q) * p0[1] + 2 * (1 - q) * q * p1[1] + q * q * p2[1]];
  for (let i = 0; i <= n; i++) {
    const q = i / n;
    if (q > u) break;
    const [x, y] = P(q);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
  }
  if (u > 0 && u < 1) { const [x, y] = P(u); s += at(x, y, 1, notifBadge22(26)); }
  return s;
}

/* ============================ ESCENAS ============================ */

/* ---------- 0) HOOK: silueta con venda; aparece el móvil, la venda se desintegra, levanta la cabeza ---------- */
S[0] = (t, T, sc) => {
  const c = cues(sc, { box: 0.1, l1: 0.15, l2: 0.35, phone: 0.75, blind: [1.0, 1.5], lift: [1.4, 1.8] });
  const GY = 1330;
  let w = street23(GY, T);
  // pasos: lentos y a tientas con la venda; decididos al levantar la cabeza
  const kl = easeInOut(seg(t, c.lift[0], c.lift[1]));
  const ph = 2 * PI * (0.75 * t + 1.0 * Math.max(0, t - c.lift[0]) * kl);
  const x = 360 + 40 * t + 90 * Math.max(0, t - c.lift[0]) * kl;
  const ub = seg(t, c.blind[0], c.blind[1]);
  const kp = pop(t, c.phone, 0.45);
  const o = { x, base: GY + 20, h: 720, phase: ph, amp: lerp(0.55, 0.9, kl), T,
    armF: lerp(84, 38, kl), elbF: lerp(4, 72, kl), armB: lerp(72, -18 * Math.sin(ph), kl), elbB: lerp(4, 18, kl),
    tilt: lerp(9, -10, kl) + 4 * Math.sin(seg(t, c.lift[1], c.lift[1] + 0.5) * PI) * 0,
    blind: t < c.blind[0] ? 0 : ub,
    propF: kp > 0.01 ? (hx, hy, lw) => `<g transform="translate(${f(hx)} ${f(hy)}) scale(${f(kp)}) translate(${f(-hx)} ${f(-hy)})">${phoneProp23(t >= c.phone ? 1 : 0, 1.25)(hx, hy, lw)}</g>` : null };
  if (t < c.lift[0]) o.lean = 3;
  w += sil23(o);
  // destello cuando aparece el móvil
  if (t >= c.phone) {
    const hp = silPose23(o).armF[2], [hx, hy] = silWorld23(o, hp[0], hp[1] - 4);
    w += flash22(hx, hy, t, c.phone, 170, 6);
  }
  // signos de duda mientras va a ciegas
  if (t < c.blind[1]) {
    const kq = pop(t, 0.25, 0.4) * (1 - clamp(seg(t, c.blind[0], c.blind[1])));
    const [qx, qy] = silWorld23(o, 4, -122);
    w += at(qx + 70, qy, kq, text('?', 0, 0, { size: 120, fill: K.yel, sw: SW * 2, sd: 6 }), 12 + 6 * Math.sin(T * 5));
    w += at(qx - 40, qy + 30, kq * 0.8, text('?', 0, 0, { size: 90, fill: '#FFFFFF', sw: SW * 2, sd: 5 }), -14 + 6 * Math.sin(T * 4));
  }
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.04, t / sc.duration), 540, 900, w);
  s += redBox22(540, 345, 980, [[TX('h1', 'SE ACABÓ'), 120, c.l1], [TX('h2', 'COMPRAR A CIEGAS'), 104, c.l2, K.yel]], t, pop(t, c.box, 0.5), { lh: 122, pad: 56, rot: lerp(-6, -2, clamp(pop(t, c.box, 0.5))) });
  return s;
};

/* ---------- 1) A TIRO HECHO: de casa a la tienda en línea recta, con móvil y lista ---------- */
S[1] = (t, T, sc) => {
  const c = cues(sc, { t1: 0.15, t2: 1.6, door: 0.1, walk: [0.35, 4.3], arrow: [0.3, 1.1], enter: 4.3 });
  const GY = 1230;
  let w = street23(GY, T, { blds: [[340, 220, 520], [560, 200, 440]] });
  w += house23(40, GY, 300, 470, easeOut(seg(t, c.door, c.door + 0.35)));
  w += farShop22(860, GY, 380, 430);
  // flecha de trayecto (recta) de la puerta de casa a la de la tienda
  const x0 = 230, x1 = 925, ay = 1318;
  const ka = easeOut(seg(t, c.arrow[0], c.arrow[1]));
  if (ka > 0) {
    const xe = lerp(x0, x1 - 40, ka);
    w += `<line x1="${x0}" y1="${ay}" x2="${f(xe)}" y2="${ay}" stroke="${INK}" stroke-width="${f(18 + SW * 2)}" stroke-linecap="round" stroke-dasharray="1 44" />`;
    w += `<line x1="${x0}" y1="${ay}" x2="${f(xe)}" y2="${ay}" stroke="${C.red}" stroke-width="18" stroke-linecap="round" stroke-dasharray="1 44" stroke-dashoffset="${f(-T * 90)}"/>`;
    w += at(xe + 30, ay, pop(t, c.arrow[1] - 0.1, 0.4), `<path d="M-30 -36 L34 0 L-30 36 Z" transform="translate(6 6)" fill="${INK}"/><path d="M-30 -36 L34 0 L-30 36 Z" fill="${C.red}" ${st(0.9)}/>`);
  }
  // silueta: sale por la puerta y camina rápido, recta, hasta la puerta de la tienda
  const u = clamp((t - c.walk[0]) / (c.walk[1] - c.walk[0]));
  const xs = lerp(235, 930, u);
  const walking = t >= c.walk[0] && t < c.walk[1];
  const ke = 1 - clamp(seg(t, c.enter, c.enter + 0.35));
  if (t >= c.walk[0] - 0.05 && ke > 0.01) {
    const o = { x: xs, base: 1290, h: 340, phase: 2 * PI * 2.0 * Math.max(0, t - c.walk[0]), amp: walking ? 1 : 0.2, lean: 4, T,
      armF: 44, elbF: 70, armB: -14 * Math.sin(2 * PI * 2.0 * t), elbB: 60,
      propF: phoneProp23(1, 1.15), propB: listProp23() };
    let g = sil23(o);
    // líneas de velocidad detrás
    if (walking) for (let i = 0; i < 3; i++) {
      const yy = 1290 - 340 * (0.45 + 0.14 * i), len = 70 + 30 * hash(i + Math.floor(T * 8));
      g += `<path d="M${f(xs - 75 - 10 * i)} ${f(yy)} H${f(xs - 75 - 10 * i - len)}" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;
    }
    w += `<g opacity="${f(ke)}">${g}</g>`;
  }
  if (t >= c.enter) w += flash22(930, 1100, t, c.enter, 150, 5);
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  s += redBox22(540, 350, 1010, [[TX('s1a', 'YA NO SALEN A VER QUÉ ENCUENTRAN.'), 66, c.t1], [TX('s1b', 'SALEN A TIRO HECHO'), 96, c.t2, K.yel]], t, pop(t, c.t1 - 0.1, 0.5), { lh: 104, pad: 56, rot: -1.5 });
  return s;
};

/* ---------- 2) EL 97 %: contador gigante, etiqueta con cartel de oferta, cartelitos que saltan ---------- */
const TAGS23 = [[160, 300, 'tagPct', 0], [920, 310, 'tag2x1', 1], [540, 255, 'tag2x1', 2], [150, 1245, 'tag2x1', 3], [540, 1250, 'tagPct', 4], [920, 1245, 'tagPct', 5]];
S[2] = (t, T, sc) => {
  const c = cues(sc, { count: [0.2, 2.2], pre: 1.4, card: 2.4, tags: 0.5, src: 0.8 });
  const v = DATO('promos', 97);
  let s = bg22();
  // cartelitos «%» y «2x1» que saltan
  TAGS23.forEach(([x, y, key, i]) => {
    const k = pop(t, c.tags + 0.12 * i, 0.45);
    const ph = (T * 1.6 + i * 0.37) % 1, hop = Math.sin(PI * clamp(ph / 0.45));
    const squash = ph > 0.45 && ph < 0.55 ? 1 - 0.18 * Math.sin(PI * (ph - 0.45) / 0.1) : 1;
    const red = i % 2 === 0;
    s += at(x, y - 46 * hop, k, `<g transform="scale(${f(1 + (1 - squash) * 0.6)} ${f(squash)})">${tag23(TX(key, key === 'tagPct' ? '%' : '2x1'), 92, red ? C.red : K.yel, red ? '#FFFFFF' : INK)}</g>`, (i % 2 ? 10 : -12) + 8 * Math.sin(T * 2 + i));
  });
  // contador gigante
  const n = count(t, c.count[0], c.count[1], v);
  s += at(540, 560, pop(t, c.count[0] - 0.1, 0.45) * bump(t, c.count[1], 0.12), text(pct(n), 0, 0, { size: 280, fill: C.red, sw: SW * 2.8, sd: 12 }), -2);
  if (t >= c.count[1]) s += flash22(540, 560, t, c.count[1], 330, 0);
  s += at(540, 790, pop(t, c.pre, 0.45), text(TX('s2pre', 'de los consumidores españoles'), 0, 0, { size: fit(TX('s2pre', 'de los consumidores españoles'), 62, 960), fill: INK, stroke: null, shadow: false }));
  // etiqueta con icono de cartel de oferta
  const kc = pop(t, c.card, 0.5);
  if (kc > 0.01) {
    let g = box22(960, 250, '#FFFFFF', { r: 30, sd: 14, sw: 1.1 });
    g += at(-345, 22, 1, offerSign23(70, 6 * Math.sin(T * 3)));
    const a = TX('s2a', 'las promociones, clave'), b = TX('s2b', 'al decidir qué comprar');
    const sz = Math.min(fit(a, 62, 640), fit(b, 62, 640));
    g += text(a, -235, -40, { size: sz, fill: C.red, stroke: null, shadow: false, anchor: 'start' });
    g += text(b, -235, 44, { size: sz, fill: INK, stroke: null, shadow: false, anchor: 'start' });
    s += at(540, 1020, kc, g, -1.5);
  }
  s += source22(TX('f2', 'Fuente: Shopfully, The State of Shopping 2025'), pop(t, c.src, 0.4));
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 3) EL 43 %: donut con móvil en el centro y lista con checks ---------- */
S[3] = (t, T, sc) => {
  const c = cues(sc, { l: [0.15, 0.4], donut: 0.9, list: 1.1, checks: [2.0, 2.8, 3.6, 4.4], src: 1.2 });
  const v = DATO('digital', 43);
  let s = bg22();
  s += redBox22(540, 345, 1010, [[TX('s3a', 'PLANIFICAN SUS COMPRAS'), 86, c.l[0]], [TX('s3b', 'MIRANDO CANALES DIGITALES'), 80, c.l[1], K.yel]], t, pop(t, c.l[0] - 0.1, 0.5), { lh: 100, pad: 56, rot: -1.5 });
  // donut
  const cx = 330, cy = 820, R = 190, wd = 86;
  const kd = pop(t, c.donut - 0.3, 0.45);
  let d = `<circle cx="12" cy="12" r="${R + wd / 2}" fill="${INK}"/>`;
  d += `<circle r="${R + wd / 2}" fill="${K.track}" ${st(1)}/><circle r="${R - wd / 2}" fill="#FFFFFF" ${st(1)}/>`;
  const p = v * pop(t, c.donut, 1.3);
  if (p > 0.2) d += `<circle r="${R}" fill="none" stroke="${C.red}" stroke-width="${wd - SW * 1.2}" pathLength="100" stroke-dasharray="${f(p)} ${f(200)}" transform="rotate(-90)"/>`;
  [0, 25, 50, 75].forEach(q => { const a = (q / 100) * 2 * PI - PI / 2; d += `<line x1="${f(Math.cos(a) * (R - wd / 2))}" y1="${f(Math.sin(a) * (R - wd / 2))}" x2="${f(Math.cos(a) * (R - wd / 2 + 16))}" y2="${f(Math.sin(a) * (R - wd / 2 + 16))}" stroke="${INK}" stroke-width="4"/>`; });
  d += at(0, 4 * Math.sin(T * 2.6), 1, phone22(-62, -108, 124, 212, (x, y, w2, h2) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.2)}" fill="${C.red}"/>` +
    [0.3, 0.52, 0.74].map((q, i) => `<rect x="${f(x + 8)}" y="${f(y + h2 * q)}" width="${f(w2 - 16)}" height="${f(h2 * 0.17)}" rx="6" fill="${['#FFE1DC', '#FFF4B8', '#DCE8F7'][i]}" stroke="${INK}" stroke-width="2"/>`).join(''), { sw: 0.7 }), -4);
  s += at(cx, cy, kd, d);
  const n = count(t, c.donut, c.donut + 1.3, v);
  if (t >= c.donut) s += at(cx, 1160, pop(t, c.donut, 0.45) * bump(t, c.donut + 1.3, 0.1), text(pct(n), 0, 0, { size: 150, fill: C.red, sw: SW * 2.4, sd: 9 }));
  // lista con checks
  const kl = pop(t, c.list, 0.5);
  if (kl > 0.01) {
    const LW = 340, LH = 470;
    let g = box22(LW, LH, '#FFFFFF', { r: 22, sd: 12, sw: 1 });
    g += `<rect x="${-LW / 2}" y="${-LH / 2}" width="${LW}" height="74" rx="22" fill="${C.red}" ${st(1)}/><rect x="${-LW / 2 + 4}" y="${-LH / 2 + 50}" width="${LW - 8}" height="22" fill="${C.red}"/>`;
    g += `<rect x="-52" y="${-LH / 2 - 26}" width="104" height="50" rx="12" fill="${K.grey}" ${st(0.8)}/>`;
    c.checks.forEach((tc, i) => {
      const y = -LH / 2 + 130 + i * 88;
      g += `<rect x="-140" y="${y - 26}" width="52" height="52" rx="10" fill="#FFFFFF" ${st(0.8)}/>`;
      g += `<rect x="-66" y="${y - 12}" width="${[190, 150, 175, 130][i]}" height="24" rx="12" fill="${t >= tc ? '#D9D1CF' : '#E8E1DF'}"/>`;
      if (t >= tc) {
        g += at(-114, y, pop(t, tc, 0.4), `<path d="M-18 0 L-5 14 L22 -18" fill="none" stroke="${K.ok}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`);
        if (t < tc + 0.3) { const q = (t - tc) / 0.3; g += `<circle cx="-114" cy="${y}" r="${f(lerp(26, 70, q))}" fill="none" stroke="${K.yel}" stroke-width="${f(8 * (1 - q) + 1)}" opacity="${f(1 - q)}"/>`; }
      }
    });
    s += at(840, 830, kl, g, 3 + 1.2 * Math.sin(T * 1.7));
  }
  s += source22(TX('f3', 'Fuente: Shopfully y NielsenIQ'), pop(t, c.src, 0.4));
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 4) ELECTRÓNICA: auriculares + móvil; barra horizontal hasta 91 % ---------- */
S[4] = (t, T, sc) => {
  const c = cues(sc, { l: [0.15, 0.4], icons: 0.5, bar: [1.2, 3.2], src: 1.0 });
  const v = DATO('electronica', 91);
  let s = bg22();
  s += redBox22(540, 345, 1010, [[TX('s4a', 'EN ELECTRÓNICA, EL 91 %'), 86, c.l[0]], [TX('s4b', 'BUSCA INFO ANTES DE COMPRAR'), 76, c.l[1], K.yel]], t, pop(t, c.l[0] - 0.1, 0.5), { lh: 100, pad: 56, rot: -1.5 });
  // iconos
  const ki = pop(t, c.icons, 0.5), kj = pop(t, c.icons + 0.2, 0.5);
  s += at(360, 720 + 8 * Math.sin(T * 2.4), ki, headphones23(150), -6 + 3 * Math.sin(T * 1.8));
  s += at(745, 700, kj, phone22(-100, -165, 200, 330, (x, y, w2, h2) => searchScreen23(x, y, w2, h2, at(x + w2 / 2, y + h2 * 0.5, 1, headphones23(w2 * 0.17)) +
    at(x + w2 * 0.76, y + h2 * 0.8, pop(t, c.icons + 0.6, 0.4), lupa22(w2 * 0.14), -10 + 8 * Math.sin(T * 3))), { sw: 0.8 }), 7);
  // barra horizontal
  const bx = 110, bw = 860, by = 1110, bh = 110;
  const kb = pop(t, c.bar[0] - 0.4, 0.45);
  if (kb > 0.01) {
    let g = `<rect x="${bx + 12}" y="${by - bh / 2 + 12}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="${INK}"/>`;
    g += `<rect x="${bx}" y="${by - bh / 2}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="${K.track}" ${st(1)}/>`;
    [25, 50, 75].forEach(q => { g += `<line x1="${f(bx + bw * q / 100)}" y1="${by - bh / 2 + 8}" x2="${f(bx + bw * q / 100)}" y2="${by + bh / 2 - 8}" stroke="${K.mapS}" stroke-width="4" stroke-dasharray="8 8"/>`; });
    const fw = bw * v / 100 * pop(t, c.bar[0], 1.6);
    if (fw > 4) {
      g += `<rect x="${bx}" y="${by - bh / 2}" width="${f(Math.max(bh, fw))}" height="${bh}" rx="${bh / 2}" fill="${C.red}" ${st(1)}/>`;
      g += `<rect x="${bx + 30}" y="${by - bh / 2 + 18}" width="${f(Math.max(0, fw - 70))}" height="14" rx="7" fill="#FFFFFF" opacity="0.4"/>`;
    }
    s += at(540, by, kb, `<g transform="translate(-540 ${-by})">${g}</g>`);
    s += at(bx + 10, by + 108, pop(t, c.bar[0], 0.4), text(TX('cero', '0 %'), 0, 0, { size: 40, fill: K.srcTx, stroke: null, shadow: false, anchor: 'start' }));
    s += at(bx + bw - 10, by + 108, pop(t, c.bar[0], 0.4), text(TX('cien', '100 %'), 0, 0, { size: 40, fill: K.srcTx, stroke: null, shadow: false, anchor: 'end' }));
    // número que sigue la punta de la barra
    if (t >= c.bar[0]) {
      const tip = bx + Math.max(bh, fw);
      s += at(clamp(tip - 40, 230, 850), by - 148, pop(t, c.bar[0], 0.4) * bump(t, c.bar[1], 0.14), text(pct(count(t, c.bar[0], c.bar[1], v)), 0, 0, { size: 130, fill: C.red, sw: SW * 2.4, sd: 9 }));
    }
    if (t >= c.bar[1]) s += flash22(bx + bw * v / 100, by, t, c.bar[1], 150, 0);
  }
  s += source22(TX('f4', 'Fuente: YouGov y Shopfully, 2025'), pop(t, c.src, 0.4));
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 5) LA OFERTA INVISIBLE: pantalla dividida ---------- */
S[5] = (t, T, sc) => {
  const c = cues(sc, { t1: 0.15, t2: 0.4, win: 0, phone: 0.4, empty: 1.0, card: 1.6, check: 2.2, walkL: [0.6, 5.6], walkR: [0.6, 3.6], enter: 3.6 });
  let s = bg22();
  const top = 560, bot = 1400, GY = 1350;
  const half = (ox, right) => {
    const id = 'hf' + (uid++);
    let g = `<clipPath id="${id}"><rect x="${ox}" y="${top}" width="540" height="${bot - top}"/></clipPath>`;
    let q = `<rect x="${ox}" y="${top}" width="540" height="${GY - top}" fill="${right ? '#E4F4FA' : '#E9E4E2'}"/>`;
    q += bg22(K.ground, '#E2CDBB').replace(/x="-400" y="-400"/g, `x="${ox}" y="${GY}"`).replace(/width="\d+" height="\d+"/g, `width="540" height="${bot - GY}"`);
    q += `<line x1="${ox}" y1="${GY}" x2="${ox + 540}" y2="${GY}" stroke="${INK}" stroke-width="${f(SW)}"/>`;
    // fachada de la tienda con escaparate «2x1» y puerta
    const kw = pop(t, c.win, 0.5);
    let fa = `<rect x="${ox + 30}" y="630" width="290" height="${GY - 630}" fill="#F7E7D7" ${st(1)}/>`;
    fa += shopWindow22(ox + 44, 650, 262, 370, T);
    fa += `<rect x="${ox + 120}" y="1100" width="110" height="${GY - 1100}" fill="${right && t >= c.enter ? '#FFE680' : K.wood}" ${st(0.9)}/>`;
    fa += `<rect x="${ox + 135}" y="1118" width="80" height="90" fill="${K.glass}" ${st(0.6)}/><circle cx="${ox + 212}" cy="1240" r="6" fill="${K.yel}"/>`;
    q += at(ox + 175, 990, kw, `<g transform="translate(${-(ox + 175)} -990)">${fa}</g>`);
    // otra tienda (gris), a la derecha
    q += greyShop23(ox + 360, GY, 160, 250);
    // móvil junto al escaparate
    const kp = pop(t, c.phone, 0.5);
    const scr = (x, y, w2, h2) => {
      let z = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.14)}" fill="${C.red}"/>`;
      if (!right) {
        // pantalla vacía
        z += at(x + w2 / 2, y + h2 * 0.56, pop(t, c.empty, 0.5), `<rect x="${f(-w2 * 0.32)}" y="-8" width="${f(w2 * 0.64)}" height="16" rx="8" fill="#EEE7E5"/>`);
      } else {
        const kc = pop(t, c.card, 0.55);
        if (t >= c.card) z += at(x + w2 / 2, y + h2 * 0.42 + (1 - kc) * 260, 1, box22(w2 - 22, h2 * 0.36, C.red, { r: 14, sd: 6, sw: 0.7 }) + text(TX('oferta', '2x1'), 0, 4, { size: h2 * 0.2, sw: SW * 1.4, sd: 4 }));
        z += `<rect x="${f(x + 8)}" y="${f(y + h2 * 0.62)}" width="${f(w2 - 16)}" height="${f(h2 * 0.13)}" rx="8" fill="#EEE7E5"/>`;
      }
      return z;
    };
    q += at(ox + 440, 790, kp, phone22(-82, -150, 164, 300, scr, { sw: 0.8 }), right ? 5 : -5);
    if (!right && t >= c.empty + 0.3) q += at(ox + 505, 655, pop(t, c.empty + 0.3, 0.45), cross23(34));
    if (right && t >= c.check) { q += at(ox + 505, 655, pop(t, c.check, 0.45), check22(36)); q += flash22(ox + 440, 790, t, c.check, 160, 5); }
    // silueta
    if (!right) {
      const u = seg(t, c.walkL[0], c.walkL[1]), x = lerp(ox - 60, ox + 440, u);
      const ke = 1 - seg(t, c.walkL[1] - 0.3, c.walkL[1]);
      const walking = t > c.walkL[0] && t < c.walkL[1];
      if (ke > 0.01) q += `<g opacity="${f(ke)}">${sil23({ x, base: GY + 16, h: 290, phase: 2 * PI * 1.5 * t, amp: walking ? 1 : 0.2, T, armF: 44, elbF: 72, propF: phoneProp23(0, 1.2) })}</g>`;
    } else {
      const u = easeOut(seg(t, c.walkR[0], c.walkR[1]) * 1.05), x = lerp(ox - 60, ox + 175, clamp(u));
      const ke = 1 - seg(t, c.enter, c.enter + 0.4);
      const walking = t > c.walkR[0] && t < c.walkR[1] - 0.15;
      // al ver la tarjeta se gira hacia la tienda (de frente a la puerta = se aleja hacia el fondo)
      if (ke > 0.01) q += `<g opacity="${f(ke)}">${sil23({ x, base: GY + 16 - 20 * seg(t, c.enter, c.enter + 0.4), h: 290 * (1 - 0.15 * seg(t, c.enter, c.enter + 0.4)), phase: 2 * PI * 1.5 * t, amp: walking ? 1 : 0.15, T, armF: 44, elbF: 72, propF: phoneProp23(t >= c.card ? 1 : 0, 1.2) })}</g>`;
      if (t >= c.enter) q += flash22(ox + 175, 1180, t, c.enter, 120, 5);
    }
    g += `<g clip-path="url(#${id})">${q}</g>`;
    return g;
  };
  s += half(0, false) + half(540, true);
  s += `<line x1="540" y1="${top}" x2="540" y2="${bot}" stroke="${INK}" stroke-width="${f(SW * 1.4)}"/>`;
  s += `<rect x="0" y="${top}" width="${W}" height="${bot - top}" fill="none" stroke="${INK}" stroke-width="${f(SW * 1.2)}"/>`;
  s += redBox22(540, 350, 1010, [[TX('s5a', 'SI NO VEN TU OFERTA EN EL MÓVIL,'), 70, c.t1], [TX('s5b', 'NI SABEN QUE LA TIENES'), 86, c.t2, K.yel]], t, pop(t, c.t1 - 0.1, 0.5), { lh: 100, pad: 56, rot: -1.5 });
  return cam(comicZoom(t, 1.05), 540, 900, s);
};

/* ---------- 6) EL ESCAPARATE LLEGA A SU BOLSILLO ---------- */
const SILS6 = [[150, 0], [360, 1], [570, 2], [780, 3]];
S[6] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, title: 0.2, phone: 0.3, cards: [0.8, 1.4, 2.0], sils: 0.6, lines: 2.6, every: 0.35, turn: 4.4, lit: 5.4 });
  let s = bg22();
  s += logoBadge(540, 250, 120, 0, pop(t, c.logo, 0.5), 'logoR');
  s += redBox22(540, 395, 960, [[TX('s6', 'TU ESCAPARATE, EN SU MÓVIL'), 80, c.title + 0.05]], t, pop(t, c.title, 0.5), { lh: 96, pad: 44, rot: -1.5 });
  // tienda «TU TIENDA» que se ilumina
  const kl = t >= c.lit ? t - c.lit : 0;
  s += shopLit23(820, 1030, 380, 420, TX('tuTienda', 'TU TIENDA'), t >= c.lit ? 0.5 + kl : 0, T);
  if (t >= c.lit) { s += flash22(820, 820, t, c.lit, 260, 0); [[640, 1080, 26], [1010, 1075, 22], [1000, 560, 24]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.lit + 0.06 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 8 + i)), i % 2 ? K.yel : '#FFFFFF'); }); }
  // móvil grande con la app
  const PX = 70, PY = 510, PW = 340, PH = 560;
  const kp = pop(t, c.phone, 0.5);
  const scr = (x, y, w2, h2) => {
    let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#F7F2F1"/>`;
    q += `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.12)}" fill="${C.red}"/>`;
    q += logoBadge(x + 34, y + h2 * 0.06, 54, 0, 1, 'logoI');
    q += text(TX('marca', 'Escaparate de Tudela'), x + 66, y + h2 * 0.06 + 2, { size: fit(TX('marca', 'Escaparate de Tudela'), 26, w2 - 76), stroke: null, shadow: false, anchor: 'start' });
    ['oferta', 'novedad', 'evento'].forEach((kind, i) => {
      if (t < c.cards[i]) return;
      const kc = pop(t, c.cards[i], 0.6);
      q += card22(x + 12, y + h2 * 0.15 + i * h2 * 0.28 + (1 - kc) * 600, w2 - 24, h2 * 0.25, kind);
    });
    return q;
  };
  s += at(PX + PW / 2, PY + PH / 2, kp, `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, scr)}</g>`, -3);
  // siluetas con el móvil en el bolsillo
  const GYs = 1385, HS = 265;
  SILS6.forEach(([x, j]) => {
    const ks = pop(t, c.sils + 0.1 * j, 0.45);
    if (ks <= 0.01) return;
    const tArr = c.lines + j * c.every + 0.7;   // llega la línea a su bolsillo
    const tTurn = c.turn + 0.15 * j;
    const turnU = easeInOut(seg(t, tTurn, tTurn + 0.25));
    const dir = lerp(-1, 1, turnU);
    const o = { x, base: GYs, h: HS * (0.92 + 0.08 * (j % 2)), dir: Math.abs(dir) < 0.12 ? (dir < 0 ? -0.12 : 0.12) : dir,
      amp: 0, phase: 0, armF: 6 + 3 * Math.sin(T * 1.4 + j), armB: -4, elbF: 14, elbB: 12,
      tilt: t >= tArr && t < tTurn ? 14 : (t >= tTurn ? -6 : 3), T,
      col: j % 2 ? K3.silL : K3.sil, colB: j % 2 ? K3.silLB : K3.silB,
      pocket: t >= tArr ? 0.6 + 0.4 * Math.sin((t - tArr) * 10) : 0 };
    const hopY = t >= tArr ? -14 * Math.max(0, damp(t - tArr, 18, 7)) : 0;
    o.base += hopY;
    s += at(x, GYs, ks, `<g transform="translate(${-x} ${-GYs})">${sil23(o)}</g>`);
    if (t >= tArr && t < tArr + 0.4) {
      const [px, py] = silWorld23(o, -12, -52), q = (t - tArr) / 0.4;
      s += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(lerp(14, 60, q))}" fill="none" stroke="${K.yel}" stroke-width="${f(8 * (1 - q) + 1)}" opacity="${f(1 - q)}"/>`;
    }
    // si se ha girado, flechita de «van a tu tienda»
    if (t >= tTurn + 0.3) {
      const [hx, hy] = silWorld23(o, 0, -122);
      s += at(hx, hy, pop(t, tTurn + 0.3, 0.4), `<path d="M-18 -10 L4 -10 L4 -22 L26 0 L4 22 L4 10 L-18 10 Z" fill="${K.yel}" ${st(0.6)}/>`);
    }
  });
  // líneas punteadas del móvil grande a cada bolsillo
  SILS6.forEach(([x, j]) => {
    const t0 = c.lines + j * c.every, u = clamp((t - t0) / 0.7);
    if (u <= 0) return;
    const dirNow = t >= c.turn + 0.15 * j + 0.125 ? 1 : -1;
    const o = { x, base: GYs, h: HS * (0.92 + 0.08 * (j % 2)), dir: dirNow };
    const p2 = silWorld23(o, -12, -52), p0 = [PX + PW * 0.55, PY + PH - 10];
    const p1 = [lerp(p0[0], p2[0], 0.5), Math.max(p0[1], p2[1]) + 40];
    s += `<g opacity="${f(t > c.lit + 0.6 ? Math.max(0.35, 1 - (t - c.lit - 0.6)) : 1)}">${dots23(p0, p1, p2, u, 14, 8)}</g>`;
  });
  return cam(comicZoom(t, 1.06), 540, 840, s);
};

/* ---------- 9) CIERRE: pantalla roja, logo blanco, nombre, lema en dos líneas y web ---------- */
S[9] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, t1: 0.4, t2: 0.6, url: 0.85 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 600, 16, t * 8, K.dred);
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1);
  const kl = pop(t, c.logo, 0.5);
  s += logoBadge(540, 560 + 6 * Math.sin(t * 3), 560, lerp(-10, 0, clamp(kl)), kl * pulse, 'logoW');
  const t1 = TX('marca', 'Escaparate de Tudela');
  s += at(540, 935, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 96, 980), sw: SW * 2.2, sd: 9 }), -2);
  const k2 = pop(t, c.t2, 0.5);
  if (k2 > 0.01) {
    const a = TX('lema1', 'Tu escaparate, en su móvil.'), b = TX('lema2', 'Su compra, en tu tienda.');
    const sz = Math.min(fit(a, 54, 860), fit(b, 54, 860)), tw = Math.max(measure(a, sz), measure(b, sz)) + 90;
    s += at(540, 1110, k2, `<rect x="${f(-tw / 2 + 10)}" y="-80" width="${f(tw)}" height="170" rx="40" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-90" width="${f(tw)}" height="170" rx="40" fill="${K.yel}" ${st(1)}/>` +
      text(a, 0, -40, { size: sz, fill: INK, stroke: null, shadow: false }) + text(b, 0, 30, { size: sz, fill: C.red, stroke: null, shadow: false }), 2);
  }
  s += pill22(TX('web', 'escaparatetudela.es'), 540, 1290, pop(t, c.url, 0.5), { size: 52, col: INK });
  [[150, 900, 30], [930, 890, 26], [120, 1250, 18], [960, 1260, 20]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.t1 + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i)), i % 2 ? K.yel : '#FFFFFF'); });
  return s;
};
