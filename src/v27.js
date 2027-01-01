/* Vídeo 27 — «¿Tu oferta se borra con la lluvia?» (para comercios). Se carga DESPUÉS de v22.js (fondo crema con
   semitono, cajas, textos, móvil, tarjetas, init/renderFrame), v26.js (cartel rojo, micro, tickets con alas, estrellas,
   destellos) y rosa_frente.js (ROSA de frente, mismo diseño que la Rosa del vídeo 03).
   Piezas propias: el CARTEL escrito a mano (poster27: UNA sola función con dos estados, nítido → tinta corrida),
   cielo soleado y cielo de lluvia, lluvia, la tienda genérica «TIENDA» (shop27) y los CLIENTES como siluetas con
   paraguas, sin rasgos (silhouette27).
   Escenas: 0 hook · 1 el cartel a mano · 2 empieza a llover · 3 nadie lo lee · 4 la solución · 5 llueva o no llueva ·
   6 la oferta · 7 CTA (Instagram: «Comenta ALTA» en grande; TikTok: sin «comenta») · 8 cierre.
   Zona de subtítulos (y ≥ 1400) libre de textos; margen superior 10 % (y ≥ 192). Render determinista (t local, T global). */
'use strict';

FONTS.M = { fam: 'Marker', wt: 400 };   // rotulador (Permanent Marker, Apache 2.0)
const K27 = { rain: '#5A6B85', rainD: '#46546B', rainL: '#7D8CA6', cloudD: '#4A576E', cloudL: '#8694AD', wet: '#6F7E98', wetL: '#8A98B0',
  wall: '#F7E7D7', wallS: '#EAD3BE', wood: '#A8683F', woodS: '#87512F', glass: '#BFE3F2', glassR: '#9FB4CC', sil: '#3B4660', silS: '#2E3850',
  warm: '#FFE7A8', marker: '#1E1A1A', tape: '#F3E3B3', sun: '#FFD400', ground: '#F2B5AD', groundS: '#E9A69D' };
const UMB = ['#D32F2F', '#F2C12E', '#2E9E8F', '#3F7CC4', '#8E5BB5'];
const RL = (sc, t) => talkA(t, (sc.talk || []), 10);
const ph = (t, a, b) => clamp((t - a) / (b - a));
const GY27 = 1330;   // suelo de la calle (base de la tienda)

/* ===================== CIELOS, LLUVIA Y SUELO ===================== */
function sunnySky27(T) {
  let s = bg22();
  s += at(870, 300, 1 + 0.03 * Math.sin(T * 2), `<g opacity="0.55">${rays(0, 0, 14, T * 10, '#FFE9A0', 260)}</g><circle r="96" fill="${K27.sun}" ${st(1.1)}/><circle cx="-30" cy="-30" r="26" fill="#FFFFFF" opacity="0.5"/>`);
  s += cloud(190 + 12 * Math.sin(T * 0.5), 250, 0.9) + cloud(560 + 10 * Math.sin(T * 0.4 + 1), 180, 0.7);
  return s;
}
function rainSky27(T, dark = 1) {
  const id = 'rs' + (uid++);
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K27.rainD}"/><stop offset="1" stop-color="${K27.rain}"/></linearGradient></defs>`;
  s += `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="url(#${id})"/>`;
  s += darkClouds27(T);
  return s;
}
function darkCloud27(x, y, sc, col) {
  const d = 'M-150 40 Q-190 40 -190 0 Q-190 -40 -140 -44 Q-130 -100 -60 -96 Q-20 -140 40 -110 Q100 -130 130 -70 Q190 -70 190 -10 Q190 40 140 40Z';
  return at(x, y, sc, `<path d="${d}" transform="translate(12 12)" fill="#2F3A4E" opacity="0.6"/><path d="${d}" fill="${col}" ${st(1)}/><path d="M-120 20 Q-40 34 60 22" stroke="#FFFFFF" stroke-width="6" fill="none" opacity="0.18" stroke-linecap="round"/>`);
}
function darkClouds27(T) {
  let s = '';
  [[120, 250, 1.25, K27.cloudD], [520, 190, 1.5, K27.cloudL], [930, 270, 1.3, K27.cloudD], [330, 390, 1.0, K27.cloudL], [780, 430, 1.1, K27.cloudD]].forEach(([x, y, k, col], i) => {
    s += darkCloud27(x + 18 * Math.sin(T * 0.3 + i), y, k, col);
  });
  return s;
}
// lluvia: rayas diagonales deterministas; amt 0..1 (cuántas gotas), y0..y1 franja
function rain27(T, amt = 1, y0 = -40, y1 = H + 40, o = {}) {
  let s = '';
  const n = Math.round((o.n || 120) * clamp(amt)), span = y1 - y0, col = o.col || '#DCE6F2';
  for (let i = 0; i < n; i++) {
    const h1 = hash(i * 2.13 + 5), h2 = hash(i * 7.31 + 1), h3 = hash(i * 3.77 + 9);
    const len = 34 + 40 * h2, sp = 1500 + 900 * h2;
    const y = y0 + ((h3 * span + T * sp) % span), x = h1 * (W + 300) - 150 - (y - y0) * 0.18;
    s += `<path d="M${f(x)} ${f(y)} l${f(-len * 0.18)} ${f(len)}" stroke="${col}" stroke-width="${f(3 + 2 * h1)}" stroke-linecap="round" opacity="${f(0.55 + 0.35 * h2)}"/>`;
  }
  return s;
}
// salpicaduras en el suelo (anillos que se abren)
function splashes27(T, y0, y1, n = 16) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const per = 0.55 + 0.4 * hash(i * 1.9), u = ((T + hash(i * 4.3) * per) % per) / per;
    const x = hash(i * 6.1) * W, y = lerp(y0, y1, hash(i * 2.9));
    s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(8 + 34 * u)}" ry="${f(3 + 10 * u)}" fill="none" stroke="#E4ECF6" stroke-width="${f(4 * (1 - u) + 1)}" opacity="${f(0.8 * (1 - u))}"/>`;
  }
  return s;
}
function ground27(rainy, T) {
  if (!rainy) return `<rect x="-20" y="${GY27}" width="${W + 40}" height="${H - GY27 + 20}" fill="${K27.ground}"/>` +
    `<path d="M-20 ${GY27} H${W + 20}" stroke="${INK}" stroke-width="${f(SW * 1.1)}"/>` +
    [0, 1, 2].map(i => `<path d="M-20 ${GY27 + 150 + i * 170} H${W + 20}" stroke="${K27.groundS}" stroke-width="6"/>`).join('');
  let s = `<rect x="-20" y="${GY27}" width="${W + 40}" height="${H - GY27 + 20}" fill="${K27.wet}"/><path d="M-20 ${GY27} H${W + 20}" stroke="${INK}" stroke-width="${f(SW * 1.1)}"/>`;
  // charcos con reflejo
  [[230, 1470, 190], [760, 1560, 240], [420, 1700, 150]].forEach(([x, y, r]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * 0.18)}" fill="${K27.wetL}" ${st(0.5)}/><path d="M${x - r * 0.6} ${y - 4} H${x - r * 0.1}" stroke="#FFFFFF" stroke-width="6" opacity="0.5" stroke-linecap="round"/>`; });
  s += splashes27(T, GY27 + 40, H - 120, 18);
  return s;
}

