/* Vídeo 21 — «Publicar con la voz» (para comercios). Escenas sobre lib.js + series.js + v04…v18.js
   (piezas de la serie: portalPhone, redSign17, window17, strip15, whoPill, bigT, arrowDown17, chatIcon17, logoBadge…)
   y María (src/maria.js, tal cual, con los brazos de v15.js). Piezas nuevas: manos enharinadas amasando, masa,
   móvil sobre el mostrador con notificación, viñetas (harina, caja registradora, cola de siluetas, teclado con cruz),
   micrófono, botón «Publicar con mi voz», onda de voz, globo que se escribe, formulario que se rellena solo con
   checks, foto genérica de escaparate, vista previa de la oferta con galería, sello, pantalla de inicio con apps
   genéricas, chat genérico con teclado. Todo se calcula a partir de (t local de la escena, T global). Duraciones,
   cues, planos, tramos de boca y textos se leen de config21.json. Franja de subtítulos (y ≥ 1400) libre; margen
   superior hasta y=192 (10 %). Cortes secos entre escenas y planos; textos con rebote. Sin audio (segunda pasada). */
'use strict';

const S = {};
const cues = (sc, def) => Object.assign({}, def, sc.cues || {});
const seg = (t, a, b) => clamp((t - a) / (b - a));
const TX = (key, def) => (CFG && CFG.textos && CFG.textos[key] !== undefined) ? CFG.textos[key] : def;
const comicZoom = (u, from = 1.12) => lerp(from, 1, easeOut(u / 0.22));
const bumpZ = (t, times, a = 0.03) => 1 + times.reduce((m, t0) => m + (t >= t0 ? a * Math.max(0, damp(t - t0, 14, 6)) : 0), 0);
const shakeAt = (t, t0, amp = 24) => t >= t0 ? amp * damp(t - t0, 50, 7) : 0;
const talkOf = sc => Array.isArray(sc.talk) ? sc.talk : ((sc.talk && sc.talk.maria) || []);
const st21 = (v = 1) => `stroke="${INK}" stroke-width="${f(SW * v)}" stroke-linejoin="round"`;
const typed = (str, n) => Array.from(str).slice(0, Math.max(0, n)).join('');
const len = str => Array.from(str).length;
function shotOf(sc, t) {
  const e = Object.entries(sc.shots || {});
  for (let i = e.length - 1; i >= 0; i--) if (t >= e[i][1][0]) return [e[i][0], t - e[i][1][0]];
  return [e.length ? e[0][0] : '', t];
}
// María colocada por la cintura (local 142) en waistY
const mariaW = (x, waistY, sc, o) => placeMaria(x, mWaist(waistY, sc), sc, o);

const K21 = {
  ok: '#2E9E4F', hl: '#FFE45C', grey: '#6B6262', line: '#E3DCDA', old: '#4E4646', field: '#FFFFFF',
  dough: '#F8E7C6', doughS: '#EBCF9C', flour: '#FFFFFF', sil: '#5B5050', silL: '#7A6E6E',
  reg: '#5C7C99', regS: '#47627A', regD: '#2F4357', key: '#F4F1EF', cheese: '#FFE3A1', cheeseS: '#F2C66B', crust: '#C98A4B',
  wa: '#25A35A', waD: '#1C7E45', waBg: '#EFE7DD', waMe: '#DCF8C6', photoBg: '#FFF1C9'
};

/* ===================== FONDO: pared crema con semitono y ventana con cielo ===================== */
// semitono: puntos #F2B5AD de radio 1,4 en una rejilla de 10 px (base 380 px -> x 1080/380)
function wall21(T, o = {}) {
  const id = 'ht' + (uid++), cell = 10 * W / 380, r = 1.4 * W / 380;
  let s = `<defs><pattern id="${id}" width="${f(cell)}" height="${f(cell)}" patternUnits="userSpaceOnUse"><circle cx="${f(cell / 2)}" cy="${f(cell / 2)}" r="${f(r)}" fill="${DOT}"/></pattern></defs>`;
  s += `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="${C.cream}"/><rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="url(#${id})"/>`;
  if (o.win) s += window17(o.win[0], o.win[1], o.win[2], o.win[3], T);
  if (o.counter) {
    const y = o.counter;
    s += `<rect x="-400" y="${y}" width="${W + 800}" height="${H}" fill="${C.wood}" ${st21()}/><rect x="-400" y="${y}" width="${W + 800}" height="34" fill="${C.woodS}" ${st21(0.8)}/>`;
  }
  return s;
}
// destello: rayos blancos + chispas alrededor de (x,y)
function flash21(x, y, t, t0, r = 260, n = 5) {
  if (t < t0) return '';
  const u = t - t0;
  let s = '';
  if (u < 0.45) s += `<g opacity="${f(0.85 * (1 - u / 0.45))}">${at(x, y, lerp(0.4, 1.2, easeOut(u / 0.45)), `<path d="${starPath(r, r * 0.25, 12)}" fill="#FFFFFF"/>`, u * 40)}</g>`;
  for (let i = 0; i < n; i++) {
    const a = i / n * 2 * PI + 0.6, rr = r * (0.75 + 0.2 * (i % 2));
    s += sparkle(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8, 22 + 10 * (i % 3), pop(t, t0 + 0.04 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? C.yel : '#FFFFFF');
  }
  return s;
}

/* ===================== MICRÓFONO, BOTÓN Y ONDA DE VOZ ===================== */
// micrófono centrado en (x,y); r = medio alto aproximado
function mic21(x, y, r, col = '#FFFFFF', o = {}) {
  const sw = o.sw || 0.8, bw = r * 0.66, top = -r, bh = r * 1.12;
  const ink = (d, wd) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(wd + SW * sw * 2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${f(wd)}" stroke-linecap="round"/>`;
  const hold = `M${f(-r * 0.56)} ${f(-r * 0.18)} Q${f(-r * 0.56)} ${f(r * 0.48)} 0 ${f(r * 0.48)} Q${f(r * 0.56)} ${f(r * 0.48)} ${f(r * 0.56)} ${f(-r * 0.18)}`;
  let g = ink(hold, r * 0.13) + ink(`M0 ${f(r * 0.5)} V${f(r * 0.8)} M${f(-r * 0.34)} ${f(r * 0.84)} H${f(r * 0.34)}`, r * 0.13);
  g += `<rect x="${f(-bw / 2)}" y="${f(top)}" width="${f(bw)}" height="${f(bh)}" rx="${f(bw / 2)}" fill="${col}" ${st21(sw)}/>`;
  [0.28, 0.46, 0.64].forEach(q => { g += `<line x1="${f(-bw * 0.22)}" y1="${f(top + bh * q)}" x2="${f(bw * 0.22)}" y2="${f(top + bh * q)}" stroke="${o.grill || C.red}" stroke-width="${f(Math.max(2, r * 0.06))}" stroke-linecap="round" opacity="0.8"/>`; });
  return `<g transform="translate(${f(x)} ${f(y)})">${g}</g>`;
}
// onda de voz: barras redondeadas centradas en (cx,cy); amp 0..1
function wave21(cx, cy, wd, ht, t, amp, o = {}) {
  if (amp <= 0.01) return '';
  const n = o.n || 15, gap = wd / n, bw = gap * 0.56, col = o.col || C.red;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = cx - wd / 2 + gap * (i + 0.5), env = Math.sin(PI * (i + 0.5) / n);
    const v = 0.22 + 0.78 * Math.abs(Math.sin(t * (5.3 + (i % 4) * 1.3) + i * 1.9) * Math.sin(t * 2.1 + i * 0.7 + 1));
    const h = Math.max(bw, ht * amp * env * v);
    s += `<rect x="${f(x - bw / 2)}" y="${f(cy - h / 2)}" width="${f(bw)}" height="${f(h)}" rx="${f(bw / 2)}" fill="${col}" ${st21(o.sw || 0.6)}/>`;
  }
  return s;
}
// anillos que salen del botón mientras graba
function rings21(x, y, r0, t, on, col = C.red) {
  if (on <= 0.01) return '';
  let s = '';
  for (let i = 0; i < 3; i++) {
    const q = (t * 0.9 + i / 3) % 1;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r0 * (1 + 0.7 * q))}" fill="none" stroke="${col}" stroke-width="${f(10 * (1 - q) + 2)}" opacity="${f(on * 0.55 * (1 - q))}"/>`;
  }
  return s;
}
// botón redondo del micrófono (centro 0,0)
function micButton21(r, o = {}) {
  let g = `<circle cx="${f(r * 0.07)}" cy="${f(r * 0.07)}" r="${r}" fill="${INK}"/><circle r="${r}" fill="${o.fill || C.red}" ${st21(1.1)}/>`;
  g += `<circle r="${f(r - 16)}" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.5)}" opacity="0.5"/>`;
  g += mic21(0, -r * 0.06, r * 0.52, '#FFFFFF');
  return g;
}
// check verde en círculo (centro 0,0)
function check21(r) {
  return `<circle cx="${f(r * 0.1)}" cy="${f(r * 0.1)}" r="${r}" fill="${INK}"/><circle r="${r}" fill="${K21.ok}" ${st21(Math.min(1, r / 40))}/>` +
    `<path d="M${f(-r * 0.45)} ${f(r * 0.02)} L${f(-r * 0.12)} ${f(r * 0.36)} L${f(r * 0.5)} ${f(-r * 0.34)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.26)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// tachado rojo que se dibuja con k (0..1)
function strike21(x1, y1, x2, y2, k, wd = 10) {
  if (k <= 0) return '';
  const xe = lerp(x1, x2, clamp(k)), ye = lerp(y1, y2, clamp(k));
  return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(xe)}" y2="${f(ye)}" stroke="${INK}" stroke-width="${f(wd + SW * 1.2)}" stroke-linecap="round"/>` +
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(xe)}" y2="${f(ye)}" stroke="${C.red}" stroke-width="${f(wd)}" stroke-linecap="round"/>`;
}

