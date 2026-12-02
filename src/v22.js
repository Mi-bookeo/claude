/* Vídeo 22 — «8 de cada 10» (para comercios). SIN personajes: gráficas, iconos, móviles, carteles y escaparates.
   Usa solo lib.js (utilidades, texto, logo, destellos) y series.js (cámara). Tipografía: Poppins Bold.
   Todo se calcula a partir de (t local de la escena, T global): render determinista fotograma a fotograma.
   Duraciones, cues, textos y datos se leen de config22.json. Zona de subtítulos (y ≥ 1400) libre; las fuentes de los
   datos van pequeñas justo encima de y=1400. Margen superior 10 % (y ≥ 192). Cortes secos; textos y gráficas con rebote. */
'use strict';

FONTS.B = { fam: 'Poppins', wt: 700 };   // todos los textos de este vídeo en Poppins Bold

const S = {};
const K = { red: C.red, dred: '#A52222', yel: '#FFD400', yelS: '#D9B300', grey: '#8A8A8A', greyS: '#6E6E6E',
  track: '#EADFDC', ok: '#2E9E4F', srcTx: '#5A5252', sky: '#CFEAF5', ground: '#EEDFD2', path: '#B9A89A',
  glass: '#CFEAF5', glassS: '#A9D3E6', wood: '#8B5A3C', blue: '#3F7CC4', map: '#FAD3CC', mapS: '#E9A79C' };
const cues = (sc, def) => Object.assign({}, def, sc.cues || {});
const seg = (t, a, b) => clamp((t - a) / (b - a));
const TX = (key, def) => (CFG && CFG.textos && CFG.textos[key] !== undefined) ? CFG.textos[key] : def;
const DATO = (key, def) => (CFG && CFG.datos && CFG.datos[key] !== undefined) ? CFG.datos[key] : def;
const st = (v = 1) => `stroke="${INK}" stroke-width="${f(SW * v)}" stroke-linejoin="round"`;
const NB = ' ';
const pct = v => `${v}${NB}%`;
const comicZoom = (u, from = 1.1) => lerp(from, 1, easeOut(u / 0.22));
// contador 0 → v con ease-out entre a y b
const count = (t, a, b, v) => Math.round(v * easeOut(seg(t, a, b)));
// pequeño golpe de escala cuando el contador llega
const bump = (t, t0, a = 0.12) => t >= t0 ? 1 + a * Math.max(0, damp(t - t0, 16, 7)) : 1;

/* ===================== FONDO Y PIEZAS COMUNES ===================== */
// crema #FFF5F3 con puntos de semitono #F2B5AD de radio 1,4 en rejilla de 10 px (base 380 px -> x 1080/380)
function bg22(fill = C.cream, dot = DOT) {
  const id = 'ht' + (uid++), cell = 10 * W / 380, r = 1.4 * W / 380;
  return `<defs><pattern id="${id}" width="${f(cell)}" height="${f(cell)}" patternUnits="userSpaceOnUse"><circle cx="${f(cell / 2)}" cy="${f(cell / 2)}" r="${f(r)}" fill="${dot}"/></pattern></defs>` +
    `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="${fill}"/><rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="url(#${id})"/>`;
}
// caja con sombra dura (centrada en 0,0)
function box22(wd, ht, fill, o = {}) {
  const r = o.r === undefined ? 28 : o.r, sd = o.sd || 14;
  return `<rect x="${f(-wd / 2 + sd)}" y="${f(-ht / 2 + sd)}" width="${f(wd)}" height="${f(ht)}" rx="${r}" fill="${INK}"/>` +
    `<rect x="${f(-wd / 2)}" y="${f(-ht / 2)}" width="${f(wd)}" height="${f(ht)}" rx="${r}" fill="${fill}" ${st(o.sw || 1.1)}/>`;
}
// caja roja con líneas de texto blancas (cada línea con su propio rebote)
function redBox22(x, y, wd, lines, t, k, o = {}) {
  if (k <= 0.001) return '';
  const lh = o.lh || 100, ht = lines.length * lh + (o.pad || 70);
  let g = box22(wd, ht, C.red);
  g += `<rect x="${f(-wd / 2 + 16)}" y="${f(-ht / 2 + 16)}" width="${f(wd - 32)}" height="${f(ht - 32)}" rx="16" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.55)}" stroke-dasharray="22 14" opacity="0.7"/>`;
  lines.forEach(([str, size, t0, col], i) => {
    const yy = -ht / 2 + (o.pad || 70) / 2 + lh * (i + 0.5);
    g += at(0, yy, pop(t, t0, 0.45), text(str, 0, 0, { size: fit(str, size, wd - 80), sw: SW * 1.9, sd: 6, fill: col || '#FFFFFF' }));
  });
  return at(x, y, k, g, o.rot || 0);
}
// fuente del dato: texto pequeño en una pastilla blanca, justo encima de y=1400
function source22(str, k, y = 1362) {
  if (k <= 0.01) return '';
  const size = 30, wd = measure(str, size) + 48, ht = 52;
  return at(540, y, clamp(k), `<rect x="${f(-wd / 2 + 4)}" y="${f(-ht / 2 + 4)}" width="${f(wd)}" height="${ht}" rx="${ht / 2}" fill="${INK}" opacity="0.85"/>` +
    `<rect x="${f(-wd / 2)}" y="${f(-ht / 2)}" width="${f(wd)}" height="${ht}" rx="${ht / 2}" fill="#FFFFFF" ${st(0.45)}/>` +
    text(str, 0, 2, { size, fill: K.srcTx, stroke: null, shadow: false }));
}
// pastilla de texto (centrada)
function pill22(str, x, y, k, o = {}) {
  if (k <= 0.01) return '';
  const size = o.size || 44, wd = measure(str, size) + (o.padX || 70), ht = size * 1.7;
  return at(x, y, k, `<rect x="${f(-wd / 2 + 7)}" y="${f(-ht / 2 + 7)}" width="${f(wd)}" height="${f(ht)}" rx="${f(ht / 2)}" fill="${INK}"/>` +
    `<rect x="${f(-wd / 2)}" y="${f(-ht / 2)}" width="${f(wd)}" height="${f(ht)}" rx="${f(ht / 2)}" fill="${o.fill || '#FFFFFF'}" ${st(0.8)}/>` +
    text(str, 0, 3, { size, fill: o.col || INK, stroke: null, shadow: false }), o.rot || 0);
}
// destello: estrella blanca que se abre + chispas
function flash22(x, y, t, t0, r = 260, n = 6) {
  if (t < t0) return '';
  const u = t - t0;
  let s = '';
  if (u < 0.45) s += `<g opacity="${f(0.85 * (1 - u / 0.45))}">${at(x, y, lerp(0.4, 1.25, easeOut(u / 0.45)), `<path d="${starPath(r, r * 0.25, 12)}" fill="#FFFFFF"/>`, u * 40)}</g>`;
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI + 0.5, rr = r * (0.8 + 0.18 * (i % 2));
    s += sparkle(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75, 20 + 9 * (i % 3), pop(t, t0 + 0.04 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF');
  }
  return s;
}
// check verde en círculo (centro 0,0)
function check22(r) {
  return `<circle cx="${f(r * 0.1)}" cy="${f(r * 0.1)}" r="${r}" fill="${INK}"/><circle r="${r}" fill="${K.ok}" ${st(Math.min(1, r / 40))}/>` +
    `<path d="M${f(-r * 0.45)} ${f(r * 0.02)} L${f(-r * 0.12)} ${f(r * 0.36)} L${f(r * 0.5)} ${f(-r * 0.34)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.26)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* ===================== BOLSA DE LA COMPRA ===================== */
// (x,y) = centro de la base; s = escala (la bolsa mide ~112 x 150); lit 0..1 (gris -> rojo)
function bag22(x, y, s, lit, k = 1) {
  if (k <= 0.001) return '';
  const red = lit >= 0.5;
  const body = red ? K.red : K.grey, band = red ? K.dred : K.greyS;
  const sw = SW / s * 0.9;
  const d = 'M-50 -100 L50 -100 L56 0 L-56 0 Z';
  let g = `<path d="${d}" transform="translate(9 9)" fill="${INK}"/>`;
  g += `<path d="M-26 -98 Q-26 -152 0 -152 Q26 -152 26 -98" fill="none" stroke="${INK}" stroke-width="${f(13 + sw * 2)}" stroke-linecap="round"/>`;
  g += `<path d="M-26 -98 Q-26 -152 0 -152 Q26 -152 26 -98" fill="none" stroke="${red ? '#FFFFFF' : '#D6D0CE'}" stroke-width="13" stroke-linecap="round"/>`;
  g += `<path d="${d}" fill="${body}" stroke="${INK}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
  g += `<path d="M-50 -100 L50 -100 L51 -82 L-51 -82 Z" fill="${band}" stroke="${INK}" stroke-width="${f(sw * 0.7)}" stroke-linejoin="round"/>`;
  g += `<path d="M-36 -70 L-39 -14" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="${red ? 0.55 : 0.3}"/>`;
  // icono de tienda en la bolsa roja (toldo + puerta)
  if (red) g += `<path d="M-20 -52 H20 L24 -40 H-24 Z" fill="#FFFFFF"/><rect x="-18" y="-40" width="36" height="26" fill="#FFFFFF"/><rect x="-6" y="-32" width="12" height="18" fill="${K.red}"/>`;
  else g += `<rect x="-20" y="-52" width="40" height="38" rx="6" fill="none" stroke="#D6D0CE" stroke-width="5"/>`;
  return at(x, y, s * k, g);
}
// fila de 10 bolsas; litAt[i] = instante en que la i-ésima se pone roja (las dos últimas quedan grises)
function bagRow22(cx, y, gap, s, t, tIn, litAt) {
  let out = '';
  for (let i = 0; i < 10; i++) {
    const x = cx + (i - 4.5) * gap;
    const k = pop(t, tIn + 0.03 * i, 0.4);
    const tl = litAt[i];
    const lit = tl !== undefined && t >= tl ? 1 : 0;
    const b = tl !== undefined && t >= tl ? 1 + 0.28 * Math.max(0, damp(t - tl, 18, 7)) : 1;
    if (tl !== undefined && t >= tl && t < tl + 0.35) {   // anillo del «pop»
      const u = (t - tl) / 0.35;
      out += `<circle cx="${f(x)}" cy="${f(y - 75 * s)}" r="${f(lerp(40, 120, easeOut(u)) * s)}" fill="none" stroke="${K.yel}" stroke-width="${f(10 * (1 - u) + 2)}" opacity="${f(1 - u)}"/>`;
    }
    out += bag22(x, y, s * b, lit, k);
  }
  return out;
}

/* ===================== MAPA ESTILIZADO DE NAVARRA ===================== */
// contorno simplificado (unidades 0..100 de ancho; Tudela al sur, en la Ribera)
const NAV = [[22, 14], [36, 6], [50, 2], [64, 4], [78, 10], [92, 16], [100, 26], [94, 36], [84, 42], [78, 52], [70, 60], [66, 70], [64, 80], [60, 92], [54, 104], [47, 100], [44, 90], [38, 80], [30, 72], [20, 66], [10, 58], [4, 46], [0, 34], [8, 22]];
const NAV_TUDELA = [55, 95];
function navarra22(x, y, sc, t, kDot) {
  const d = NAV.map(([a, b], i) => (i ? 'L' : 'M') + f(a) + ' ' + f(b)).join(' ') + 'Z';
  let g = `<path d="${d}" transform="translate(${f(10 / sc)} ${f(10 / sc)})" fill="${INK}" opacity="0.12"/>`;
  g += `<path d="${d}" fill="${K.map}" stroke="${K.mapS}" stroke-width="${f(SW * 1.2 / sc)}" stroke-linejoin="round"/>`;
  let s = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc)})">${g}</g>`;
  const tx = x + NAV_TUDELA[0] * sc, ty = y + NAV_TUDELA[1] * sc;
  if (kDot > 0.01) {
    const q = (t * 0.9) % 1;
    s += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${f(18 + 40 * q)}" fill="none" stroke="${K.red}" stroke-width="${f(6 * (1 - q) + 1)}" opacity="${f(0.8 * (1 - q) * clamp(kDot))}"/>`;
    s += at(tx, ty, kDot, `<circle cx="3" cy="3" r="17" fill="${INK}"/><circle r="17" fill="${K.red}" ${st(0.7)}/><circle r="6" fill="#FFFFFF"/>`);
  }
  return { s, tx, ty };
}

