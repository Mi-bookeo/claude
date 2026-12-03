/* Vídeo 24 — «La Gran Tómbola de Navidad» (campaña del Ayuntamiento de Tudela y la Asociación de Comerciantes TUCC).
   Se carga DESPUÉS de v22.js (fondo crema con semitono, cajas rojas, pastillas, destellos, init/renderFrame) y sustituye
   las escenas S[0]…S[7]. Protagonista: MARÍA (src/maria.js, de frente; diadema negra, rizos, vestido azul), sin cambios.
   EL CARTEL (poster24) NO es cómic: es una recreación de diseño publicitario plano (degradados, volumen suave, sin
   contornos negros ni sombras duras) a partir de assets/referencias/cartel_tombola_referencia.png; si existe
   assets/cartel_original.png, render24.js lo carga y se usa tal cual.
   Ambiente navideño: cielo azul noche (#0F1B3D → #1B2B5E) o interior crema con guirnaldas; copos de nieve.
   Render determinista a partir de (t local, T global). Zona de subtítulos (y ≥ 1400) libre; margen superior y ≥ 192. */
'use strict';

FONTS.R = { fam: 'Baloo2', wt: 800 };   // tipografía redondeada y gruesa del cartel
const N24 = { sky0: '#0F1B3D', sky1: '#1B2B5E', roof: '#0B1430', roofL: '#16224A', win: '#FFD37A', tree: '#2E8B57', treeS: '#226B43',
  trunk: '#7A4A2A', gold: '#F2C12E', goldS: '#C9961E', goldL: '#FFE27A', silver: '#C9CED6', silverS: '#9AA2AE', paper: '#FFFDF7',
  glass: '#BFE3F2', frame: '#8E1B1B', frameL: '#B52A2A', velvet: '#A52222', bulb: ['#E53935', '#FFD400', '#2E9E4F', '#3F7CC4', '#FF8A3D'] };
const MW = (px, py, sc, o) => shadowEll(px, py + 4, 22 * sc) + placeMaria(px, py, sc, Object.assign({ bob: breathA(T24, sc), blink: blinkA(T24, 0.6), curl: 2.2 * Math.sin(T24 * 2.4) }, o));
let T24 = 0;

/* ===================== AMBIENTE NAVIDEÑO ===================== */
function nightSky24(T, o = {}) {
  const id = 'ns' + (uid++);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N24.sky0}"/><stop offset="1" stop-color="${N24.sky1}"/></linearGradient></defs>`;
  s += `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="url(#${id})"/>`;
  for (let i = 0; i < 40; i++) {
    const x = hash(i * 4.1) * W, y = 200 + hash(i * 2.7) * 1000, r = 2 + 3 * hash(i * 6.3), tw = 0.45 + 0.55 * Math.abs(Math.sin(T * (1.2 + hash(i)) + i));
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#FFFFFF" opacity="${f(0.55 * tw)}"/>`;
  }
  if (o.roofs !== false) s += roofs24(o.roofY || 1360, T);
  return s;
}
// tejados genéricos con ventanas encendidas (silueta oscura, sin edificios reales)
function roofs24(gy, T) {
  let s = '';
  const R = [[-40, 200, 230], [150, 170, 300], [310, 210, 210], [510, 160, 330], [660, 220, 250], [870, 240, 290]];
  R.forEach(([x, wd, ht], i) => {
    const y = gy - ht;
    s += `<path d="M${x} ${gy} V${y + 40} L${x + wd / 2} ${y - 30} L${x + wd} ${y + 40} V${gy} Z" fill="${i % 2 ? N24.roof : N24.roofL}" stroke="${INK}" stroke-width="${f(SW * 0.6)}" stroke-linejoin="round"/>`;
    for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) {
      const on = hash(i * 7 + r * 3 + k) > 0.3;
      s += `<rect x="${f(x + wd * (0.22 + 0.36 * k))}" y="${f(y + 70 + r * 90)}" width="${f(wd * 0.18)}" height="54" rx="4" fill="${on ? N24.win : '#26335E'}" opacity="${on ? f(0.85 + 0.15 * Math.sin(T * 2 + i + k)) : 1}"/>`;
    }
  });
  s += `<rect x="-400" y="${gy}" width="${W + 800}" height="800" fill="#E8EEF7"/><path d="M-400 ${gy} H${W + 400}" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
  return s;
}
// copos de nieve (deterministas): caen con velocidad propia y vaivén lateral
function snow24(T, n = 60, seed = 0, y0 = -40, y1 = H + 40, o = {}) {
  let s = '';
  const span = y1 - y0;
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 3.7 + seed), h2 = hash(i * 5.1 + seed), h3 = hash(i * 9.3 + seed);
    const r = (o.r || 1) * (4 + 9 * h2), sp = 50 + 90 * h2;
    const y = y0 + ((h3 * span + T * sp) % span), x = h1 * (W + 80) - 40 + 26 * Math.sin(T * (0.6 + h1) + i);
    if (r > 10) {
      const a = T * 0.8 + i;
      let fl = '';
      for (let k = 0; k < 3; k++) { const b = a + k * PI / 3; fl += `M${f(-Math.cos(b) * r)} ${f(-Math.sin(b) * r)} L${f(Math.cos(b) * r)} ${f(Math.sin(b) * r)} `; }
      s += `<path d="${fl}" transform="translate(${f(x)} ${f(y)})" stroke="#FFFFFF" stroke-width="${f(r * 0.28)}" stroke-linecap="round" opacity="0.9"/>`;
    } else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.6)}" fill="#FFFFFF" opacity="${f(0.6 + 0.3 * h1)}"/>`;
  }
  return s;
}
// guirnalda de luces: cable en curva y bombillas de colores que brillan
function garland24(x0, x1, y, sag, T, n = 12, o = {}) {
  const P = q => [lerp(x0, x1, q), y + sag * 4 * q * (1 - q)];
  let s = `<path d="M${x0} ${y} Q${f((x0 + x1) / 2)} ${f(y + sag * 2)} ${x1} ${y}" fill="none" stroke="${INK}" stroke-width="${f(SW * 0.7)}"/>`;
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n, [x, yy] = P(q), col = N24.bulb[(i + (o.off || 0)) % 5];
    const g = 0.55 + 0.45 * Math.sin(T * 3 + i * 1.7);
    s += `<circle cx="${f(x)}" cy="${f(yy + 24)}" r="${f(30 * g)}" fill="${col}" opacity="${f(0.28 * g)}"/>`;
    s += `<rect x="${f(x - 7)}" y="${f(yy - 2)}" width="14" height="12" rx="3" fill="#4A4444" stroke="${INK}" stroke-width="3"/>`;
    s += `<ellipse cx="${f(x)}" cy="${f(yy + 24)}" rx="11" ry="16" fill="${col}" stroke="${INK}" stroke-width="${f(SW * 0.55)}"/>`;
    s += `<ellipse cx="${f(x - 3.5)}" cy="${f(yy + 18)}" rx="3" ry="5" fill="#FFFFFF" opacity="${f(0.5 + 0.4 * g)}"/>`;
  }
  return s;
}
// interior crema con semitono y guirnaldas
function interior24(T) {
  return bg22() + garland24(-40, W + 40, 200, 70, T, 13) + garland24(-40, W + 40, 120, 40, T, 10, { off: 2 });
}
// árbol de Navidad cómic (cx, base, alto h)
function tree24(cx, base, h, T) {
  let s = `<rect x="${f(cx - h * 0.06)}" y="${f(base - h * 0.14)}" width="${f(h * 0.12)}" height="${f(h * 0.14)}" fill="${N24.trunk}" ${st(0.8)}/>`;
  [[0.86, 0.62, 0.42], [0.62, 0.5, 0.36], [0.4, 0.38, 0.3]].forEach(([yb, wd, ht], i) => {
    const y1 = base - h * (0.12 + (0.86 - yb) * 0.95), y0 = y1 - h * ht, w2 = h * wd / 2;
    s += `<path d="M${f(cx)} ${f(y0)} L${f(cx + w2)} ${f(y1)} Q${f(cx)} ${f(y1 + h * 0.05)} ${f(cx - w2)} ${f(y1)} Z" fill="${N24.tree}" ${st(0.9)}/>`;
    s += `<path d="M${f(cx)} ${f(y0)} L${f(cx - w2)} ${f(y1)} Q${f(cx - w2 * 0.5)} ${f(y1 + h * 0.025)} ${f(cx - w2 * 0.15)} ${f(y1 + h * 0.035)} Z" fill="${N24.treeS}"/>`;
  });
  [[-0.17, 0.3, 0], [0.16, 0.38, 1], [-0.08, 0.55, 2], [0.12, 0.62, 3], [-0.22, 0.75, 4], [0.24, 0.79, 0], [0.02, 0.4, 1]].forEach(([dx, dy, c], i) => {
    const g = 0.6 + 0.4 * Math.sin(T * 3 + i);
    s += `<circle cx="${f(cx + dx * h)}" cy="${f(base - h * (1 - dy))}" r="${f(h * 0.035)}" fill="${N24.bulb[c]}" ${st(0.55)}/><circle cx="${f(cx + dx * h - 4)}" cy="${f(base - h * (1 - dy) - 4)}" r="${f(h * 0.01)}" fill="#FFFFFF" opacity="${f(g)}"/>`;
  });
  s += at(cx, base - h * 1.02, 1 + 0.08 * Math.sin(T * 4), `<path d="${starPath(h * 0.08, h * 0.035, 5)}" fill="${N24.gold}" ${st(0.8)}/>`);
  return s;
}