/* ===================== MANOS Y DEDO ===================== */
const SKIN = MG.skin, SKIN_S = MG.skinS;
// mano con el índice estirado (la yema en 0,0, apuntando hacia arriba; antebrazo hacia abajo)
function fingerLocal(sleeve = C.navy) {
  let g = '';
  g += `<path d="M30 250 L80 1300" stroke="${INK}" stroke-width="${f(190 + SW * 2)}" stroke-linecap="round"/><path d="M30 250 L80 1300" stroke="${SKIN}" stroke-width="190" stroke-linecap="round"/>`;
  g += `<path d="M-70 560 L130 540 L170 1400 L-40 1420Z" fill="${sleeve}" ${st21(1.1)}/>`;
  // puño (dedos doblados)
  g += `<rect x="-78" y="150" width="190" height="170" rx="62" fill="${SKIN}" ${st21(1.1)}/>`;
  [175, 222, 268].forEach(y => { g += `<path d="M48 ${y} H104" stroke="${INK}" stroke-width="${f(SW * 0.8)}" stroke-linecap="round"/>`; });
  // pulgar
  g += `<path d="M-70 250 Q-120 200 -86 150" stroke="${INK}" stroke-width="${f(64 + SW * 2)}" stroke-linecap="round" fill="none"/><path d="M-70 250 Q-120 200 -86 150" stroke="${SKIN}" stroke-width="64" stroke-linecap="round" fill="none"/>`;
  // índice
  g += `<rect x="-34" y="-6" width="72" height="220" rx="36" fill="${SKIN}" ${st21(1.1)}/>`;
  g += `<path d="M-14 22 Q2 10 18 22" stroke="#FFFFFF" stroke-width="${f(SW * 0.7)}" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  g += `<path d="M-18 120 H22" stroke="${SKIN_S}" stroke-width="${f(SW * 0.8)}" stroke-linecap="round"/>`;
  return g;
}
// dedo en el mundo: yema en (x,y), giro rot (grados; negativo = viene desde abajo a la derecha), press 0..1 (aprieta)
function finger21(x, y, rot, press = 0, sc = 1) {
  return at(x, y + 10 * press, sc * (1 - 0.05 * press), fingerLocal(), rot);
}
// trayectoria del dedo: entra desde abajo, toca en tTap(s), se va después de tOut
function fingerPath21(t, t0, taps, tOut, tip, rot = -24) {
  if (t < t0 || t > tOut + 0.6) return '';
  const inU = easeOut(seg(t, t0, t0 + 0.4)), outU = easeInOut(seg(t, tOut, tOut + 0.5));
  let lift = 60;
  taps.forEach(tp => { const d = t - tp; if (d > -0.18 && d < 0.18) lift = Math.min(lift, 60 * Math.abs(d) / 0.18); });
  const hold = taps.length && t > taps[taps.length - 1] && t < tOut ? clamp(1 - (t - taps[taps.length - 1]) / 0.18) : 0;
  const press = taps.reduce((m, tp) => Math.max(m, 1 - Math.abs(t - tp) / 0.12), 0);
  const off = (1 - inU + outU) * 900;
  const ang = rot * PI / 180;
  const x = tip[0] - Math.sin(ang) * (lift - hold * 0) + (-Math.sin(ang)) * off;
  const y = tip[1] + Math.cos(ang) * lift + Math.cos(ang) * off;
  return finger21(x, y, rot, clamp(press));
}
// mano enharinada amasando, vista desde delante: palma sobre la masa, dedos hacia arriba, antebrazo hacia abajo
function kneadHand(x, y, rot, flip, T, seed) {
  const sx = flip ? -1 : 1;
  let g = '';
  g += `<path d="M0 60 L${-60 * sx} 900" stroke="${INK}" stroke-width="${f(150 + SW * 2)}" stroke-linecap="round"/><path d="M0 60 L${-60 * sx} 900" stroke="${SKIN}" stroke-width="150" stroke-linecap="round"/>`;
  // manga remangada
  g += `<path d="M${-130 * sx} 430 L${60 * sx} 410 L${30 * sx} 520 L${-150 * sx} 540Z" fill="#FFFFFF" ${st21(1)}/>`;
  // dedos
  [[-52, -86, 82], [-18, -104, 98], [18, -102, 94], [50, -82, 78]].forEach(([dx, dy, l]) => {
    g += `<rect x="${f(dx * sx - 19)}" y="${f(dy)}" width="38" height="${f(l + 40)}" rx="19" fill="${SKIN}" ${st21(0.9)}/>`;
  });
  // palma
  g += `<ellipse cx="0" cy="20" rx="88" ry="72" fill="${SKIN}" ${st21(1)}/>`;
  // pulgar
  g += `<path d="M${-70 * sx} 30 Q${-118 * sx} 0 ${-112 * sx} -40" stroke="${INK}" stroke-width="${f(44 + SW * 2)}" stroke-linecap="round" fill="none"/><path d="M${-70 * sx} 30 Q${-118 * sx} 0 ${-112 * sx} -40" stroke="${SKIN}" stroke-width="44" stroke-linecap="round" fill="none"/>`;
  // harina
  [[-30, -60, 18], [24, -70, 14], [-50, 20, 22], [30, 40, 26], [0, -10, 16], [55, -20, 12], [-60, 140, 30], [10, 220, 24], [-20, 330, 20]].forEach(([a, b, r], i) => {
    g += `<circle cx="${f(a * sx)}" cy="${b}" r="${r}" fill="#FFFFFF" opacity="${f(0.75 + 0.2 * hash(seed + i))}"/>`;
  });
  return at(x, y, 1, g, rot);
}
// masa sobre el mostrador; sq = aplastamiento (0..1)
function dough21(x, y, rx, sq = 0) {
  const ry = rx * (0.42 - 0.08 * sq), w = rx * (1 + 0.1 * sq);
  let g = `<ellipse cx="${f(x + 10)}" cy="${f(y + 14)}" rx="${f(w)}" ry="${f(ry)}" fill="${INK}" opacity="0.25"/>`;
  g += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(ry)}" fill="${K21.dough}" ${st21(1)}/>`;
  g += `<path d="M${f(x - w * 0.7)} ${f(y + ry * 0.35)} Q${f(x)} ${f(y + ry * 0.95)} ${f(x + w * 0.7)} ${f(y + ry * 0.35)}" fill="none" stroke="${K21.doughS}" stroke-width="${f(SW * 1.4)}" stroke-linecap="round"/>`;
  g += `<ellipse cx="${f(x - w * 0.3)}" cy="${f(y - ry * 0.4)}" rx="${f(w * 0.22)}" ry="${f(ry * 0.18)}" fill="#FFFFFF" opacity="0.6"/>`;
  return g;
}
// manos amasando (grupo centrado en la masa x,y)
function kneading21(x, y, T, o = {}) {
  const p = T * 2 * PI * 1.25, a = Math.sin(p), b = Math.sin(p + PI);
  let g = '';
  // harina en el mostrador
  for (let i = 0; i < 26; i++) {
    const hx = x + (hash(i * 3.1) - 0.5) * 640, hy = y + 10 + (hash(i * 7.7) - 0.3) * 150;
    g += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(4 + 9 * hash(i * 1.3))}" fill="#FFFFFF" opacity="0.85"/>`;
  }
  g += dough21(x, y, 230, 0.5 + 0.5 * Math.sin(2 * p));
  g += at(x - 150, y - 40 + 22 * a, 0.78, kneadHand(0, 0, 38 + 4 * a, false, T, 1));
  g += at(x + 150, y - 40 + 22 * b, 0.78, kneadHand(0, 0, -38 - 4 * b, true, T, 2));
  // nubecitas de harina
  for (let i = 0; i < 6; i++) {
    const q = (T * 0.8 + i / 6) % 1, side = i % 2 ? 1 : -1;
    g += `<circle cx="${f(x + side * (170 + 60 * q))}" cy="${f(y - 120 - 140 * q)}" r="${f(10 + 12 * q)}" fill="#FFFFFF" opacity="${f(0.8 * (1 - q))}" ${st21(0.3)}/>`;
  }
  return g;
}

/* ===================== MÓVILES ===================== */
// móvil pequeño (centro 0,0) tumbado en el mostrador, pantalla encendida con notificación «!» que parpadea
function counterPhone21(t) {
  const wd = 250, ht = 440;
  let g = `<rect x="${-wd / 2 + 14}" y="${-ht / 2 + 14}" width="${wd}" height="${ht}" rx="36" fill="${INK}" opacity="0.35"/>`;
  g += `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="36" fill="${INK}" ${st21()}/>`;
  g += `<rect x="${-wd / 2 + 14}" y="${-ht / 2 + 18}" width="${wd - 28}" height="${ht - 36}" rx="22" fill="${C.cream}"/>`;
  g += `<rect x="${-wd / 2 + 14}" y="${-ht / 2 + 18}" width="${wd - 28}" height="66" fill="${C.red}"/><circle cx="${-wd / 2 + 48}" cy="${-ht / 2 + 51}" r="18" fill="#FFFFFF" ${st21(0.4)}/>` + logoI13(-wd / 2 + 48, -ht / 2 + 52, 32);
  g += `<rect x="${-wd / 2 + 76}" y="${-ht / 2 + 42}" width="120" height="16" rx="8" fill="#FFFFFF" opacity="0.85"/>`;
  // tarjeta de notificación
  g += `<rect x="${-wd / 2 + 28}" y="-90" width="${wd - 56}" height="150" rx="18" fill="#FFFFFF" ${st21(0.6)}/>`;
  g += `<rect x="${-wd / 2 + 44}" y="-72" width="70" height="70" rx="12" fill="${K21.photoBg}" ${st21(0.4)}/>`;
  g += `<rect x="${-wd / 2 + 126}" y="-66" width="70" height="14" rx="7" fill="${INK}" opacity="0.55"/><rect x="${-wd / 2 + 126}" y="-40" width="50" height="12" rx="6" fill="${INK}" opacity="0.35"/>`;
  g += `<rect x="${-wd / 2 + 44}" y="16" width="${wd - 88}" height="26" rx="13" fill="${C.red}"/>`;
  g += `<rect x="${-wd / 2 + 28}" y="86" width="${wd - 56}" height="22" rx="11" fill="${K21.line}"/><rect x="${-wd / 2 + 28}" y="122" width="${wd - 110}" height="22" rx="11" fill="${K21.line}"/>`;
  // «!» que parpadea
  const on = Math.floor(t * 4) % 2 === 0, k = on ? 1 + 0.15 * Math.max(0, Math.sin(t * 25)) : 0.82;
  g += at(wd / 2 - 18, -ht / 2 + 18, k, `<circle cx="6" cy="6" r="46" fill="${INK}"/><circle r="46" fill="${on ? C.red : C.dred}" ${st21(0.9)}/>` + text('!', 0, 4, { size: 70, font: 'G', sw: SW * 1, sd: 3 }));
  return g;
}
// marco de móvil sin franja roja (pantalla de inicio): body(sx, sy, sw, sh)
function bareP21(X, Y, PW, PH, body) {
  const R = 70, b = 22, sx = X + b, sy = Y + b, sw_ = PW - 2 * b, sh = PH - 2 * b;
  const id = 'bp' + (uid++);
  let g = `<rect x="${X + 18}" y="${Y + 18}" width="${PW}" height="${PH}" rx="${R}" fill="${INK}"/>`;
  g += `<rect x="${X}" y="${Y}" width="${PW}" height="${PH}" rx="${R}" fill="${INK}" ${st21()}/>`;
  g += `<clipPath id="${id}"><rect x="${sx}" y="${sy}" width="${sw_}" height="${sh}" rx="${R - b}"/></clipPath>`;
  g += `<g clip-path="url(#${id})">${body(sx, sy, sw_, sh)}</g>`;
  g += `<rect x="${sx}" y="${sy}" width="${sw_}" height="${sh}" rx="${R - b}" fill="none" ${st21(0.8)}/>`;
  g += `<rect x="${X + PW / 2 - 60}" y="${Y + 7}" width="120" height="10" rx="5" fill="#3A3434"/>`;
  return g;
}

/* ===================== VIÑETAS (escena 1) ===================== */
// viñeta de cómic: marco blanco con sombra dura; inner(x0,y0,w,h) se recorta dentro
function panel21(x, y, wd, ht, k, inner, rot = 0, bg = '#FFFFFF') {
  if (k <= 0.01) return '';
  const id = 'pn' + (uid++);
  let g = `<rect x="${-wd / 2 + 16}" y="${-ht / 2 + 16}" width="${wd}" height="${ht}" rx="14" fill="${INK}"/>`;
  g += `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="14" fill="${bg}"/>`;
  g += `<clipPath id="${id}"><rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="14"/></clipPath>`;
  g += `<g clip-path="url(#${id})">${inner(-wd / 2, -ht / 2, wd, ht)}</g>`;
  g += `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="14" fill="none" ${st21(1.2)}/>`;
  return at(x + wd / 2, y + ht / 2, k, g, rot);
}
// caja registradora (centro inferior 0,0); open = cajón abierto 0..1
function register21(t, open) {
  let g = '';
  const dr = 70 * open;
  g += `<rect x="-200" y="${-100 + dr}" width="400" height="90" rx="10" fill="${K21.regS}" ${st21(0.9)}/>`;
  g += `<rect x="-60" y="${-70 + dr}" width="120" height="16" rx="8" fill="${K21.regD}"/>`;
  if (open > 0.05) for (let i = 0; i < 4; i++) g += `<rect x="${-170 + i * 88}" y="${-104 + dr * 0.4}" width="70" height="${f(30 * open)}" rx="6" fill="${i % 2 ? '#7FBF7F' : '#F2C12E'}" ${st21(0.4)}/>`;
  g += `<path d="M-210 -100 L-170 -330 H170 L210 -100Z" fill="${K21.reg}" ${st21(1)}/>`;
  // teclas
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) g += `<rect x="${-130 + c * 66 - r * 8}" y="${-300 + r * 62}" width="50" height="42" rx="8" fill="${c === 3 ? C.red : K21.key}" ${st21(0.5)}/>`;
  // pantalla con importe
  g += `<rect x="-20" y="-450" width="40" height="130" fill="${K21.regS}" ${st21(0.7)}/>`;
  g += `<rect x="-140" y="-520" width="280" height="110" rx="14" fill="${K21.regD}" ${st21(0.9)}/>`;
  g += `<rect x="-118" y="-500" width="236" height="70" rx="8" fill="#9EE0A8"/>`;
  g += text(['12,00', '7,50', '3,20'][Math.floor(t * 2.2) % 3], 0, -464, { size: 58, font: 'G', fill: K21.regD, stroke: null, shadow: false, ls: 3 });
  return g;
}
// silueta de cliente (sin cara): pies en (x, base), alto h
function silhouette21(x, base, h, col, bob = 0) {
  const hr = h * 0.13, bw = h * 0.36;
  let g = `<path d="M${f(x - bw / 2)} ${f(base)} V${f(base - h * 0.5 + bob)} Q${f(x - bw / 2)} ${f(base - h * 0.72 + bob)} ${f(x)} ${f(base - h * 0.72 + bob)} Q${f(x + bw / 2)} ${f(base - h * 0.72 + bob)} ${f(x + bw / 2)} ${f(base - h * 0.5 + bob)} V${f(base)}Z" fill="${col}" ${st21(0.8)}/>`;
  g += `<circle cx="${f(x)}" cy="${f(base - h * 0.72 - hr * 1.1 + bob)}" r="${f(hr)}" fill="${col}" ${st21(0.8)}/>`;
  return g;
}
// teclado de móvil (dentro de x0..x0+wd, y0..y0+ht)
function keyboard21(x0, y0, wd, ht, t, o = {}) {
  let g = `<rect x="${x0}" y="${y0}" width="${wd}" height="${ht}" fill="${o.bg || '#D9D4D2'}"/>`;
  const rows = [10, 9, 7], kh = (ht - 5 * 14) / 4, kwd = (wd - 11 * 8) / 10;
  rows.forEach((n, r) => {
    const rw = n * kwd + (n - 1) * 8, xs = x0 + (wd - rw) / 2;
    for (let i = 0; i < n; i++) {
      const lit = o.typing && Math.floor(t * 7 + i * 3 + r * 5) % 13 === 0;
      g += `<rect x="${f(xs + i * (kwd + 8))}" y="${f(y0 + 14 + r * (kh + 14))}" width="${f(kwd)}" height="${f(kh)}" rx="${f(kwd * 0.18)}" fill="${lit ? '#BDB6B4' : '#FFFFFF'}" ${st21(0.35)}/>`;
    }
  });
  g += `<rect x="${f(x0 + wd * 0.25)}" y="${f(y0 + 14 + 3 * (kh + 14))}" width="${f(wd * 0.5)}" height="${f(kh)}" rx="${f(kwd * 0.18)}" fill="#FFFFFF" ${st21(0.35)}/>`;
  return g;
}
// cruz roja grande (centro 0,0)
function cross21(r) {
  const d = `M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`;
  return `<path d="${d}" transform="translate(10 10)" stroke="${INK}" stroke-width="${f(r * 0.42 + SW * 2)}" stroke-linecap="round"/>` +
    `<path d="${d}" stroke="${INK}" stroke-width="${f(r * 0.42 + SW * 2)}" stroke-linecap="round"/><path d="${d}" stroke="${C.red}" stroke-width="${f(r * 0.42)}" stroke-linecap="round"/>`;
}