/* ===================== ICONOS: LUPA, MÓVIL, CAMPANA ===================== */
// lupa: centro del cristal en 0,0; r = radio del cristal; mango hacia abajo a la derecha
function lupa22(r, o = {}) {
  const hw = r * 0.34;
  let g = `<path d="M${f(r * 0.68)} ${f(r * 0.68)} L${f(r * 1.55)} ${f(r * 1.55)}" stroke="${INK}" stroke-width="${f(hw + SW * 2)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(r * 0.68)} ${f(r * 0.68)} L${f(r * 1.55)} ${f(r * 1.55)}" stroke="${o.handle || K.red}" stroke-width="${f(hw)}" stroke-linecap="round"/>`;
  g += `<circle r="${f(r)}" fill="${o.glass || '#FFFFFF'}" stroke="${INK}" stroke-width="${f(Math.max(SW * 0.7, r * 0.22) + SW)}"/>`;
  g += `<circle r="${f(r)}" fill="none" stroke="${o.ring || K.red}" stroke-width="${f(Math.max(SW * 0.4, r * 0.22) - 2)}"/>`;
  g += `<path d="M${f(-r * 0.5)} ${f(-r * 0.15)} Q${f(-r * 0.45)} ${f(-r * 0.48)} ${f(-r * 0.12)} ${f(-r * 0.55)}" stroke="${o.glint || K.glassS}" stroke-width="${f(r * 0.13)}" fill="none" stroke-linecap="round"/>`;
  if (o.q) g += text('?', 0, r * 0.04, { size: r * 1.2, fill: o.q, stroke: null, shadow: false });
  return g;
}
// móvil genérico: esquina superior izquierda (x,y), ancho wd, alto ht; screen = contenido en coordenadas de pantalla
function phone22(x, y, wd, ht, screen = '', o = {}) {
  const r = wd * 0.13, b = Math.max(10, wd * 0.045), sx = x + b, sy = y + b * 1.9, sw = wd - b * 2, sh = ht - b * 3.8;
  const id = 'ph' + (uid++), sd = o.sd || Math.max(8, wd * 0.035);
  let s = `<rect x="${f(x + sd)}" y="${f(y + sd)}" width="${f(wd)}" height="${f(ht)}" rx="${f(r)}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" rx="${f(r)}" fill="${o.body || '#2B2626'}" ${st(o.sw || 1)}/>`;
  s += `<clipPath id="${id}"><rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" rx="${f(r * 0.55)}"/></clipPath>`;
  s += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" rx="${f(r * 0.55)}" fill="${o.bg || '#FFFFFF'}"/>`;
  s += `<g clip-path="url(#${id})">${typeof screen === 'function' ? screen(sx, sy, sw, sh) : screen}</g>`;
  s += `<rect x="${f(x + wd / 2 - wd * 0.12)}" y="${f(y + b * 0.62)}" width="${f(wd * 0.24)}" height="${f(b * 0.6)}" rx="${f(b * 0.3)}" fill="#5A5252"/>`;
  s += `<rect x="${f(x + wd / 2 - wd * 0.16)}" y="${f(y + ht - b * 1.25)}" width="${f(wd * 0.32)}" height="${f(b * 0.5)}" rx="${f(b * 0.25)}" fill="#5A5252"/>`;
  return s;
}
// campana de notificación (centro 0,0; r ~ medio alto)
function bell22(r, col = '#FFFFFF') {
  const d = `M${f(-r * 0.62)} ${f(r * 0.42)} Q${f(-r * 0.5)} ${f(r * 0.2)} ${f(-r * 0.52)} ${f(-r * 0.1)} Q${f(-r * 0.5)} ${f(-r * 0.72)} 0 ${f(-r * 0.74)} Q${f(r * 0.5)} ${f(-r * 0.72)} ${f(r * 0.52)} ${f(-r * 0.1)} Q${f(r * 0.5)} ${f(r * 0.2)} ${f(r * 0.62)} ${f(r * 0.42)} Z`;
  return `<path d="${d}" fill="${col}" ${st(0.6)}/><circle cy="${f(r * 0.6)}" r="${f(r * 0.17)}" fill="${col}" ${st(0.5)}/><circle cy="${f(-r * 0.82)}" r="${f(r * 0.1)}" fill="${col}" ${st(0.4)}/>`;
}
function notifBadge22(r) {
  return `<circle cx="${f(r * 0.12)}" cy="${f(r * 0.12)}" r="${f(r)}" fill="${INK}"/><circle r="${f(r)}" fill="${K.red}" ${st(0.8)}/>` + bell22(r * 0.62);
}