/* ===================== EL CARTEL (una sola función, dos estados) ===================== */
// Cartulina blanca 400x520 (centro 0,0) con borde negro; a mano: «OFERTA / DEL DÍA» en negro y «2x1» en rojo.
// o.write 0..1 = cuánto está escrito (1 = entero) · o.smear 0..1 = tinta corrida (0 nítido, 1 ilegible) · o.wet = gotas encima.
const PST = { w: 400, h: 520, lines: [['OFERTA', -158, 92, 'k'], ['DEL DÍA', -66, 76, 'k'], ['2x1', 110, 250, 'r']] };
const PST_W = [[0, 0.32], [0.32, 0.56], [0.56, 1]];
function pstLineW(i) { const [str, , size] = PST.lines[i]; return Math.min(measure(str, size, 'M'), 340); }
function pstPen(write) {   // punta del rotulador (coordenadas del cartel) para un progreso de escritura
  for (let i = 0; i < 3; i++) {
    const [a, b] = PST_W[i];
    if (write <= b || i === 2) {
      const p = clamp((write - a) / (b - a)), wd = pstLineW(i), [, y, size] = PST.lines[i];
      const wob = Math.sin(p * 40) * size * 0.18;
      return { x: -wd / 2 + p * wd, y: y + wob, line: i, p };
    }
  }
}
function poster27(o = {}) {
  const write = o.write === undefined ? 1 : o.write, sm = clamp(o.smear || 0), T = o.T || 0;
  const w2 = PST.w / 2, h2 = PST.h / 2;
  let g = `<rect x="${f(-w2 + 12)}" y="${f(-h2 + 12)}" width="${PST.w}" height="${PST.h}" rx="6" fill="${INK}" opacity="0.9"/>`;
  g += `<rect x="${-w2}" y="${-h2}" width="${PST.w}" height="${PST.h}" rx="6" fill="#FFFFFF" ${st(1.1)}/>`;
  // cartulina mojada: se oscurece y ondula un poco
  if (sm > 0) g += `<rect x="${-w2}" y="${-h2}" width="${PST.w}" height="${PST.h}" rx="6" fill="#C9D3E0" opacity="${f(0.35 * sm)}"/>`;
  // texto a mano (con recorte según lo escrito)
  const fid = 'sm' + (uid++), tx = [];
  PST.lines.forEach(([str, y, size, c], i) => {
    const [a, b] = PST_W[i], p = clamp((write - a) / (b - a));
    if (p <= 0) return;
    const wd = pstLineW(i), cid = 'pc' + (uid++);
    const col = c === 'r' ? C.red : K27.marker;
    tx.push(`<clipPath id="${cid}"><rect x="${f(-w2)}" y="${f(y - size)}" width="${f(w2 - wd / 2 + 4 + p * (wd + 30))}" height="${f(size * 2)}"/></clipPath>` +
      `<g clip-path="url(#${cid})">${text(str, 0, y, { size: fit(str, size, 340, 'M'), font: 'M', fill: col, stroke: null, shadow: false })}</g>`);
    if (c === 'k' && i === 1 && p >= 1) tx.push(`<path d="M-118 -18 Q-20 -4 118 -22" stroke="${C.red}" stroke-width="9" fill="none" stroke-linecap="round"/>`);
  });
  if (write >= 1) tx.push(`<path d="${starPath(24, 10, 5)}" transform="translate(-150 190) rotate(-12)" fill="none" stroke="${C.red}" stroke-width="6" stroke-linejoin="round"/><path d="${starPath(18, 8, 5)}" transform="translate(152 -214) rotate(10)" fill="none" stroke="${K27.marker}" stroke-width="5" stroke-linejoin="round"/>`);
  if (sm > 0) {
    // la tinta se corre: desplazamiento con ruido + desenfoque + estiramiento hacia abajo
    g += `<defs><filter id="${fid}" x="-30%" y="-30%" width="160%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.06" numOctaves="2" seed="7"/>` +
      `<feDisplacementMap in="SourceGraphic" scale="${f(70 * sm)}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="${f(0.3 + 4.5 * sm)}"/></filter></defs>`;
    g += `<g filter="url(#${fid})" opacity="${f(1 - 0.35 * sm)}" transform="translate(0 ${f(18 * sm)}) scale(1 ${f(1 + 0.12 * sm)})">${tx.join('')}</g>`;
    // chorretones: de la base de cada línea hacia abajo, con gota al final
    const DR = [[-140, -140, 'k'], [-90, -135, 'k'], [-30, -142, 'k'], [40, -136, 'k'], [100, -140, 'k'], [150, -138, 'k'],
      [-110, -50, 'k'], [-40, -46, 'k'], [30, -52, 'k'], [95, -48, 'k'],
      [-150, 190, 'r'], [-95, 200, 'r'], [-40, 196, 'r'], [10, 205, 'r'], [60, 192, 'r'], [115, 200, 'r'], [160, 188, 'r']];
    DR.forEach(([x, y, c], i) => {
      const len = (40 + 120 * hash(i * 3.3)) * clamp(sm * 1.3 - hash(i * 1.7) * 0.3), col = c === 'r' ? C.red : K27.marker, wd = 7 + 7 * hash(i * 5.1);
      if (len <= 2) return;
      const ye = Math.min(h2 - 10, y + len);
      g += `<path d="M${f(x)} ${f(y)} Q${f(x + 4 * Math.sin(i))} ${f((y + ye) / 2)} ${f(x + 2)} ${f(ye)}" stroke="${col}" stroke-width="${f(wd)}" stroke-linecap="round" fill="none" opacity="0.85"/>`;
      g += `<ellipse cx="${f(x + 2)}" cy="${f(ye + wd * 0.3)}" rx="${f(wd * 0.75)}" ry="${f(wd)}" fill="${col}" opacity="0.9"/>`;
    });
    // manchas rojas y negras
    [[-100, 40, 60, 'r'], [90, 150, 70, 'r'], [-20, -100, 80, 'k'], [120, -40, 44, 'k'], [-150, 220, 46, 'r']].forEach(([x, y, r, c], i) => {
      const k = clamp(sm * 1.4 - 0.2 - i * 0.08);
      if (k > 0) g += `<ellipse cx="${x}" cy="${y}" rx="${f(r * k)}" ry="${f(r * 0.7 * k)}" fill="${c === 'r' ? C.red : K27.marker}" opacity="${f(0.35 * k)}" transform="rotate(${20 * i} ${x} ${y})"/>`;
    });
    // agua que resbala (manchas claras)
    for (let i = 0; i < 5; i++) { const x = -160 + 80 * i + 10 * hash(i); g += `<path d="M${f(x)} ${f(-h2 + 20)} V${f(-h2 + 20 + 480 * sm * (0.5 + 0.5 * hash(i * 2)))}" stroke="#FFFFFF" stroke-width="12" opacity="${f(0.25 * sm)}" stroke-linecap="round"/>`; }
  } else g += tx.join('');
  // gotas sobre el cartel
  if (o.wet) for (let i = 0; i < 14; i++) {
    const per = 1.2 + hash(i * 2.2), u = ((T + hash(i * 5.5) * per) % per) / per;
    const x = -w2 + 30 + hash(i * 3.1) * (PST.w - 60), y = -h2 + 20 + (hash(i * 7.3) * 0.5 + u * 0.6) * PST.h * 0.9;
    if (y > h2 - 14) continue;
    g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="9" fill="#DCEBF7" opacity="${f(0.75 * clamp(o.wet))}" ${st(0.35)}/><circle cx="${f(x - 2)}" cy="${f(y - 3)}" r="2.4" fill="#FFFFFF" opacity="${f(0.9 * clamp(o.wet))}"/>`;
  }
  // celo en las esquinas de arriba
  if (o.tape !== false) [[-w2 + 14, -h2 + 6, -34], [w2 - 14, -h2 + 6, 34]].forEach(([x, y, r]) => { g += `<rect x="-38" y="-14" width="76" height="28" fill="${K27.tape}" opacity="0.85" ${st(0.35)} transform="translate(${x} ${y}) rotate(${r})"/>`; });
  return g;
}
// rotulador grande (punta en 0,0, apuntando abajo-izquierda); col = color de la tinta
function marker27(col, sc = 1, rot = 0) {
  const g = `<g transform="rotate(${-35 + rot}) scale(${sc})"><path d="M-6 -6 L0 0 L6 -6Z" fill="${col}" ${st(0.5)}/><rect x="-11" y="-30" width="22" height="26" rx="4" fill="#DDDDDD" ${st(0.6)}/>` +
    `<rect x="-13" y="-140" width="26" height="114" rx="8" fill="${K27.marker}" ${st(0.6)}/><rect x="-13" y="-140" width="26" height="30" rx="8" fill="${col === K27.marker ? '#5A5252' : col}" ${st(0.6)}/><rect x="-7" y="-100" width="5" height="56" rx="2.5" fill="#FFFFFF" opacity="0.35"/></g>`;
  return g;
}

/* ===================== LA TIENDA (genérica, rótulo «TIENDA») ===================== */
// Fachada x 80..1000, rótulo, toldo, escaparate a la izquierda y puerta de cristal a la derecha (donde va el cartel).
const SH = { x: 80, w: 920, top: 360, door: { x: 650, w: 280, y: 640 }, glass: { x: 680, y: 680, w: 220, h: 420 }, poster: [790, 890], pSc: 0.44 };
function shop27(T, o = {}) {
  const x = SH.x, wd = SH.w, y = SH.top, base = GY27;
  let s = `<rect x="${x + 16}" y="${y + 16}" width="${wd}" height="${base - y}" fill="${INK}" opacity="0.85"/>`;
  s += `<rect x="${x}" y="${y}" width="${wd}" height="${base - y}" fill="${K27.wall}" ${st(1.1)}/>`;
  // ladrillos suaves
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) { if ((r + c) % 3) continue; s += `<rect x="${f(x + 30 + c * 150 + (r % 2) * 70)}" y="${f(y + 150 + r * 60)}" width="70" height="24" rx="6" fill="${K27.wallS}" opacity="0.7"/>`; }
  // rótulo rojo «TIENDA»
  s += `<rect x="${x + 30}" y="${y + 22}" width="${wd - 60}" height="124" rx="18" fill="${C.red}" ${st(1.1)}/>`;
  const rt = TX('tienda', 'TIENDA');
  s += text(rt, x + wd / 2, y + 86, { size: 92, sw: SW * 1.8, sd: 6 });
  // toldo a rayas
  const ay = y + 160, n = 9, bw = (wd + 40) / n, ah = 60;
  for (let i = 0; i < n; i++) {
    const x0 = x - 20 + i * bw;
    s += `<path d="M${f(x0)} ${f(ay)} H${f(x0 + bw)} V${f(ay + ah)} Q${f(x0 + bw / 2)} ${f(ay + ah + bw * 0.42)} ${f(x0)} ${f(ay + ah)} Z" fill="${i % 2 ? '#FFFFFF' : C.red}" ${st(0.8)}/>`;
  }
  if (o.rainy) for (let i = 0; i < n; i++) {   // gotas que caen del toldo
    const per = 0.5 + 0.3 * hash(i), u = ((T + hash(i * 3) * per) % per) / per, x0 = x - 20 + (i + 0.5) * bw;
    s += `<ellipse cx="${f(x0)}" cy="${f(ay + ah + bw * 0.42 + u * 140)}" rx="6" ry="9" fill="#DCE6F2" opacity="${f(0.9 * (1 - u))}"/>`;
  }
  // escaparate
  const gx = 130, gy = 660, gw = 440, gh = 520;
  s += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="${o.rainy ? K27.glassR : K27.glass}" ${st(1.1)}/>`;
  s += `<rect x="${gx}" y="${gy + gh - 110}" width="${gw}" height="110" fill="${K27.wood}" ${st(0.9)}/>`;
  [[165, 150, 130, C.red], [330, 110, 170, K.yel], [460, 90, 110, '#FFFFFF']].forEach(([bx, bw2, bh, col]) => { s += `<rect x="${bx}" y="${gy + gh - 110 - bh}" width="${bw2}" height="${bh}" rx="10" fill="${col}" ${st(0.8)}/><rect x="${bx + 14}" y="${gy + gh - 110 - bh + 18}" width="${bw2 - 28}" height="16" rx="8" fill="${INK}" opacity="0.15"/>`; });
  s += `<path d="M${gx + gw * 0.6} ${gy + 16} L${gx + gw * 0.4} ${gy + gh - 140} M${gx + gw * 0.84} ${gy + 16} L${gx + gw * 0.66} ${gy + gh - 140}" stroke="#FFFFFF" stroke-width="22" opacity="0.45" stroke-linecap="round"/>`;
  // puerta con cristal (el cartel va pegado al cristal)
  const D = SH.door, G = SH.glass, op = clamp(o.open || 0);
  s += `<rect x="${D.x}" y="${D.y}" width="${D.w}" height="${base - D.y}" fill="${op > 0 ? '#5A3A2A' : K27.wood}" ${st(1.1)}/>`;
  if (op > 0) s += `<rect x="${D.x + 10}" y="${D.y + 10}" width="${D.w - 20}" height="${base - D.y - 10}" fill="${K27.warm}" opacity="${f(0.9 * op)}"/>`;
  const lw = D.w * (1 - 0.7 * op);
  s += `<path d="M${D.x} ${D.y} L${f(D.x + lw)} ${f(D.y + 20 * op)} V${f(base - 20 * op)} L${D.x} ${base}Z" fill="${K27.wood}" ${st(1.1)}/>`;
  const gsx = D.x + (G.x - D.x) * (lw / D.w), gsw = G.w * (lw / D.w);
  s += `<rect x="${f(gsx)}" y="${G.y}" width="${f(gsw)}" height="${G.h}" fill="${o.rainy ? K27.glassR : K27.glass}" ${st(0.9)}/>`;
  s += `<circle cx="${f(D.x + lw * 0.86)}" cy="${D.y + 470}" r="13" fill="${K.yel}" ${st(0.6)}/>`;
  if (op < 0.05) {
    if (o.poster !== false) s += at(SH.poster[0], SH.poster[1], SH.pSc, poster27({ smear: o.smear || 0, wet: o.rainy ? 1 : 0, T }), -2);
  }
  s += `<rect x="${x}" y="${base - 44}" width="${D.x - x}" height="44" fill="${K.dred}" ${st(0.9)}/>`;
  return s;
}

/* ===================== CLIENTES: siluetas con paraguas, sin rasgos ===================== */
// (x, gy) = suelo bajo la silueta; sc ≈ 1 → 330 px de alto; dir = ±1 hacia dónde anda; walk = fase; o.look: 'down' | 'phone' | 'front'
function silhouette27(x, gy, sc, dir, walk, o = {}) {
  const col = o.col || K27.sil, colS = o.colS || K27.silS, umb = o.umb || UMB[0];
  const sw = Math.sin(walk || 0), bob = walk === undefined ? 0 : -Math.abs(Math.cos(walk)) * 6;
  let g = '';
  // piernas
  g += `<path d="M-14 -110 L${f(-16 + 16 * sw)} 0 M14 -110 L${f(16 - 16 * sw)} 0" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M-14 -110 L${f(-16 + 16 * sw)} 0 M14 -110 L${f(16 - 16 * sw)} 0" stroke="${colS}" stroke-width="20" stroke-linecap="round"/>`;
  // abrigo
  const coat = 'M-44 -112 Q-50 -200 -30 -236 Q0 -252 30 -236 Q50 -200 44 -112 Q0 -100 -44 -112Z';
  g += `<path d="${coat}" fill="${col}" ${st(0.9)}/><path d="M-44 -112 Q-50 -200 -30 -236 Q-18 -242 -10 -244 Q-24 -180 -20 -106 Q-34 -106 -44 -112Z" fill="${colS}"/>`;
  // cabeza (sin rasgos): baja si mira al suelo o al móvil
  const hy = o.look === 'front' ? -270 : -262, hx = o.look === 'front' ? 0 : dir * 8;
  g += `<circle cx="${hx}" cy="${hy}" r="30" fill="${col}" ${st(0.9)}/>`;
  // móvil en la mano (encendido)
  if (o.phone) {
    const lit = clamp(o.lit || 0), px = dir * 34, py = -190;
    g += `<path d="M${dir * 24} -222 Q${dir * 52} -206 ${px} ${py}" stroke="${INK}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M${dir * 24} -222 Q${dir * 52} -206 ${px} ${py}" stroke="${col}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
    if (lit > 0) g += `<circle cx="${px}" cy="${py - 6}" r="${f(40 + 10 * lit)}" fill="#FFF3B0" opacity="${f(0.45 * lit)}"/>`;
    g += `<rect x="${px - 13}" y="${py - 30}" width="26" height="44" rx="6" fill="${lit > 0 ? '#FFFFFF' : '#5A5252'}" ${st(0.6)}/>`;
    if (lit > 0) g += `<rect x="${px - 8}" y="${py - 22}" width="16" height="6" rx="3" fill="${C.red}"/><rect x="${px - 8}" y="${py - 12}" width="16" height="4" rx="2" fill="#D9D1CF"/>`;
  }
  // paraguas abierto (o cerrado y sacudiéndose)
  if (o.closed) {
    const a = o.shake || 0;
    g += `<g transform="rotate(${f(dir * (20 + a))} ${dir * 40} -170)"><path d="M${dir * 40} -170 L${dir * 40} -20" stroke="${INK}" stroke-width="8"/><path d="M${dir * 40 - 16} -170 Q${dir * 40} -190 ${dir * 40 + 16} -170 L${dir * 40 + 8} -50 L${dir * 40 - 8} -50Z" fill="${umb}" ${st(0.7)}/></g>`;
  } else {
    const ux = dir * 20, uy = -300, R = 150;
    g += `<path d="M${dir * 26} -214 L${ux} ${uy}" stroke="${INK}" stroke-width="8"/><path d="M${dir * 26} -214 q${dir * -2} 18 ${dir * -16} 14" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    let cano = `M${ux - R} ${uy}`;
    for (let i = 0; i < 4; i++) cano += ` Q${f(ux - R + (i + 0.5) * R / 2)} ${uy - 26} ${f(ux - R + (i + 1) * R / 2)} ${uy}`;
    const dome = `M${ux - R} ${uy} Q${ux - R} ${uy - R * 0.9} ${ux} ${uy - R * 0.95} Q${ux + R} ${uy - R * 0.9} ${ux + R} ${uy}`;
    g += `<path d="${dome} ${cano.replace('M', 'L').split(' L').reverse().join(' L')}Z" fill="${umb}" stroke="none"/>`;
    g += `<path d="${dome}" fill="${umb}" ${st(0.9)}/><path d="${cano}" fill="none" ${st(0.9)}/>`;
    g += `<path d="M${ux - R} ${uy} Q${ux - R} ${uy - R * 0.9} ${ux} ${uy - R * 0.95} Q${ux - R * 0.45} ${uy - R * 0.6} ${ux - R * 0.5} ${uy}Z" fill="#000000" opacity="0.15"/>`;
    g += `<path d="M${ux} ${uy - R * 0.95} V${uy - R * 1.12}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${f(x)} ${f(gy + bob * sc)}) scale(${f(sc)})">${g}</g>`;
}

/* ===================== INTERIOR CÁLIDO (con la lluvia al otro lado del cristal) ===================== */
function interior27(T, o = {}) {
  let s = `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#FBE9D6"/>`;
  // ventana con lluvia
  const wx = o.wx || 110, wy = o.wy || 300, ww = o.ww || 520, wh = o.wh || 560;
  const cid = 'iw' + (uid++);
  s += `<clipPath id="${cid}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}"/></clipPath>`;
  s += o.sunny ? `<g clip-path="url(#${cid})"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${C.skyL}"/><circle cx="${wx + ww * 0.75}" cy="${wy + 110}" r="60" fill="${K27.sun}" ${st(0.8)}/>${cloud(wx + ww * 0.3, wy + 160, 0.6)}</g>`
    : `<g clip-path="url(#${cid})"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${K27.rain}"/>${darkCloud27(wx + ww * 0.4, wy + 90, 0.9, K27.cloudL)}${rain27(T, 0.6, wy - 40, wy + wh + 40, { n: 90 })}</g>`;
  s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="none" stroke="${K27.wood}" stroke-width="26"/><rect x="${wx - 13}" y="${wy - 13}" width="${ww + 26}" height="${wh + 26}" fill="none" ${st(1)}/><path d="M${wx + ww / 2} ${wy} V${wy + wh} M${wx} ${wy + wh / 2} H${wx + ww}" stroke="${K27.wood}" stroke-width="16"/>`;
  // estantería
  if (!o.noShelf) s += `<rect x="720" y="330" width="300" height="600" fill="${K27.wood}" ${st(1)}/>`;
  if (!o.noShelf) [430, 600, 770].forEach((y, r) => {
    s += `<rect x="736" y="${y}" width="268" height="18" fill="${K27.woodS}"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${750 + i * 64}" y="${y - 70 + 8 * ((i + r) % 2)}" width="48" height="${70 - 8 * ((i + r) % 2)}" rx="8" fill="${[C.red, K.yel, '#FFFFFF', '#5BD27A'][(i + r) % 4]}" ${st(0.6)}/>`;
  });
  // guirnalda de luces cálidas
  let gl = `<path d="M-20 200 Q540 300 1100 200" fill="none" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 11; i++) { const q = (i + 0.5) / 11, x = lerp(-20, 1100, q), y = 200 + 100 * 4 * q * (1 - q) * 0.5 * 2 + 18, g2 = 0.6 + 0.4 * Math.sin(T * 3 + i * 1.7); gl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(34 * g2)}" fill="#FFE27A" opacity="${f(0.35 * g2)}"/><circle cx="${f(x)}" cy="${f(y)}" r="12" fill="#FFE27A" ${st(0.5)}/>`; }
  s += gl;
  // suelo de madera
  s += `<rect x="-20" y="1330" width="${W + 40}" height="${H - 1310}" fill="#D9A77C"/><path d="M-20 1330 H${W + 20}" stroke="${INK}" stroke-width="${f(SW * 1.1)}"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M-20 ${1430 + i * 130} H${W + 20}" stroke="#C4915F" stroke-width="6"/>`;
  return s;
}