/* ===================== FOTOS ===================== */
// foto genérica de escaparate (rellena x,y,wd,ht)
function shopPhoto21(x, y, wd, ht, T = 0) {
  const id = 'sp' + (uid++), k = wd / 300;
  let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${C.sky}"/>`;
  g += cloud(x + wd * 0.2, y + ht * 0.12, 0.28 * k) + cloud(x + wd * 0.85, y + ht * 0.2, 0.2 * k);
  const fx = x + wd * 0.06, fw = wd * 0.88, fy = y + ht * 0.2;
  g += `<rect x="${f(fx)}" y="${f(fy)}" width="${f(fw)}" height="${f(ht)}" fill="#F7DCC0" ${st21(0.5)}/>`;
  // rótulo sin nombre (icono de tarta)
  g += `<rect x="${f(fx + fw * 0.2)}" y="${f(fy + 8 * k)}" width="${f(fw * 0.6)}" height="${f(30 * k)}" rx="${f(6 * k)}" fill="${C.woodS}" ${st21(0.4)}/>`;
  g += `<path d="M${f(fx + fw / 2 - 12 * k)} ${f(fy + 30 * k)} H${f(fx + fw / 2 + 12 * k)} V${f(fy + 20 * k)} H${f(fx + fw / 2 - 12 * k)}Z" fill="${K21.cheese}" stroke="${INK}" stroke-width="${f(1.5 * k)}"/><circle cx="${f(fx + fw / 2)}" cy="${f(fy + 15 * k)}" r="${f(4 * k)}" fill="${C.red}"/>`;
  // toldo a rayas con festón
  const ay = fy + 46 * k, ah = 34 * k, n = 7, sw_ = fw / n;
  for (let i = 0; i < n; i++) g += `<rect x="${f(fx + i * sw_)}" y="${f(ay)}" width="${f(sw_)}" height="${f(ah)}" fill="${i % 2 ? '#FFFFFF' : C.red}"/>`;
  for (let i = 0; i < n; i++) g += `<path d="M${f(fx + i * sw_)} ${f(ay + ah)} A${f(sw_ / 2)} ${f(sw_ / 2.4)} 0 0 0 ${f(fx + (i + 1) * sw_)} ${f(ay + ah)}Z" fill="${i % 2 ? '#FFFFFF' : C.red}" stroke="${INK}" stroke-width="${f(1.4 * k)}"/>`;
  g += `<rect x="${f(fx)}" y="${f(ay)}" width="${f(fw)}" height="${f(ah)}" fill="none" stroke="${INK}" stroke-width="${f(1.6 * k)}"/>`;
  // escaparate con tartas y puerta
  const wy = ay + ah + 22 * k, wh = ht - (wy - y) - 4 * k;
  g += `<rect x="${f(fx + 12 * k)}" y="${f(wy)}" width="${f(fw * 0.56)}" height="${f(wh)}" fill="${C.glass}" stroke="${INK}" stroke-width="${f(2 * k)}"/>`;
  g += `<rect x="${f(fx + 12 * k)}" y="${f(wy + wh * 0.62)}" width="${f(fw * 0.56)}" height="${f(6 * k)}" fill="${C.wood}"/>`;
  [0.18, 0.42, 0.66].forEach((q, i) => {
    const cx = fx + 12 * k + fw * 0.56 * q + 8 * k, cy = wy + wh * 0.62;
    g += `<rect x="${f(cx - 14 * k)}" y="${f(cy - 18 * k)}" width="${f(28 * k)}" height="${f(18 * k)}" rx="${f(3 * k)}" fill="${i === 1 ? '#F48FB1' : K21.cheese}" stroke="${INK}" stroke-width="${f(1.2 * k)}"/><circle cx="${f(cx)}" cy="${f(cy - 22 * k)}" r="${f(4 * k)}" fill="${C.red}"/>`;
  });
  g += `<path d="M${f(fx + 20 * k)} ${f(wy + 8 * k)} L${f(fx + 44 * k)} ${f(wy + 8 * k)} L${f(fx + 24 * k)} ${f(wy + 34 * k)}Z" fill="#FFFFFF" opacity="0.6"/>`;
  const dx = fx + fw * 0.68, dw = fw * 0.26;
  g += `<rect x="${f(dx)}" y="${f(wy)}" width="${f(dw)}" height="${f(wh + 10 * k)}" fill="${C.navy}" stroke="${INK}" stroke-width="${f(2 * k)}"/><rect x="${f(dx + dw * 0.18)}" y="${f(wy + 8 * k)}" width="${f(dw * 0.64)}" height="${f(wh * 0.45)}" fill="${C.glass}" stroke="${INK}" stroke-width="${f(1.4 * k)}"/><circle cx="${f(dx + dw * 0.8)}" cy="${f(wy + wh * 0.62)}" r="${f(3 * k)}" fill="${C.yel}"/>`;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="16"/></clipPath><g clip-path="url(#${id})">${g}</g><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="16" fill="none" ${st21(0.7)}/>`;
}
// tarta de queso (como la del vídeo 19), centro (x,y)
function cheesecake21(x, y, s = 1) {
  const r = 125, ry = 36, top = -50, h = 104, sw = SW / s;
  const L = `stroke="${INK}" stroke-width="${f(sw)}" stroke-linejoin="round"`;
  let g = `<ellipse cx="0" cy="${top + h + 14}" rx="165" ry="34" fill="#FFFFFF" ${L}/>`;
  g += `<path d="M${-r} ${top} V${top + h} A${r} ${ry} 0 0 0 ${r} ${top + h} V${top} Z" fill="${K21.cheese}" ${L}/>`;
  g += `<path d="M${-r} ${top + h - 26} A${r} ${ry} 0 0 0 ${r} ${top + h - 26} V${top + h} A${r} ${ry} 0 0 1 ${-r} ${top + h} Z" fill="${K21.crust}" ${L}/>`;
  g += `<path d="M${r - 34} ${top + 18} V${top + h - 30}" stroke="${K21.cheeseS}" stroke-width="${f(sw * 1.6)}" stroke-linecap="round"/>`;
  g += `<path d="M${-r} ${top} A${r} ${ry} 0 0 0 ${r} ${top} L${r} ${top + 12} Q${r - 10} ${top + 30} ${r - 22} ${top + 22} Q${r - 40} ${top + 34} ${r - 56} ${top + 30} Q${r - 66} ${top + 62} ${r - 80} ${top + 34} Q${r - 110} ${top + 44} ${r - 140} ${top + 38} Q${r - 152} ${top + 72} ${r - 168} ${top + 36} Q${-r + 50} ${top + 40} ${-r + 30} ${top + 26} Q${-r + 16} ${top + 52} ${-r + 4} ${top + 20} Z" fill="${C.red}" ${L}/>`;
  g += `<ellipse cx="0" cy="${top}" rx="${r}" ry="${ry}" fill="${C.red}" ${L}/>`;
  g += `<ellipse cx="-54" cy="${top - 10}" rx="30" ry="9" fill="#FFFFFF" opacity="0.55"/>`;
  g += `<path d="M0 ${top - 70} C34 ${top - 70} 30 ${top - 30} 0 ${top - 4} C-30 ${top - 30} -34 ${top - 70} 0 ${top - 70}Z" fill="${C.red}" ${L}/>`;
  g += `<path d="M-22 ${top - 72} L-6 ${top - 62} L0 ${top - 80} L6 ${top - 62} L22 ${top - 72} L12 ${top - 56} H-12Z" fill="${C.green}" ${L}/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${g}</g>`;
}
function cakePhoto21(x, y, wd, ht) {
  const id = 'cp' + (uid++);
  let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${K21.photoBg}"/><rect x="${x}" y="${f(y + ht * 0.7)}" width="${wd}" height="${f(ht * 0.3)}" fill="#F3D9A4"/>`;
  g += cheesecake21(x + wd / 2, y + ht * 0.56, wd / 420);
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="16"/></clipPath><g clip-path="url(#${id})">${g}</g><rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="16" fill="none" ${st21(0.7)}/>`;
}
// hueco de foto vacío (discontinuo, con «+» o cámara)
function photoSlot21(x, y, wd, ht, o = {}) {
  let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="16" fill="#FFFFFF" stroke="${K21.grey}" stroke-width="5" stroke-dasharray="18 12"/>`;
  const cx = x + wd / 2, cy = y + ht / 2;
  if (o.plus) g += `<path d="M${cx - 34} ${cy} H${cx + 34} M${cx} ${cy - 34} V${cy + 34}" stroke="${K21.grey}" stroke-width="12" stroke-linecap="round"/>`;
  else g += `<rect x="${cx - 46}" y="${cy - 30}" width="92" height="64" rx="12" fill="none" stroke="${K21.grey}" stroke-width="7"/><circle cx="${cx}" cy="${cy + 2}" r="18" fill="none" stroke="${K21.grey}" stroke-width="7"/><rect x="${cx - 18}" y="${cy - 42}" width="36" height="14" rx="4" fill="${K21.grey}"/>`;
  return g;
}

/* ===================== FORMULARIO ===================== */
// campo de una línea con la etiqueta dentro a la izquierda; o: n (letras escritas), check (0..1), glow (0..1), strike
function field21(x, y, wd, ht, label, value, o = {}) {
  let g = '';
  if (o.glow > 0.01) g += `<rect x="${f(x - 10)}" y="${f(y - 10)}" width="${f(wd + 20)}" height="${f(ht + 20)}" rx="26" fill="none" stroke="${C.yel}" stroke-width="${f(12 * o.glow)}" opacity="${f(0.85 * o.glow)}"/>`;
  g += `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" rx="18" fill="#FFFFFF" ${st21(0.7)}/>`;
  const ls = o.ls || 30, vs = o.vs || 42;
  g += text(label, x + 20, y + ht / 2 + 1, { size: ls, anchor: 'start', fill: K21.grey, stroke: null, shadow: false });
  const vx = x + 30 + measure(label, ls) + 18;
  const v = o.n === undefined ? value : typed(value, o.n);
  if (v) g += text(v, vx, y + ht / 2 + 2, { size: fit(value, vs, wd - (vx - x) - 80), anchor: 'start', fill: o.col || INK, stroke: null, shadow: false });
  else g += `<rect x="${f(vx)}" y="${f(y + ht / 2 - 6)}" width="${f(Math.min(120, wd - (vx - x) - 90))}" height="12" rx="6" fill="${K21.line}"/>`;
  if (o.strike > 0 && v) {
    const tw = measure(value, fit(value, vs, wd - (vx - x) - 80));
    g += strike21(vx - 6, y + ht / 2 + 8, vx + tw + 6, y + ht / 2 - 6, o.strike, 7);
  }
  if (o.check > 0.01) g += at(x + wd - 38, y + ht / 2, o.check, check21(24));
  return g;
}

/* ===================== ESCENAS ===================== */

/* ---------- 0) HOOK: manos enharinadas amasando; móvil al lado con «!» que parpadea; caja roja con rebote ---------- */
S[0] = (t, T, sc) => {
  const c = cues(sc, { box: 0.15, l1: 0.3, l2: 0.55, mic: 0.8 });
  let w = wall21(T, { win: [640, 560, 360, 300] });
  // mostrador (tablero visto desde delante, en ligero picado)
  w += `<rect x="-40" y="960" width="${W + 80}" height="${H}" fill="#D9B48A" ${st21()}/>`;
  for (let i = 0; i < 6; i++) w += `<path d="M-40 ${1040 + i * 80} Q540 ${1030 + i * 80} ${W + 40} ${1046 + i * 80}" stroke="#C49A6C" stroke-width="${f(SW * 0.6)}" fill="none"/>`;
  w += kneading21(400, 1140, T);
  w += at(890, 1170, 0.82, counterPhone21(t), 12);
  // ondas de aviso alrededor del móvil
  for (let i = 0; i < 2; i++) {
    const q = (t * 1.6 + i / 2) % 1;
    w += `<circle cx="890" cy="1170" r="${f(210 + 110 * q)}" fill="none" stroke="${C.red}" stroke-width="${f(10 * (1 - q) + 2)}" opacity="${f(0.5 * (1 - q))}"/>`;
  }
  let s = cam(comicZoom(t, 1.1) * lerp(1, 1.04, t / sc.duration), 560, 1100, w);
  // caja roja
  const kb = pop(t, c.box, 0.5);
  let g = redSign17(1000, 300, []);
  const l1 = TX('h1', '¿MANOS OCUPADAS Y');
  let l2 = TX('h2', 'UNA OFERTA POR PUBLICAR? 🎤');
  const hasMic = /🎤\s*$/.test(l2);
  l2 = l2.replace(/\s*🎤\s*$/, '');
  const s1 = fit(l1, 104, 900), s2 = fit(l2, 104, hasMic ? 790 : 900), sz = Math.min(s1, s2);
  g += at(0, -62, pop(t, c.l1, 0.45), text(l1, 0, 0, { size: sz, sw: SW * 2, sd: 6 }));
  const w2 = measure(l2, sz), off = hasMic ? -50 : 0;
  g += at(off, 64, pop(t, c.l2, 0.45), text(l2, 0, 0, { size: sz, sw: SW * 2, sd: 6 }));
  if (hasMic) {
    const mx = off + w2 / 2 + 62, km = pop(t, c.mic, 0.45) * (1 + 0.08 * Math.sin(t * 9));
    g += at(mx, 60, km, `<circle cx="5" cy="5" r="50" fill="${INK}"/><circle r="50" fill="${C.yel}" ${st21(0.9)}/>` + mic21(0, -2, 30, '#FFFFFF'), 10 * Math.sin(t * 6));
  }
  s += at(540, 380, kb, g, lerp(-6, -2, clamp(kb)));
  return s;
};