/* ===================== ESCAPARATE Y TIENDA ===================== */
// escaparate (x,y = esquina superior izquierda) con toldo y cartel «2x1» en el cristal
function shopWindow22(x, y, wd, ht, t, o = {}) {
  let s = `<rect x="${f(x + 12)}" y="${f(y + 12)}" width="${f(wd)}" height="${f(ht)}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" fill="#F7E7D7" ${st(1)}/>`;
  // toldo a rayas con festón
  const ah = ht * 0.16, n = 6, bw = (wd + 20) / n;
  for (let i = 0; i < n; i++) {
    const x0 = x - 10 + i * bw;
    s += `<path d="M${f(x0)} ${f(y - 6)} H${f(x0 + bw)} V${f(y + ah)} Q${f(x0 + bw / 2)} ${f(y + ah + bw * 0.45)} ${f(x0)} ${f(y + ah)} Z" fill="${i % 2 ? '#FFFFFF' : K.red}" ${st(0.8)}/>`;
  }
  // cristal
  const gx = x + wd * 0.08, gy = y + ah + bw * 0.5 + 10, gw = wd * 0.84, gh = ht - (gy - y) - ht * 0.12;
  s += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" fill="${K.glass}" ${st(0.9)}/>`;
  s += `<path d="M${f(gx + gw * 0.62)} ${f(gy + 10)} L${f(gx + gw * 0.42)} ${f(gy + gh - 10)} M${f(gx + gw * 0.82)} ${f(gy + 10)} L${f(gx + gw * 0.66)} ${f(gy + gh - 10)}" stroke="#FFFFFF" stroke-width="${f(gw * 0.05)}" opacity="0.6" stroke-linecap="round"/>`;
  // estante con productos genéricos (cajas)
  const sy = gy + gh * 0.8;
  s += `<rect x="${f(gx)}" y="${f(sy)}" width="${f(gw)}" height="${f(gh * 0.2)}" fill="${K.wood}" ${st(0.7)}/>`;
  [[0.12, '#F4A261'], [0.3, '#FFFFFF'], [0.72, K.yel]].forEach(([q, col], i) => {
    const bwd = gw * 0.14, bh = gh * (0.16 + 0.04 * (i % 2));
    s += `<rect x="${f(gx + gw * q)}" y="${f(sy - bh)}" width="${f(bwd)}" height="${f(bh)}" rx="4" fill="${col}" ${st(0.6)}/>`;
  });
  // cartel «2x1»
  const k = o.k === undefined ? 1 : o.k;
  const pw = gw * 0.56, ph = gh * 0.42;
  const sign = box22(pw, ph, K.red, { r: 14, sd: 8, sw: 0.8 }) +
    text(TX('oferta', '2x1'), 0, 4, { size: fit(TX('oferta', '2x1'), ph * 0.62, pw * 0.8), sw: SW * 1.6, sd: 5 });
  s += at(gx + gw * 0.5, gy + gh * 0.4, k, sign, -6 + 2 * Math.sin(t * 2.2));
  // zócalo
  s += `<rect x="${f(x)}" y="${f(y + ht - ht * 0.08)}" width="${f(wd)}" height="${f(ht * 0.08)}" fill="${K.dred}" ${st(0.8)}/>`;
  return s;
}
// tienda pequeña a lo lejos con rótulo «TIENDA» (cx = centro, base = suelo)
function farShop22(cx, base, wd, ht) {
  const x = cx - wd / 2, y = base - ht;
  let s = `<rect x="${f(x + 8)}" y="${f(y + 8)}" width="${f(wd)}" height="${f(ht)}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" fill="#F7E7D7" ${st(0.8)}/>`;
  s += `<rect x="${f(x - 10)}" y="${f(y - 10)}" width="${f(wd + 20)}" height="${f(ht * 0.26)}" rx="8" fill="${K.red}" ${st(0.8)}/>`;
  s += text(TX('tienda', 'TIENDA'), cx, y - 10 + ht * 0.13 + 2, { size: fit(TX('tienda', 'TIENDA'), ht * 0.17, wd * 0.85), stroke: null, shadow: false });
  const ay = y + ht * 0.16 + 4, n = 5, bw = wd / n;
  for (let i = 0; i < n; i++) s += `<path d="M${f(x + i * bw)} ${f(ay)} H${f(x + (i + 1) * bw)} V${f(ay + ht * 0.08)} Q${f(x + (i + 0.5) * bw)} ${f(ay + ht * 0.16)} ${f(x + i * bw)} ${f(ay + ht * 0.08)} Z" fill="${i % 2 ? '#FFFFFF' : K.red}" ${st(0.5)}/>`;
  s += `<rect x="${f(x + wd * 0.1)}" y="${f(y + ht * 0.42)}" width="${f(wd * 0.42)}" height="${f(ht * 0.4)}" fill="${K.glass}" ${st(0.6)}/>`;
  s += `<rect x="${f(x + wd * 0.62)}" y="${f(y + ht * 0.4)}" width="${f(wd * 0.26)}" height="${f(ht * 0.6)}" fill="${K.wood}" ${st(0.6)}/>`;
  s += `<circle cx="${f(x + wd * 0.67)}" cy="${f(y + ht * 0.72)}" r="5" fill="${K.yel}"/>`;
  return s;
}

/* ===================== TARJETAS DE LA APP ===================== */
// tarjeta genérica (sin datos inventados): miniatura con icono, etiqueta y líneas grises. kind: oferta | novedad | evento | dosx1
function card22(x, y, wd, ht, kind, o = {}) {
  const tag = { oferta: [TX('tOferta', 'OFERTA'), K.red, '#FFFFFF'], dosx1: [TX('tOferta', 'OFERTA'), K.red, '#FFFFFF'], novedad: [TX('tNovedad', 'NOVEDAD'), K.yel, INK], evento: [TX('tEvento', 'EVENTO'), K.blue, '#FFFFFF'] }[kind];
  let s = `<rect x="${f(x + 7)}" y="${f(y + 7)}" width="${f(wd)}" height="${f(ht)}" rx="18" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${f(wd)}" height="${f(ht)}" rx="18" fill="#FFFFFF" ${st(0.7)}/>`;
  const m = ht * 0.12, th = ht - 2 * m, tx = x + m, ty = y + m;
  // miniatura
  const thumbBg = { oferta: '#FFE1DC', dosx1: K.red, novedad: '#FFF4B8', evento: '#DCE8F7' }[kind];
  s += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(th)}" height="${f(th)}" rx="12" fill="${thumbBg}" ${st(0.5)}/>`;
  const cx = tx + th / 2, cy = ty + th / 2;
  if (kind === 'dosx1') s += text(TX('oferta', '2x1'), cx, cy + 2, { size: fit(TX('oferta', '2x1'), th * 0.5, th * 0.8), sw: SW * 1.2, sd: 3 });
  else if (kind === 'oferta') s += bag22(cx, cy + th * 0.3, th / 230, 1);
  else if (kind === 'novedad') s += `<path d="${starPath(th * 0.32, th * 0.14, 5)}" transform="translate(${f(cx)} ${f(cy + 2)})" fill="${K.yel}" ${st(0.6)}/>`;
  else {
    const cw = th * 0.56, ch = th * 0.5;
    s += `<rect x="${f(cx - cw / 2)}" y="${f(cy - ch / 2 + 4)}" width="${f(cw)}" height="${f(ch)}" rx="6" fill="#FFFFFF" ${st(0.5)}/><rect x="${f(cx - cw / 2)}" y="${f(cy - ch / 2 + 4)}" width="${f(cw)}" height="${f(ch * 0.3)}" rx="6" fill="${K.blue}" ${st(0.5)}/>`;
    for (let i = 0; i < 3; i++) s += `<circle cx="${f(cx - cw * 0.25 + i * cw * 0.25)}" cy="${f(cy + ch * 0.16)}" r="${f(th * 0.035)}" fill="${K.blue}"/>`;
  }
  // etiqueta y líneas
  const lx = tx + th + m, size = Math.min(ht * 0.2, 30), tw = measure(tag[0], size) + 30;
  s += `<rect x="${f(lx)}" y="${f(ty)}" width="${f(tw)}" height="${f(size * 1.45)}" rx="${f(size * 0.72)}" fill="${tag[1]}" ${st(0.45)}/>`;
  s += text(tag[0], lx + tw / 2, ty + size * 0.74, { size, fill: tag[2], stroke: null, shadow: false });
  const lw = x + wd - m - lx;
  s += `<rect x="${f(lx)}" y="${f(ty + th * 0.52)}" width="${f(lw * 0.9)}" height="${f(th * 0.13)}" rx="${f(th * 0.065)}" fill="#D9D1CF"/>`;
  s += `<rect x="${f(lx)}" y="${f(ty + th * 0.78)}" width="${f(lw * 0.6)}" height="${f(th * 0.13)}" rx="${f(th * 0.065)}" fill="#E8E1DF"/>`;
  return s;
}