/* ===================== SALÓN NAVIDEÑO: chimenea encendida, calcetines, guirnalda, corona y árbol ===================== */
// guirnalda de pino (bolitas verdes) con bombillas, entre (x0,y) y (x1,y) con caída sag
function pine24(x0, x1, y, sag, T, o = {}) {
  let s = '';
  const n = Math.round((x1 - x0) / 22);
  for (let k = 0; k < 2; k++) for (let i = 0; i <= n; i++) {
    const q = i / n, x = lerp(x0, x1, q), yy = y + sag * 4 * q * (1 - q) + (hash(i * 3.3) - 0.5) * 10;
    const r = (o.r || 24) * (0.8 + 0.4 * hash(i * 1.7 + k));
    s += k ? `<circle cx="${f(x)}" cy="${f(yy - 4)}" r="${f(r * 0.7)}" fill="#3FA06A"/>` : `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(r)}" fill="#1F6B45" stroke="${INK}" stroke-width="${f(SW * 0.5)}"/>`;
  }
  for (let i = 0; i < n; i += 3) {
    const q = (i + 1.5) / n, x = lerp(x0, x1, q), yy = y + sag * 4 * q * (1 - q) + 6, g = 0.55 + 0.45 * Math.sin(T * 3 + i);
    const col = N24.bulb[(i / 3 + (o.off || 0)) % 5 | 0];
    s += `<circle cx="${f(x)}" cy="${f(yy)}" r="${f(22 * g)}" fill="${col}" opacity="${f(0.3 * g)}"/><circle cx="${f(x)}" cy="${f(yy)}" r="8" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
  }
  if (o.bows) o.bows.forEach(q => {
    const x = lerp(x0, x1, q), yy = y + sag * 4 * q * (1 - q);
    s += `<path d="M${f(x)} ${f(yy)} l-34 -20 v40 Z M${f(x)} ${f(yy)} l34 -20 v40 Z M${f(x)} ${f(yy)} l-16 44 M${f(x)} ${f(yy)} l18 42" fill="${C.red}" stroke="${INK}" stroke-width="${f(SW * 0.55)}" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(yy)}" r="9" fill="${C.red}" ${st(0.5)}/>`;
  });
  return s;
}
function stocking24(x, y, col, cuff, T, i) {
  const sw = 4 * Math.sin(T * 1.3 + i);
  const d = 'M-30 0 H30 V120 Q30 150 0 158 L-52 172 Q-82 176 -84 150 Q-86 128 -60 120 L-30 110 Z';
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(sw)})"><path d="M0 -14 V0" stroke="${INK}" stroke-width="3"/><path d="${d}" fill="${col}" ${st(0.8)}/>` +
    `<path d="M-38 120 Q-60 124 -64 146" fill="none" stroke="#FFFFFF" stroke-width="6" opacity="0.5" stroke-linecap="round"/>` +
    `<rect x="-38" y="-4" width="76" height="34" rx="12" fill="${cuff}" ${st(0.7)}/>` +
    `<path d="${starPath(12, 5, 5)}" transform="translate(0 70)" fill="${N24.gold}" ${st(0.4)}/></g>`;
}
function flames24(cx, by, T, sc = 1) {
  let s = '';
  [[-46, 0.75, 0], [0, 1, 1.3], [44, 0.8, 2.6]].forEach(([dx, h, ph]) => {
    const k = 1 + 0.12 * Math.sin(T * 9 + ph) + 0.06 * Math.sin(T * 15 + ph * 2), hh = 150 * h * k * sc, ww = 46 * h * sc, wob = 8 * Math.sin(T * 7 + ph);
    const F = (w2, h2, col) => `<path d="M${f(cx + dx - w2)} ${f(by)} Q${f(cx + dx - w2 * 1.2)} ${f(by - h2 * 0.5)} ${f(cx + dx + wob)} ${f(by - h2)} Q${f(cx + dx + w2 * 1.2)} ${f(by - h2 * 0.5)} ${f(cx + dx + w2)} ${f(by)} Z" fill="${col}"/>`;
    s += F(ww, hh, '#FF6A2A') + F(ww * 0.68, hh * 0.72, '#FFB02E') + F(ww * 0.38, hh * 0.45, '#FFF0A0');
  });
  return s;
}
// salón completo (coordenadas de pantalla 1080x1920). o.fx = centro de la chimenea, o.tree = [x, base, alto]
function salon24(T, o = {}) {
  const fx = o.fx || 640, id = 'sl' + (uid++);
  let s = `<defs><pattern id="${id}p" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#1D5A45"/><rect width="60" height="120" fill="#22664F"/>` +
    `<path d="M30 48 l8 12 -8 12 -8 -12 Z M90 108 l8 12 -8 12 -8 -12 Z M90 -12 l8 12 -8 12 -8 -12 Z" fill="${N24.gold}" opacity="0.55"/></pattern>` +
    `<radialGradient id="${id}g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFB347" stop-opacity="0.55"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs>`;
  // pared con papel pintado, zócalo de madera y suelo
  s += `<rect x="-300" y="-300" width="${W + 600}" height="1450" fill="url(#${id}p)"/>`;
  s += `<rect x="-300" y="1080" width="${W + 600}" height="330" fill="#7A3E22"/><rect x="-300" y="1080" width="${W + 600}" height="22" fill="#5A2C17"/>`;
  for (let x = -40; x < W + 40; x += 180) s += `<rect x="${x + 20}" y="1130" width="140" height="230" rx="8" fill="#8C4A2A" stroke="#5A2C17" stroke-width="5"/>`;
  s += `<rect x="-300" y="1395" width="${W + 600}" height="700" fill="#B9774A"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M-300 ${1395 + i * 90} H${W + 300}" stroke="#8E5532" stroke-width="5"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M${(i * 167 + (i % 2) * 80) % (W + 200) - 100} ${1395 + (i % 6) * 90} v90" stroke="#8E5532" stroke-width="4"/>`;
  s += `<path d="M-300 1395 H${W + 300}" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
  // corona en la pared
  if (o.wreath !== false) {
    const [wx, wy] = o.wreath || [130, 560];
    let wr = `<circle r="92" fill="none" stroke="${INK}" stroke-width="${f(46 + SW * 1.4)}"/><circle r="92" fill="none" stroke="#1F6B45" stroke-width="46"/>`;
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; wr += `<circle cx="${f(Math.cos(a) * 92)}" cy="${f(Math.sin(a) * 92)}" r="16" fill="#3FA06A"/>`; }
    [0.3, 1.5, 2.6, 3.8, 5.0].forEach((a, i) => { wr += `<circle cx="${f(Math.cos(a) * 96)}" cy="${f(Math.sin(a) * 96)}" r="11" fill="${i % 2 ? N24.gold : C.red}" ${st(0.4)}/>`; });
    wr += `<path d="M0 92 l-40 -24 v48 Z M0 92 l40 -24 v48 Z M0 92 l-20 56 M0 92 l22 54" fill="${C.red}" stroke="${INK}" stroke-width="${f(SW * 0.6)}" stroke-linejoin="round"/>`;
    s += `<path d="M${wx} ${wy - 92} V${wy - 170}" stroke="${C.red}" stroke-width="8"/>` + at(wx, wy, 1, wr, 2 * Math.sin(T * 1.2));
  }
  // resplandor del fuego
  s += `<ellipse cx="${fx}" cy="1300" rx="${f(560 + 20 * Math.sin(T * 7))}" ry="460" fill="url(#${id}g)"/>`;
  // chimenea de ladrillo con repisa crema
  const L = fx - 210, R = fx + 210;
  s += `<rect x="${L + 10}" y="950" width="420" height="450" fill="${INK}"/><rect x="${L}" y="940" width="420" height="455" fill="#B5533C" ${st(1)}/>`;
  for (let r = 0; r < 9; r++) for (let k = -1; k < 8; k++) { const bx = L + k * 60 + (r % 2) * 30; if (bx > L - 30 && bx < R) s += `<rect x="${f(Math.max(L + 4, bx + 3))}" y="${946 + r * 50}" width="${f(Math.min(54, R - 4 - Math.max(L + 4, bx + 3)))}" height="44" fill="#C4644A"/>`; }
  s += `<path d="M${fx - 130} 1335 V1150 Q${fx - 130} 1060 ${fx} 1060 Q${fx + 130} 1060 ${fx + 130} 1150 V1335 Z" fill="#2A1A14" ${st(1)}/>`;
  // troncos y fuego
  s += `<rect x="${fx - 100}" y="1290" width="200" height="34" rx="16" fill="#7A4A2A" ${st(0.7)} transform="rotate(-6 ${fx} 1307)"/><rect x="${fx - 95}" y="1300" width="190" height="32" rx="15" fill="#8B5A3C" ${st(0.7)} transform="rotate(7 ${fx} 1316)"/>`;
  s += flames24(fx, 1300, T);
  s += `<rect x="${fx - 106}" y="1296" width="212" height="10" rx="5" fill="#FF6A2A" opacity="${f(0.6 + 0.3 * Math.sin(T * 11))}"/>`;
  [0, 1, 2, 3, 4].forEach(i => { const u = (T * 0.9 + i * 0.37) % 1.4; if (u < 1) s += `<circle cx="${f(fx + (hash(i) - 0.5) * 120 + 14 * Math.sin(T * 5 + i))}" cy="${f(1250 - u * 180)}" r="${f(4 * (1 - u))}" fill="#FFD45A"/>`; });
  // repisa, hogar y guirnalda con calcetines
  s += `<rect x="${L - 44}" y="908" width="508" height="46" rx="8" fill="#F3E6CF" ${st(1)}/><rect x="${L - 30}" y="952" width="480" height="14" fill="#D9C7A6" ${st(0.5)}/>`;
  s += `<rect x="${L - 30}" y="1335" width="480" height="60" fill="#E2D2B4" ${st(1)}/>`;
  // velas y cascanueces sencillo encima de la repisa
  [[L + 20, 70], [L + 60, 100], [R - 40, 85]].forEach(([x, h], i) => {
    s += `<rect x="${x - 14}" y="${908 - h}" width="28" height="${h}" rx="4" fill="#FFF7E6" ${st(0.6)}/><path d="M${x} ${908 - h - 4} q-10 -18 0 -34 q10 16 0 34 Z" fill="#FFB02E" transform="translate(0 0) scale(1 ${f(1 + 0.12 * Math.sin(T * 10 + i))})" transform-origin="${x} ${908 - h}"/><circle cx="${x}" cy="${908 - h - 18}" r="${f(26 + 3 * Math.sin(T * 8 + i))}" fill="#FFD45A" opacity="0.25"/>`;
  });
  s += pine24(L - 50, R + 50, 912, 34, T, { bows: [0.02, 0.98] });
  [[-140, C.red, '#FFFFFF'], [0, '#2E9E4F', '#FFFFFF'], [140, C.red, N24.gold]].forEach(([dx, c1, c2], i) => { s += stocking24(fx + dx, 966, c1, c2, T, i); });
  // alfombra delante
  s += `<ellipse cx="${fx}" cy="1500" rx="380" ry="70" fill="#8E1B1B" ${st(0.8)}/><ellipse cx="${fx}" cy="1500" rx="330" ry="50" fill="none" stroke="${N24.gold}" stroke-width="6" stroke-dasharray="18 12"/>`;
  // árbol grande con espumillón y regalos
  if (o.tree !== false) {
    const [tx, tb, th] = o.tree || [985, 1410, 640];
    s += tree24(tx, tb, th, T);
    [[0.5, -0.24, 0.2], [0.68, -0.28, 0.27], [0.83, -0.32, 0.31]].forEach(([dy, a, b]) => {
      const y = tb - th * (1 - dy);
      s += `<path d="M${f(tx + a * th)} ${f(y - 20)} Q${f(tx)} ${f(y + 30)} ${f(tx + b * th)} ${f(y - 34)}" fill="none" stroke="${N24.gold}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 10"/>`;
    });
    s += giftC24(tx - 150, tb + 8, 120, 90, ...GIFTCOL[0]) + giftC24(tx + 10, tb + 14, 110, 120, ...GIFTCOL[3]) + giftC24(tx - 60, tb + 22, 90, 70, ...GIFTCOL[2]) + giftC24(tx + 120, tb + 20, 90, 80, ...GIFTCOL[4]);
  }
  return s;
}

/* ===================== CALLE DE COMERCIOS NAVIDEÑA (la avenida de la serie, src/v10.js, decorada de Navidad) =====================
   4 tiendas detrás de María (la de MODA, más ancha), de noche: luces de colores de farola a farola con estrellas, guirnaldas de
   pino con lazos en las cornisas, nieve en los tejadillos, coronas en las puertas, arbolitos de Navidad, escaparates iluminados. */
const CX24 = { base: 1180, h: 500, up: 150 };
const CX_SHOPS = [{ x: 8, w: 236, k: 'FLORES', up: '#BFE3F2' }, { x: 256, w: 236, k: 'ZAPATOS', up: C.pink }, { x: 504, w: 330, k: 'MODA', up: '#FDE3EC' }, { x: 846, w: 226, k: 'LIBROS', up: '#FFF1C9' }];
function wreath24(x, y, r, T) {
  let g = `<circle r="${f(r)}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.5 + SW * 1.2)}"/><circle r="${f(r)}" fill="none" stroke="#1F6B45" stroke-width="${f(r * 0.5)}"/>`;
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; g += `<circle cx="${f(Math.cos(a) * r)}" cy="${f(Math.sin(a) * r)}" r="${f(r * 0.17)}" fill="#3FA06A"/>`; }
  [0.4, 1.9, 3.3, 4.6].forEach((a, i) => { g += `<circle cx="${f(Math.cos(a) * r * 1.05)}" cy="${f(Math.sin(a) * r * 1.05)}" r="${f(r * 0.13)}" fill="${i % 2 ? N24.gold : C.red}" stroke="${INK}" stroke-width="2"/>`; });
  g += `<path d="M0 ${f(r)} l${f(-r * 0.45)} ${f(-r * 0.26)} v${f(r * 0.52)} Z M0 ${f(r)} l${f(r * 0.45)} ${f(-r * 0.26)} v${f(r * 0.52)} Z" fill="${C.red}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  return at(x, y, 1, g, 2 * Math.sin(T * 1.4 + x));
}
function snowCap24(x0, x1, y, seed = 0) {
  let d = `M${f(x0)} ${f(y + 6)} Q${f(x0)} ${f(y - 16)} ${f(x0 + 20)} ${f(y - 16)} H${f(x1 - 20)} Q${f(x1)} ${f(y - 16)} ${f(x1)} ${f(y + 6)}`;
  const n = Math.max(3, Math.round((x1 - x0) / 45));
  for (let i = n; i >= 0; i--) { const x = lerp(x0, x1, i / n), dr = 6 + 14 * hash(i * 3.1 + seed); d += ` Q${f(x + (x1 - x0) / n * 0.25)} ${f(y + 6 + dr)} ${f(x)} ${f(y + 6)}`; }
  return `<path d="${d} Z" fill="#FFFFFF" stroke="${INK}" stroke-width="${f(SW * 0.7)}" stroke-linejoin="round"/>`;
}
function calleXmas24(T, o = {}) {
  const b = CX24.base, top = b - CX24.h;
  let s = nightSky24(T, { roofs: false });
  CX_SHOPS.forEach((sh, i) => {
    const ut = top - CX24.up;
    s += upperFloor(sh.x + 8, ut, sh.w - 16, CX24.up, sh.up, false);
    // ventanas de arriba encendidas
    [0.2, 0.6].forEach(u => { const wx = sh.x + 8 + (sh.w - 16) * u, ww = (sh.w - 16) * 0.22; s += `<rect x="${f(wx + 4)}" y="${f(ut + CX24.up * 0.2 + 4)}" width="${f(ww - 8)}" height="${f(CX24.up * 0.52 - 8)}" rx="4" fill="${N24.win}" opacity="0.75"/>`; });
    s += snowCap24(sh.x - 2, sh.x + sh.w + 2, ut - 18, i);
    s += pine24(sh.x + 4, sh.x + sh.w - 4, ut + 12, 22, T, { r: 16, bows: [0.5], off: i });
    if (sh.k === 'MODA') s += fashionShop(sh.x, b, sh.w, CX24.h, PINK_SHOP, { glow: true });
    else s += catShop(sh.x, b, sh.w, CX24.h, sh.k);
    const g = fashionGeo(sh.x, b, sh.w, CX24.h);
    // escaparate con luz cálida y espumillón
    if (sh.k !== 'MODA') s += `<rect x="${f(g.win.x + 4)}" y="${f(g.win.y + 4)}" width="${f(g.win.w - 8)}" height="${f(g.win.h - 8)}" rx="6" fill="${K10.warmL}" opacity="0.28"/>`;
    s += garland24(g.win.x + 6, g.win.x + g.win.w - 6, g.win.y + 10, 18, T, Math.max(4, Math.round(g.win.w / 34)), { off: i });
    // nieve sobre el toldo y corona en la puerta
    s += snowCap24(sh.x - sh.w * 0.02, sh.x + sh.w * 1.02, g.ay - 2, i + 7);
    s += wreath24(g.door.x + g.door.w / 2, g.door.y + g.door.h * 0.3, Math.min(30, g.door.w * 0.32), T);
  });
  // acera con nieve en el borde
  s += `<rect x="-400" y="${b}" width="${W + 800}" height="1400" fill="${C.ground}"/>`;
  for (let x = -400; x < W + 400; x += 180) s += `<line x1="${x}" y1="${b}" x2="${x - 140}" y2="${b + 1400}" stroke="${INK}" stroke-width="${f(SW * 0.5)}" opacity="0.5"/>`;
  [1290, 1520].forEach(y => { s += `<line x1="-400" y1="${y}" x2="${W + 400}" y2="${y}" stroke="${INK}" stroke-width="${f(SW * 0.5)}" opacity="0.5"/>`; });
  s += `<line x1="-400" y1="${b}" x2="${W + 400}" y2="${b}" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  s += `<path d="M-400 ${b} H${W + 400} V${b + 22} Q${W * 0.8} ${b + 34} ${W * 0.6} ${b + 22} T${W * 0.2} ${b + 24} T-400 ${b + 20} Z" fill="#FFFFFF" opacity="0.85"/>`;
  // farolas con luces de colores y estrellas colgando
  const lamps = [250, 498, 840], lt = top - CX24.up - 60;
  [[-60, 250], [250, 498], [498, 840], [840, 1140]].forEach(([a, c], i) => {
    s += garland24(a, c, lt - 40, 24, T, 8, { off: i });
  });
  lamps.forEach((x, i) => { const k = 0.9 + 0.1 * Math.sin(T * 3 + i);
    s += lampPost10(x, b + 30, lt) + `<circle cx="${x}" cy="${f(lt - 24)}" r="${f(40 + 4 * Math.sin(T * 3 + x))}" fill="#FFE9A8" opacity="0.3"/>`;
    s += `<circle cx="${x}" cy="${f(lt - 112)}" r="${f(50 * k)}" fill="${N24.goldL}" opacity="0.25"/>` + at(x, lt - 112, k, `<path d="${starPath(36, 16, 5)}" fill="${N24.gold}" ${st(0.7)}/>`, 6 * Math.sin(T * 2 + i)); });
  // arbolitos de Navidad en macetas a los lados
  [[80, b + 70, 230], [1000, b + 70, 230]].forEach(([x, bb, h]) => { s += `<rect x="${x - 46}" y="${bb - 50}" width="92" height="60" rx="10" fill="${C.red}" ${st(0.8)}/>` + tree24(x, bb - 50, h, T); });
  return s;
}

/* ===================== EL CARTEL (diseño plano publicitario, sin contornos) ===================== */
// unidades locales 1600 x 900 (16:9); devuelve el contenido (sin sombra ni recorte)
function posterArt24() {
  const p = 'pa' + (uid++), FW = '#FFFFFF';
  const g = (id, a, b, x2 = 0, y2 = 1, extra = '') => `<linearGradient id="${p}${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${extra || `<stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  let d = '<defs>';
  d += `<radialGradient id="${p}bg" cx="0.68" cy="0.55" r="0.75"><stop offset="0" stop-color="#4DBDF3"/><stop offset="0.6" stop-color="#35A9E8"/><stop offset="1" stop-color="#2C93D6"/></radialGradient>`;
  d += g('blob', 0, 0, 1, 0.35, `<stop offset="0" stop-color="#FFB03A"/><stop offset="0.28" stop-color="#FF7A4D"/><stop offset="0.55" stop-color="#F5487F"/><stop offset="0.8" stop-color="#C447B8"/><stop offset="1" stop-color="#8A4FD8"/>`);
  d += g('blob2', 0, 0, 1, 0, `<stop offset="0" stop-color="#6A4CD6"/><stop offset="1" stop-color="#3D63D9"/>`);
  d += g('tk', '#FBF4E2', '#E8D9B3', 0.3, 1);
  d += g('tkB', '#D9C18C', '#B8995C', 0, 1);
  d += g('rib', '#F6DC86', '#C99B3E', 1, 1);
  d += g('ribV', '#E9C86A', '#B98A32', 1, 0);
  [['gr', '#B0413A', '#6E2422'], ['gg', '#3C7D62', '#1F4A3B'], ['gc', '#F1E2B8', '#C8AC70'], ['gb', '#8C5A3C', '#5A3624'], ['gp', '#D7604E', '#9E3B30']].forEach(([id, a, b]) => {
    d += g(id, a, b, 0.4, 1);
    d += g(id + 'L', a, a, 0, 1, `<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.35"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>`);
  });
  d += `<filter id="${p}sh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>`;
  d += `<filter id="${p}sh2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>`;
  d += '</defs>';
  let s = d + `<rect width="1600" height="900" fill="url(#${p}bg)"/>`;
  // mancha orgánica degradada (arriba a la izquierda) y mancha morada (abajo a la izquierda)
  s += `<path d="M0 0 H1010 C1050 70 990 160 900 200 C800 245 770 320 700 380 C630 440 540 470 430 478 C300 488 200 560 110 620 C60 652 22 650 0 640 Z" fill="url(#${p}blob)"/>`;
  s += `<path d="M1010 0 C1050 70 990 160 900 200 C860 218 840 240 820 262" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="18" stroke-linecap="round"/>`;
  s += `<path d="M0 900 V748 C110 726 230 780 320 900 Z" fill="url(#${p}blob2)" opacity="0.9"/>`;
  s += `<path d="M1600 900 V820 C1520 812 1460 850 1430 900 Z" fill="url(#${p}blob2)" opacity="0.55"/>`;
  // textos (blanco, redondeada y gruesa)
  const T_ = (str, x, y, size, maxW, o = {}) => text(str, x, y, { size: fit(str, size, maxW, 'R'), font: 'R', fill: FW, stroke: null, shadow: false, anchor: o.anchor || 'start' });
  const soft = (inner) => `<g opacity="0.18" transform="translate(4 6)" filter="url(#${p}sh2)">${inner.replace(/fill="#FFFFFF"/g, 'fill="#3A1A5A"')}</g>` + inner;
  s += soft(T_(TX('pGran', 'Gran'), 104, 170, 96, 300));
  s += soft(T_(TX('pAnio', '2026'), 600, 96, 46, 160));
  s += soft(T_(TX('pT1', 'Tómbola'), 96, 300, 200, 780));
  s += soft(T_(TX('pT2', 'de Navidad'), 96, 452, 176, 820));
  s += T_(TX('pS1', '¡Estas Navidades comprar en el'), 104, 560, 46, 700);
  s += T_(TX('pS2', 'comercio local de Tudela tiene premio!'), 104, 616, 46, 760);
  // pila de regalos (detrás) — volumen con degradados
  const gift = (x, y, w, h, c, rot = 0, bow = true) => {
    let q = `<ellipse cx="${f(w / 2)}" cy="${f(h + 6)}" rx="${f(w * 0.55)}" ry="${f(h * 0.08 + 6)}" fill="#0A3C66" opacity="0.35" filter="url(#${p}sh)"/>`;
    q += `<rect width="${w}" height="${h}" rx="6" fill="url(#${p}${c})"/><rect width="${w}" height="${f(h * 0.45)}" rx="6" fill="url(#${p}${c}L)"/>`;
    q += `<rect x="-6" y="-4" width="${w + 12}" height="${f(h * 0.2)}" rx="5" fill="url(#${p}${c})"/><rect x="-6" y="-4" width="${w + 12}" height="${f(h * 0.2)}" rx="5" fill="url(#${p}${c}L)"/>`;
    q += `<rect x="-6" y="${f(h * 0.2 - 5)}" width="${w + 12}" height="6" fill="#000" opacity="0.12"/>`;
    q += `<rect x="${f(w * 0.43)}" y="-4" width="${f(w * 0.14)}" height="${h + 4}" fill="url(#${p}ribV)"/>`;
    q += `<rect x="-6" y="${f(h * 0.52)}" width="${w + 12}" height="${f(h * 0.1)}" fill="url(#${p}rib)" opacity="0.95"/>`;
    if (bow) {
      const bx = w / 2, by = -4, r = Math.min(w, h) * 0.22;
      q += `<path d="M${f(bx)} ${f(by)} C${f(bx - r * 1.6)} ${f(by - r * 1.4)} ${f(bx - r * 2.1)} ${f(by + r * 0.2)} ${f(bx)} ${f(by)} Z" fill="url(#${p}rib)"/>`;
      q += `<path d="M${f(bx)} ${f(by)} C${f(bx + r * 1.6)} ${f(by - r * 1.4)} ${f(bx + r * 2.1)} ${f(by + r * 0.2)} ${f(bx)} ${f(by)} Z" fill="url(#${p}rib)"/>`;
      q += `<path d="M${f(bx)} ${f(by)} L${f(bx - r * 0.9)} ${f(by + r * 1.1)} M${f(bx)} ${f(by)} L${f(bx + r * 0.8)} ${f(by + r * 1.2)}" stroke="url(#${p}ribV)" stroke-width="${f(r * 0.35)}" stroke-linecap="round"/>`;
      q += `<ellipse cx="${f(bx)}" cy="${f(by)}" rx="${f(r * 0.32)}" ry="${f(r * 0.26)}" fill="#E2BC5C"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot} ${f(w / 2)} ${f(h / 2)})">${q}</g>`;
  };
  s += gift(1290, 170, 170, 150, 'gb', 4);
  s += gift(1160, 238, 150, 120, 'gg', -5);
  s += gift(1395, 250, 140, 140, 'gr', 6);
  s += gift(1250, 330, 190, 130, 'gc', -2);
  s += gift(1440, 380, 120, 110, 'gp', 8, false);
  // boletos de rasca y gana (crema), en abanico delante de los regalos
  const ticket = (x, y, rot, k) => {
    const w = 330, h = 190;
    let q = `<rect x="6" y="14" width="${w}" height="${h}" rx="8" fill="#0A3C66" opacity="0.32" filter="url(#${p}sh)"/>`;
    q += `<rect width="${w}" height="${h}" rx="8" fill="url(#${p}tk)"/>`;
    q += `<rect x="12" y="12" width="${w - 24}" height="${h - 24}" rx="5" fill="none" stroke="url(#${p}tkB)" stroke-width="3"/>`;
    q += `<rect x="20" y="20" width="${w - 40}" height="${h - 40}" rx="4" fill="none" stroke="url(#${p}tkB)" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    // adornos (sin texto legible): orla, filas y círculos de rasca
    q += `<path d="M40 52 Q${w / 2} 32 ${w - 40} 52" fill="none" stroke="#B8995C" stroke-width="6" stroke-linecap="round"/>`;
    [[44, 82, 0.62], [44, 104, 0.48], [44, 126, 0.55]].forEach(([xx, yy, q2]) => { q += `<rect x="${xx}" y="${yy}" width="${f((w - 88) * q2)}" height="8" rx="4" fill="#C9AE72" opacity="0.8"/>`; });
    [0, 1, 2].forEach(i => { q += `<circle cx="${f(w - 92 + i * 0)}" cy="${f(96 + i * 0)}" r="0" fill="none"/>`; });
    q += `<rect x="${w - 120}" y="74" width="86" height="66" rx="10" fill="#CFC8BC"/><rect x="${w - 120}" y="74" width="86" height="30" rx="10" fill="#FFFFFF" opacity="0.35"/>`;
    q += `<path d="M44 152 H${w - 44}" stroke="#B8995C" stroke-width="2" stroke-dasharray="3 6"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(0.84)">${q}</g>`;
  };
  s += ticket(1000, 420, -14, 0);
  s += ticket(1080, 385, -4, 1);
  s += ticket(1160, 395, 8, 2);
  // puntitos decorativos
  s += `<circle cx="1525" cy="215" r="15" fill="#FF9A3C"/><circle cx="1150" cy="210" r="9" fill="#FFC24A" opacity="0.9"/><circle cx="1540" cy="520" r="7" fill="#FFFFFF" opacity="0.6"/>`;
  // texto de abajo a la derecha
  s += T_(TX('pB1', '¡Grandes premios y regalos'), 1180, 712, 50, 640, { anchor: 'middle' });
  s += T_(TX('pB2', 'directos por tus compras!'), 1180, 772, 50, 640, { anchor: 'middle' });
  return s;
}
// cartel presentado como papel impreso: (cx, cy) centro, wd = ancho, rot; o.sheen = 0..1 brillo que cruza; o.lift = elevación
function poster24(cx, cy, wd, rot = 0, o = {}) {
  const sc = wd / 1600, hh = 900 * sc, id = 'pc' + (uid++), fid = 'pf' + (uid++), lift = o.lift === undefined ? 1 : o.lift;
  let s = `<defs><clipPath id="${id}"><rect width="1600" height="900" rx="20"/></clipPath><filter id="${fid}" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="${f(14 + 10 * lift)}"/></filter></defs>`;
  s += `<rect x="${f(8)}" y="${f(18 + 22 * lift)}" width="1600" height="900" rx="20" fill="#1E1A1A" opacity="${f(0.22 + 0.1 * lift)}" filter="url(#${fid})"/>`;
  let art;
  if (CFG && CFG.cartelOriginal) {
    const [iw, ih] = CFG.cartelOriginal;
    art = `<rect width="1600" height="900" fill="#35A9E8"/><svg width="1600" height="900" viewBox="0 0 ${iw} ${ih}" preserveAspectRatio="xMidYMid slice"><use href="#cartelOrig"/></svg>`;
  } else art = posterArt24();
  s += `<g clip-path="url(#${id})">${art}`;
  // brillo sutil del papel y, al caer, una franja de luz que cruza
  s += `<rect width="1600" height="900" fill="#FFFFFF" opacity="0.04"/>`;
  if (o.sheen !== undefined && o.sheen > 0 && o.sheen < 1) {
    const gx = lerp(-700, 1900, easeInOut(o.sheen)), gid = 'sg' + (uid++);
    s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient></defs>`;
    s += `<rect x="${f(gx)}" y="-300" width="360" height="1500" fill="url(#${gid})" transform="rotate(18 ${f(gx + 180)} 450)"/>`;
  }
  s += `</g><rect width="1600" height="900" rx="20" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="3"/>`;
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)}) scale(${f(sc)}) translate(-800 -450)">${s}</g>`;
}

/* ===================== PIEZAS CÓMIC ===================== */
// regalo cómic con lazo (x = centro, base = suelo)
function giftC24(x, base, w, h, col, colS, rib = N24.gold) {
  let s = `<rect x="${f(x - w / 2 + 8)}" y="${f(base - h + 8)}" width="${w}" height="${h}" fill="${INK}"/>`;
  s += `<rect x="${f(x - w / 2)}" y="${f(base - h)}" width="${w}" height="${h}" fill="${col}" ${st(0.8)}/>`;
  s += `<rect x="${f(x - w / 2)}" y="${f(base - h)}" width="${f(w * 0.22)}" height="${h}" fill="${colS}"/>`;
  s += `<rect x="${f(x - w / 2 - 6)}" y="${f(base - h - 4)}" width="${w + 12}" height="${f(h * 0.22)}" fill="${col}" ${st(0.8)}/>`;
  s += `<rect x="${f(x - w * 0.08)}" y="${f(base - h - 4)}" width="${f(w * 0.16)}" height="${f(h + 4)}" fill="${rib}" ${st(0.6)}/>`;
  const r = Math.min(w, h) * 0.24, by = base - h - 4;
  s += `<path d="M${f(x)} ${f(by)} C${f(x - r * 1.7)} ${f(by - r * 1.5)} ${f(x - r * 2.1)} ${f(by + r * 0.3)} ${f(x)} ${f(by)} Z M${f(x)} ${f(by)} C${f(x + r * 1.7)} ${f(by - r * 1.5)} ${f(x + r * 2.1)} ${f(by + r * 0.3)} ${f(x)} ${f(by)} Z" fill="${rib}" ${st(0.6)}/>`;
  s += `<circle cx="${f(x)}" cy="${f(by)}" r="${f(r * 0.32)}" fill="${rib}" ${st(0.5)}/>`;
  return s;
}
const GIFTCOL = [['#D32F2F', '#A32323'], ['#2E9E4F', '#22783B'], ['#3F7CC4', '#2B5A99'], ['#FFD400', '#D9B300'], ['#7E57C2', '#5E3F99'], ['#FF8A3D', '#D96A22']];
// trazo con contorno (línea gruesa cómic)
const strk = (d, wd, col) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(wd + SW * 1.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"/>`;
// bicicleta (cx, base, s = escala; mide ~ 230 x 150 a s=1)
function bike24(cx, base, s, col) {
  const wheel = x => `<circle cx="${x}" cy="-36" r="36" fill="none" stroke="${INK}" stroke-width="${f(10 + SW * 1.6 / s)}"/><circle cx="${x}" cy="-36" r="36" fill="none" stroke="#3A3434" stroke-width="10"/>` +
    [0, 60, 120].map(a => `<path d="M${f(x + Math.cos(a * PI / 180) * 30)} ${f(-36 + Math.sin(a * PI / 180) * 30)} L${f(x - Math.cos(a * PI / 180) * 30)} ${f(-36 - Math.sin(a * PI / 180) * 30)}" stroke="#9A9A9A" stroke-width="2"/>`).join('') +
    `<circle cx="${x}" cy="-36" r="6" fill="#D9D9D9" stroke="${INK}" stroke-width="3"/>`;
  const sw = 8 / 1, B = [-6, -38], S = [-24, -92], Hh = [44, -94], R = [-62, -36], F = [62, -36];
  let g = wheel(-62) + wheel(62);
  const L2 = (a, b) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  g += strk(`${L2(R, B)} L${S[0]} ${S[1]} L${R[0]} ${R[1]} M${B[0]} ${B[1]} L${Hh[0]} ${Hh[1]} L${S[0]} ${S[1]} M${Hh[0]} ${Hh[1]} L${F[0]} ${F[1]}`, sw, col);
  g += strk(`M${Hh[0]} ${Hh[1]} L${Hh[0] - 4} ${Hh[1] - 18} Q${Hh[0] + 6} ${Hh[1] - 26} ${Hh[0] + 20} ${Hh[1] - 20}`, 6, '#3A3434');
  g += `<path d="M${S[0] - 18} ${S[1] - 8} Q${S[0]} ${S[1] - 16} ${S[0] + 14} ${S[1] - 8} L${S[0] + 10} ${S[1] - 2} H${S[0] - 14} Z" fill="#2B2626" stroke="${INK}" stroke-width="3"/>`;
  g += `<circle cx="${B[0]}" cy="${B[1]}" r="10" fill="#D9D9D9" stroke="${INK}" stroke-width="3"/><path d="M${B[0]} ${B[1]} L${B[0] + 12} ${B[1] + 14}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  return `<g transform="translate(${f(cx)} ${f(base)}) scale(${f(s)})">${g}</g>`;
}
// moto tipo scooter (cx, base, s; ~ 280 x 190 a s=1)
function moto24(cx, base, s, T) {
  const whl = x => `<circle cx="${x}" cy="-30" r="30" fill="#2B2626" stroke="${INK}" stroke-width="${f(SW / s)}"/><circle cx="${x}" cy="-30" r="13" fill="#C9CED6" stroke="${INK}" stroke-width="3"/>`;
  const sk = `stroke="${INK}" stroke-width="${f(SW * 0.9 / s)}" stroke-linejoin="round"`;
  let g = whl(-88) + whl(96);
  // carrocería trasera, suelo y escudo delantero
  g += `<path d="M-130 -50 Q-138 -104 -88 -112 L-14 -110 Q4 -108 8 -86 L10 -52 L60 -52 L70 -128 Q72 -146 92 -146 L104 -146 L100 -128 L112 -54 Q114 -38 98 -38 L80 -38 Q70 -64 50 -64 L10 -64 Q-6 -42 -40 -40 L-120 -40 Q-132 -40 -130 -50 Z" fill="${C.red}" ${sk}/>`;
  g += `<path d="M-124 -56 Q-128 -96 -92 -104 L-60 -104 Q-96 -90 -100 -56 Z" fill="#FFFFFF" opacity="0.3"/>`;
  g += `<path d="M68 -40 Q72 -70 98 -70 Q124 -68 126 -40 Z" fill="${C.red}" ${sk}/>`;
  // asiento, manillar, faro y retrovisor
  g += `<path d="M-108 -112 Q-100 -130 -60 -128 L-16 -126 Q-4 -124 -8 -112 Z" fill="#2B2626" ${sk}/>`;
  g += `<path d="M82 -146 L78 -176 M68 -170 H112" stroke="${INK}" stroke-width="${f(9 + SW * 1.4 / s)}" stroke-linecap="round"/><path d="M82 -146 L78 -176 M68 -170 H112" stroke="#3A3434" stroke-width="9" stroke-linecap="round"/>`;
  g += `<circle cx="112" cy="-136" r="13" fill="#FFF4B8" ${sk}/><circle cx="112" cy="-136" r="${f(24 + 4 * Math.sin(T * 4))}" fill="#FFF4B8" opacity="0.3"/>`;
  g += `<path d="M70 -170 L58 -196" stroke="${INK}" stroke-width="4"/><ellipse cx="56" cy="-200" rx="10" ry="7" fill="#C9CED6" ${sk}/>`;
  return `<g transform="translate(${f(cx)} ${f(base)}) scale(${f(s)})">${g}</g>`;
}
// tablet en un atril (cx, base, s; ~ 170 x 250)
function tablet24(cx, base, s, T) {
  const sk = `stroke="${INK}" stroke-width="${f(SW / s)}" stroke-linejoin="round"`;
  let g = `<path d="M-40 0 L0 -70 L40 0 Z" fill="#8B5A3C" ${sk}/>`;
  g += `<rect x="-82" y="-250" width="164" height="220" rx="16" fill="${INK}" transform="translate(8 8)"/><rect x="-82" y="-250" width="164" height="220" rx="16" fill="#2B2626" ${sk}/>`;
  g += `<rect x="-70" y="-238" width="140" height="196" rx="8" fill="#3F7CC4"/><rect x="-70" y="-238" width="140" height="80" rx="8" fill="#6FA7E6"/>`;
  [[-46, -200, N24.bulb[1]], [0, -200, '#FFFFFF'], [46, -200, N24.bulb[0]], [-46, -140, N24.bulb[2]], [0, -140, N24.bulb[4]], [46, -140, '#FFFFFF']].forEach(([x, y, c]) => { g += `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="8" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`; });
  g += `<path d="M-60 -232 L-20 -232 L-60 -150 Z" fill="#FFFFFF" opacity="${f(0.25 + 0.1 * Math.sin(T * 2))}"/>`;
  return `<g transform="translate(${f(cx)} ${f(base)}) scale(${f(s)})">${g}</g>`;
}
// confeti de estrellas que sale de (x, y) en t0 y cae
function confetti24(x0, y0, t, t0, n = 40, sp = 1) {
  if (t < t0) return '';
  const u = t - t0;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (hash(i * 3.1) - 0.5) * 2.8, v = (600 + 900 * hash(i * 7.7)) * sp;
    const x = x0 + Math.cos(a) * v * u * 1.1, y = y0 + Math.sin(a) * v * u + 0.5 * 1600 * u * u;
    if (y > 1420 || x < -60 || x > W + 60) continue;
    const col = [N24.gold, C.red, '#FFFFFF', N24.bulb[2]][i % 4], r = 14 + 16 * hash(i * 1.3);
    s += at(x, y, Math.min(1, u * 5), i % 3 ? `<path d="${starPath(r, r * 0.45, 5)}" fill="${col}" ${st(0.5)}/>` : `<rect x="${f(-r * 0.4)}" y="${f(-r * 0.7)}" width="${f(r * 0.8)}" height="${f(r * 1.4)}" fill="${col}" ${st(0.4)}/>`, u * 300 * (hash(i) - 0.5) * 2 + i * 20);
  }
  return s;
}
// etiqueta con muesca y agujero (centro 0,0)
function label24(str, size, fill, col) {
  const wd = measure(str, size) + 130, ht = size * 1.75;
  const d = `M${f(-wd / 2 + 34)} ${f(-ht / 2)} H${f(wd / 2)} V${f(ht / 2)} H${f(-wd / 2 + 34)} L${f(-wd / 2)} 0 Z`;
  return `<path d="${d}" transform="translate(12 12)" fill="${INK}"/><path d="${d}" fill="${fill}" ${st(1.1)}/>` +
    `<circle cx="${f(-wd / 2 + 40)}" r="10" fill="#FFFFFF" ${st(0.6)}/>` +
    text(str, 22, 3, { size, fill: col, sw: SW * 1.8, sd: 5, stroke: col === '#FFFFFF' ? INK : null, shadow: col === '#FFFFFF' });
}
// sello redondo (centro 0,0)
function seal24(r, big, small) {
  const d = starPath(r, r * 0.86, 22);
  let g = `<path d="${d}" transform="translate(12 12)" fill="${INK}"/><path d="${d}" fill="${C.red}" ${st(1.1)}/>`;
  g += `<circle r="${f(r * 0.74)}" fill="#FFFFFF" ${st(0.9)}/><circle r="${f(r * 0.64)}" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="10 8"/>`;
  g += text(big, 0, -r * 0.14, { size: r * 0.62, fill: C.red, sw: SW * 1.8, sd: 5 });
  g += text(small, 0, r * 0.34, { size: fit(small, r * 0.22, r * 1.1), fill: INK, stroke: null, shadow: false });
  return g;
}

/* ============================ ESCENAS ============================ */
const hd24 = (t, T) => { T24 = T; };

/* ---------- 0) HOOK ---------- */
S[0] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { box: 0.1, l1: 0.15, l2: 0.4 });
  let w = nightSky24(T) + garland24(-40, W + 40, 150, 70, T, 12) + snow24(T, 70, 1);
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.04, t / sc.duration), 540, 800, w);
  s += redBox22(540, 800, 1010, [[TX('h1', '¿TE HAS ENTERADO?'), 104, c.l1], [TX('h2', 'COMPRAR EN TUDELA TIENE PREMIO'), 70, c.l2]], t, pop(t, c.box, 0.5), { lh: 116, pad: 70, rot: lerp(-6, -2, clamp(pop(t, c.box, 0.5))) });
  [[150, 560, 34], [940, 590, 28], [130, 1060, 24], [960, 1040, 30]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.l2 + 0.08 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 8 + i)), i % 2 ? N24.gold : '#FFFFFF'); });
  return s;
};

/* ---------- 1) MARÍA PRESENTA EL CARTEL ---------- */
const P1 = { cx: 540, cy: 368, wd: 600 };
S[1] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { maria: 0, up: 0.6, drop: 1.1, land: 1.85, point: 2.6, org: 3.0 });
  let w = calleXmas24(T) + snow24(T, 40, 9);
  // el cartel cae desde arriba con rebote y se balancea un poco
  const kd = t < c.drop ? 0 : pop(t, c.drop, c.land - c.drop + 0.35);
  const yy = lerp(-500, P1.cy, kd), sw = t >= c.land ? 2.2 * Math.max(0, damp(t - c.land, 9, 2.6)) : -4 * (1 - kd);
  if (t >= c.drop) {
    // cordel del que cuelga
    w += `<path d="M${P1.cx - 200} ${f(yy - 160)} L${P1.cx - 200} -40 M${P1.cx + 200} ${f(yy - 160)} L${P1.cx + 200} -40" stroke="${INK}" stroke-width="4" opacity="0.6"/>`;
    w += poster24(P1.cx, yy, P1.wd, sw, { sheen: seg(t, c.land, c.land + 0.9), lift: t < c.land ? 1 : 0.4 });
  }
  if (t >= c.land) w += flash22(P1.cx, P1.cy, t, c.land, 380, 0) + confetti24(P1.cx, P1.cy - 60, t, c.land, 46);
  // María en primer plano (izquierda), de frente
  const km = pop(t, c.maria, 0.5), SC = 4.1, px = 540, py = 1395;
  const up = seg(t, c.up, c.up + 0.3) * (1 - seg(t, c.land + 0.1, c.land + 0.4)), pt = easeOut(seg(t, c.point, c.point + 0.35));
  let armF;
  if (pt > 0.01) armF = { h: lerp2([214, 100], [222, 89], pt), side: 1, hand: 'point', dir: lerp(-70, -96, pt), hs: 1.4 };
  else if (up > 0.01) armF = { h: lerp2([210.5, 152], [214, 92 + 2 * Math.sin(T * 6)], easeOut(up)), side: 1, hand: 'open', hs: 1.4, hrot: -10 };
  else armF = { h: [210.5, 152], side: -1, hand: 'fist', hs: 1.2 };
  const o = { expr: t >= c.land ? 'joy' : 'happy', look: t >= c.point ? [0.4, -1.2] : [0, 0], head: t >= c.point ? 3 : 2 * Math.sin(T * 1.6), armF, armB: { h: [169.5, 152], side: 1, hand: 'fist', hs: 1.2 } };
  if (t >= c.land && t < c.land + 0.4) o.bob = -12 * Math.max(0, damp(t - c.land, 14, 6));
  w += at(px, py, km, `<g transform="translate(${-px} ${-py})">${MW(px, py, SC, o)}</g>`);
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  // texto pequeño de la organización
  const ko = pop(t, c.org, 0.5);
  if (ko > 0.01) {
    const a = TX('org1', 'Ayuntamiento de Tudela +'), b = TX('org2', 'Asociación de Comerciantes (TUCC)');
    const sz = Math.min(fit(a, 34, 560), fit(b, 34, 560)), wd = Math.max(measure(a, sz), measure(b, sz)) + 60;
    s += at(540, 604, ko, box22(wd, 118, '#FFFFFF', { r: 22, sd: 9, sw: 0.8 }) + text(a, 0, -22, { size: sz, fill: INK, stroke: null, shadow: false }) + text(b, 0, 24, { size: sz, fill: C.red, stroke: null, shadow: false }), -1.5);
  }
  return s;
};

/* ---------- 2) FECHAS: zoom al cartel, etiquetas y sello ---------- */
S[2] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { zoom: 0, f1: 0.5, f2: 1.1, seal: 2.0 });
  let s = nightSky24(T, { roofs: false }) + snow24(T, 60, 2);
  const z = lerp(0.82, 1, easeOut(seg(t, c.zoom, c.zoom + 0.5))) * lerp(1, 1.05, t / sc.duration);
  s += poster24(540, 790, 1010 * z, -1.5, { lift: 0.5 });
  s += at(470, 260, pop(t, c.f1, 0.5), label24(TX('f1', 'DEL 11 DE DICIEMBRE'), 64, C.red, '#FFFFFF'), -4);
  s += at(560, 385, pop(t, c.f2, 0.5), label24(TX('f2', 'AL 5 DE ENERO'), 72, N24.gold, INK), 3);
  if (t >= c.seal) {
    const u = t - c.seal, ks = u < 0.25 ? lerp(2.2, 0.92, u / 0.25) : 1 + 0.08 * Math.max(0, damp(u - 0.25, 16, 6)) * -1;
    s += `<g opacity="${f(clamp(u / 0.12))}">${at(855, 1170, ks, seal24(170, TX('sello1', '58'), TX('sello2', 'COMERCIOS')), -12)}</g>`;
    if (u > 0.25) s += flash22(855, 1170, t, c.seal + 0.25, 220, 5);
  }
  return s;
};

/* ---------- 3) RASCA Y GANA ---------- */
const SCR_PATH = (() => {   // zigzag de la moneda dentro de la capa plateada (local del boleto)
  const pts = []; for (let i = 0; i <= 6; i++) pts.push([-200 + i * 66, i % 2 ? 70 : -40]);
  pts.push([210, 15], [-200, 15]); return pts;
})();
function polyAt(pts, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let x = clamp(u) * tot;
  for (let i = 0; i < L.length; i++) { if (x <= L[i]) { const q = x / L[i]; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; } x -= L[i]; }
  return pts[pts.length - 1];
}
S[3] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { count: [0.3, 1.3], boleto: 1.4, print: [0.3, 1.3], ticket: 1.6, hasta: 2.3, scratch: [2.9, 4.7], premio: 4.75, text: [5.2, 5.45] });
  let s = `<g filter="url(#blur24)"><defs><filter id="blur24" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter></defs>${salon24(T, { fx: 540, tree: [960, 1410, 640], wreath: [110, 560] })}</g><rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#1E1A1A" opacity="0.25"/>` + garland24(-40, W + 40, 140, 50, T, 13);
  // contador «20 € = 1 BOLETO»
  const n = count(t, c.count[0], c.count[1], 20);
  const kc = pop(t, c.count[0] - 0.1, 0.45);
  if (kc > 0.01) {
    const a = `${n} €`, b = TX('boleto', '= 1 BOLETO'), sa = 96, sb = 76;
    const wa = measure(TX('eur', '20 €'), sa), wb = measure(b, sb), wd = wa + wb + 120;
    let g = box22(wd, 150, '#FFFFFF', { r: 30, sd: 12, sw: 1 });
    g += text(a, -wd / 2 + 50 + wa / 2, 4, { size: sa, fill: C.red, sw: SW * 2, sd: 6 });
    g += at(-wd / 2 + 80 + wa + wb / 2, 4, pop(t, c.boleto, 0.45), text(b, 0, 0, { size: sb, fill: INK, stroke: null, shadow: false }));
    s += at(540, 300, kc * bump(t, c.count[1], 0.1), g, -2);
  }
  // ticket de compra que se imprime
  const kp = easeOut(seg(t, c.print[0], c.print[1])), RX = 130, RW = 330, RY = 440, RH = 540 * kp;
  // boleto dorado (sale de detrás del ticket)
  const kt = pop(t, c.ticket, 0.7);
  const TXc = lerp(300, 750, kt), TYc = lerp(700, 790, kt), TW = 540, TH = 330, trot = lerp(10, -4, kt);
  const scrU = seg(t, c.scratch[0], c.scratch[1]);
  const coin = polyAt(SCR_PATH, scrU);
  if (t >= c.ticket) {
    const mid = 'mk' + (uid++), cid = 'cl' + (uid++);
    let g = `<rect x="${-TW / 2 + 14}" y="${-TH / 2 + 14}" width="${TW}" height="${TH}" rx="24" fill="${INK}"/>`;
    g += `<rect x="${-TW / 2}" y="${-TH / 2}" width="${TW}" height="${TH}" rx="24" fill="${N24.gold}" ${st(1.1)}/>`;
    g += `<rect x="${-TW / 2}" y="${-TH / 2}" width="${TW}" height="${TH * 0.35}" rx="24" fill="${N24.goldL}" opacity="0.6"/>`;
    g += `<rect x="${-TW / 2 + 18}" y="${-TH / 2 + 18}" width="${TW - 36}" height="${TH - 36}" rx="14" fill="none" stroke="${N24.goldS}" stroke-width="5" stroke-dasharray="16 10"/>`;
    [[-230, -118], [230, -118], [-230, 122], [230, 122]].forEach(([x, y]) => { g += `<path d="${starPath(16, 7, 5)}" transform="translate(${x} ${y})" fill="#FFFFFF" ${st(0.4)}/>`; });
    // premio debajo de la capa
    g += `<rect x="-215" y="-85" width="430" height="200" rx="16" fill="#FFFDF7" ${st(0.7)}/>`;
    g += at(0, 15, t >= c.premio ? bump(t, c.premio, 0.2) : 1, text(TX('premio', '¡PREMIO!'), 0, 0, { size: 104, fill: C.red, sw: SW * 2, sd: 6 }), -3);
    // capa plateada con máscara: lo rascado (trazo de la moneda) se vuelve transparente
    const D = SCR_PATH.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    const fade = 1 - seg(t, c.premio - 0.05, c.premio + 0.25);
    g += `<defs><mask id="${mid}" maskUnits="userSpaceOnUse" x="-300" y="-200" width="600" height="400"><rect x="-300" y="-200" width="600" height="400" fill="#FFFFFF"/>` +
      (scrU > 0 ? `<path d="${D}" fill="none" stroke="#000" stroke-width="96" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="${f(100 * scrU)} 200"/>` : '') + `</mask><clipPath id="${cid}"><rect x="-215" y="-85" width="430" height="200" rx="16"/></clipPath></defs>`;
    if (fade > 0.01) {
      let sl = `<rect x="-215" y="-85" width="430" height="200" rx="16" fill="${N24.silver}"/>`;
      for (let i = 0; i < 9; i++) sl += `<path d="M${-215 + i * 52} -85 L${-255 + i * 52} 115" stroke="#FFFFFF" stroke-width="10" opacity="0.25"/>`;
      sl += `<rect x="-215" y="-85" width="430" height="200" rx="16" fill="none" stroke="${N24.silverS}" stroke-width="4"/>`;
      g += `<g opacity="${f(fade)}" clip-path="url(#${cid})"><g mask="url(#${mid})">${sl}</g></g>`;
    }
    // moneda rascando
    if (t >= c.scratch[0] - 0.3 && t < c.premio + 0.2) {
      const kk = pop(t, c.scratch[0] - 0.3, 0.3) * (1 - seg(t, c.premio, c.premio + 0.2));
      g += at(coin[0] + 30, coin[1] - 30, kk, `<circle cx="6" cy="6" r="44" fill="${INK}"/><circle r="44" fill="${N24.goldL}" ${st(0.9)}/><circle r="33" fill="none" stroke="${N24.goldS}" stroke-width="5"/>` + text('€', 0, 3, { size: 52, fill: N24.goldS, stroke: null, shadow: false }), -25 + 20 * Math.sin(t * 30));
    }
    // partículas plateadas que saltan de la moneda
    if (scrU > 0 && scrU < 1.05) {
      const dt = 0.03, j1 = Math.floor((t - c.scratch[0]) / dt);
      for (let j = Math.max(0, j1 - 16); j <= j1; j++) {
        const te = c.scratch[0] + j * dt; if (te > c.scratch[1]) continue;
        const pe = polyAt(SCR_PATH, seg(te, c.scratch[0], c.scratch[1])), u = t - te;
        for (let k = 0; k < 2; k++) {
          const h1 = hash(j * 3.3 + k), h2 = hash(j * 7.9 + k * 2.1);
          const x = pe[0] + (h1 - 0.5) * 260 * u, y = pe[1] - (120 + 160 * h2) * u + 500 * u * u, r = 6 * (1 - u * 2);
          if (r > 0.3) g += `<rect x="${f(x - r)}" y="${f(y - r)}" width="${f(2 * r)}" height="${f(2 * r)}" fill="${k ? N24.silverS : '#E6E9EE'}" stroke="${INK}" stroke-width="1.5" transform="rotate(${f(j * 37)} ${f(x)} ${f(y)})"/>`;
        }
      }
    }
    s += at(TXc, TYc, Math.min(1, 0.4 + kt * 0.6), g, trot);
  }
  // ticket (encima mientras el boleto sale)
  if (kp > 0.01) {
    let r = `<rect x="${RX + 10}" y="${RY + 10}" width="${RW}" height="${f(RH)}" fill="${INK}" opacity="0.9"/>`;
    const zz = Array.from({ length: 12 }, (_, i) => `L${f(RX + RW - (i + 0.5) * RW / 12)} ${f(RY + RH + (i % 2 ? 0 : 14))}`).join(' ');
    r += `<path d="M${RX} ${RY} H${RX + RW} V${f(RY + RH)} ${zz} L${RX} ${f(RY + RH)} Z" fill="${N24.paper}" ${st(0.9)}/>`;
    const row = (y, wl, wr) => { if (RY + y < RY + RH - 20) r += `<rect x="${RX + 30}" y="${RY + y}" width="${wl}" height="14" rx="7" fill="#D9D1CF"/><rect x="${RX + RW - 30 - wr}" y="${RY + y}" width="${wr}" height="14" rx="7" fill="#D9D1CF"/>`; };
    if (RH > 60) r += `<rect x="${RX + 80}" y="${RY + 30}" width="${RW - 160}" height="22" rx="11" fill="#BDB6B4"/>`;
    [[100, 140, 60], [140, 110, 60], [180, 160, 60], [220, 90, 60]].forEach(([y, a, b]) => row(y, a, b));
    if (RH > 290) r += `<path d="M${RX + 24} ${RY + 280} H${RX + RW - 24}" stroke="#BDB6B4" stroke-width="4" stroke-dasharray="10 8"/>`;
    if (RH > 360) {
      r += text(TX('total', 'TOTAL'), RX + 34, RY + 345, { size: 36, fill: INK, stroke: null, shadow: false, anchor: 'start' });
      r += at(RX + RW - 78, RY + 345, pop(t, c.print[1] - 0.25, 0.45), text(TX('eur', '20 €'), 0, 0, { size: 58, fill: C.red, sw: SW * 1.6, sd: 5 }));
    }
    if (RH > 470) r += `<rect x="${RX + 60}" y="${RY + 420}" width="${RW - 120}" height="40" fill="none" stroke="#BDB6B4" stroke-width="3"/>` + Array.from({ length: 18 }, (_, i) => `<rect x="${RX + 70 + i * 11.5}" y="${RY + 425}" width="${i % 3 ? 4 : 7}" height="30" fill="#8A8A8A"/>`).join('');
    s += at(RX + RW / 2, RY + 270, 1, `<g transform="translate(${-(RX + RW / 2)} ${-(RY + 270)})">${r}</g>`, -3);
    // ranura de la impresora
    s += `<rect x="${RX - 30}" y="${RY - 40}" width="${RW + 60}" height="50" rx="14" fill="#5A5252" ${st(1)}/><rect x="${RX - 10}" y="${RY - 6}" width="${RW + 20}" height="10" rx="5" fill="${INK}"/>`;
  }
  if (t >= c.premio) s += flash22(TXc, TYc, t, c.premio, 330, 6) + confetti24(TXc, TYc - 60, t, c.premio, 36, 0.8);
  s += pill22(TX('hasta5', 'Hasta 5 boletos por compra'), 740, 1035, pop(t, c.hasta, 0.5), { size: 40, fill: N24.gold, rot: -2 });
  s += redBox22(540, 1245, 1010, [[TX('s3a', 'RASCAS Y SABES AL MOMENTO'), 76, c.text[0]], [TX('s3b', 'SI HAS GANADO'), 92, c.text[1], K.yel]], t, pop(t, c.text[0] - 0.1, 0.5), { lh: 100, pad: 50, rot: -1.5 });
  return cam(comicZoom(t, 1.06), 540, 800, s);
};

/* ---------- 4) EL ESCAPARATE DE LOS PREMIOS ---------- */
// regalos del escaparate: [x, base, ancho, alto, color]
const GIFTS4 = [[115, 1335, 120, 110, 0], [250, 1335, 100, 80, 3], [835, 1335, 110, 90, 1], [965, 1335, 120, 120, 4], [180, 1225, 90, 70, 2], [905, 1245, 90, 70, 5],
  [120, 790, 100, 90, 1], [235, 790, 80, 110, 0], [850, 790, 90, 80, 3], [960, 790, 100, 110, 2], [175, 690, 80, 60, 5], [910, 700, 80, 70, 4],
  [345, 790, 80, 70, 4], [735, 790, 80, 80, 1]];
function window24(t, T, c, all = false) {
  let s = nightSky24(T, { roofs: false });
  // fachada y marco
  s += `<rect x="0" y="0" width="${W}" height="${H}" fill="${N24.frame}"/>`;
  for (let i = 0; i < 10; i++) s += `<rect x="0" y="${i * 200 + 100}" width="${W}" height="8" fill="${N24.frameL}" opacity="0.5"/>`;
  const GX = 50, GY = 190, GW = 980, GH = 1200;
  s += `<rect x="${GX - 24}" y="${GY - 24}" width="${GW + 48}" height="${GH + 48}" rx="18" fill="#5A1414" ${st(1.2)}/>`;
  // interior del escaparate
  s += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="#FFF1E4"/>`;
  s += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="url(#none)"/>`;
  s += `<rect x="${GX}" y="1340" width="${GW}" height="50" fill="${N24.velvet}"/><rect x="${GX}" y="800" width="${GW}" height="30" fill="#C98A4B" ${st(0.7)}/>`;
  s += `<rect x="${GX}" y="1080" width="${GW}" height="28" fill="#C98A4B" ${st(0.7)}/>`;
  const kOf = (t0) => all ? 1 : pop(t, t0, 0.45);
  // tablet arriba en el centro, bicis en la balda media, moto abajo
  s += at(540, 790, kOf(c.tablet), `<g transform="translate(-540 -790)">${tablet24(540, 790, 1.05, T)}</g>`);
  s += at(250, 1080, kOf(c.bikes[0]), `<g transform="translate(-250 -1080)">${bike24(250, 1080, 1.25, C.red)}</g>`);
  s += at(830, 1080, kOf(c.bikes[1]), `<g transform="translate(-830 -1080)">${bike24(830, 1080, 1.25, '#3F7CC4')}</g>`);
  s += at(545, 1340, kOf(c.moto), `<g transform="translate(-545 -1340)">${moto24(545, 1340, 1.55, T)}</g>`);
  GIFTS4.forEach(([x, b, w2, h2, ci], i) => {
    const k = kOf(c.gifts + i * c.every);
    if (k > 0.01) s += at(x, b, k, `<g transform="translate(${-x} ${-b})">${giftC24(x, b, w2, h2, ...GIFTCOL[ci])}</g>`);
  });
  // luces navideñas en el borde superior y laterales
  s += garland24(GX, GX + GW, GY + 8, 50, T, 14);
  // cristal: tinte, reflejos y brillo
  s += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="${N24.glass}" opacity="0.18"/>`;
  s += `<path d="M${GX + 120} ${GY} L${GX + 20} ${GY + GH} H${GX + 70} L${GX + 170} ${GY} Z M${GX + 700} ${GY} L${GX + 560} ${GY + GH} H${GX + 590} L${GX + 730} ${GY} Z" fill="#FFFFFF" opacity="0.18"/>`;
  if (c.shine !== undefined && t >= c.shine && t < c.shine + 1.0 && !all) {
    const gx = lerp(-300, W + 200, easeInOut(seg(t, c.shine, c.shine + 1.0)));
    s += `<path d="M${f(gx)} ${GY} L${f(gx - 260)} ${GY + GH} H${f(gx - 120)} L${f(gx + 140)} ${GY} Z" fill="#FFFFFF" opacity="0.45"/>`;
  }
  s += `<rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" fill="none" ${st(1.4)}/>`;
  s += pine24(GX - 30, GX + GW + 30, GY - 22, 40, T, { r: 30, bows: [0.03, 0.5, 0.97] });
  s += snow24(T, 45, 7, -40, H + 40);
  return s;
}
S[4] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { l1: 0.15, l2: 0.45, small: 0.75, moto: 0.5, bikes: [1.0, 1.3], tablet: 1.6, gifts: 1.9, every: 0.09, shine: 4.6 });
  let s = window24(t, T, c);
  if (t >= c.shine) s += [[180, 600, 30], [900, 640, 26], [540, 1000, 34], [300, 1200, 22], [820, 1210, 24]].map(([x, y, r], i) => sparkle(x, y, r, pop(t, c.shine + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 8 + i)), i % 2 ? N24.gold : '#FFFFFF')).join('');
  if (c.words) [[545, 1250, c.moto], [250, 1010, c.bikes[0]], [830, 1010, c.bikes[1]], [540, 640, c.tablet]].forEach(([x, y, t0]) => { if (t >= t0) s += flash22(x, y, t, t0, 230, 5); });
  s = cam(comicZoom(t, 1.05), 540, 800, s);
  // texto con «alrededor de» pequeño encima de «100»
  const kb = pop(t, c.words ? c.moto - 0.15 : c.l1 - 0.1, 0.5);
  if (kb > 0.01) {
    const a = TX('s4a', 'UNA MOTO, BICICLETAS, TECNOLOGÍA'), b1 = TX('s4b1', 'Y MÁS DE '), b2 = TX('s4b2', '100'), b3 = TX('s4b3', ' REGALOS');
    const sa = fit(a, 66, 920), sb = Math.min(90, 90 * 900 / (measure(b1.trim() + b2.trim() + b3.trim(), 90) + 50)), gp = sb * 0.28, w1 = measure(b1.trim(), sb), w2 = measure(b2.trim(), sb), w3 = measure(b3.trim(), sb);
    const wb = w1 + w2 + w3 + 2 * gp, x0 = -wb / 2, xb2 = x0 + w1 + gp + w2 / 2;
    let g = box22(1010, 300, C.red);
    g += `<rect x="-489" y="-134" width="978" height="268" rx="16" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.55)}" stroke-dasharray="22 14" opacity="0.7"/>`;
    // primera línea palabra a palabra, cada una con su premio (moto, bicicletas, tablet); sin esos momentos, entera con l1
    if (c.moto !== undefined && c.words) {
      const parts = a.split(', ').map((q, i, A) => q + (i < A.length - 1 ? ',' : '')), ga = sa * 0.28, ws = parts.map(q => measure(q, sa));
      let xx = -(ws.reduce((u, v) => u + v, 0) + ga * (parts.length - 1)) / 2;
      const T3 = [c.moto, c.bikes[0], c.tablet];
      parts.forEach((q, i) => { g += at(xx + ws[i] / 2, -78, pop(t, T3[Math.min(i, 2)], 0.4), text(q, 0, 0, { size: sa, sw: SW * 1.9, sd: 6 })); xx += ws[i] + ga; });
    } else g += at(0, -78, pop(t, c.l1, 0.45), text(a, 0, 0, { size: sa, sw: SW * 1.9, sd: 6 }));
    const k2 = pop(t, c.l2, 0.45);
    g += at(0, 62, k2, text(b1.trim(), x0, 0, { size: sb, sw: SW * 1.9, sd: 6, anchor: 'start' }) + text(b2.trim(), x0 + w1 + gp, 0, { size: sb, fill: K.yel, sw: SW * 1.9, sd: 6, anchor: 'start' }) + text(b3.trim(), x0 + w1 + w2 + 2 * gp, 0, { size: sb, sw: SW * 1.9, sd: 6, anchor: 'start' }));
    g += at(xb2, -2, pop(t, c.small, 0.45), text(TX('alrededor', 'alrededor de'), 0, -8, { size: 32, fill: '#FFFFFF', stroke: null, shadow: false }));
    s += at(540, 360, kb, g, -1.5);
  }
  return s;
};