/* ---------- 1) EN PLENA FAENA: María a medio cuerpo; viñetas detrás (harina, caja, cola, teclado con cruz) ---------- */
S[1] = (t, T, sc) => {
  const c = cues(sc, { p1: 0.4, p2: 1.7, p3: 3.0, p4: 4.4, cross: 5.2 });
  let w = wall21(T);
  const wob = (t0, i) => t >= t0 ? 1.2 * Math.sin(T * 1.6 + i) : 0;
  // viñeta 1: manos con harina
  w += panel21(40, 215, 480, 340, pop(t, c.p1, 0.45), (x, y, wd, ht) =>
    `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="#D9B48A"/>` + at(0, 70, 0.5, kneading21(0, 0, T)), -3 + wob(c.p1, 0));
  // viñeta 2: caja registradora con el cajón que se abre
  const open = t > c.p2 ? Math.max(0, Math.sin((t - c.p2) * 2.6)) : 0;
  w += panel21(560, 215, 480, 340, pop(t, c.p2, 0.45), (x, y, wd, ht) =>
    `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="#E4F4FA"/><rect x="${x}" y="${y + ht - 70}" width="${wd}" height="70" fill="${C.wood}"/>` + at(0, ht / 2 - 70, 0.55, register21(t, open)), 3 + wob(c.p2, 1));
  // viñeta 3: cola de clientes (siluetas)
  w += panel21(30, 600, 300, 380, pop(t, c.p3, 0.45), (x, y, wd, ht) => {
    let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="#FCE4E1"/><rect x="${x}" y="${y + ht - 50}" width="${wd}" height="50" fill="${C.skinS}"/>`;
    [[x + 60, 250, K21.sil], [x + 130, 230, K21.silL], [x + 195, 214, K21.sil], [x + 255, 200, K21.silL]].forEach(([sx, h, col], i) => {
      g += silhouette21(sx, y + ht - 40, h, col, 5 * Math.sin(T * 3 + i * 1.3));
    });
    return g;
  }, -2 + wob(c.p3, 2));
  // viñeta 4: teclado de móvil y, encima, una cruz roja
  const kx = pop(t, c.cross, 0.4), shk = shakeAt(t, c.cross, 10);
  w += panel21(750, 600, 300, 380, pop(t, c.p4, 0.45), (x, y, wd, ht) => {
    let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${C.cream}"/>`;
    g += `<rect x="${x + 20}" y="${y + 24}" width="${wd - 40}" height="70" rx="16" fill="#FFFFFF" ${st21(0.6)}/>`;
    g += `<rect x="${x + 40}" y="${y + 50}" width="${f(Math.min(1, (t - c.p4) * 0.4) * 150)}" height="18" rx="9" fill="${K21.line}"/>`;
    g += `<rect x="${f(x + 46 + Math.min(1, (t - c.p4) * 0.4) * 150)}" y="${y + 40}" width="5" height="38" fill="${Math.floor(t * 3) % 2 ? INK : 'none'}"/>`;
    g += keyboard21(x, y + 120, wd, ht - 120, t, { typing: t < c.cross });
    g += at(shk * Math.sin(t * 80), 40, kx, cross21(92));
    return g;
  }, 2 + wob(c.p4, 3));
  // María, centrada, mirando a cámara
  const SC = 9.6, surprised = t > c.cross && t < c.cross + 1.0, shrug = easeInOut(seg(t, c.cross + 0.6, c.cross + 1.0));
  w += mariaW(540, 1500, SC, Object.assign(mBase(T, SC, 0.4), {
    expr: surprised ? 'surprise' : 'happy', talk: talkA(t, talkOf(sc), 10), head: 2 * Math.sin(T * 1.7) + (t > c.cross + 1 ? -5 : 0),
    armF: shrug > 0.01 ? mArm(true, [lerp(210.5, 226, shrug), lerp(152, 124, shrug)], 'open', { hrot: 30 }) : M_REST_F(),
    armB: shrug > 0.01 ? mArm(false, [lerp(169.5, 154, shrug), lerp(152, 124, shrug)], 'open', { hrot: -30 }) : M_REST_B()
  }));
  let s = cam(comicZoom(t, 1.08) * bumpZ(t, [c.p1, c.p2, c.p3, c.p4], 0.012), 540, 900, w);
  if (t > c.cross && t < c.cross + 1.2) s += mark('!', 760, 740, pop(t, c.cross + 0.1, 0.4), 12, 120, C.yel);
  return s;
};

/* ---------- 2) LA NOVEDAD: María a la izquierda; móvil grande con el botón «Publicar con mi voz» y «NOVEDAD» ---------- */
function voiceBtn21(cx, cy, wd, ht, t, k = 1) {
  if (k <= 0.01) return '';
  const lbl = TX('btnVoz', 'Publicar con mi voz');
  let g = `<rect x="${-wd / 2 + 14}" y="${-ht / 2 + 14}" width="${wd}" height="${ht}" rx="44" fill="${INK}"/>`;
  g += `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="44" fill="${C.red}" ${st21(1.2)}/>`;
  g += `<rect x="${-wd / 2 + 16}" y="${-ht / 2 + 16}" width="${wd - 32}" height="${ht - 32}" rx="32" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.5)}" stroke-dasharray="20 14" opacity="0.6"/>`;
  g += `<circle cx="0" cy="${-ht * 0.12}" r="${f(ht * 0.27)}" fill="#FFFFFF" opacity="0.18"/>` + mic21(0, -ht * 0.13, ht * 0.21, '#FFFFFF');
  g += text(lbl, 0, ht * 0.3, { size: fit(lbl, 62, wd - 60), sw: SW * 1.6, sd: 5 });
  return at(cx, cy, k * (1 + 0.025 * Math.sin(t * 2 * PI * 1.2)), g);
}
S[2] = (t, T, sc) => {
  const c = cues(sc, { phone: 0.1, btn: 0.8, tag: 1.8, flash: 1.8 });
  let w = wall21(T, { win: [70, 300, 330, 280] });
  // María a la izquierda, señalando el móvil
  const SC = 6.6, pt = easeInOut(seg(t, c.btn + 0.2, c.btn + 0.5));
  w += shadowEll(230, 1745, 160);
  w += mariaW(230, 1330, SC, Object.assign(mBase(T, SC, 1.1), {
    expr: t > c.tag ? 'sparkle' : 'happy', talk: talkA(t, talkOf(sc), 10), head: -4 + 2 * Math.sin(T * 1.9),
    armF: pt > 0.01 ? mArm(true, [lerp(210.5, 232, pt), lerp(152, 112, pt)], 'point', { dir: -12, hs: 1.4 }) : M_REST_F(),
    armB: M_REST_B()
  }));
  let s = cam(comicZoom(t, 1.08), 540, 900, w);
  // móvil grande a la derecha
  const kp = pop(t, c.phone, 0.5), P = { X: 440, Y: 240, PW: 600, PH: 1200 }, bob = 5 * Math.sin(T * 1.8);
  const body = (sx, sy, sw_, sh_) => {
    let g = text(TX('nueva', 'Nueva publicación'), sx + sw_ / 2, sy + 62, { size: fit(TX('nueva', 'Nueva publicación'), 50, sw_ - 60), fill: INK, stroke: null, shadow: false });
    // campos atenuados del panel de publicar
    [[sy + 600, 'Tipo'], [sy + 690, 'Título'], [sy + 780, 'Precio']].forEach(([y, l]) => {
      g += `<rect x="${sx + 34}" y="${y}" width="${sw_ - 68}" height="68" rx="16" fill="#FFFFFF" ${st21(0.5)} opacity="0.7"/>` +
        text(l, sx + 56, y + 35, { size: 30, anchor: 'start', fill: K21.grey, stroke: null, shadow: false }) + `<rect x="${sx + 200}" y="${y + 28}" width="160" height="12" rx="6" fill="${K21.line}"/>`;
    });
    g += voiceBtn21(sx + sw_ / 2, sy + 345, sw_ - 70, 380, t, pop(t, c.btn, 0.5));
    return g;
  };
  s += at(P.X + P.PW / 2, P.Y + P.PH / 2, kp, portalPhone(-P.PW / 2, -P.PH / 2 + bob, P.PW, P.PH, body, { hh: 130 }), lerp(5, 2, clamp(kp)));
  // «NOVEDAD» con rebote y destello sobre el botón
  const btnY = P.Y + 22 + 130 + 345 + bob;
  s += flash21(P.X + P.PW / 2 + 160, btnY - 180, t, c.flash, 230);
  const kt = pop(t, c.tag, 0.5);
  s += strip15(TX('novedad', 'NOVEDAD'), P.X + P.PW / 2 + 160, btnY - 185, kt * (1 + 0.04 * Math.sin(t * 7)), -10, { size: 78, h: 110, w: 360, fill: '#FFFFFF' });
  return s;
};