/* ============================ ESCENAS ============================ */

/* ---------- 0) HOOK: 10 bolsas, 8 se encienden en rojo; caja roja con el titular ---------- */
S[0] = (t, T, sc) => {
  const c = cues(sc, { bags: 0, lit: [0.2, 0.33, 0.46, 0.59, 0.72, 0.85, 0.98, 1.11], box: 0.1, l1: 0.25, l2: 0.5 });
  let w = bg22();
  w += bagRow22(540, 760, 102, 0.8, t, c.bags, c.lit);
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.03, t / sc.duration), 540, 760, w);
  // contador 8/10 que acompaña a las bolsas
  const lit = c.lit.filter(x => t >= x).length;
  if (lit > 0) s += at(540, 470, pop(t, c.lit[0], 0.4) * bump(t, c.lit[lit - 1], 0.08), text(`${lit}/10`, 0, 0, { size: 170, fill: C.red, sw: SW * 2.2, sd: 9 }));
  s += redBox22(540, 1110, 1010, [[TX('h1', '8 DE CADA 10 EN NAVARRA'), 92, c.l1], [TX('h2', 'PREFIEREN LA TIENDA DE SU LOCALIDAD'), 66, c.l2, K.yel]], t, pop(t, c.box, 0.5), { lh: 108, rot: lerp(-5, -1.5, clamp(pop(t, c.box, 0.5))) });
  return s;
};

/* ---------- 1) EL DATO DE NAVARRA: mapa con Tudela, contador 0 → 83 %, bolsas y texto ---------- */
S[1] = (t, T, sc) => {
  const c = cues(sc, { map: 0, dot: 0.5, count: [0.3, 2.3], bags: 0.2, d: [2.4, 2.6, 2.8], igual: 3.6, src: 1.0 });
  const v = DATO('navarra', 83);
  let w = bg22();
  const mk = pop(t, c.map, 0.6);
  const mp = navarra22(220, 232, 6.2, T, pop(t, c.dot, 0.5));
  w += at(540, 560, mk, `<g transform="translate(-540 -560)">${mp.s}</g>`);
  if (t >= c.dot) w += pill22(TX('tudela', 'Tudela'), mp.tx + 120, mp.ty - 6, pop(t, c.dot + 0.15, 0.45), { size: 34, padX: 44, rot: -3 });
  w += pill22(TX('navarra', 'NAVARRA'), 540, 250, pop(t, c.map + 0.1, 0.45), { size: 44, fill: C.red, col: '#FFFFFF' });
  // contador enorme
  const n = count(t, c.count[0], c.count[1], v);
  w += at(540, 440, pop(t, c.count[0] - 0.1, 0.45) * bump(t, c.count[1], 0.1), text(pct(n), 0, 0, { size: 250, fill: C.red, sw: SW * 2.6, sd: 11 }), -2);
  // bolsas (8 rojas)
  w += bagRow22(540, 790, 96, 0.72, t, c.bags, [0, 0, 0, 0, 0, 0, 0, 0].map((_, i) => c.bags + 0.1 + 0.04 * i));
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.025, t / sc.duration), 540, 700, w);
  // texto
  [TX('d1', 'prefieren comprar en el comercio'), TX('d2', 'de su localidad antes'), TX('d3', 'que por internet')].forEach((str, i) => {
    s += at(540, 960 + i * 86, pop(t, c.d[i], 0.45), text(str, 0, 0, { size: fit(str, 70, 980), fill: INK, stroke: null, shadow: false }));
  });
  s += pill22(TX('igual', 'a igualdad de precio'), 540, 1232, pop(t, c.igual, 0.5), { size: 40, fill: K.yel, rot: -2 });
  s += source22(TX('fIrache', 'Fuente: Irache, 2024'), pop(t, c.src, 0.4));
  return s;
};