/* ---------- 5) MARÍA CIERRA delante del escaparate ---------- */
S[5] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { maria: 0, self: [0.4, 2.4], show: 2.6, l1: 0.2, l2: 0.55, stars: 0.8 });
  let w = `<g transform="translate(540 820) scale(0.92) translate(-540 -820)">${window24(t, T, { tablet: 0, bikes: [0, 0], moto: 0, gifts: 0, every: 0 }, true)}</g>`;
  w += `<rect width="${W}" height="${H}" fill="#1E1A1A" opacity="0.12"/>`;
  const SC = 4.9, px = 540, py = 1395, km = pop(t, c.maria, 0.5);
  const ks = easeOut(seg(t, c.self[0], c.self[0] + 0.3)) * (1 - easeOut(seg(t, c.self[1], c.self[1] + 0.25)));
  const kw = easeOut(seg(t, c.show, c.show + 0.35));
  let armF = { h: [210.5, 152], side: -1, hand: 'fist', hs: 1.2 };
  if (kw > 0.01) armF = { h: lerp2([210.5, 152], [231, 98], kw), side: 1, hand: 'point', dir: lerp(60, -42, kw), hs: 1.45 };
  else if (ks > 0.01) armF = { h: lerp2([210.5, 152], [197, 126], ks), side: -1, hand: 'point', dir: lerp(90, 200, ks), hs: 1.45 };
  const o = { expr: kw > 0.5 ? 'sparkle' : 'joy', look: kw > 0.5 ? [1.4, -1] : [0, 0], head: kw > 0.5 ? 6 : (ks > 0.5 ? -3 : 2 * Math.sin(T * 1.5)), armF,
    armB: kw > 0.01 ? { h: lerp2([169.5, 152], [158, 130], kw), side: 1, hand: 'open', hs: 1.35, hrot: -30 } : { h: [169.5, 152], side: 1, hand: 'fist', hs: 1.2 } };
  if (t >= c.show && t < c.show + 0.5) o.bob = -10 * Math.max(0, damp(t - c.show, 14, 6));
  w += at(px, py, km, `<g transform="translate(${-px} ${-py})">${MW(px, py, SC, o)}</g>`);
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  [[110, 560, 40], [970, 600, 34], [90, 980, 28], [990, 1000, 36], [160, 1260, 26], [930, 1280, 30], [300, 520, 22], [790, 520, 24]].forEach(([x, y, r], i) => {
    s += at(x, y, pop(t, c.stars + 0.08 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 7 + i * 1.3)), `<path d="${starPath(r * 1.2, r * 0.5, 5)}" fill="${i % 2 ? N24.gold : '#FFFFFF'}" ${st(0.7)}/>`, T * 30 * (i % 2 ? 1 : -1));
  });
  s += redBox22(540, 330, 1010, [[TX('s5a', 'AHORA TÚ TAMBIÉN'), 110, c.l1], [TX('s5b', 'SALES GANANDO'), 120, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5) * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), { lh: 132, pad: 60, rot: lerp(-6, -2, clamp(pop(t, c.l1 - 0.1, 0.5))) });
  return s;
};