/* ---------- 3) HABLAS Y LISTO: dedo en el micrófono, onda de voz, globo que se escribe, resaltado amarillo ---------- */
S[3] = (t, T, sc) => {
  const c = cues(sc, { finger: 0.3, tap: 1.0, wave: 1.2, type: [1.8, 9.6], hl: 10.0 });
  let w = wall21(T);
  // María a la izquierda con la mano abierta hacia el móvil
  const SC = 5.2;
  w += mariaW(190, 1340, SC, Object.assign(mBase(T, SC, 0.2), {
    expr: t > c.hl ? 'sparkle' : 'happy', talk: talkA(t, talkOf(sc), 10), head: 4 + 2 * Math.sin(T * 1.6),
    armF: mArm(true, [236, 118 + 2 * Math.sin(T * 2)], 'open', { hrot: 62 }),
    armB: M_REST_B()
  }));
  let s = cam(comicZoom(t, 1.08), 600, 1000, w);
  // primer plano del móvil
  const P = { X: 380, Y: 650, PW: 670, PH: 1320 }, hh = 120;
  const rec = t >= c.tap ? clamp(1 - seg(t, c.type[1] + 0.4, c.type[1] + 0.8)) : 0;
  const done = t >= c.type[1] + 0.6;
  const BX = P.X + P.PW / 2, BY = P.Y + 22 + hh + 420;
  const body = (sx, sy, sw_) => {
    let g = '';
    const lbl = done ? TX('nueva', 'Nueva publicación') : (t >= c.tap ? TX('escuchando', 'Escuchando…') : TX('btnVoz', 'Publicar con mi voz'));
    g += text(lbl, sx + sw_ / 2, sy + 62, { size: fit(lbl, 52, sw_ - 60), fill: t >= c.tap && !done ? C.red : INK, stroke: null, shadow: false });
    g += `<rect x="${sx + 40}" y="${sy + 130}" width="${sw_ - 80}" height="160" rx="30" fill="#FFFFFF" ${st21(0.6)}/>`;
    g += wave21(sx + sw_ / 2, sy + 210, sw_ - 140, 120, T, seg(t, c.wave, c.wave + 0.3) * rec);
    if (done) g += at(sx + sw_ / 2, sy + 210, pop(t, c.type[1] + 0.6, 0.45), check21(52));
    g += rings21(BX, BY, 125, T, rec);
    const pr = t >= c.tap ? 1 - 0.08 * Math.max(0, damp(t - c.tap, 18, 7)) : 1;
    g += at(BX, BY, pr * (1 + 0.04 * rec * Math.sin(T * 9)), micButton21(125, { fill: rec > 0.5 ? C.dred : C.red }));
    return g;
  };
  s += portalPhone(P.X, P.Y + 3 * Math.sin(T * 1.8), P.PW, P.PH, body, { hh });
  if (t >= c.tap && t < c.tap + 0.5) s += flash21(BX, BY, t, c.tap, 200, 4);
  s += fingerPath21(t, c.finger, [c.tap], c.tap + 0.45, [BX + 10, BY + 30], -26);
  // globo de texto que se escribe
  const L1 = TX('frase1', '«Hoy tartas de queso a 12 € en vez'), L2 = TX('frase2', 'de 17, hasta las 8 de la tarde,');
  const L3a = TX('frase3a', 'quedan 10, '), L3b = TX('frase3b', 'y usa mi foto de portada'), L3c = TX('frase3c', '»');
  const L3 = L3a + L3b + L3c, tot = len(L1) + len(L2) + len(L3);
  const kB = pop(t, c.type[0] - 0.3, 0.45);
  if (kB > 0.01) {
    let n = Math.round(tot * seg(t, c.type[0], c.type[1]));
    const size = Math.min(fit(L1, 60, 900), fit(L2, 60, 900), fit(L3, 60, 900));
    let g = `<path d="M-500 -175 H500 V175 H210 L270 290 L120 175 H-500Z" transform="translate(14 14)" fill="${INK}"/>`;
    g += `<path d="M-480 -175 Q-500 -175 -500 -155 V155 Q-500 175 -480 175 H120 L270 290 L210 175 H480 Q500 175 500 155 V-155 Q500 -175 480 -175Z" fill="#FFFFFF" ${st21(1.2)}/>`;
    const lines = [[L1, -98], [L2, 0], [L3, 98]];
    lines.forEach(([str, y], li) => {
      const x0 = -measure(str, size) / 2, m = Math.min(len(str), n);
      n -= m;
      if (li < 2) { if (m > 0) g += text(typed(str, m), x0, y, { size, anchor: 'start', fill: INK, stroke: null, shadow: false }); return; }
      // línea 3: «quedan 10, » + resaltado + «»»
      const wa = measure(L3a, size), wb = measure(L3b, size);
      const hk = seg(t, c.hl, c.hl + 0.35);
      if (hk > 0) {
        g += `<rect x="${f(x0 + wa - 8)}" y="${f(y - size * 0.55)}" width="${f((wb + 16) * hk)}" height="${f(size * 1.1)}" rx="14" fill="${K21.hl}" ${st21(0.5)}/>`;
      }
      const ma = Math.min(m, len(L3a)), mb = Math.min(Math.max(0, m - len(L3a)), len(L3b)), mc = Math.max(0, m - len(L3a) - len(L3b));
      if (ma > 0) g += text(typed(L3a, ma), x0, y, { size, anchor: 'start', fill: INK, stroke: null, shadow: false });
      if (mb > 0) g += text(typed(L3b, mb), x0 + wa, y, { size, anchor: 'start', fill: hk > 0 ? INK : C.red, stroke: null, shadow: false });
      if (mc > 0) g += text(typed(L3c, mc), x0 + wa + wb, y, { size, anchor: 'start', fill: INK, stroke: null, shadow: false });
      if (hk > 0) {
        const kk = pop(t, c.hl + 0.25, 0.4) * (0.8 + 0.2 * Math.sin(t * 9));
        g += sparkle(x0 + wa + wb + 20, y - 52, 30, kk, C.yel) + sparkle(x0 + wa - 18, y + 44, 20, kk, '#FFFFFF') + sparkle(x0 + wa + wb / 2, y - 62, 16, kk, '#FFFFFF');
      }
    });
    // cursor
    if (t < c.type[1] && t >= c.type[0] && Math.floor(t * 3) % 2 === 0) {
      let rem = Math.round(tot * seg(t, c.type[0], c.type[1]));
      for (const [str, y] of lines) {
        const m = Math.min(len(str), rem); rem -= m;
        if (m < len(str) || str === L3) { const x = -measure(str, size) / 2 + measure(typed(str, m), size); g += `<rect x="${f(x + 4)}" y="${f(y - size * 0.42)}" width="5" height="${f(size * 0.84)}" fill="${INK}"/>`; break; }
      }
    }
    const hb = t >= c.hl ? 1 + 0.03 * Math.max(0, damp(t - c.hl, 14, 5)) : 1;
    s += at(540, 400, kB * hb, g, -1);
  }
  return s;
};

/* ---------- 4) LA IA LO RELLENA: los campos se rellenan uno a uno con check; al final la foto de portada ---------- */
const F4 = { X: 80, Y: 205, PW: 920, PH: 1340, hh: 110 };
S[4] = (t, T, sc) => {
  const c = cues(sc, { ia: 0.3, f: [0.7, 1.6, 2.5, 3.8, 4.6, 5.5, 6.3, 7.1], photo: 8.1, photoTag: 8.6 });
  const F = c.f;
  let s = cam(comicZoom(t, 1.06), 540, 900, wall21(T, { fill: '#FCE4E1' }));
  const P = F4, sxx = P.X + 22, syy = P.Y + 22 + P.hh, sww = P.PW - 44;
  const x0 = sxx + 28, x1 = sxx + sww - 28;
  // estado de cada campo: typed n, check k, glow
  const st = (i, str, dur = 0.3) => {
    const t0 = F[i];
    return { n: t < t0 ? 0 : Math.round(len(str) * seg(t, t0, t0 + dur)), check: pop(t, t0 + dur + 0.05, 0.4), glow: t >= t0 ? clamp(1 - seg(t, t0 + dur, t0 + dur + 0.5)) : 0 };
  };
  const ROW = { a: syy + 110, desc: syy + 360, price: syy + 560, units: syy + 650, btn: syy + 770 };
  const fh = 70, gap = 12, colX = x0 + 310, colW = x1 - colX;
  const sparks = [];
  const body = () => {
    let g = text(TX('nueva', 'Nueva publicación'), x0, syy + 52, { size: 48, anchor: 'start', fill: INK, stroke: null, shadow: false });
    // hueco de foto / foto de portada
    const ph = 3 * fh + 2 * gap, pw = 290;
    const kph = pop(t, c.photo, 0.5);
    if (kph < 0.99) g += photoSlot21(x0, ROW.a, pw, ph);
    if (kph > 0.01) g += at(x0 + pw / 2, ROW.a + ph / 2, kph, shopPhoto21(-pw / 2, -ph / 2, pw, ph, T));
    if (t >= c.photo && t < c.photo + 0.6) g += `<rect x="${x0 - 10}" y="${ROW.a - 10}" width="${pw + 20}" height="${ph + 20}" rx="24" fill="none" stroke="${C.yel}" stroke-width="${f(14 * (1 - seg(t, c.photo, c.photo + 0.6)))}"/>`;
    const kpt = pop(t, c.photoTag, 0.45);
    if (kpt > 0.01) {
      const lbl = TX('portada', 'FOTO DE PORTADA'), tw = measure(lbl, 30) + 90;
      g += at(x0 + pw / 2, ROW.a + ph - 6, kpt, `<rect x="${f(-tw / 2 + 6)}" y="-24" width="${f(tw)}" height="56" rx="28" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-30" width="${f(tw)}" height="56" rx="28" fill="${K21.ok}" ${st21(0.6)}/>` +
        text(lbl, -18, -1, { size: fit(lbl, 30, tw - 90), sw: SW * 0.9, sd: 2 }) + at(tw / 2 - 30, -2, 1, check21(19)), -3);
      sparks.push([x0 + pw - 10, ROW.a + 10, c.photoTag]);
    }
    // columna derecha: tipo, título, etiqueta
    const vT = TX('vTipo', 'Oferta'), vTi = TX('vTitulo', 'Tartas de queso'), vE = TX('vEtiqueta', 'Dulces');
    g += field21(colX, ROW.a, colW, fh, TX('fTipo', 'Tipo'), vT, Object.assign(st(0, vT), { col: C.red }));
    g += field21(colX, ROW.a + fh + gap, colW, fh, TX('fTitulo', 'Título'), vTi, st(1, vTi, 0.4));
    g += field21(colX, ROW.a + 2 * (fh + gap), colW, fh, TX('fEtiqueta', 'Etiqueta'), vE, Object.assign(st(5, vE), { col: C.blueS }));
    // descripción (tres líneas)
    const D = [TX('vDesc1', 'Tarta de queso casera, cremosa y'), TX('vDesc2', 'recién hecha. ¡Solo hoy y hasta'), TX('vDesc3', 'agotar las 10 unidades!')];
    const sd = st(2, D.join(''), 1.0), dh = 180;
    if (sd.glow > 0.01) g += `<rect x="${x0 - 10}" y="${ROW.desc - 10}" width="${x1 - x0 + 20}" height="${dh + 20}" rx="26" fill="none" stroke="${C.yel}" stroke-width="${f(12 * sd.glow)}" opacity="${f(0.85 * sd.glow)}"/>`;
    g += `<rect x="${x0}" y="${ROW.desc}" width="${x1 - x0}" height="${dh}" rx="18" fill="#FFFFFF" ${st21(0.7)}/>`;
    g += text(TX('fDesc', 'Descripción'), x0 + 20, ROW.desc + 32, { size: 28, anchor: 'start', fill: K21.grey, stroke: null, shadow: false });
    let n = sd.n;
    const dsz = Math.min(...D.map(l => fit(l, 38, x1 - x0 - 110)));
    if (n === 0) g += `<rect x="${x0 + 20}" y="${ROW.desc + 80}" width="300" height="12" rx="6" fill="${K21.line}"/><rect x="${x0 + 20}" y="${ROW.desc + 116}" width="220" height="12" rx="6" fill="${K21.line}"/>`;
    D.forEach((l, i) => { const m = Math.min(len(l), n); n -= m; if (m > 0) g += text(typed(l, m), x0 + 20, ROW.desc + 76 + i * 42, { size: dsz, anchor: 'start', fill: INK, stroke: null, shadow: false }); });
    if (sd.check > 0.01) g += at(x1 - 38, ROW.desc + 36, sd.check, check21(24));
    // precio y precio antes (tachado)
    const hw = (x1 - x0 - 20) / 2, vP = TX('vPrecio', '12 €'), vA = TX('vAntes', '17 €');
    g += field21(x0, ROW.price, hw, fh, TX('fPrecio', 'Precio'), vP, Object.assign(st(3, vP), { col: C.red, vs: 46 }));
    const sa = st(4, vA);
    g += field21(x0 + hw + 20, ROW.price, hw, fh, TX('fAntes', 'Precio antes'), vA, Object.assign(sa, { col: K21.old, strike: seg(t, F[4] + 0.3, F[4] + 0.55) }));
    // unidades y termina
    const vU = TX('vUnidades', '10'), vTe = TX('vTermina', 'Hoy a las 20:00'), uw = 290;
    g += field21(x0, ROW.units, uw, fh, TX('fUnidades', 'Unidades'), vU, st(6, vU, 0.15));
    g += field21(x0 + uw + 20, ROW.units, x1 - x0 - uw - 20, fh, TX('fTermina', 'Termina'), vTe, st(7, vTe, 0.4));
    // botón publicar (se activa al final)
    const ready = t >= c.photoTag + 0.3, bw = x1 - x0;
    g += `<rect x="${x0 + 8}" y="${ROW.btn + 8}" width="${bw}" height="96" rx="48" fill="${INK}"/><rect x="${x0}" y="${ROW.btn}" width="${bw}" height="96" rx="48" fill="${ready ? C.red : '#CFC6C4'}" ${st21(0.9)}/>`;
    g += text(TX('publicar', 'PUBLICAR'), x0 + bw / 2, ROW.btn + 50, { size: 54, sw: SW * 1.4, sd: 4, fill: '#FFFFFF' });
    return g;
  };
  s += portalPhone(P.X, P.Y, P.PW, P.PH, (sx, sy, sw_, sh_) => body(), { hh: P.hh });
  // etiqueta «RELLENADO CON IA»
  const ki = pop(t, c.ia, 0.45);
  if (ki > 0.01) {
    const lbl = TX('ia', 'RELLENADO CON IA'), tw = measure(lbl, 34) + 100;
    s += at(x1 - tw / 2 + 10, syy + 52, ki * (1 + 0.03 * Math.sin(t * 6)), `<rect x="${f(-tw / 2 + 6)}" y="-28" width="${f(tw)}" height="64" rx="32" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-34" width="${f(tw)}" height="64" rx="32" fill="${C.navy}" ${st21(0.7)}/>` +
      sparkle(-tw / 2 + 40, -2, 18, 1 + 0.15 * Math.sin(t * 8), C.yel) + text(lbl, 22, -1, { size: 34, sw: SW * 1, sd: 2 }), 2);
  }
  // chispas junto a cada campo al rellenarse
  const pos = [[x1 - 38, ROW.a + fh / 2], [x1 - 38, ROW.a + fh + gap + fh / 2], [x1 - 38, ROW.desc + 36], [x0 + (x1 - x0 - 20) / 2 - 38, ROW.price + fh / 2],
    [x1 - 38, ROW.price + fh / 2], [x1 - 38, ROW.a + 2 * (fh + gap) + fh / 2], [x0 + 290 - 38, ROW.units + fh / 2], [x1 - 38, ROW.units + fh / 2]];
  const durs = [0.3, 0.4, 1.0, 0.3, 0.3, 0.3, 0.15, 0.4];
  pos.forEach(([x, y], i) => sparks.push([x, y, F[i] + durs[i] + 0.05]));
  sparks.forEach(([x, y, t0], i) => {
    const u = t - t0;
    if (u < 0 || u > 0.9) return;
    const kk = pop(t, t0, 0.3) * (1 - seg(u, 0.5, 0.9));
    s += sparkle(x + 46, y - 34, 22, kk, C.yel) + sparkle(x + 30, y + 36, 14, kk, '#FFFFFF') + sparkle(x - 40, y - 40, 12, kk, C.yel);
  });
  return s;
};