/* ---------- 2) POR EDADES: dos barras con rebote y contadores ---------- */
function bar22(cx, base, wd, hmax, v, k, fill, shade) {
  const h = Math.max(0, hmax * v / 100 * k);
  if (h < 1) return '';
  return `<rect x="${f(cx - wd / 2 + 12)}" y="${f(base - h + 12)}" width="${f(wd)}" height="${f(h - 12)}" fill="${INK}"/>` +
    `<rect x="${f(cx - wd / 2)}" y="${f(base - h)}" width="${f(wd)}" height="${f(h)}" rx="10" fill="${fill}" ${st(1)}/>` +
    `<rect x="${f(cx + wd / 2 - wd * 0.2)}" y="${f(base - h + 10)}" width="${f(wd * 0.12)}" height="${f(Math.max(0, h - 20))}" fill="${shade}" opacity="0.55"/>` +
    `<rect x="${f(cx - wd / 2 + wd * 0.1)}" y="${f(base - h + 16)}" width="${f(wd * 0.07)}" height="${f(Math.max(0, h * 0.5 - 16))}" rx="${f(wd * 0.035)}" fill="#FFFFFF" opacity="0.45"/>`;
}
S[2] = (t, T, sc) => {
  const c = cues(sc, { title: 0.1, axis: 0.2, bar1: 0.6, bar2: 2.4, src: 0.8 });
  const v1 = DATO('edad4665', 94), v2 = DATO('menores30', 61);
  const base = 1170, hmax = 640, bw = 290, x1 = 320, x2 = 760;
  let s = bg22();
  s += redBox22(540, 285, 700, [[TX('edades', 'POR EDADES'), 96, c.title]], t, pop(t, c.title, 0.5), { lh: 100, pad: 40, rot: -2 });
  // ejes y guías
  const ka = clamp(seg(t, c.axis, c.axis + 0.35));
  [25, 50, 75, 100].forEach(g => {
    const y = base - hmax * g / 100;
    s += `<line x1="110" y1="${f(y)}" x2="${f(110 + 860 * ka)}" y2="${f(y)}" stroke="${K.mapS}" stroke-width="4" stroke-dasharray="14 12"/>`;
  });
  s += `<line x1="90" y1="${base}" x2="${f(90 + 900 * ka)}" y2="${base}" stroke="${INK}" stroke-width="${f(SW * 1.2)}" stroke-linecap="round"/>`;
  // barras
  const k1 = pop(t, c.bar1, 0.9), k2 = pop(t, c.bar2, 0.9);
  s += bar22(x1, base, bw, hmax, v1, k1, C.red, K.dred);
  s += bar22(x2, base, bw, hmax, v2, k2, K.yel, K.yelS);
  // números que cuentan, encima de cada barra
  const n1 = count(t, c.bar1, c.bar1 + 1.0, v1), n2 = count(t, c.bar2, c.bar2 + 1.0, v2);
  if (t >= c.bar1) s += at(x1, base - hmax * v1 / 100 * k1 - 78, bump(t, c.bar1 + 1.0, 0.12), text(pct(n1), 0, 0, { size: 116, fill: C.red, sw: SW * 2.2, sd: 8 }));
  if (t >= c.bar2) s += at(x2, base - hmax * v2 / 100 * k2 - 78, bump(t, c.bar2 + 1.0, 0.12), text(pct(n2), 0, 0, { size: 116, fill: K.yel, sw: SW * 2.2, sd: 8 }));
  // etiquetas
  s += at(x1, 1240, pop(t, c.bar1, 0.45), text(TX('b1', '46–65 años'), 0, 0, { size: 54, fill: INK, stroke: null, shadow: false }));
  s += at(x2, 1240, pop(t, c.bar2, 0.45), text(TX('b2', 'Menores de 30'), 0, 0, { size: 54, fill: INK, stroke: null, shadow: false }));
  s += source22(TX('fIrache', 'Fuente: Irache, 2024'), pop(t, c.src, 0.4));
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 3) PERO MIRAN EN INTERNET: donut 72 % con lupa y móvil; barra «Media europea 56 %» ---------- */
S[3] = (t, T, sc) => {
  const c = cues(sc, { l: [0.15, 0.35, 0.55], donut: 0.9, icons: 0.7, eu: 3.6, src: 1.2 });
  const v = DATO('espana', 72), ve = DATO('europa', 56);
  let s = bg22();
  s += redBox22(540, 365, 1000, [[TX('s3a', '7 DE CADA 10 ESPAÑOLES'), 84, c.l[0]], [TX('s3b', 'INVESTIGAN EN INTERNET'), 84, c.l[1], K.yel], [TX('s3c', 'ANTES DE COMPRAR'), 84, c.l[2]]], t, pop(t, c.l[0] - 0.1, 0.5), { lh: 92, pad: 50, rot: -1.5 });
  // donut
  const cx = 380, cy = 830, R = 215, wd = 92;
  const kd = pop(t, c.donut - 0.3, 0.45);
  let d = `<circle cx="12" cy="12" r="${R + wd / 2}" fill="${INK}"/>`;
  d += `<circle r="${R + wd / 2}" fill="${K.track}" ${st(1)}/><circle r="${R - wd / 2}" fill="#FFFFFF" ${st(1)}/>`;
  const p = v * pop(t, c.donut, 1.3);
  if (p > 0.2) d += `<circle r="${R}" fill="none" stroke="${C.red}" stroke-width="${wd - SW * 1.2}" pathLength="100" stroke-dasharray="${f(p)} ${f(200)}" transform="rotate(-90)"/>`;
  // marcas del 25/50/75
  [0, 25, 50, 75].forEach(q => { const a = (q / 100) * 2 * PI - PI / 2; d += `<line x1="${f(Math.cos(a) * (R - wd / 2))}" y1="${f(Math.sin(a) * (R - wd / 2))}" x2="${f(Math.cos(a) * (R - wd / 2 + 16))}" y2="${f(Math.sin(a) * (R - wd / 2 + 16))}" stroke="${INK}" stroke-width="4"/>`; });
  // icono: móvil + lupa
  const ki = pop(t, c.icons, 0.5);
  let ic = phone22(-62, -110, 124, 210, (x, y, w2, h2) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.22)}" fill="${C.red}"/>` +
    [0.35, 0.55, 0.75].map(q => `<rect x="${f(x + 10)}" y="${f(y + h2 * q)}" width="${f(w2 - 20)}" height="${f(h2 * 0.12)}" rx="6" fill="#E8E1DF"/>`).join(''), { sw: 0.7 });
  ic += at(44, 30 + 6 * Math.sin(T * 3), 1, lupa22(52), -10 + 8 * Math.sin(T * 2.4));
  d += at(-6, -6, ki, ic);
  s += at(cx, cy, kd, d);
  // número
  const n = count(t, c.donut, c.donut + 1.3, v);
  if (t >= c.donut) s += at(cx, 1158, pop(t, c.donut, 0.45) * bump(t, c.donut + 1.3, 0.1), text(pct(n), 0, 0, { size: 140, fill: C.red, sw: SW * 2.4, sd: 9 }));
  s += pill22(TX('espana', 'España'), cx, 1262, pop(t, c.donut + 0.3, 0.45), { size: 38, fill: '#FFFFFF' });
  // barra pequeña «Media europea»
  const bx = 850, bb = 1060, bh = 460;
  const ke = pop(t, c.eu, 0.9);
  if (t >= c.eu - 0.2) s += `<line x1="760" y1="${bb}" x2="940" y2="${bb}" stroke="${INK}" stroke-width="${f(SW)}" stroke-linecap="round" opacity="${f(clamp(seg(t, c.eu - 0.2, c.eu)))}"/>`;
  s += `<line x1="770" y1="${f(bb - bh)}" x2="930" y2="${f(bb - bh)}" stroke="${K.mapS}" stroke-width="4" stroke-dasharray="10 10" opacity="${f(clamp(seg(t, c.eu - 0.2, c.eu)))}"/>`;
  s += bar22(bx, bb, 120, bh, ve, ke, K.grey, K.greyS);
  if (t >= c.eu) s += at(bx, bb - bh * ve / 100 * ke - 56, bump(t, c.eu + 1.0, 0.12), text(pct(count(t, c.eu, c.eu + 1.0, ve)), 0, 0, { size: 78, fill: '#FFFFFF', sw: SW * 1.8, sd: 6 }));
  s += at(bx, 1112, pop(t, c.eu, 0.45), text(TX('europa1', 'Media'), 0, 0, { size: 44, fill: INK, stroke: null, shadow: false }));
  s += at(bx, 1164, pop(t, c.eu + 0.08, 0.45), text(TX('europa2', 'europea'), 0, 0, { size: 44, fill: INK, stroke: null, shadow: false }));
  s += source22(TX('fShop', 'Fuente: Shopfully, The State of Shopping 2026'), pop(t, c.src, 0.4));
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 4) ANTES DE SALIR: persona de espaldas con el móvil, lupa en la pantalla; tienda a lo lejos ---------- */
S[4] = (t, T, sc) => {
  const c = cues(sc, { t1: 0.2, path: 0.3, t2: 2.2, lupa: 2.4 });
  let w = `<rect x="-200" y="-200" width="${W + 400}" height="1000" fill="${K.sky}"/>`;
  w += `<circle cx="160" cy="560" r="70" fill="#FFFFFF" opacity="0.7"/><circle cx="230" cy="545" r="52" fill="#FFFFFF" opacity="0.7"/><circle cx="100" cy="575" r="44" fill="#FFFFFF" opacity="0.7"/>`;
  w += bg22(K.ground, '#E2CDBB').replace(/y="-400"/g, 'y="760"');
  w += `<line x1="-200" y1="760" x2="${W + 200}" y2="760" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  // edificios lejanos en gris claro
  [[560, 140, 120], [960, 150, 150], [1060, 120, 100]].forEach(([x, wd, ht]) => { w += `<rect x="${x - wd / 2}" y="${760 - ht}" width="${wd}" height="${ht}" fill="#E6D9D3" ${st(0.6)}/>`; });
  w += farShop22(800, 760, 250, 210);
  // camino punteado hasta la puerta (los puntos avanzan hacia la tienda)
  const kp = seg(t, c.path, c.path + 0.9);
  const pd = 'M520 1500 C 520 1180, 980 1080, 840 760';
  w += `<path d="${pd}" fill="none" stroke="${K.path}" stroke-width="70" stroke-linecap="round" opacity="0.35" pathLength="100" stroke-dasharray="${f(100 * kp)} 200"/>`;
  if (kp > 0) w += `<path d="${pd}" fill="none" stroke="${K.red}" stroke-width="16" stroke-linecap="round" stroke-dasharray="0.01 4" pathLength="100" stroke-dashoffset="${f(-T * 3)}" opacity="${f(kp)}"/>`;
  w += at(840, 790, pop(t, c.path + 0.9, 0.45), `<path d="M0 -10 L-26 -48 H26 Z" fill="${K.red}" ${st(0.6)}/>`);
  // persona de espaldas, con el estilo de los personajes de la serie (melena castaña ondulada, chaqueta verde,
  // bolso cruzado; piel #F6C9A0). Sin cara: solo se ve de espaldas.
  const P4 = { hair: '#8A5532', hairS: '#653A1F', hairL: '#B07A4E', jac: '#3C9D5D', jacS: '#2C7A47', jacL: '#52B272',
    bag: '#A9743F', bagS: '#7E5328', skin: '#F6C9A0', skinS: '#E9B88F' };
  const bob = 4 * Math.sin(T * 1.6), sway = 1.2 * Math.sin(T * 1.1);
  const limbP = (d, wd, col) => `<path d="${d}" stroke="${INK}" stroke-width="${f(wd + SW * 2.2)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${wd}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  let p = '';
  // brazo izquierdo colgando
  p += limbP('M248 1080 Q215 1260 205 1520', 96, P4.jacS);
  // espalda: chaqueta verde con costura central, sombra lateral y bajo
  const back = 'M188 1920 L196 1170 Q204 1022 400 996 Q596 1022 604 1170 L612 1920 Z';
  p += `<path d="${back}" fill="${P4.jac}"/><path d="M196 1170 Q204 1022 300 1004 Q262 1100 262 1920 H188 Z" fill="${P4.jacS}"/>`;
  p += `<path d="M540 1030 Q585 1060 596 1150 L604 1920 H570 Q572 1200 540 1030 Z" fill="${P4.jacL}" opacity="0.6"/>`;
  p += `<path d="${back}" fill="none" ${st(1.1)}/>`;
  p += `<path d="M400 1110 V1920" stroke="${P4.jacS}" stroke-width="7" stroke-linecap="round"/>`;
  p += `<path d="M215 1420 Q400 1445 585 1420" stroke="${P4.jacS}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  // cuello de la chaqueta
  p += `<path d="M318 1012 Q400 1046 482 1012 L474 990 Q400 1012 326 990 Z" fill="${P4.jacS}" ${st(0.8)}/>`;
  // cuello (piel) y orejas
  p += `<rect x="362" y="930" width="76" height="86" rx="18" fill="${P4.skinS}" ${st(0.9)}/>`;
  [[312, 868, -1], [488, 868, 1]].forEach(([x, y]) => { p += `<ellipse cx="${x}" cy="${y}" rx="20" ry="30" fill="${P4.skin}" ${st(0.8)}/>`; });
  // cabeza (nuca) y melena larga ondulada que cae sobre los hombros
  p += `<ellipse cx="400" cy="858" rx="94" ry="104" fill="${P4.skin}" ${st(1)}/>`;
  const hs = 5.8, hx0 = 400 - 190 * hs, hy0 = 748 - 53 * hs;
  const hairD = 'M190 50 Q167 51 169.5 72 Q164 80 168.6 88 Q163.4 96 168 104 Q163.6 112 169.2 119.4 Q176 125 182.4 118.6 Q186 122 190 119.6 Q194 122 197.6 118.6 Q204 125 210.8 119.4 Q216.4 112 212 104 Q216.6 96 211.4 88 Q216 80 210.5 72 Q213 51 190 50Z';
  let hg = `<path d="${hairD}" fill="${P4.hair}" stroke="${INK}" stroke-width="${f(SW * 1.05 / hs)}" stroke-linejoin="round"/>`;
  hg += `<path d="M190 56 Q186 80 187 116 M178 62 Q173 84 175.5 114 M202 62 Q207 84 204.5 114" stroke="${P4.hairS}" stroke-width="${f(1.1)}" fill="none" stroke-linecap="round"/>`;
  hg += `<path d="M182 57 Q177.6 62 177 70 M197 56.4 Q203.4 59.6 204.6 67 M172.6 92 Q170.6 98 173 103 M207.4 92 Q209.4 98 207 103" stroke="${P4.hairL}" stroke-width="${f(1.5)}" fill="none" stroke-linecap="round"/>`;
  p += `<g transform="rotate(${f(sway)} 400 760)"><g transform="translate(${f(hx0)} ${f(hy0)}) scale(${hs})">${hg}</g></g>`;
  // bolso cruzado: correa del hombro derecho a la cadera izquierda
  p += limbP('M548 1030 L230 1560', 20, P4.bagS);
  p += `<path d="M548 1030 L230 1560" stroke="${P4.bag}" stroke-width="7" stroke-linecap="round"/>`;
  // brazo derecho levantado hacia el móvil
  p += limbP('M548 1070 Q660 1200 676 1105', 84, P4.jac);
  p += `<path d="M638 1128 Q670 1116 700 1126" stroke="${INK}" stroke-width="${f(SW)}" fill="none" stroke-linecap="round"/>`;
  // móvil en la mano (vemos la pantalla por encima del hombro)
  const kl = pop(t, c.lupa, 0.5);
  const scr = (x, y, w2, h2) => {
    let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.17)}" fill="${C.red}"/>`;
    q += `<rect x="${f(x + 12)}" y="${f(y + h2 * 0.22)}" width="${f(w2 - 24)}" height="${f(h2 * 0.12)}" rx="${f(h2 * 0.06)}" fill="#F1ECEA" ${st(0.4)}/>`;
    q += text(TX('buscar', 'Buscar…'), x + 30, y + h2 * 0.28 + 1, { size: h2 * 0.06, fill: K.grey, stroke: null, shadow: false, anchor: 'start' });
    [0.42, 0.6, 0.78].forEach(r2 => { q += `<rect x="${f(x + 12)}" y="${f(y + h2 * r2)}" width="${f(w2 - 24)}" height="${f(h2 * 0.13)}" rx="8" fill="#EEE7E5"/>`; });
    if (kl > 0.01) q += at(x + w2 / 2, y + h2 * 0.56, kl, lupa22(w2 * 0.24), -12 + 6 * Math.sin(T * 3));
    return q;
  };
  p += at(690, 900, 1, phone22(-95, -165, 190, 330, scr, { sw: 0.8 }), 8);
  // mano que sujeta el móvil (dedos por el borde)
  p += `<path d="M636 1100 Q628 1060 652 1048 Q700 1036 718 1066 Q726 1104 698 1118 Z" fill="${P4.skin}" ${st(0.9)}/>`;
  [[602, 930], [606, 975]].forEach(([x, y]) => { p += `<ellipse cx="${x}" cy="${y}" rx="16" ry="22" fill="${P4.skin}" ${st(0.8)}/>`; });
  [[778, 940], [780, 985]].forEach(([x, y]) => { p += `<ellipse cx="${x}" cy="${y}" rx="15" ry="20" fill="${P4.skin}" ${st(0.8)}/>`; });
  w += `<g transform="translate(0 ${f(bob)})">${p}</g>`;
  if (t >= c.lupa) w += flash22(690, 900, t, c.lupa, 170, 5);
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.04, t / sc.duration), 540, 900, w);
  s += redBox22(540, 330, 1010, [[TX('s4a', 'QUIEREN COMPRAR EN TU TIENDA…'), 74, c.t1], [TX('s4b', 'PERO ANTES MIRAN EL MÓVIL'), 80, c.t2, K.yel]], t, pop(t, c.t1 - 0.1, 0.5), { lh: 96, pad: 56, rot: -1.5 });
  return s;
};