// mostrador de madera (de lado a lado) con su sombra
function counter27(y) {
  return `<rect x="-20" y="${y}" width="${W + 40}" height="${1340 - y}" fill="${K27.wood}" ${st(1.1)}/><rect x="-20" y="${y}" width="${W + 40}" height="34" fill="#C07A4C" ${st(1)}/>` +
    `<path d="M-20 ${y + 110} H${W + 20}" stroke="${K27.woodS}" stroke-width="8"/>`;
}
// antebrazo de Rosa (manga roja) que entra por abajo a la derecha y sujeta el rotulador con la punta en (tx, ty)
function writingArm27(tx, ty, col) {
  const s = 8.5, k = SW / (3 * s), w = v => f(v * k);
  const E = [W + 220, 1700], dl = Math.hypot(E[0] - tx, E[1] - ty), dx = (E[0] - tx) / dl, dy = (E[1] - ty) / dl;
  const hx = tx + dx * 165, hy = ty + dy * 165, rot = Math.atan2(dx, -dy) * 180 / PI;
  let g = `<path d="M${f(E[0])} ${f(E[1])} L${f(hx)} ${f(hy)}" stroke="${INK}" stroke-width="${f(7.2 * s + SW)}" stroke-linecap="round"/><path d="M${f(E[0])} ${f(E[1])} L${f(hx)} ${f(hy)}" stroke="${C.skin}" stroke-width="${f(7.2 * s - SW)}" stroke-linecap="round"/>`;
  const mx = lerp(E[0], hx, 0.6), my = lerp(E[1], hy, 0.6);
  g += `<path d="M${f(E[0])} ${f(E[1])} L${f(mx)} ${f(my)}" stroke="${INK}" stroke-width="${f(10.8 * s + SW)}" stroke-linecap="round"/><path d="M${f(E[0])} ${f(E[1])} L${f(mx)} ${f(my)}" stroke="${RF.blouse}" stroke-width="${f(10.8 * s - SW)}" stroke-linecap="round"/>`;
  g += `<g transform="translate(${f(tx)} ${f(ty)})">${marker27(col, 1.55, rot + 35)}</g>`;
  g += `<g transform="translate(${f(hx)} ${f(hy)}) scale(${f(s)})">${hand11('fist', [0, 0], w, { hs: 1.3, fill: C.skin })}</g>`;
  return g;
}