/* ---------- 5) TÚ DECIDES: vista previa con la portada; aviso; segunda foto con pop; dedo pulsa PUBLICAR; sello ---------- */
S[5] = (t, T, sc) => {
  const c = cues(sc, { card: 0.05, aviso: 0.5, photo2: 1.9, finger: 3.4, press: 4.2, stamp: 4.9 });
  let w = wall21(T, { win: [700, 230, 320, 260] });
  const P = { X: 130, Y: 340, PW: 820, PH: 1220 }, hh = 110;
  const sx = P.X + 22, sy = P.Y + 22 + hh, sw_ = P.PW - 44;
  const cx0 = sx + 30, cx1 = sx + sw_ - 30, cw = cx1 - cx0;
  const BY = sy + 700, BX = sx + sw_ / 2;
  const pressed = t >= c.press;
  const body = () => {
    let g = text('Vista previa', sx + sw_ / 2, sy + 44, { size: 40, fill: K21.grey, stroke: null, shadow: false });
    // tarjeta de la oferta
    const y0 = sy + 80, ch = 700;
    g += `<rect x="${cx0 + 10}" y="${y0 + 10}" width="${cw}" height="${ch}" rx="26" fill="${INK}"/><rect x="${cx0}" y="${y0}" width="${cw}" height="${ch}" rx="26" fill="#FFFFFF" ${st21(0.9)}/>`;
    g += `<path d="M${cx0} ${y0 + 60} V${y0 + 26} Q${cx0} ${y0} ${cx0 + 26} ${y0} H${cx1 - 26} Q${cx1} ${y0} ${cx1} ${y0 + 26} V${y0 + 60}Z" fill="${C.red}"/><line x1="${cx0}" y1="${y0 + 60}" x2="${cx1}" y2="${y0 + 60}" ${st21(0.7)}/>`;
    g += `<circle cx="${cx0 + 34}" cy="${y0 + 30}" r="20" fill="#FFFFFF" ${st21(0.45)}/>` + logoI13(cx0 + 34, y0 + 31, 38);
    g += text(TX('vTipo', 'Oferta'), cx0 + 66, y0 + 32, { size: 34, font: 'G', anchor: 'start', sw: SW * 0.7, sd: 2, ls: 1 });
    // galería: portada + segunda foto
    const py = y0 + 80, phh = 250, pw = (cw - 60) / 2;
    g += shopPhoto21(cx0 + 20, py, pw, phh, T);
    const lbl = 'PORTADA', lw = measure(lbl, 24) + 36;
    g += `<rect x="${cx0 + 32}" y="${py + 12}" width="${f(lw)}" height="40" rx="20" fill="${K21.ok}" ${st21(0.45)}/>` + text(lbl, cx0 + 32 + lw / 2, py + 33, { size: 24, sw: SW * 0.7, sd: 2 });
    const k2 = pop(t, c.photo2, 0.45);
    if (k2 < 0.99) g += photoSlot21(cx0 + 40 + pw, py, pw, phh, { plus: true });
    if (k2 > 0.01) g += at(cx0 + 40 + pw * 1.5, py + phh / 2, k2, cakePhoto21(-pw / 2, -phh / 2, pw, phh), lerp(8, 0, clamp(k2)));
    // título, precios y datos
    g += text(TX('vTitulo', 'Tartas de queso'), cx0 + 30, py + phh + 56, { size: 54, anchor: 'start', fill: INK, stroke: null, shadow: false });
    const ps = TX('vPrecio', '12 €'), as = TX('vAntes', '17 €');
    g += text(ps, cx0 + 30, py + phh + 140, { size: 78, anchor: 'start', fill: C.red, sw: SW * 1.2, sd: 3 });
    const pw2 = measure(ps, 78), aw = measure(as, 50), ax = cx0 + 30 + pw2 + 40;
    g += text(as, ax, py + phh + 146, { size: 50, anchor: 'start', fill: K21.old, stroke: null, shadow: false });
    g += strike21(ax - 6, py + phh + 156, ax + aw + 6, py + phh + 136, 1, 6);
    const q = TX('quedan', 'Quedan 10'), h = TX('hasta', 'Hoy hasta las 20:00');
    const qw = measure(q, 32) + 44, hw2 = measure(h, 32) + 44;
    g += `<rect x="${cx0 + 30}" y="${py + phh + 196}" width="${f(qw)}" height="54" rx="27" fill="#FCE4E1" ${st21(0.5)}/>` + text(q, cx0 + 30 + qw / 2, py + phh + 224, { size: 32, fill: C.red, stroke: null, shadow: false });
    g += `<rect x="${f(cx0 + 50 + qw)}" y="${py + phh + 196}" width="${f(hw2)}" height="54" rx="27" fill="#E4F4FA" ${st21(0.5)}/>` + text(h, cx0 + 50 + qw + hw2 / 2, py + phh + 224, { size: 32, fill: C.navy, stroke: null, shadow: false });
    // botón PUBLICAR
    const pr = pressed ? 1 - 0.07 * Math.max(0, damp(t - c.press, 18, 7)) : 1, bw = cw - 60;
    g += at(BX, BY, pr, `<rect x="${-bw / 2 + 8}" y="-42" width="${bw}" height="100" rx="50" fill="${INK}"/><rect x="${-bw / 2}" y="-50" width="${bw}" height="100" rx="50" fill="${pressed ? C.dred : C.red}" ${st21(0.9)}/>` +
      text(TX('publicar', 'PUBLICAR'), 0, 2, { size: 58, sw: SW * 1.4, sd: 4 }));
    return g;
  };
  w += at(540, P.Y + P.PH / 2, pop(t, c.card, 0.45), portalPhone(P.X - 540, -P.PH / 2, P.PW, P.PH, () => `<g transform="translate(-540 ${-(P.Y + P.PH / 2)})">${body()}</g>`, { hh }));
  const shk = shakeAt(t, c.stamp, 18), jx = shk * Math.sin(t * 90), jy = shk * 0.6 * Math.cos(t * 77);
  let s = `<g transform="translate(${f(jx)} ${f(jy)})">` + cam(comicZoom(t, 1.06) * bumpZ(t, [c.stamp], 0.025), 540, 900, w);
  if (t >= c.photo2) s += flash21(cx0 + 40 + (cw - 60) * 0.75, sy + 80 + 80 + 125, t, c.photo2, 150, 4);
  if (pressed) s += flash21(BX, BY, t, c.press, 200, 4);
  s += fingerPath21(t, c.finger, [c.press], c.press + 0.5, [BX + 150, BY + 20], -22);
  // sello «NUNCA SE PUBLICA SOLO»
  if (t >= c.stamp - 0.25) {
    const u = t - c.stamp, k = u < 0 ? lerp(2.6, 1, Math.pow(1 + u / 0.25, 2)) : 1 + 0.08 * Math.max(0, damp(u, 18, 6));
    const wd = 900, ht = 330;
    let g = `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="40" fill="#FFFFFF" opacity="0.88"/>`;
    g += `<rect x="${-wd / 2}" y="${-ht / 2}" width="${wd}" height="${ht}" rx="40" fill="none" stroke="${C.red}" stroke-width="24"/>`;
    g += `<rect x="${-wd / 2 + 28}" y="${-ht / 2 + 28}" width="${wd - 56}" height="${ht - 56}" rx="22" fill="none" stroke="${C.red}" stroke-width="7"/>`;
    const a = TX('sello1', 'NUNCA SE'), b = TX('sello2', 'PUBLICA SOLO');
    g += text(a, 0, -62, { size: fit(a, 130, wd - 120, 'G'), font: 'G', fill: C.red, stroke: C.dred, sw: SW * 0.8, shadow: false, ls: 4 });
    g += text(b, 0, 70, { size: fit(b, 130, wd - 120, 'G'), font: 'G', fill: C.red, stroke: C.dred, sw: SW * 0.8, shadow: false, ls: 4 });
    s += `<g opacity="${f(u < 0 ? 0.5 + 0.5 * (1 + u / 0.25) : 1)}">${at(540, 820, k, g, -8)}</g>`;
    if (u >= 0 && u < 0.3) s += `<g opacity="${f(1 - u / 0.3)}">${impactLines(540, 820, t, 28, 480)}</g>`;
  }
  s += `</g>`;
  // aviso
  const ka = pop(t, c.aviso, 0.45);
  if (ka > 0.01) {
    const str = TX('aviso', 'Revisa y añade más fotos si quieres'), sz = fit(str, 46, 860), tw = measure(str, sz) + 130;
    s += at(540, 262, ka, `<rect x="${f(-tw / 2 + 9)}" y="-41" width="${f(tw)}" height="100" rx="50" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-50" width="${f(tw)}" height="100" rx="50" fill="${C.yel}" ${st21(0.9)}/>` +
      `<circle cx="${f(-tw / 2 + 52)}" cy="0" r="28" fill="#FFFFFF" ${st21(0.6)}/>` + text('i', -tw / 2 + 52, 2, { size: 40, fill: INK, stroke: null, shadow: false }) +
      text(str, 30, 2, { size: sz, fill: INK, stroke: null, shadow: false }), -1.5);
  }
  return s;
};