/* ---------- 5) SI NO ESTÁ, NO LA VEN: pantalla dividida escaparate + móvil vacío / con la oferta ---------- */
S[5] = (t, T, sc) => {
  const c = cues(sc, { t1: 0.2, t2: 0.45, winL: 0, phoneL: 0.6, none: 1.2, winR: 0, phoneR: 0.6, card: 3.2, check: 3.8 });
  let s = bg22();
  const top = 540;
  // mitades
  s += `<rect x="0" y="${top}" width="540" height="${1400 - top}" fill="#EDE6E4"/>`;
  s += `<rect x="0" y="${top}" width="540" height="${1400 - top}" fill="#000" opacity="0.03"/>`;
  s += `<line x1="540" y1="${top}" x2="540" y2="1400" stroke="${INK}" stroke-width="${f(SW * 1.4)}"/>`;
  s += `<line x1="0" y1="${top}" x2="${W}" y2="${top}" stroke="${INK}" stroke-width="${f(SW * 1.2)}"/>`;
  s += `<line x1="0" y1="1400" x2="${W}" y2="1400" stroke="${INK}" stroke-width="${f(SW * 1.2)}"/>`;
  const half = (ox, right) => {
    let g = '';
    const kw = pop(t, right ? c.winR : c.winL, 0.5);
    g += at(ox + 205, 820, kw, `<g transform="translate(${-(ox + 205)} -820)">${shopWindow22(ox + 40, 620, 330, 400, T)}</g>`);
    const kp = pop(t, right ? c.phoneR : c.phoneL, 0.5);
    const scr = (x, y, w2, h2) => {
      let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.13)}" fill="${C.red}"/>`;
      q += `<rect x="${f(x + 10)}" y="${f(y + h2 * 0.17)}" width="${f(w2 - 20)}" height="${f(h2 * 0.09)}" rx="${f(h2 * 0.045)}" fill="#F1ECEA" ${st(0.35)}/>`;
      if (!right) {
        const kn = pop(t, c.none, 0.5);
        q += at(x + w2 / 2, y + h2 * 0.5, kn, lupa22(w2 * 0.2, { q: C.red, handle: K.grey, ring: K.grey }), 6 * Math.sin(T * 4));
        q += at(x + w2 / 2, y + h2 * 0.78, pop(t, c.none + 0.2, 0.45), text(TX('sinRes', 'Sin resultados'), 0, 0, { size: fit(TX('sinRes', 'Sin resultados'), 30, w2 - 20), fill: K.grey, stroke: null, shadow: false }));
      } else {
        const kc = pop(t, c.card, 0.55);
        const cy0 = y + h2 * 0.32 + (1 - kc) * 300;
        if (t >= c.card) q += card22(x + 10, cy0, w2 - 20, h2 * 0.24, 'dosx1');
        [0.62, 0.8].forEach(r2 => { q += `<rect x="${f(x + 10)}" y="${f(y + h2 * r2)}" width="${f(w2 - 20)}" height="${f(h2 * 0.13)}" rx="10" fill="#EEE7E5"/>`; });
      }
      return q;
    };
    g += at(ox + 395, 1110, kp, phone22(-115, -215, 230, 420, scr, { sw: 0.85 }), right ? 4 : -4);
    if (right && t >= c.check) g += at(ox + 480, 960, pop(t, c.check, 0.45), check22(46));
    if (right && t >= c.check) g += flash22(ox + 395, 1050, t, c.check, 200, 5);
    return g;
  };
  s += half(0, false) + half(540, true);
  // texto
  s += redBox22(540, 345, 1010, [[TX('s5a', 'SI TU OFERTA SOLO ESTÁ'), 82, c.t1], [TX('s5b', 'EN EL ESCAPARATE, NO LA VEN'), 82, c.t2, K.yel]], t, pop(t, c.t1 - 0.1, 0.5), { lh: 100, pad: 56, rot: -1.5 });
  return cam(comicZoom(t, 1.05), 540, 900, s);
};