/* ============================ ESCENAS ============================ */
const MRK = { x: 5, y: -8 };   // mano respecto a la punta del rotulador (local de Rosa)

/* ---------- 0) HOOK: tienda soleada + caja roja «¿TU OFERTA SE BORRA… / CON LA LLUVIA?» ---------- */
S[0] = (t, T, sc) => {
  const c = cues(sc, { box: 0.05, l1: 0.15, l2: 0.55, drip: 1.2 });
  let w = sunnySky27(T) + ground27(false, T) + shop27(T, { smear: 0 });
  // una gota cae sobre el cartel (adelanto de lo que viene)
  if (t >= c.drip) { const u = t - c.drip; if (u < 0.5) w += `<ellipse cx="${SH.poster[0] + 30}" cy="${f(lerp(560, 860, u / 0.5))}" rx="11" ry="16" fill="#9FC7E8" ${st(0.6)}/>`; }
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.04, t / sc.duration), 540, 900, w);
  s += redBox22(540, 620, 1010, [[TX('h1', '¿TU OFERTA SE BORRA…'), 96, c.l1], [TX('h2', 'CON LA LLUVIA?'), 118, c.l2, K.yel]], t, pop(t, c.box, 0.5), { lh: 126, pad: 60, rot: lerp(-5, -2, clamp(pop(t, c.box, 0.5))) });
  return s;
};