/* ---------- 6) EL ICONO: pantalla de inicio; aparece «Publicar» con micrófono; dos toques; «1... 2»; onda de voz ---------- */
const APPS21 = [
  ['#3F7CC4', 'cam', 'Cámara'], ['#F2C12E', 'cal', 'Calendario'], ['#2E9E5B', 'note', 'Música'], ['#7EC8E3', 'cloud', 'Tiempo'],
  ['#8E6BBF', 'mail', 'Correo'], ['#E57A3A', 'pin', 'Mapas'], null, ['#4E4646', 'clock', 'Reloj'],
  ['#F48FB1', 'img', 'Fotos'], ['#2D4A6B', 'calc', 'Calculadora'], ['#C98A4B', 'notes', 'Notas'], ['#5BA37A', 'gear', 'Ajustes']
];
function appGlyph21(kind, r) {
  const L = `stroke="#FFFFFF" stroke-width="${f(r * 0.12)}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  switch (kind) {
    case 'cam': return `<rect x="${-r * 0.5}" y="${-r * 0.32}" width="${r}" height="${r * 0.7}" rx="${r * 0.12}" ${L}/><circle cy="${r * 0.03}" r="${r * 0.2}" ${L}/>`;
    case 'cal': return `<rect x="${-r * 0.46}" y="${-r * 0.4}" width="${r * 0.92}" height="${r * 0.84}" rx="${r * 0.1}" ${L}/><path d="M${-r * 0.46} ${-r * 0.12} H${r * 0.46}" ${L}/>`;
    case 'note': return `<path d="M${-r * 0.2} ${r * 0.3} V${-r * 0.4} L${r * 0.36} ${-r * 0.5} V${r * 0.2}" ${L}/><circle cx="${-r * 0.32}" cy="${r * 0.32}" r="${r * 0.14}" fill="#FFFFFF"/><circle cx="${r * 0.24}" cy="${r * 0.22}" r="${r * 0.14}" fill="#FFFFFF"/>`;
    case 'cloud': return `<path d="M${-r * 0.42} ${r * 0.22} Q${-r * 0.56} ${-r * 0.1} ${-r * 0.2} ${-r * 0.1} Q${-r * 0.1} ${-r * 0.44} ${r * 0.2} ${-r * 0.28} Q${r * 0.54} ${-r * 0.24} ${r * 0.42} ${r * 0.22}Z" fill="#FFFFFF"/>`;
    case 'mail': return `<rect x="${-r * 0.48}" y="${-r * 0.32}" width="${r * 0.96}" height="${r * 0.64}" rx="${r * 0.08}" ${L}/><path d="M${-r * 0.44} ${-r * 0.28} L0 ${r * 0.06} L${r * 0.44} ${-r * 0.28}" ${L}/>`;
    case 'pin': return `<path d="M0 ${r * 0.48} Q${-r * 0.4} ${0} ${-r * 0.36} ${-r * 0.16} A${r * 0.36} ${r * 0.36} 0 1 1 ${r * 0.36} ${-r * 0.16} Q${r * 0.4} 0 0 ${r * 0.48}Z" ${L}/><circle cy="${-r * 0.16}" r="${r * 0.1}" fill="#FFFFFF"/>`;
    case 'clock': return `<circle r="${r * 0.42}" ${L}/><path d="M0 ${-r * 0.24} V0 L${r * 0.18} ${r * 0.12}" ${L}/>`;
    case 'img': return `<rect x="${-r * 0.46}" y="${-r * 0.36}" width="${r * 0.92}" height="${r * 0.72}" rx="${r * 0.08}" ${L}/><path d="M${-r * 0.4} ${r * 0.28} L${-r * 0.1} ${-r * 0.04} L${r * 0.1} ${r * 0.14} L${r * 0.24} 0 L${r * 0.42} ${r * 0.24}" ${L}/>`;
    case 'calc': return `<rect x="${-r * 0.36}" y="${-r * 0.44}" width="${r * 0.72}" height="${r * 0.88}" rx="${r * 0.08}" ${L}/><path d="M${-r * 0.2} ${-r * 0.2} H${r * 0.2} M${-r * 0.2} ${r * 0.08} H${-r * 0.04} M${r * 0.06} ${r * 0.08} H${r * 0.2} M${-r * 0.2} ${r * 0.26} H${-r * 0.04} M${r * 0.06} ${r * 0.26} H${r * 0.2}" ${L}/>`;
    case 'notes': return `<rect x="${-r * 0.36}" y="${-r * 0.44}" width="${r * 0.72}" height="${r * 0.88}" rx="${r * 0.08}" ${L}/><path d="M${-r * 0.2} ${-r * 0.18} H${r * 0.2} M${-r * 0.2} ${r * 0.02} H${r * 0.2} M${-r * 0.2} ${r * 0.22} H${r * 0.06}" ${L}/>`;
    default: return `<circle r="${r * 0.2}" ${L}/><circle r="${r * 0.4}" ${L} stroke-dasharray="${r * 0.16} ${r * 0.12}"/>`;
  }
}
function appIcon21(x, y, r, col, glyph, label, k = 1, o = {}) {
  if (k <= 0.01) return '';
  let g = `<rect x="${-r + 7}" y="${-r + 7}" width="${2 * r}" height="${2 * r}" rx="${r * 0.42}" fill="${INK}"/><rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.42}" fill="${col}" ${st21(0.8)}/>`;
  g += o.glyph || appGlyph21(glyph, r);
  g += text(label, 0, r + 34, { size: o.ls || 28, fill: o.lcol || INK, stroke: o.lstroke || null, shadow: false, sw: SW * 0.8 });
  return at(x, y, k, g, o.rot || 0);
}
S[6] = (t, T, sc) => {
  const c = cues(sc, { icon: 0.5, finger: 1.0, open: 1.6, rec: 3.4, finger2: 3.7, pub: 4.5, done: 4.75 });
  let w = wall21(T, { win: [60, 420, 300, 240] });
  const P = { X: 170, Y: 400, PW: 740, PH: 1180 }, bob = 3 * Math.sin(T * 1.8);
  const sx = P.X + 22, sy = P.Y + 22, sw_ = P.PW - 44;
  const cols = 4, r = 62, gapX = (sw_ - 2 * 40 - cols * 2 * r) / (cols - 1);
  const pos = i => [sx + 40 + r + (i % cols) * (2 * r + gapX), sy + 170 + Math.floor(i / cols) * 230];
  const RI = pos(6);
  const tapK = tp => t >= tp ? Math.max(0, damp(t - tp, 20, 8)) : 0;
  const web = t >= c.open + 0.25;                       // corte seco: se abre la web y se pone a grabar
  const hh = 120, wsy = sy + hh, BX = sx + sw_ / 2, PUBY = wsy + 450;
  if (!web) {
    // pantalla de inicio
    const body = (bx, by, bw, bh) => {
      let g = `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#CFEAF6"/>`;
      g += `<circle cx="${bx + bw * 0.8}" cy="${by + bh * 0.75}" r="${bw * 0.6}" fill="#FCE4E1"/><circle cx="${bx + bw * 0.1}" cy="${by + bh * 0.95}" r="${bw * 0.4}" fill="#FFF5F3"/>`;
      g += text('10:30', bx + 60, by + 44, { size: 34, anchor: 'start', fill: INK, stroke: null, shadow: false });
      g += `<rect x="${bx + bw - 110}" y="${by + 30}" width="56" height="28" rx="6" fill="none" stroke="${INK}" stroke-width="4"/><rect x="${bx + bw - 106}" y="${by + 34}" width="38" height="20" rx="3" fill="${INK}"/><rect x="${bx + bw - 52}" y="${by + 38}" width="6" height="12" rx="2" fill="${INK}"/>`;
      APPS21.forEach((a, i) => { if (a) { const [x, y] = pos(i); g += appIcon21(x, y, r, a[0], a[1], a[2]); } });
      g += `<rect x="${bx + 36}" y="${by + 860}" width="${bw - 72}" height="170" rx="50" fill="#FFFFFF" opacity="0.55"/>`;
      ['#2E9E5B', '#3F7CC4', '#E57A3A', '#8E6BBF'].forEach((col, i) => {
        const x = bx + 36 + 50 + r + i * ((bw - 72 - 100 - 2 * r) / 3);
        g += appIcon21(x, by + 945, r * 0.9, col, ['cloud', 'mail', 'pin', 'img'][i], '', 1);
      });
      const ki = pop(t, c.icon, 0.5);
      if (ki < 0.99) g += `<rect x="${RI[0] - r}" y="${RI[1] - r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.42}" fill="none" stroke="${K21.grey}" stroke-width="4" stroke-dasharray="12 10" opacity="0.6"/>`;
      g += appIcon21(RI[0], RI[1], r * 1.08, C.red, '', TX('icono', 'Publicar'), ki * (1 - 0.12 * tapK(c.open)), { glyph: mic21(0, -4, r * 0.56, '#FFFFFF'), ls: 32, lcol: C.red });
      return g;
    };
    w += bareP21(P.X, P.Y + bob, P.PW, P.PH, body);
  } else {
    // la web de Escaparate de Tudela: graba sola; luego el formulario relleno y «PUBLICAR»
    const recording = t < c.rec, pressed = t >= c.pub;
    const body = (bx, by, bw) => {
      let g = '';
      if (recording) {
        g += text(TX('escuchando', 'Escuchando…'), bx + bw / 2, by + 62, { size: 54, fill: C.red, stroke: null, shadow: false });
        g += `<rect x="${bx + 40}" y="${by + 130}" width="${bw - 80}" height="170" rx="30" fill="#FFFFFF" ${st21(0.6)}/>`;
        g += wave21(bx + bw / 2, by + 215, bw - 140, 130, T, seg(t, c.open + 0.3, c.open + 0.7));
        g += rings21(BX, by + 470, 115, T, 1);
        g += at(BX, by + 470, 1 + 0.04 * Math.sin(T * 9), micButton21(115, { fill: C.dred }));
      } else {
        g += text(TX('nueva', 'Nueva publicación'), bx + bw / 2, by + 58, { size: 48, fill: INK, stroke: null, shadow: false });
        const fx = bx + 40, fw = bw - 80;
        [[TX('fTipo', 'Tipo'), TX('vTipo', 'Oferta'), C.red], [TX('fTitulo', 'Título'), TX('vTitulo', 'Tartas de queso'), INK], [TX('fPrecio', 'Precio'), TX('vPrecio', '12 €'), C.red]].forEach(([l, v, col], i) => {
          g += at(bx + bw / 2, by + 150 + i * 92, pop(t, c.rec + i * 0.08, 0.4), field21(fx - bx - bw / 2, -37, fw, 74, l, v, { col, check: 1 }));
        });
        const pr = pressed ? 1 - 0.07 * Math.max(0, damp(t - c.pub, 18, 7)) : 1, bwd = bw - 80;
        g += at(BX, PUBY, pr * pop(t, c.rec + 0.25, 0.4), `<rect x="${-bwd / 2 + 8}" y="-47" width="${bwd}" height="110" rx="55" fill="${INK}"/><rect x="${-bwd / 2}" y="-55" width="${bwd}" height="110" rx="55" fill="${pressed ? C.dred : C.red}" ${st21(0.9)}/>` +
          text(TX('publicar', 'PUBLICAR'), 0, 2, { size: 62, sw: SW * 1.4, sd: 4 }));
        g += whoPill(TX('publicada', '¡Publicada!'), BX, by + 600, pop(t, c.done, 0.45), { size: 50, fill: K21.ok, col: '#FFFFFF' });
      }
      return g;
    };
    w += portalPhone(P.X, P.Y + bob, P.PW, P.PH, body, { hh });
  }
  let s = cam(comicZoom(t, 1.08) * bumpZ(t, [c.open + 0.25, c.pub], 0.02), 540, 980, w);
  const IX = RI[0], IY = RI[1] + bob;
  if (t >= c.icon && !web) s += flash21(IX, IY, t, c.icon, 150, 4);
  if (t >= c.open && t < c.open + 0.5) s += flash21(IX, IY, t, c.open, 190, 5);
  s += fingerPath21(t, c.finger, [c.open], c.open + 0.25, [IX + 10, IY + 26], -26);
  // segundo clic: «PUBLICAR»
  if (pressedAt(t, c.pub)) s += flash21(BX, PUBY + bob, t, c.pub, 220, 5);
  s += fingerPath21(t, c.finger2, [c.pub], c.pub + 0.45, [BX + 140, PUBY + 24 + bob], -22);
  if (t >= c.done) s += flash21(BX, wsy + 600, t, c.done, 200, 4);
  // «1 CLIC: ABRE LA WEB Y GRABA» / «1 CLIC: PUBLICA»
  s += strip15(TX('clic1', '1 CLIC: ABRE LA WEB Y GRABA'), 540, 248, pop(t, c.open, 0.45), -2, { size: 64, h: 96, w: 1000 });
  s += strip15(TX('clic2', '1 CLIC: PUBLICA'), 540, 346, pop(t, c.pub, 0.45), 2, { size: 64, h: 96, w: 700, fill: C.yel });
  const dy6 = (CFG && CFG.s6dy) || 0;   // story: todo un poco más abajo (zona segura superior)
  return dy6 ? `<g transform="translate(0 ${dy6})">${s}</g>` : s;
};
const pressedAt = (t, t0) => t >= t0 && t < t0 + 0.5;

/* ---------- 7) TODO CON LA VOZ: pantalla dividida (chat | micrófono con check); textos; «GRATIS HASTA EL 31 DE ENERO» ---------- */
function chatPanel21(x, y, wd, ht, t) {
  let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${K21.waBg}"/>`;
  // cabecera genérica (sin personas ni logos)
  g += `<rect x="${x}" y="${y}" width="${wd}" height="110" fill="${K21.wa}"/><line x1="${x}" y1="${y + 110}" x2="${x + wd}" y2="${y + 110}" ${st21(0.6)}/>`;
  g += `<circle cx="${x + 64}" cy="${y + 55}" r="34" fill="${K21.waD}" ${st21(0.5)}/>` + chatIcon17(x + 64, y + 52, 20);
  g += text(TX('chat', 'Chat'), x + 116, y + 56, { size: 44, anchor: 'start', sw: SW * 1, sd: 3 });
  // burbujas (solo líneas)
  const bub = (bx, by, bw, me) => `<rect x="${bx}" y="${by}" width="${bw}" height="70" rx="20" fill="${me ? K21.waMe : '#FFFFFF'}" ${st21(0.5)}/><rect x="${bx + 22}" y="${by + 22}" width="${bw - 60}" height="12" rx="6" fill="#BDB6B4"/><rect x="${bx + 22}" y="${by + 44}" width="${(bw - 60) * 0.6}" height="10" rx="5" fill="#D3CCCA"/>`;
  g += bub(x + 24, y + 140, 300, false) + bub(x + wd - 324, y + 230, 300, true) + bub(x + 24, y + 320, 260, false);
  // escribiendo… (puntos suspensivos)
  g += `<rect x="${x + 24}" y="${y + 410}" width="140" height="66" rx="24" fill="#FFFFFF" ${st21(0.5)}/>`;
  for (let i = 0; i < 3; i++) g += `<circle cx="${x + 62 + i * 32}" cy="${f(y + 443 - 8 * Math.max(0, Math.sin(t * 7 - i * 0.9)))}" r="10" fill="${K21.grey}"/>`;
  // campo de texto y teclado
  const ky = y + ht - 250;
  g += `<rect x="${x + 16}" y="${ky - 80}" width="${wd - 32}" height="64" rx="32" fill="#FFFFFF" ${st21(0.5)}/><rect x="${x + 44}" y="${ky - 56}" width="${f(60 + 120 * ((t * 0.5) % 1))}" height="14" rx="7" fill="#D3CCCA"/>`;
  g += keyboard21(x, ky, wd, 250, t, { typing: true });
  return g;
}
S[7] = (t, T, sc) => {
  const [shot, u] = shotOf(sc, t);
  if (shot === 'gratis') {
    const c = cues(sc, { top: 0.1, board: 0.5, sub: 1.0, maria: 0.0 });
    let w = wall21(T, { win: [70, 820, 260, 230] });
    const SC = 6.4;
    w += shadowEll(560, 1790, 170);
    w += mariaW(560, 1390, SC, Object.assign(mBase(T, SC, 0.8), {
      expr: 'sparkle', talk: talkA(t, talkOf(sc), 10), head: 3 * Math.sin(T * 1.8),
      armF: mArm(true, [222, 100], 'thumb', { hs: 1.45 }),
      armB: mArm(false, [156 + 2 * Math.sin(T * 6), 92], 'open', { hrot: -16 + 10 * Math.sin(T * 6) })
    }));
    let s = cam(comicZoom(u, 1.1), 540, 900, w);
    const kb = pop(u, c.board, 0.5), pulse = 1 + 0.02 * Math.sin(u * 2 * PI * 1.1);
    const top = TX('ventajas', 'PRUEBA TODAS LAS VENTAJAS');
    s += strip15(top, 540, 262, pop(u, c.top, 0.45), -2, { size: 70, h: 112, w: 1000, fill: '#FFFFFF' });
    s += at(540, 510, kb * pulse, redSign17(980, 300, [[TX('gratis1', 'GRATIS HASTA'), 110, -60], [TX('gratis2', 'EL 31 DE ENERO'), 110, 62, C.yel]]), lerp(-6, -2, clamp(kb)));
    const sub = TX('gratis3', 'Navidad y rebajas · Tu opinión nos importa');
    s += at(540, 730, pop(u, c.sub, 0.45), whoPill(sub, 0, 0, 1, { size: fit(sub, 42, 880) }), 1.5);
    s += flash21(540, 510, u, c.board, 600, 6);
    return s;
  }
  const c = cues(sc, { t1: 0.2, check: 0.9, t2: 2.2 });
  let w = wall21(T);
  let L = panel21(30, 530, 495, 820, 1, (x, y, wd, ht) => chatPanel21(x, y, wd, ht, t), -1.5);
  let R = panel21(555, 530, 495, 820, 1, (x, y, wd, ht) => {
    let g = `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="${C.cream}"/>`;
    g += rings21(0, -40, 150, T, 1);
    g += at(0, -40, 1 + 0.03 * Math.sin(T * 7), micButton21(150));
    g += wave21(0, 240, wd - 120, 110, T, 1);
    return g;
  }, 1.5);
  w += L + R;
  let s = cam(comicZoom(t, 1.08), 540, 940, w);
  // check en el botón
  s += at(930, 760, pop(t, c.check, 0.45), check21(62)) + (t >= c.check ? flash21(930, 760, t, c.check, 130, 4) : '');
  // textos
  if (t < c.t2) s += at(540, 340, pop(t, c.t1, 0.5), redSign17(1000, 290, [[TX('s7a', 'INCLUSO PUEDES'), 100, -58], [TX('s7b', 'HACERLO TODO CON LA VOZ'), 84, 62, C.yel]]), -2);
  else s += at(540, 340, pop(t, c.t2, 0.5), redSign17(1000, 290, [[TX('s7c', 'MÁS FÁCIL QUE ESCRIBIR'), 90, -58], [TX('s7d', 'UN WHATSAPP'), 112, 62, C.yel]]), 2);
  return s;
};