/* ---------- 6) ESCAPARATE DE TUDELA: móvil grande con tarjetas; notificaciones hacia móviles de clientes ---------- */
const MINIS = [[905, 520, -6], [920, 830, 5], [890, 1140, -4]];
S[6] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.1, phone: 0, cards: [0.5, 1.1, 1.7], minis: 2.0, notif: 2.5, every: 0.55 });
  let s = bg22();
  // logo pequeño arriba
  const kl = pop(t, c.logo, 0.5);
  s += logoBadge(540, 270, 150, 0, kl, 'logoR');
  // móvil grande
  const PX = 110, PY = 360, PW = 540, PH = 980;
  const kp = pop(t, c.phone, 0.5);
  const scr = (x, y, w2, h2) => {
    let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#F7F2F1"/>`;
    q += `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.12)}" fill="${C.red}"/>`;
    q += logoBadge(x + 52, y + h2 * 0.06, 80, 0, 1, 'logoI');
    q += text(TX('marca', 'Escaparate de Tudela'), x + 100, y + h2 * 0.06 + 2, { size: fit(TX('marca', 'Escaparate de Tudela'), 34, w2 - 120), stroke: null, shadow: false, anchor: 'start' });
    ['oferta', 'novedad', 'evento'].forEach((kind, i) => {
      if (t < c.cards[i]) return;
      const kc = pop(t, c.cards[i], 0.6);
      const cy0 = y + h2 * 0.15 + i * h2 * 0.27 + (1 - kc) * 700;
      q += card22(x + 18, cy0, w2 - 36, h2 * 0.24, kind);
    });
    return q;
  };
  s += at(PX + PW / 2, PY + PH / 2, kp, `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, scr)}</g>`, -2);
  // móviles pequeños de clientes y notificaciones
  const nN = Math.max(0, Math.floor((t - c.notif) / c.every) + 1);
  MINIS.forEach(([mx, my, rot], j) => {
    const km = pop(t, c.minis + 0.12 * j, 0.5);
    // última llegada a este móvil
    let lastArr = -1;
    for (let i = 0; i < nN; i++) if (i % 3 === j) lastArr = c.notif + i * c.every + 0.5;
    const arrived = lastArr >= 0 && t >= lastArr;
    const sh = arrived ? 8 * damp(t - lastArr, 40, 8) : 0;
    const mscr = (x, y, w2, h2) => {
      let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#DCE8F7"/>`;
      q += `<rect x="${f(x + w2 * 0.3)}" y="${f(y + h2 * 0.12)}" width="${f(w2 * 0.4)}" height="${f(h2 * 0.08)}" rx="6" fill="#FFFFFF" opacity="0.8"/>`;
      if (arrived) {
        const kb = pop(t, lastArr, 0.4);
        q += at(x + w2 / 2, y + h2 * 0.42, kb, `<rect x="${f(-w2 * 0.44)}" y="-34" width="${f(w2 * 0.88)}" height="68" rx="14" fill="#FFFFFF" ${st(0.45)}/>` +
          `<circle cx="${f(-w2 * 0.27)}" r="22" fill="${C.red}"/>` + at(-w2 * 0.27, 0, 1, bell22(18)) +
          `<rect x="${f(-w2 * 0.1)}" y="-16" width="${f(w2 * 0.46)}" height="11" rx="5" fill="#D9D1CF"/><rect x="${f(-w2 * 0.1)}" y="5" width="${f(w2 * 0.3)}" height="11" rx="5" fill="#E8E1DF"/>`);
      }
      return q;
    };
    s += at(mx + sh, my, km, phone22(-75, -130, 150, 260, mscr, { sw: 0.75 }), rot + sh * 0.5);
  });
  // campanas en vuelo desde la pantalla grande
  for (let i = 0; i < nN; i++) {
    const t0 = c.notif + i * c.every, u = (t - t0) / 0.5;
    if (u < 0 || u >= 1) continue;
    const [mx, my] = MINIS[i % 3];
    const x0 = PX + PW - 40, y0 = PY + 260 + (i % 3) * 230;
    const e = easeInOut(u), x = lerp(x0, mx, e), y = lerp(y0, my - 30, e) - 120 * Math.sin(PI * u);
    s += at(x, y, (0.6 + 0.4 * Math.sin(PI * u)) * 1.0, notifBadge22(38), 20 * Math.sin(u * 12));
    s += `<path d="M${f(x0)} ${f(y0)} Q${f((x0 + x) / 2)} ${f(Math.min(y0, y) - 90)} ${f(x)} ${f(y)}" fill="none" stroke="${K.red}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="${f(0.6 * (1 - u))}"/>`;
  }
  return cam(comicZoom(t, 1.06), 540, 840, s);
};