/* ---------- 1) EL CARTEL A MANO: Rosa lo escribe con un rotulador y lo pega en la puerta; pulgar arriba ---------- */
S[1] = (t, T, sc) => {
  const c = cues(sc, { close: 0.9, write: [1.05, 2.65], cut: 2.85, stick: 3.3, back: [3.8, 4.4], thumb: 4.45 });
  if (t < c.close) {
    // plano medio: Rosa detrás del mostrador, sonriente, con el rotulador en alto y la cartulina en blanco al lado
    let w = interior27(T, { sunny: true });
    const RX = 380, RS = 5.6;
    const o = { expr: 'sparkle', blink: blinkA(T, 0.3), talk: RL(sc, t), bob: breathA(T, RS), look: [1.4, 0.4], head: 4 * Math.sin(T * 1.5),
      armF: { h: [226, 92 + 3 * Math.sin(t * 8)], side: -1, hand: 'fist', hs: 1.35, item: (ww, hx, hy) => `<g transform="translate(${f(hx + 2)} ${f(hy - 95 / RS)}) scale(${f(1 / RS)})">${marker27(K27.marker, 1.1, 205)}</g>` },
      armB: { h: [170, 141], side: 1, hand: 'fist', hs: 1.2 } };
    w += placeRF(RX, 1330, RS, o);
    w += counter27(1130);
    w += at(790, 1010, 0.62, poster27({ write: 0, tape: false }), 8);
    w += sparkSet26(t, 0.15, [[640, 700, 26], [180, 760, 22]]);
    return cam(comicZoom(t, 1.06), 540, 950, w);
  }
  if (t < c.cut) {
    // primer plano del cartel: su mano con el rotulador va escribiendo «OFERTA DEL DÍA» y «2x1»
    const wr = ph(t, c.write[0], c.write[1]);
    const PX = 560, PY = 860, PS = 1.6;
    let w = bg22() + `<g opacity="0.45">${rays(540, 800, 18, t * 6, '#F8D9D3')}</g>`;
    w += at(PX, PY, PS, poster27({ write: wr, tape: false }), -1.5);
    const pen = pstPen(Math.max(0.001, wr)), tipX = PX + pen.x * PS, tipY = PY + pen.y * PS;
    w += writingArm27(tipX, tipY, pen.line === 2 ? C.red : K27.marker);
    if (wr >= 1) w += flash22(PX, PY + 170, t, c.write[1], 360, 6);
    return cam(comicZoom(t - c.close, 1.06) * lerp(1, 1.03, (t - c.close) / (c.cut - c.close)), 540, 860, w);
  }
  // exterior soleado: lo pega en la puerta, da un paso atrás, lo mira orgullosa y levanta el pulgar
  const u = t - c.cut;
  let w = sunnySky27(T) + ground27(false, T) + shop27(T, { poster: t >= c.stick });
  const bk = easeInOut(ph(t, c.back[0], c.back[1])), RX = lerp(640, 420, bk), walking = t > c.back[0] && t < c.back[1];
  const RS = 3.6, thumb = t >= c.thumb;
  // cartel en la mano hasta pegarlo
  if (t < c.stick) {
    const k = ph(t, c.cut, c.stick);
    w += at(lerp(SH.poster[0] - 40, SH.poster[0], easeOut(k)), lerp(SH.poster[1] + 60, SH.poster[1], easeOut(k)), SH.pSc, poster27({ tape: false }), lerp(-10, -2, k));
  } else w += flash22(SH.poster[0], SH.poster[1], t, c.stick, 140, 4);
  const o = { expr: thumb ? 'proud' : (t < c.stick ? 'happy' : 'sparkle'), blink: blinkA(T, 0.3), talk: RL(sc, t), bob: breathA(T, RS),
    walk: walking ? (t - c.back[0]) * 14 : undefined, look: t >= c.back[1] && !thumb ? [1.6, -0.6] : [0, 0],
    armF: t < c.stick + 0.15 ? { h: [205.5, 84], side: -1, hand: 'open', hs: 1.3, hrot: -20 } : thumb ? { h: [214, 100], side: -1, hand: 'thumb', hs: 1.5 } : { h: [211, 141], side: -1, hand: 'fist', hs: 1.2 },
    armB: { h: [170, 141], side: 1, hand: 'fist', hs: 1.2 } };
  w += shadowEll(RX, GY27 + 4, 22 * RS) + placeRF(RX, GY27, RS, o);
  if (thumb) w += sparkSet26(t, c.thumb, [[RX + 120, 1000, 30], [RX - 110, 880, 24], [SH.poster[0] + 120, 760, 26]]);
  return cam(comicZoom(u, 1.07) * lerp(1, 1.03, u / (sc.duration - c.cut)), 540, 950, w);
};