/* ---------- 6) LEMA ---------- */
S[6] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { l1: 0.1, l2: 0.45, l3: 0.85 });
  let s = nightSky24(T) + garland24(-40, W + 40, 150, 70, T, 12) + snow24(T, 70, 4);
  s = cam(lerp(1, 1.04, t / sc.duration), 540, 800, s);
  s += at(540, 560, pop(t, c.l1, 0.45), text(TX('s6a', 'ESTA NAVIDAD,'), 0, 0, { size: fit(TX('s6a', 'ESTA NAVIDAD,'), 128, 980), sw: SW * 2.4, sd: 9 }), -3);
  s += redBox22(540, 770, 1000, [[TX('s6b', 'COMPRA EN TUDELA.'), 104, c.l2]], t, pop(t, c.l2 - 0.05, 0.5), { lh: 120, pad: 60, rot: 2 });
  const k3 = pop(t, c.l3, 0.5);
  s += at(540, 990, k3 * (1 + 0.03 * Math.sin(t * 2 * PI * 1.2)), text(TX('s6c', 'TIENE PREMIO.'), 0, 0, { size: fit(TX('s6c', 'TIENE PREMIO.'), 150, 1000), fill: C.red, sw: SW * 3, sd: 11, stroke: '#FFFFFF' }), -2);
  if (t >= c.l3) s += flash22(540, 990, t, c.l3, 420, 6) + confetti24(540, 990, t, c.l3 + 0.05, 30, 0.7);
  [[200, 1220, 110, 90, 0], [360, 1230, 90, 70, 3], [720, 1230, 90, 80, 1], [880, 1220, 110, 100, 4]].forEach(([x, b, w2, h2, ci], i) => {
    const k = pop(t, c.l3 + 0.2 + 0.08 * i, 0.45), hop = 10 * Math.abs(Math.sin(T * 4 + i));
    if (k > 0.01) s += at(x, b - hop, k, `<g transform="translate(${-x} ${-b})">${giftC24(x, b, w2, h2, ...GIFTCOL[ci])}</g>`);
  });
  return s;
};