/* ---------- 7) PRUÉBALO GRATIS: cartel rojo, destello y confeti de estrellas ---------- */
S[7] = (t, T, sc) => {
  const c = cues(sc, { sign: 0.1, l2: 0.35, flash: 0.2 });
  let s = bg22() + `<g opacity="0.55">${rays(540, 760, 18, t * 7, '#FFE680')}</g>`;
  const ks = pop(t, c.sign, 0.5), pulse = 1 + 0.02 * Math.sin(t * 2 * PI * 1.1);
  s += redBox22(540, 760, 1000, [[TX('g1', 'PRUÉBALO GRATIS'), 124, c.sign + 0.05], [TX('g2', 'HASTA EL 31 DE ENERO'), 92, c.l2]], t, ks * pulse, { lh: 150, pad: 90, rot: lerp(-7, -2.5, clamp(ks)) });
  s += flash22(540, 760, t, c.flash, 520, 0);
  [[90, 420, 44], [990, 450, 38], [80, 1080, 32], [1000, 1100, 36], [200, 300, 26], [880, 300, 28]].forEach(([x, y, r], i) => {
    s += sparkle(x, y, r, pop(t, c.flash + 0.05 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF');
  });
  if (t >= c.flash && t < c.flash + 0.25) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.55 * (1 - (t - c.flash) / 0.25))}"/>`;
  // confeti de estrellas: salen del cartel y caen con gravedad
  if (t >= c.flash) {
    const u = t - c.flash;
    for (let i = 0; i < 46; i++) {
      const a = -PI / 2 + (hash(i * 3.1) - 0.5) * 2.6, sp = 700 + 900 * hash(i * 7.7);
      const x = 540 + Math.cos(a) * sp * u * 1.1, y = 760 + Math.sin(a) * sp * u + 0.5 * 1500 * u * u;
      if (y > 1420 || x < -60 || x > W + 60) continue;
      const col = [K.yel, C.red, '#FFFFFF'][i % 3], r = 16 + 18 * hash(i * 1.3);
      s += at(x, y, Math.min(1, u * 5), `<path d="${starPath(r, r * 0.45, 5)}" fill="${col}" ${st(0.5)}/>`, u * 260 * (hash(i) - 0.5) * 2 + i * 20);
    }
  }
  return s;
};

/* ---------- 8) CTA: fondo rojo; «¿TIENES UN COMERCIO?», botón «COMENTA: ALTA», enlace en la descripción ---------- */
function arrowDown22(x, y, sz, k, t) {
  if (k <= 0.01) return '';
  const b = 10 * Math.sin(t * 7);
  const d = `M${-sz * 0.28} ${-sz * 0.6} H${sz * 0.28} V0 H${sz * 0.6} L0 ${sz * 0.62} L${-sz * 0.6} 0 H${-sz * 0.28} Z`;
  return at(x, y + b, k, `<path d="${d}" transform="translate(7 7)" fill="${INK}"/><path d="${d}" fill="${K.yel}" ${st(1)}/>`);
}
S[8] = (t, T, sc) => {
  const c = cues(sc, { board: 0.1, btn: 0.6, link: 1.1, flash: 0.1 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 700, 18, t * 7, K.dred);
  const pulse = 1 + 0.025 * Math.sin(t * 2 * PI * 1.1);
  const kb = pop(t, c.board, 0.5);
  let g = box22(920, 340, '#FFFFFF', { r: 36, sd: 16, sw: 1.2 });
  g += `<rect x="-440" y="-150" width="880" height="300" rx="24" fill="none" stroke="${C.red}" stroke-width="${f(SW * 0.6)}" stroke-dasharray="22 14" opacity="0.7"/>`;
  g += text(TX('s8a', '¿TIENES UN'), 0, -62, { size: fit(TX('s8a', '¿TIENES UN'), 110, 820), fill: C.red, sw: SW * 2, sd: 7 }) + text(TX('s8b', 'COMERCIO?'), 0, 70, { size: fit(TX('s8b', 'COMERCIO?'), 124, 820), fill: C.red, sw: SW * 2, sd: 7 });
  s += at(540, 450, kb * pulse, g, lerp(-6, -2, clamp(kb)));
  const kbt = pop(t, c.btn, 0.5), press = t > c.btn + 0.8 ? 1 - 0.05 * Math.max(0, Math.sin((t - c.btn - 0.8) * 2 * PI * 0.8)) : 1;
  const bs = TX('s8c', 'COMENTA: ALTA');
  let bt = box22(840, 176, '#FFFFFF', { r: 88, sd: 12, sw: 1.2 });
  bt += text(bs, 0, 6, { size: fit(bs, 104, 740), fill: C.red, sw: SW * 2, sd: 6 });
  s += at(540, 800, kbt * press, bt, 1.5);
  const kl = pop(t, c.link, 0.5);
  s += at(540, 1040, kl, text(TX('s8d', 'Enlace al formulario'), 0, 0, { size: fit(TX('s8d', 'Enlace al formulario'), 76, 960), sw: SW * 2, sd: 7 }), -1);
  s += at(540, 1140, pop(t, c.link + 0.12, 0.5), text(TX('s8e', 'en la descripción'), 0, 0, { size: fit(TX('s8e', 'en la descripción'), 76, 960), sw: SW * 2, sd: 7 }), -1);
  s += arrowDown22(540, 1280, 80, pop(t, c.link + 0.3, 0.45), t);
  if (t >= c.flash) {
    const u = t - c.flash;
    if (u < 0.3) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (1 - u / 0.3))}"/>`;
    [[110, 280, 48], [970, 320, 40], [90, 690, 30], [990, 980, 36], [140, 1060, 28], [960, 1200, 30]].forEach(([x, y, r], i) => {
      s += sparkle(x, y, r, pop(t, c.flash + 0.05 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF');
    });
  }
  if (t >= c.btn) s += flash22(540, 800, t, c.btn, 480, 0);
  return s;
};

/* ---------- 9) CIERRE: pantalla roja, logo blanco, nombre, lema y web ---------- */
S[9] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, t1: 0.4, t2: 0.65, url: 0.9 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 640, 16, t * 8, K.dred);
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1);
  const kl = pop(t, c.logo, 0.5);
  s += logoBadge(540, 600 + 6 * Math.sin(t * 3), 620, lerp(-10, 0, clamp(kl)), kl * pulse, 'logoW');
  const t1 = TX('marca', 'Escaparate de Tudela'), t2 = TX('lema', 'Tus ofertas, donde ellos miran');
  s += at(540, 1020, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 96, 980), sw: SW * 2.2, sd: 9 }), -2);
  const k2 = pop(t, c.t2, 0.5);
  if (k2 > 0.01) {
    const sz = fit(t2, 56, 880), tw = measure(t2, sz) + 90;
    s += at(540, 1150, k2, `<rect x="${f(-tw / 2 + 10)}" y="-46" width="${f(tw)}" height="100" rx="50" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-56" width="${f(tw)}" height="100" rx="50" fill="${K.yel}" ${st(1)}/>` +
      text(t2, 0, -4, { size: sz, fill: INK, stroke: null, shadow: false }), 2);
  }
  s += pill22(TX('web', 'escaparatetudela.es'), 540, 1290, pop(t, c.url, 0.5), { size: 52, col: INK });
  [[150, 960, 30], [930, 950, 26], [170, 1250, 18], [910, 1260, 20]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.t1 + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i)), i % 2 ? K.yel : '#FFFFFF'); });
  return s;
};

/* ---------- API para el renderizador ---------- */
window.init = async function (cfg, fonts, logos) {
  CFG = cfg;
  const b64ToBuf = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer;
  for (const [fam, wt, b64] of fonts) {
    const ff = new FontFace(fam, b64ToBuf(b64), { weight: String(wt) });
    await ff.load(); document.fonts.add(ff);
  }
  await document.fonts.ready;
  const defs = document.getElementById('defs');
  const ns = 'http://www.w3.org/2000/svg';
  for (const [id, url, iw, ih] of logos) {
    const img = new Image(); img.src = url; await img.decode();
    const el = document.createElementNS(ns, 'image');
    el.setAttribute('id', id); el.setAttribute('width', String(iw || 500)); el.setAttribute('height', String(ih || 500));
    el.setAttribute('href', url);
    defs.appendChild(el);
  }
  return true;
};
window.renderFrame = function (sceneId, t, T) {
  uid = 0;
  const sc = CFG.scenes.find(s => s.id === sceneId);
  let out = S[sceneId](t, T, sc);
  // story: la imagen se reduce (storyFit = [escala, y fija]) para dejar libre la franja de subtítulos de la story
  if (CFG.storyFit) {
    const [k, y0] = CFG.storyFit;
    const back = sceneId >= 8 ? `<rect width="${W}" height="${H}" fill="${C.red}"/>` : bg22();
    out = back + `<g transform="translate(540 ${y0}) scale(${k}) translate(-540 ${-y0})">${out}</g>`;
  }
  document.getElementById('dyn').innerHTML = out;
};