/* ---------- 2) EMPIEZA A LLOVER: primer plano del cartel; la tinta se corre; Rosa «¡Mi cartel!» ---------- */
S[2] = (t, T, sc) => {
  const c = cues(sc, { thunder: [0.15, 2.9], rain: [0.2, 1.2], smear: [1.3, 4.5], rosa: 4.3, shout: 4.7 });
  const rain = ph(t, c.rain[0], c.rain[1]), sm = easeInOut(ph(t, c.smear[0], c.smear[1]));
  // puerta en primer plano: marco de madera y cristal con reflejos del cielo gris
  let w = rainSky27(T);
  w += `<rect x="90" y="150" width="900" height="1700" fill="${K27.wood}" ${st(1.2)}/><rect x="150" y="230" width="780" height="1120" fill="${K27.glassR}" ${st(1.1)}/>`;
  w += `<path d="M260 250 L200 1330 M420 250 L330 1330" stroke="#FFFFFF" stroke-width="40" opacity="0.18"/>`;
  // gotas que resbalan por el cristal
  for (let i = 0; i < 18; i++) { const per = 1.4 + hash(i), u = ((T + hash(i * 3.3) * per) % per) / per, x = 170 + hash(i * 5.7) * 740, y = 250 + u * 1080; if (rain > 0.2) w += `<path d="M${f(x)} ${f(y - 60)} V${f(y)}" stroke="#DCE8F4" stroke-width="5" opacity="0.6" stroke-linecap="round"/><ellipse cx="${f(x)}" cy="${f(y + 6)}" rx="8" ry="11" fill="#E6F0F8" opacity="0.85" ${st(0.3)}/>`; }
  w += at(540, 760, 1.38, poster27({ smear: sm, wet: rain, T }), -2);
  w += rain27(T, rain, -40, H + 40, { n: 140 });
  // Rosa se asoma por la derecha con las manos en la cabeza
  if (t >= c.rosa) {
    const k = easeOut(ph(t, c.rosa, c.rosa + 0.35)), RX = lerp(1250, 830, k), RS = 6.2, RY = 2010;
    const shout = t >= c.shout;
    const o = { expr: 'shock', shout, talk: RL(sc, t), blink: false, head: shout ? 6 * Math.sin(t * 20) * damp(t - c.shout, 6, 3) : 0,
      armF: { h: [214, 62], side: -1, hand: 'open', hs: 1.45, hrot: 30 }, armB: { h: [166, 62], side: 1, hand: 'open', hs: 1.45, hrot: -30 } };
    w += placeRF(RX, RY, RS, o);
    if (shout) {
      const kb = pop(t, c.shout, 0.45), str = TX('mi', '¡MI CARTEL!');
      w += at(430, 1210, kb, `<path d="M-250 -80 H250 Q290 -80 290 -40 V40 Q290 80 250 80 H150 L230 150 L80 80 H-250 Q-290 80 -290 40 V-40 Q-290 -80 -250 -80Z" transform="translate(12 12)" fill="${INK}"/>` +
        `<path d="M-250 -80 H250 Q290 -80 290 -40 V40 Q290 80 250 80 H150 L230 150 L80 80 H-250 Q-290 80 -290 40 V-40 Q-290 -80 -250 -80Z" fill="#FFFFFF" ${st(1.2)}/>` + text(str, 0, 4, { size: fit(str, 96, 540), fill: C.red, sw: SW * 1.8, sd: 6 }), -4);
      // líneas de susto
      for (let i = 0; i < 6; i++) { const a = (-150 + i * 22) * PI / 180; w += `<path d="M${f(RX + Math.cos(a) * 230)} ${f(1130 + Math.sin(a) * 230)} L${f(RX + Math.cos(a) * 300)} ${f(1130 + Math.sin(a) * 300)}" stroke="${INK}" stroke-width="10" stroke-linecap="round" opacity="${f(pop(t, c.shout, 0.3))}"/>`; }
    }
  }
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.05, t / sc.duration), 540, 800, w);
  // relámpagos
  c.thunder.forEach(t0 => { const u = t - t0; if (u >= 0 && u < 0.35) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (u < 0.08 ? 1 : u < 0.14 ? 0.3 : u < 0.2 ? 0.8 : 1 - u / 0.35) * (1 - u / 0.35))}"/>`; });
  return s;
};