/* ---------- 8) CTA: fondo rojo; «¿TIENES UN COMERCIO?», botón «COMENTA: ALTA», «Enlace al formulario en la descripción» ---------- */
const TIKTOK = () => CFG && CFG.variant === 'tiktok';
S[8] = (t, T, sc) => {
  const c = cues(sc, { board: 0.1, btn: 0.6, link: 1.1, flash: 0.1, com: 99 });
  const tk = TIKTOK();
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 700, 18, t * 7, C.dred);
  const pulse = 1 + 0.025 * Math.sin(t * 2 * PI * 1.1);
  // Instagram: al decir «comenta alta» desaparece todo y queda solo «Comenta» / «ALTA» en grande (regla del vídeo 16)
  if (!tk && t >= c.com) {
    s += bigT(TX('s8f', 'Comenta'), 540, 470, 180, pop(t, c.com, 0.5), -4);
    s += strip15(TX('s8g', 'ALTA'), 540, 730, pop(t, c.com + 0.18, 0.5), 3, { size: 230, h: 260, w: 760, fill: C.yel });
    const u = t - c.com;
    [[130, 330, 44], [950, 360, 38], [120, 880, 30], [960, 900, 34]].forEach(([x, y, r], i) => {
      s += sparkle(x, y, r, pop(t, c.com + 0.25 + 0.06 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? C.yel : '#FFFFFF');
    });
    return s;
  }
  const kb = pop(t, c.board, 0.5);
  let g = `<rect x="-460" y="-170" width="920" height="340" rx="36" transform="translate(16 16)" fill="${INK}"/><rect x="-460" y="-170" width="920" height="340" rx="36" fill="#FFFFFF" ${st21(1.2)}/>`;
  g += `<rect x="-440" y="-150" width="880" height="300" rx="24" fill="none" stroke="${C.red}" stroke-width="${f(SW * 0.6)}" stroke-dasharray="22 14" opacity="0.7"/>`;
  g += text(TX('s8a', '¿TIENES UN'), 0, -62, { size: 118, fill: C.red, sw: SW * 2, sd: 7 }) + text(TX('s8b', 'COMERCIO?'), 0, 70, { size: 132, fill: C.red, sw: SW * 2, sd: 7 });
  s += at(540, 450, kb * pulse, g, lerp(-6, -2, clamp(kb)));
  // botón blanco «COMENTA: ALTA»
  const kbt = pop(t, c.btn, 0.5), press = t > c.btn + 0.8 ? 1 - 0.05 * Math.max(0, Math.sin((t - c.btn - 0.8) * 2 * PI * 0.8)) : 1;
  const bs = TX('s8c', 'COMENTA: ALTA');
  let bt = `<rect x="-420" y="-88" width="840" height="176" rx="88" transform="translate(12 12)" fill="${INK}"/><rect x="-420" y="-88" width="840" height="176" rx="88" fill="#FFFFFF" ${st21(1.2)}/>`;
  bt += text(bs, 0, 6, { size: fit(bs, 112, 740), fill: C.red, sw: SW * 2, sd: 6 });
  if (!tk) s += at(540, 800, kbt * press, bt, 1.5);
  // enlace al formulario en la descripción
  const kl = pop(t, c.link, 0.5), ly = tk ? 820 : 1040;   // en TikTok no hay botón: el enlace sube
  s += bigT(TX('s8d', 'Enlace al formulario'), 540, ly, 80, kl, -1, { sw: SW * 2, sd: 7 });
  s += bigT(TX('s8e', 'en la descripción'), 540, ly + 100, 80, pop(t, c.link + 0.12, 0.5), -1, { sw: SW * 2, sd: 7 });
  s += arrowDown17(540, ly + 170, 80, pop(t, c.link + 0.3, 0.45), t);
  // destello
  if (t >= c.flash) {
    const u = t - c.flash;
    if (u < 0.3) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (1 - u / 0.3))}"/>`;
    [[110, 280, 48], [970, 320, 40], [90, 690, 30], [990, 980, 36], [140, 1060, 28], [960, 1200, 30]].forEach(([x, y, r], i) => {
      s += sparkle(x, y, r, pop(t, c.flash + 0.05 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? C.yel : '#FFFFFF');
    });
  }
  return s;
};

/* ---------- 9) CIERRE: pantalla roja, logo blanco con rebote, «Escaparate de Tudela», «Publica con tu voz», web ---------- */
S[9] = (t, T, sc) => {
  const c = cues(sc, { logo: 0.05, t1: 0.4, t2: 0.65, url: 0.9 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 640, 16, t * 8, C.dred);
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1);
  const kl = pop(t, c.logo, 0.5);
  s += logoBadge(540, 600 + 6 * Math.sin(t * 3), 620, lerp(-10, 0, clamp(kl)), kl * pulse, 'logoW');
  const t1 = TX('marca', 'Escaparate de Tudela'), t2 = TX('lema', 'Publica con tu voz');
  s += at(540, 1020, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 104, 980), sw: SW * 2.2, sd: 9 }), -2);
  const k2 = pop(t, c.t2, 0.5);
  if (k2 > 0.01) {
    const tw = measure(t2, 70) + 170;
    s += at(540, 1150, k2, `<rect x="${f(-tw / 2 + 10)}" y="-50" width="${f(tw)}" height="110" rx="55" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-60" width="${f(tw)}" height="110" rx="55" fill="${C.yel}" ${st21(1)}/>` +
      mic21(-tw / 2 + 64, -6, 34, '#FFFFFF') + text(t2, 34, -4, { size: 70, fill: INK, stroke: null, shadow: false }), 2);
  }
  s += whoPill(TX('web', 'escaparatetudela.es'), 540, 1300, pop(t, c.url, 0.5), { size: 54, col: INK });
  [[150, 960, 30], [930, 950, 26], [170, 1250, 18], [910, 1260, 20]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.t1 + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i)), i % 2 ? C.yel : '#FFFFFF'); });
  const dyc = (CFG && CFG.closeDy) || 0;   // story: el cierre sube para dejar libre la franja de subtítulos
  return dyc ? s.replace(/^(<rect[^>]*\/>)/, `$1<g transform="translate(0 ${dyc})">`) + '</g>' : s;
};

/* ===================== STORY CORTA «¿Y si pudieras publicar con tu voz y con un clic?» =====================
   Zonas seguras de las stories: nada importante por encima de y=250 ni por debajo de y=1560; subtítulos y=1250..1550. */
/* ---------- 30) HOOK: manos amasando; caja roja «¿Y SI PUDIERAS PUBLICAR / TUS OFERTAS SOLO / CON TU VOZ… / Y CON UN CLIC?» ---------- */
S[30] = (t, T, sc) => {
  const c = cues(sc, { box: 0.1, l: [0.25, 0.5, 0.8, 1.15], mic: 1.0 });
  let w = wall21(T, { win: [660, 830, 330, 200] });
  w += `<rect x="-40" y="1060" width="${W + 80}" height="${H}" fill="#D9B48A" ${st21()}/>`;
  for (let i = 0; i < 6; i++) w += `<path d="M-40 ${1140 + i * 80} Q540 ${1130 + i * 80} ${W + 40} ${1146 + i * 80}" stroke="#C49A6C" stroke-width="${f(SW * 0.6)}" fill="none"/>`;
  w += kneading21(420, 1220, T);
  w += at(880, 1230, 0.74, counterPhone21(t), 12);
  let s = cam(comicZoom(t, 1.1) * lerp(1, 1.04, t / sc.duration), 560, 1150, w);
  const kb = pop(t, c.box, 0.5);
  const L = [[TX('st1', '¿Y SI PUDIERAS PUBLICAR'), '#FFFFFF'], [TX('st2', 'TUS OFERTAS SOLO'), '#FFFFFF'], [TX('st3', 'CON TU VOZ…'), C.yel], [TX('st4', 'Y CON UN CLIC?'), C.yel]];
  const sz = Math.min(...L.map(([x]) => fit(x, 100, 880)));
  let g = redSign17(1000, 520, []);
  L.forEach(([str, col], i) => {
    const y = -168 + i * 112, off = i === 2 ? -46 : 0;
    g += at(off, y, pop(t, c.l[i], 0.45), text(str, 0, 0, { size: sz, sw: SW * 2, sd: 6, fill: col }));
    if (i === 2) g += at(off + measure(str, sz) / 2 + 66, y - 2, pop(t, c.mic, 0.45) * (1 + 0.08 * Math.sin(t * 9)), `<circle cx="5" cy="5" r="50" fill="${INK}"/><circle r="50" fill="${C.yel}" ${st21(0.9)}/>` + mic21(0, -2, 30, '#FFFFFF'), 10 * Math.sin(t * 6));
  });
  s += at(540, 590, kb, g, lerp(-6, -2, clamp(kb)));
  return s;
};
/* ---------- 31) PRUÉBALO GRATIS: fondo rojo; «PRUÉBALO GRATIS», «HASTA EL 31 DE ENERO», botón del micro y la web ---------- */
S[31] = (t, T, sc) => {
  const c = cues(sc, { t1: 0.1, t2: 2.5, mic: 0.5, url: 1.2, flash: 0.1 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 860, 18, t * 7, C.dred);
  const pulse = 1 + 0.025 * Math.sin(t * 2 * PI * 1.1);
  s += bigT(TX('pg1', 'PRUÉBALO'), 540, 370, 170, pop(t, c.t1, 0.5) * pulse, -4);
  s += bigT(TX('pg2', 'GRATIS'), 540, 540, 230, pop(t, c.t1 + 0.15, 0.5) * pulse, 3, { fill: C.yel });
  s += strip15(TX('pg3', 'HASTA EL 31 DE ENERO'), 540, 720, pop(t, c.t2, 0.5), -2, { size: 84, h: 130, w: 900, fill: '#FFFFFF' });
  s += rings21(540, 930, 105, T, t >= c.mic ? 1 : 0, '#FFFFFF');
  s += at(540, 930, pop(t, c.mic, 0.5) * (1 + 0.04 * Math.sin(T * 7)), micButton21(105));
  const ku = pop(t, c.url, 0.5) * (1 + 0.02 * Math.sin(t * 6));
  const url = TX('web', 'escaparatetudela.es'), us = fit(url, 76, 800), uw = measure(url, us) + 110;
  s += at(540, 1140, ku, `<rect x="${f(-uw / 2 + 10)}" y="-56" width="${f(uw)}" height="132" rx="66" fill="${INK}"/><rect x="${f(-uw / 2)}" y="-66" width="${f(uw)}" height="132" rx="66" fill="#FFFFFF" ${st21(1.1)}/>` +
    text(url, 0, 0, { size: us, fill: C.red, sw: SW * 1.6, sd: 5 }), -1.5);
  if (t >= c.flash) {
    const u = t - c.flash;
    if (u < 0.3) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (1 - u / 0.3))}"/>`;
    [[110, 330, 46], [970, 360, 40], [100, 760, 30], [990, 900, 36], [150, 1090, 28], [940, 1180, 30]].forEach(([x, y, r], i) => {
      s += sparkle(x, y, r, pop(t, c.flash + 0.06 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? C.yel : '#FFFFFF');
    });
  }
  if (t >= c.url) s += flash21(540, 1140, t, c.url, 560, 5);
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
  document.getElementById('dyn').innerHTML = S[sceneId](t, T, sc);
};