/* ---------- 7) CIERRE: pantalla roja, icono del logo (sin letras), nombre y web ---------- */
S[7] = (t, T, sc) => {
  hd24(t, T);
  const c = cues(sc, { logo: 0.05, t1: 0.4, url: 0.7 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 640, 16, t * 8, K.dred) + snow24(T, 30, 5).replace(/opacity="0\.\d+"/g, 'opacity="0.35"');
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1), kl = pop(t, c.logo, 0.5);
  // solo el icono (logo.png, sin letras): «Escaparate de Tudela» ya va escrito debajo (regla del CLAUDE.md)
  s += at(540, 620 + 6 * Math.sin(t * 3), kl * pulse, `<rect x="-246" y="-246" width="520" height="520" rx="80" fill="${INK}"/><rect x="-260" y="-260" width="520" height="520" rx="80" fill="#FFFFFF" ${st(1.4)}/>` + logoBadge(0, 6, 440, 0, 1, 'logoI'), lerp(-10, 0, clamp(kl)));
  const t1 = TX('marca', 'Escaparate de Tudela');
  s += at(540, 1010, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 100, 980), sw: SW * 2.2, sd: 9 }), -2);
  s += pill22(TX('web', 'escaparatetudela.es'), 540, 1170, pop(t, c.url, 0.5), { size: 56, col: INK });
  [[150, 960, 30], [930, 950, 26], [170, 1250, 18], [910, 1260, 20]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.t1 + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i)), i % 2 ? K.yel : '#FFFFFF'); });
  return s;
};