/* ---------- 3) NADIE LO LEE: siluetas con paraguas pasan mirando al suelo; tickets con alas se escapan ---------- */
S[3] = (t, T, sc) => {
  const c = cues(sc, { txt: 0.3, tickets: [0.8, 1.5, 2.2, 2.9, 3.6] });
  let w = rainSky27(T) + ground27(true, T) + shop27(T, { smear: 1, rainy: true });
  // tickets con «€» y alas que salen de la puerta y se van volando
  c.tickets.forEach((t0, i) => {
    if (t < t0) return;
    const u = t - t0, dx = (i % 2 ? 1 : -1) * (260 + 120 * hash(i));
    const x = SH.poster[0] + dx * u * 0.9 + 30 * Math.sin(u * 5 + i), y = 1050 - 420 * u - 60 * u * u;
    if (y > -150) w += ticket26(x, y, lerp(0.35, 1, easeOut(u / 0.4)) * Math.max(0.55, 1 - u * 0.15), T + i, (i % 2 ? 10 : -10) + 6 * Math.sin(u * 6));
  });
  // siluetas que pasan
  [[-1, 1500, 1.05, 0, 0], [1, 1620, 1.2, 1.1, 2], [-1, 1760, 1.35, 2.3, 4], [1, 1540, 1.0, 3.2, 1]].forEach(([dir, gy, s2, t0, ci], i) => {
    const sp = 330, x = dir > 0 ? -200 + (t - t0 + 0.6) * sp : 1280 - (t - t0 + 0.6) * sp;
    if (x < -260 || x > 1340) return;
    w += silhouette27(x, gy, s2, dir, t * 9 + i, { umb: UMB[ci], look: 'down' });
  });
  w += rain27(T, 1, -40, H + 40, { n: 130 });
  let s = cam(comicZoom(t, 1.07) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  s += redBox22(540, 300, 960, [[TX('s3', 'NADIE PUEDE LEERLO'), 100, c.txt]], t, pop(t, c.txt - 0.05, 0.5), { lh: 120, pad: 50, rot: -2.5 });
  return s;
};

/* ---------- 4) LA SOLUCIÓN: Rosa le habla al móvil; tarjeta «2x1 · Oferta del día»; llega a los móviles de los clientes ---------- */
const CL27 = [[860, 820, 0], [890, 1080, 2], [855, 1340, 3]];
S[4] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, l1: 0.15, l2: 1.4, mic: 0.4, cut: 2.8, card: 3.2, check: 3.7, lines: 4.2, turn: [4.7, 5.0, 5.3] });
  let s;
  if (t < c.cut) {
    // Rosa en la tienda, con el móvil junto a la boca, y el micro rojo que late
    let w = interior27(T);
    const RX = 460, RS = 4.8;
    const o = { expr: 'sparkle', talk: RL(sc, t), blink: blinkA(T, 0.2), bob: breathA(T, RS), look: [1.2, 0],
      armF: { h: [223, 114], side: -1, hand: 'phone', hs: 1.55, rot: 6 }, armB: { h: [170, 141], side: 1, hand: 'fist', hs: 1.2 } };
    w += shadowEll(RX, 1334, 22 * RS) + placeRF(RX, 1330, RS, o);
    const km = pop(t, c.mic, 0.5);
    w += at(790, 900, km, mic26(80, t));
    if (t >= c.mic) w += flash22(790, 900, t, c.mic, 200, 5);
    s = cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / c.cut), 540, 900, w);
  } else {
    const u = t - c.cut;
    let w = bg22();
    // lluvia suave a la derecha (donde están los clientes)
    w += `<g opacity="0.5">${rain27(T, 0.5, 560, 1420, { n: 60, col: '#8FA2BF' })}</g>`;
    const PX = 80, PY = 620, PW = 470, PH = 770;
    const scr = (x, y, w2, h2) => {
      let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#F7F2F1"/>`;
      q += `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.11)}" fill="${C.red}"/>`;
      q += logoBadge(x + 46, y + h2 * 0.055, 72, 0, 1, 'logoI');
      q += text(TX('marca', 'Escaparate de Tudela'), x + 88, y + h2 * 0.055 + 2, { size: fit(TX('marca', 'Escaparate de Tudela'), 30, w2 - 104), stroke: null, shadow: false, anchor: 'start' });
      // tarjeta grande «2x1 · Oferta del día»
      const kc = pop(t, c.card, 0.55);
      if (kc > 0.01) {
        const cw = w2 - 40, chh = h2 * 0.5, cx = x + 20, cy = y + h2 * 0.18;
        let cg = `<rect x="7" y="7" width="${f(cw)}" height="${f(chh)}" rx="22" fill="${INK}"/><rect width="${f(cw)}" height="${f(chh)}" rx="22" fill="#FFFFFF" ${st(0.8)}/>`;
        cg += `<rect x="18" y="18" width="${f(cw - 36)}" height="${f(chh * 0.56)}" rx="16" fill="${C.red}" ${st(0.6)}/>`;
        cg += text(TX('oferta', '2x1'), cw / 2, 18 + chh * 0.28, { size: fit('2x1', chh * 0.42, cw * 0.6), sw: SW * 1.8, sd: 6 });
        cg += text(TX('ofertaDia', 'Oferta del día'), cw / 2, chh * 0.76, { size: fit(TX('ofertaDia', 'Oferta del día'), 46, cw - 50), fill: INK, stroke: null, shadow: false });
        cg += `<rect x="${f(cw * 0.2)}" y="${f(chh * 0.86)}" width="${f(cw * 0.6)}" height="12" rx="6" fill="#E3DCDA"/>`;
        q += at(cx + cw / 2, cy + chh / 2 + (1 - kc) * 400, 1, `<g transform="translate(${f(-cw / 2)} ${f(-chh / 2)})">${cg}</g>`);
        if (t >= c.check) q += at(cx + cw - 30, cy + 20, pop(t, c.check, 0.45), check22(44));
      }
      // botón de publicar y micro pequeño
      q += at(x + w2 / 2, y + h2 * 0.8, 1, mic26(46, t));
      return q;
    };
    w += at(PX + PW / 2, PY + PH / 2, pop(u, 0, 0.45), `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, scr)}</g>`, -2);
    if (t >= c.check) w += flash22(PX + PW - 40, PY + 200, t, c.check, 160, 4);
    // líneas punteadas hacia los móviles de los clientes
    CL27.forEach(([mx, my], j) => {
      const kl = ph(t, c.lines + 0.12 * j, c.lines + 0.12 * j + 0.4);
      if (kl <= 0) return;
      const x0 = PX + PW - 10, y0 = PY + 300 + j * 150, tx2 = mx - 40, ty2 = my - 200;
      w += `<path d="M${x0} ${y0} Q${f((x0 + tx2) / 2)} ${f(Math.min(y0, ty2) - 100)} ${tx2} ${ty2}" fill="none" stroke="${C.red}" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 24" stroke-dashoffset="${f(-T * 90)}" opacity="${f(kl)}"/>`;
    });
    // clientes bajo el paraguas: miran al suelo hasta que les llega y se giran a su móvil
    CL27.forEach(([mx, my, ci], j) => {
      const tt = c.turn[j], got = t >= tt, sh = got ? 10 * damp(t - tt, 30, 7) : 0;
      w += silhouette27(mx + sh, my, 0.82, -1, undefined, { umb: UMB[ci], look: got ? 'phone' : 'down', phone: true, lit: got ? ph(t, tt, tt + 0.2) : 0 });
      if (got) w += at(mx - 70, my - 270, pop(t, tt, 0.4), notifBadge22(26));
    });
    s = cam(comicZoom(u, 1.06) * lerp(1, 1.025, u / (sc.duration - c.cut)), 540, 950, w);
  }
  // logo pequeño arriba (va solo: logo con letras) y el texto
  s += logoBadge(540, 250, 140, 0, pop(t, c.logo, 0.5), 'logoR');
  s += redBox22(540, 470, 1010, [[TX('s4a', 'PUBLÍCALA EN UN MINUTO…'), 78, c.l1], [TX('s4b', '¡CON LA VOZ!'), 92, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5), { lh: 96, pad: 44, rot: -1.5 });
  return s;
};

/* ---------- 5) LLUEVA O NO LLUEVA: los clientes entran sacudiendo los paraguas; Rosa los recibe ---------- */
S[5] = (t, T, sc) => {
  const c = cues(sc, { txt: 0.25, txt2: 0.6, in: [0.1, 0.9, 1.7] });
  let w = interior27(T, { wx: 90, wy: 620, ww: 360, wh: 460, noShelf: true });
  // puerta abierta a la derecha con la lluvia fuera
  const cid = 'dr' + (uid++);
  w += `<clipPath id="${cid}"><rect x="700" y="640" width="300" height="690"/></clipPath><g clip-path="url(#${cid})"><rect x="700" y="640" width="300" height="690" fill="${K27.rain}"/>${rain27(T, 0.8, 600, 1400, { n: 60 })}</g>`;
  w += `<rect x="700" y="640" width="300" height="690" fill="none" stroke="${K27.wood}" stroke-width="22"/><rect x="689" y="629" width="322" height="712" fill="none" ${st(1)}/>`;
  // estantería tapada por la puerta: la quitamos dibujando pared
  // Rosa con los brazos abiertos
  const RX = 330, RS = 4.2;
  const o = { expr: 'joy', talk: RL(sc, t), bob: breathA(T, RS), head: 4 * Math.sin(T * 2),
    armF: { h: [232, 92 + 4 * Math.sin(t * 6)], side: -1, hand: 'open', hs: 1.4, hrot: 40 }, armB: { h: [148, 92 + 4 * Math.sin(t * 6 + 1)], side: 1, hand: 'open', hs: 1.4, hrot: -40 } };
  w += shadowEll(RX, 1334, 22 * RS) + placeRF(RX, 1330, RS, o);
  // clientes que entran (siluetas cálidas) sacudiendo el paraguas cerrado
  const COLS = [['#6C5B7B', '#574A63'], ['#355C7D', '#2A4A66'], ['#8C5E58', '#734C47']];
  c.in.forEach((t0, i) => {
    if (t < t0) return;
    const u = t - t0, k = easeOut(clamp(u / 1.1)), x = lerp(1150, [620, 820, 980][i], k), gy = 1350 + 35 * i;
    const walking = u < 1.1, shake = u > 0.9 ? 25 * Math.sin(u * 28) * Math.exp(-(u - 0.9) * 1.5) : 0;
    w += silhouette27(x, gy, 1.5, -1, walking ? u * 10 : undefined, { closed: true, shake, umb: UMB[[1, 2, 4][i]], col: COLS[i][0], colS: COLS[i][1], look: 'front' });
    if (u > 0.9 && u < 2.4) for (let d = 0; d < 7; d++) { const a = (-160 + d * 25) * PI / 180, r = 60 + 160 * ((u * 1.6 + d * 0.13) % 1); w += `<ellipse cx="${f(x - 40 + Math.cos(a) * r)}" cy="${f(gy - 180 + Math.sin(a) * r * 0.7)}" rx="7" ry="10" fill="#9FC7E8" ${st(0.4)}/>`; }
  });
  let s = cam(comicZoom(t, 1.07) * lerp(1, 1.03, t / sc.duration), 540, 950, w);
  s += redBox22(540, 360, 1000, [[TX('s5a', 'LLUEVA O'), 130, c.txt], [TX('s5b', 'NO LLUEVA'), 150, c.txt2, K.yel]], t, pop(t, c.txt - 0.1, 0.5), { lh: 160, pad: 50, rot: -2 });
  return s;
};

/* ---------- 6) LA OFERTA: «PRUÉBALO GRATIS HASTA EL 31 DE ENERO» ---------- */
S[6] = (t, T, sc) => {
  const c = cues(sc, { sign: 0.05, l: [0.15, 0.35, 0.6], flash: 0.35 });
  let s = bg22() + `<g opacity="0.5">${rays(540, 800, 18, t * 8, '#F8D9D3')}</g>`;
  const k = pop(t, c.sign, 0.55);
  const g = redSign26(940, [[TX('s6a', 'PRUÉBALO'), 120, c.l[0]], [TX('s6b', 'GRATIS'), 230, c.l[1]], [TX('s6c', 'HASTA EL 31 DE ENERO'), 84, c.l[2]]], t);
  s += at(540, 790 + 8 * Math.sin(t * 3), k * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), g, lerp(-8, -2.5, clamp(k)));
  s += flash22(540, 760, t, c.flash, 520, 8) + stars26(540, 760, t, c.flash, 46, 1);
  s += sparkSet26(t, c.flash, [[120, 330, 40], [960, 300, 34], [100, 1250, 30], [980, 1240, 36]]);
  return cam(comicZoom(t, 1.08), 540, 800, s) + whiteFlash26(t, c.flash, 0.22, 0.6);
};

/* ---------- 7) CTA: «¿TIENES UN COMERCIO?» + enlace en la descripción; luego SOLO «Comenta / ALTA» en grande ---------- */
S[7] = (t, T, sc) => {
  const c = cues(sc, { q: 0.05, link: 0.6, comenta: 3.4 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 800, 18, t * 7, K.dred);
  const big = !sc.tiktok && t >= c.comenta;
  if (!big) {
    const kq = pop(t, c.q, 0.55);
    s += at(540, 560, kq * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), `${box22(980, 300, '#FFFFFF', { r: 40, sd: 16, sw: 1.3 })}` +
      text(TX('s7a', '¿TIENES'), 0, -62, { size: 112, fill: C.red, sw: SW * 2, sd: 7 }) + text(TX('s7b', 'UN COMERCIO?'), 0, 62, { size: fit(TX('s7b', 'UN COMERCIO?'), 122, 900), fill: C.red, sw: SW * 2, sd: 7 }), lerp(-6, -2, clamp(kq)));
    // enlace al formulario en la descripción (con flecha hacia abajo)
    const kl = pop(t, c.link, 0.5), l1 = TX('s7c', 'Enlace al formulario'), l2 = TX('s7d', 'en la descripción');
    if (kl > 0.01) {
      s += at(540, 930, kl, `${box22(900, 230, K.yel, { r: 40, sd: 12, sw: 1.1 })}` + text(l1, 0, -44, { size: fit(l1, 76, 820), fill: INK, stroke: null, shadow: false }) + text(l2, 0, 48, { size: fit(l2, 76, 820), fill: INK, stroke: null, shadow: false }), 2);
      s += arrow26(540, 1170, 150, kl, t);
    }
    s += whiteFlash26(t, c.q, 0.22, 0.5) + sparkSet26(t, c.q + 0.3, [[120, 330, 36], [960, 310, 30], [110, 1250, 26], [970, 1240, 30]]);
    if (t >= c.link) s += flash22(540, 930, t, c.link, 420, 0);
    return cam(comicZoom(t, 1.07), 540, 800, s);
  }
  // «Comenta» y debajo «ALTA» aún más grande (franja roja con letras amarillas); nada más en pantalla
  const u = t - c.comenta;
  s += at(540, 560, pop(u, 0, 0.5), text(TX('comenta', 'Comenta'), 0, 0, { size: 170, sw: SW * 2.6, sd: 10 }), -3);
  const kb = pop(u, 0.15, 0.55), pulse = 1 + 0.03 * Math.sin(u * 2 * PI * 1.2), kw = TX('alta', 'ALTA');
  s += at(540, 880, kb * pulse, `<rect x="-470" y="-170" width="960" height="360" rx="40" fill="${INK}"/><rect x="-490" y="-190" width="960" height="360" rx="40" fill="${C.red}" stroke="#FFFFFF" stroke-width="16"/>` +
    `<rect x="-490" y="-190" width="960" height="360" rx="40" fill="none" ${st(1.3)}/>` + text(kw, -10, -8, { size: fit(kw, 290, 860), fill: K.yel, sw: SW * 3, sd: 12 }), 2);
  s += flash22(540, 880, u, 0.15, 560, 8) + stars26(540, 860, u, 0.2, 40, 1, 1380) + whiteFlash26(u, 0, 0.2, 0.5);
  return cam(comicZoom(u, 1.08), 540, 800, s);
};

/* ---------- 8) CIERRE: pantalla roja, logo (icono, porque el nombre va escrito), nombre, lema y web ---------- */
S[8] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, t1: 0.35, t2: 0.6, url: 0.85 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 620, 16, t * 8, K.dred);
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1), kl = pop(t, c.logo, 0.5);
  s += at(540, 600 + 6 * Math.sin(t * 3), kl * pulse, `<rect x="-216" y="-216" width="460" height="460" rx="72" fill="${INK}"/><rect x="-230" y="-230" width="460" height="460" rx="72" fill="#FFFFFF" ${st(1.4)}/>` + logoBadge(0, 6, 390, 0, 1, 'logoI'), lerp(-10, 0, clamp(kl)));
  const t1 = TX('marca', 'Escaparate de Tudela'), t2 = TX('lema', 'Tus ofertas, donde ellos miran');
  s += at(540, 960, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 100, 980), sw: SW * 2.2, sd: 9 }), -2);
  const k2 = pop(t, c.t2, 0.5);
  if (k2 > 0.01) {
    const sz = fit(t2, 56, 880), tw = measure(t2, sz) + 90;
    s += at(540, 1095, k2, `<rect x="${f(-tw / 2 + 10)}" y="-46" width="${f(tw)}" height="100" rx="50" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-56" width="${f(tw)}" height="100" rx="50" fill="${K.yel}" ${st(1)}/>` +
      text(t2, 0, -4, { size: sz, fill: INK, stroke: null, shadow: false }), 2);
  }
  s += pill22(TX('web', 'escaparatetudela.es'), 540, 1240, pop(t, c.url, 0.5), { size: 56, col: INK });
  s += sparkSet26(t, c.t1, [[150, 900, 30], [930, 890, 26], [170, 1230, 18], [910, 1240, 20]]);
  return s;
};
