/* Vídeo 26 — «Toc, toc… ¿tienes un comercio?» (para COMERCIOS; llamamiento a comentar QUIERO).
   Se carga DESPUÉS de v22.js (fondo crema con semitono, cajas rojas, pastillas, móvil, tarjetas, destellos,
   init/renderFrame) y de maria.js (MARÍA, sin cambios: rizos, diadema negra, vestido azul, de frente).
   Piezas propias, dibujadas UNA sola vez y reutilizadas en el reel y en la story:
     hangSign26   cartel colgante de puerta (cartón rojo, cordel y ventosa) que se balancea con los golpes
     doorScene26  puerta de cristal vista desde dentro, con el cartel y María golpeando al otro lado
     shop26       tienda genérica («TIENDA», escaparate con cartel «OFERTA», puerta abierta o cerrada)
     redSign26    cartel rojo con letras blancas (oferta)
     bubble26     burbuja blanca de comentario/mensaje con el texto tecleado y cursor
   Reel: escenas 0–5 (config26.json). Story: escenas 10–12 (config26.story.json).
   Render determinista a partir de (t local, T global). Zona de subtítulos (y ≥ 1400) libre; margen superior y ≥ 192. */
'use strict';

let T26 = 0;
const K26 = { frame: '#8B5A3C', frameS: '#6A422B', frameL: '#A9714F', board: '#C9A27A', cord: '#E9DCC9', cup: '#E4F2F8',
  out: '#CFEAF5', outL: '#E6F5FB', side: '#EEDFD2', sil: '#7C7474', silS: '#625B5B', ticket: '#FFFDF7', off: '#B9B1AF', offS: '#9A9290' };
const MW26 = (px, py, sc, o) => shadowEll(px, py + 4, 22 * sc) + placeMaria(px, py, sc, Object.assign({ bob: breathA(T26, sc), blink: blinkA(T26, 0.6), curl: 2.2 * Math.sin(T26 * 2.4) }, o));
const talkR = (sc, t) => talkA(t, (sc.talk || []), 10);
const lp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const fade = (t, a, b) => 1 - clamp((t - a) / (b - a));
// golpe: 0..1 (1 = nudillos contra el cristal) alrededor de cada instante de golpe
function knockAmt(t, knocks) {
  let k = 0;
  knocks.forEach(tk => { const u = t - tk; if (u > -0.09 && u < 0.14) k = Math.max(k, u < 0 ? 1 + u / 0.09 : 1 - u / 0.14); });
  return clamp(k);
}

/* ===================== EL CARTEL COLGANTE (una sola vez) ===================== */
// Dibujado en coordenadas locales: la ventosa está en (0,0) y el cartel cuelga debajo. wd = ancho del cartón.
// ang = giro (grados) alrededor de la ventosa: el balanceo. Lado visible rojo con letras blancas.
const SIGN26 = { wd: 820, ht: 530, drop: 96 };
function hangSign26(ang = 0, o = {}) {
  const wd = SIGN26.wd, ht = SIGN26.ht, y0 = SIGN26.drop, r = 34;
  const hx = wd / 2 - 70, hy = y0 + 46;      // agujeros (ojales) de las esquinas de arriba
  let g = '';
  // cordel: de la ventosa a los dos ojales
  const cord = `M${-hx} ${hy} L0 4 L${hx} ${hy}`;
  g += `<path d="${cord}" fill="none" stroke="${INK}" stroke-width="${f(SW * 1.5)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<path d="${cord}" fill="none" stroke="${K26.cord}" stroke-width="${f(SW * 0.55)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // cartón: sombra dura, canto de cartón y cara roja
  g += `<rect x="${f(-wd / 2 + 16)}" y="${f(y0 + 16)}" width="${wd}" height="${ht}" rx="${r}" fill="${INK}"/>`;
  g += `<rect x="${f(-wd / 2 + 6)}" y="${f(y0 + 7)}" width="${wd}" height="${ht}" rx="${r}" fill="${K26.board}" ${st(1)}/>`;
  g += `<rect x="${f(-wd / 2)}" y="${y0}" width="${wd}" height="${ht}" rx="${r}" fill="${C.red}" ${st(1.15)}/>`;
  g += `<rect x="${f(-wd / 2 + 22)}" y="${y0 + 22}" width="${wd - 44}" height="${ht - 44}" rx="${r - 12}" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.6)}" stroke-dasharray="24 14" opacity="0.75"/>`;
  // brillo del cartón plastificado
  g += `<path d="M${f(-wd / 2 + 40)} ${y0 + 40} Q${f(-wd / 2 + 30)} ${f(y0 + ht * 0.45)} ${f(-wd / 2 + 44)} ${f(y0 + ht * 0.62)}" stroke="#FFFFFF" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.28"/>`;
  // ojales
  [-hx, hx].forEach(x => { g += `<circle cx="${x}" cy="${hy}" r="15" fill="#D8D8D8" ${st(0.8)}/><circle cx="${x}" cy="${hy}" r="6" fill="${INK}"/>`; });
  // textos
  const t1 = TX('cartel1', 'IMPORTANTE'), t2a = TX('cartel2a', 'PARA COMERCIOS'), t2b = TX('cartel2b', 'DE TUDELA');
  const t3a = TX('cartel3a', '¿Tienes un comercio o un servicio?'), t3b = TX('cartel3b', 'Te interesa');
  const k1 = o.k1 === undefined ? 1 : o.k1;
  g += at(0, y0 + 136, k1, text(t1, 0, 0, { size: fit(t1, 128, wd - 150), sw: SW * 2.1, sd: 8 }));
  g += `<line x1="${f(-wd / 2 + 90)}" y1="${y0 + 214}" x2="${f(wd / 2 - 90)}" y2="${y0 + 214}" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.85"/>`;
  g += text(t2a, 0, y0 + 268, { size: fit(t2a, 66, wd - 130), sw: SW * 1.6, sd: 5 });
  g += text(t2b, 0, y0 + 336, { size: fit(t2b, 66, wd - 130), sw: SW * 1.6, sd: 5 });
  g += `<line x1="${f(-wd / 2 + 150)}" y1="${y0 + 394}" x2="${f(wd / 2 - 150)}" y2="${y0 + 394}" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  g += text(t3a, 0, y0 + 436, { size: fit(t3a, 36, wd - 120), stroke: null, shadow: false });
  g += text(t3b, 0, y0 + 478, { size: fit(t3b, 36, wd - 120), stroke: null, shadow: false });
  // ventosa (pegada al cristal, por dentro) con su gancho
  g += `<ellipse cx="0" cy="-6" rx="44" ry="40" fill="${K26.cup}" opacity="0.85" ${st(0.9)}/><ellipse cx="-10" cy="-16" rx="14" ry="9" fill="#FFFFFF" opacity="0.8"/>`;
  g += `<circle cx="0" cy="-2" r="12" fill="#D8D8D8" ${st(0.7)}/>`;
  return `<g transform="rotate(${f(ang)})">${g}</g>`;
}
// balanceo del cartel: cada golpe le da un empujón amortiguado; reposo con un vaivén mínimo
function swing26(t, T, knocks, amp = 6.5) {
  let a = 0.7 * Math.sin(T * 1.6);
  knocks.forEach((tk, i) => { const u = t - tk; if (u >= 0) a += amp * (i % 2 ? -1 : 1) * Math.exp(-1.6 * u) * Math.sin(2 * PI * 1.15 * u); });
  return a;
}

/* ===================== PUERTA DE CRISTAL (vista desde dentro) ===================== */
// Calle al otro lado del cristal: cielo, fachadas pálidas y acera
function outside26(T) {
  let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="${K26.out}"/><rect x="0" y="560" width="${W}" height="${H}" fill="${K26.outL}"/>`;
  s += cloud(200, 330, 0.6) + cloud(800, 250, 0.5);
  [[60, 640, 300, '#F6D7CF'], [360, 600, 340, '#FDF0C8'], [700, 660, 360, '#DCE8F7']].forEach(([x, y, w2, col]) => {
    s += `<rect x="${x}" y="${y}" width="${w2}" height="${1560 - y}" fill="${col}" ${st(0.7)}/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) s += `<rect x="${x + 50 + c * (w2 / 2)}" y="${y + 70 + r * 230}" width="${w2 / 2 - 100}" height="140" rx="8" fill="#FFFFFF" opacity="0.8" ${st(0.5)}/>`;
  });
  s += `<rect x="0" y="1560" width="${W}" height="${H}" fill="${K26.side}"/><line x1="0" y1="1560" x2="${W}" y2="1560" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
  return s;
}
// Escena de la puerta. o.knocks = instantes de golpe; o.talk = rangos de voz; o.wave = instante del saludo;
// o.tocs = mostrar las palabras TOC. Devuelve el fotograma completo 1080x1920.
const GL = { x: 110, y: 150, w: 860 };   // cristal
const MP = { x: 430, y: 1950, sc: 7.2 };  // María (pies)
function doorScene26(t, T, o = {}) {
  const knocks = o.knocks || [0.12, 0.5, 0.88];
  const kk = knockAmt(t, knocks);
  // el cristal tiembla un poco con cada golpe
  let shake = 0; knocks.forEach(tk => { const u = t - tk; if (u >= 0 && u < 0.3) shake += 6 * Math.exp(-14 * u) * Math.sin(70 * u); });
  // --- fuera: calle y María ---
  let out = outside26(T);
  const FIST = [222, 92], BACK = [229, 86];
  let armF;
  const lastK = knocks[knocks.length - 1];
  if (o.wave !== undefined && t >= o.wave) {
    const u = clamp((t - o.wave) / 0.25), ph = (t - o.wave) * 2 * PI * 2.2;
    armF = { h: lp2([214, 112], [219 + 2.5 * Math.sin(ph), 74], easeOut(u)), side: -1, hand: 'open', hrot: 16 * Math.sin(ph), hs: 1.45 };
  } else if (t < lastK + 0.6) {
    armF = { h: lp2(BACK, FIST, kk), side: -1, hand: 'fist', hs: lerp(1.45, 1.7, kk) };
  } else {
    const u = clamp((t - lastK - 0.6) / 0.35);
    armF = { h: lp2(BACK, [214, 150], easeInOut(u)), side: -1, hand: u > 0.5 ? 'open' : 'fist', hs: 1.4, hrot: -20 * u };
  }
  const mo = { expr: o.wave !== undefined && t >= o.wave ? 'joy' : 'happy', talk: talkA(t, o.talk || [], 10), head: 2 * Math.sin(T * 1.3) + (kk > 0 ? -1.5 * kk : 0),
    armF, armB: { h: [169.5, 152], side: 1, hand: 'fist', hs: 1.3 } };
  out += MW26(MP.x, MP.y, MP.sc, mo);
  const fist = [MP.x + (FIST[0] - 190) * MP.sc, MP.y - (204 - FIST[1]) * MP.sc];
  // --- el cristal: tinte, reflejos y ondas de los golpes ---
  const id = 'gl' + (uid++);
  let s = `<clipPath id="${id}"><rect x="${GL.x}" y="${GL.y}" width="${GL.w}" height="${H}"/></clipPath>`;
  let glass = `<g transform="translate(${f(shake)} 0)">${out}</g>`;
  glass += `<rect x="0" y="0" width="${W}" height="${H}" fill="#BFE3F2" opacity="0.16"/>`;
  glass += `<path d="M${GL.x + 520} ${GL.y} L${GL.x + 300} ${H} H${GL.x + 380} L${GL.x + 600} ${GL.y}Z M${GL.x + 690} ${GL.y} L${GL.x + 470} ${H} H${GL.x + 500} L${GL.x + 720} ${GL.y}Z" fill="#FFFFFF" opacity="0.22"/>`;
  knocks.forEach(tk => {
    const u = t - tk;
    if (u < 0 || u > 0.7) return;
    for (let i = 0; i < 3; i++) {
      const v = u - i * 0.08; if (v <= 0) continue;
      const r = 40 + 520 * v, op = 0.75 * (1 - u / 0.7) * (1 - i * 0.25);
      glass += `<ellipse cx="${f(fist[0])}" cy="${f(fist[1])}" rx="${f(r)}" ry="${f(r * 0.82)}" fill="none" stroke="#FFFFFF" stroke-width="${f(10 - i * 2)}" opacity="${f(op)}"/>`;
    }
    if (u < 0.2) for (let i = 0; i < 8; i++) {   // rayitas de impacto alrededor de los nudillos
      const a = i / 8 * 2 * PI + 0.3, r1 = 110 + 90 * (u / 0.2), r2 = r1 + 60;
      glass += `<path d="M${f(fist[0] + Math.cos(a) * r1)} ${f(fist[1] + Math.sin(a) * r1)} L${f(fist[0] + Math.cos(a) * r2)} ${f(fist[1] + Math.sin(a) * r2)}" stroke="${INK}" stroke-width="10" stroke-linecap="round" opacity="${f(1 - u / 0.2)}"/>`;
    }
  });
  s += `<g clip-path="url(#${id})">${glass}</g>`;
  // --- marco de la puerta (madera) y pared de dentro ---
  const frame = `M0 0 H${W} V${H} H0Z M${GL.x} ${GL.y} V${H + 20} H${GL.x + GL.w} V${GL.y}Z`;
  s += `<path d="${frame}" fill="${K26.frame}" fill-rule="evenodd"/>`;
  s += `<rect x="0" y="0" width="${W}" height="${GL.y - 40}" fill="${K26.frameS}"/>`;
  s += `<rect x="${GL.x}" y="${GL.y}" width="${GL.w}" height="${H}" fill="none" ${st(1.4)}/>`;
  s += `<rect x="${GL.x - 40}" y="${GL.y - 40}" width="${GL.w + 80}" height="${H}" fill="none" ${st(1)}/>`;
  s += `<path d="M${GL.x - 22} ${GL.y + 60} V${H}" stroke="${K26.frameL}" stroke-width="10" opacity="0.7"/>`;
  // tirador de la puerta
  s += `<rect x="${GL.x + GL.w - 6}" y="980" width="30" height="300" rx="15" fill="#D8D8D8" ${st(0.9)}/>`;
  // --- el cartel colgante, por dentro, delante del cristal ---
  const ang = swing26(t, T, knocks, o.amp || 6.5);
  s += `<g transform="translate(540 ${o.cupY || 212})">${hangSign26(ang)}</g>`;
  // --- TOC, TOC, TOC ---
  if (o.tocs !== false) {
    const P = o.tocPos || [[850, 1000, -10], [915, 1150, 9], [845, 1300, -7]];
    const out2 = o.tocOut === undefined ? 1e9 : o.tocOut;
    knocks.forEach((tk, i) => {
      const k = pop(t, tk, 0.4) * (1 - easeOut(clamp((t - out2 - 0.08 * i) / 0.25)));
      if (k <= 0.01) return;
      const [x, y, rot] = P[i % P.length];
      s += at(x + 4 * Math.sin(T * 9 + i), y, k, text(TX('toc', 'TOC'), 0, 0, { size: 132, fill: C.red, stroke: '#FFFFFF', sw: SW * 2.6, sd: 9 }), rot);
    });
  }
  return s;
}

/* ===================== TIENDA, GENTE Y TICKETS ===================== */
// tienda genérica: x,y = esquina sup. izq. de la fachada, base = suelo. o.open (0..1) puerta abierta; o.oferta = 'off'|'on'
function shop26(x, base, wd, ht, T, o = {}) {
  const y = base - ht;
  let s = `<rect x="${f(x + 14)}" y="${f(y + 14)}" width="${wd}" height="${ht}" fill="${INK}"/>`;
  s += `<rect x="${x}" y="${y}" width="${wd}" height="${ht}" fill="#F7E7D7" ${st(1.1)}/>`;
  // rótulo
  const rh = ht * 0.15;
  s += `<rect x="${x - 16}" y="${f(y - 20)}" width="${wd + 32}" height="${f(rh)}" rx="14" fill="${C.red}" ${st(1.1)}/>`;
  const rt = TX('tienda', 'TIENDA');
  s += text(rt, x + wd / 2, y - 20 + rh / 2 + 3, { size: fit(rt, rh * 0.62, wd * 0.8), sw: SW * 1.6, sd: 5 });
  // toldo
  const ay = y - 20 + rh, n = 7, bw = (wd + 32) / n, ah = ht * 0.08;
  for (let i = 0; i < n; i++) {
    const x0 = x - 16 + i * bw;
    s += `<path d="M${f(x0)} ${f(ay)} H${f(x0 + bw)} V${f(ay + ah)} Q${f(x0 + bw / 2)} ${f(ay + ah + bw * 0.45)} ${f(x0)} ${f(ay + ah)} Z" fill="${i % 2 ? '#FFFFFF' : C.red}" ${st(0.8)}/>`;
  }
  // escaparate
  const gx = x + wd * 0.06, gy = ay + ah + bw * 0.45 + 30, gw = wd * 0.5, gh = base - gy - ht * 0.12;
  s += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" fill="${K.glass}" ${st(1)}/>`;
  s += `<path d="M${f(gx + gw * 0.62)} ${f(gy + 10)} L${f(gx + gw * 0.42)} ${f(gy + gh - 10)} M${f(gx + gw * 0.84)} ${f(gy + 10)} L${f(gx + gw * 0.68)} ${f(gy + gh - 10)}" stroke="#FFFFFF" stroke-width="${f(gw * 0.05)}" opacity="0.6" stroke-linecap="round"/>`;
  const sy = gy + gh * 0.8;
  s += `<rect x="${f(gx)}" y="${f(sy)}" width="${f(gw)}" height="${f(gh * 0.2)}" fill="${K.wood}" ${st(0.7)}/>`;
  [[0.1, '#F4A261'], [0.36, '#FFFFFF'], [0.7, K.yel]].forEach(([q, col], i) => {
    const bh = gh * (0.14 + 0.05 * (i % 2));
    s += `<rect x="${f(gx + gw * q)}" y="${f(sy - bh)}" width="${f(gw * 0.18)}" height="${f(bh)}" rx="4" fill="${col}" ${st(0.6)}/>`;
  });
  // cartel «OFERTA» (apagado: gris, sin brillo)
  const ofr = TX('oferta26', 'OFERTA'), on = o.oferta === 'on';
  const pw = gw * 0.74, ph = gh * 0.2;
  let sg = box22(pw, ph, on ? C.red : K26.off, { r: 12, sd: 7, sw: 0.8 });
  sg += text(ofr, 0, 3, { size: fit(ofr, ph * 0.6, pw * 0.82), fill: on ? '#FFFFFF' : '#D9D2D0', stroke: on ? INK : K26.offS, sw: SW * 1.2, shadow: false });
  s += at(gx + gw / 2, gy + gh * 0.32, 1, sg, -4 + 1.5 * Math.sin(T * 1.8));
  // cordelito del cartel
  s += `<path d="M${f(gx + gw / 2 - pw * 0.3)} ${f(gy)} L${f(gx + gw / 2 - pw * 0.3)} ${f(gy + gh * 0.32 - ph / 2)} M${f(gx + gw / 2 + pw * 0.3)} ${f(gy)} L${f(gx + gw / 2 + pw * 0.3)} ${f(gy + gh * 0.32 - ph / 2 + 6)}" stroke="${INK}" stroke-width="4"/>`;
  // puerta
  const dx = x + wd * 0.62, dw = wd * 0.32, dy = gy - 20, dh = base - dy;
  const op = clamp(o.open || 0);
  s += `<rect x="${f(dx)}" y="${f(dy)}" width="${f(dw)}" height="${f(dh)}" fill="${op > 0 ? '#5A3A2A' : K.wood}" ${st(1)}/>`;
  if (op > 0) {
    // interior cálido y hoja de la puerta abierta hacia dentro
    s += `<rect x="${f(dx + 8)}" y="${f(dy + 8)}" width="${f(dw - 16)}" height="${f(dh - 8)}" fill="#FFE7A8" opacity="${f(0.85 * op)}"/>`;
    const lw = dw * (1 - 0.72 * op);
    s += `<path d="M${f(dx)} ${f(dy)} L${f(dx + lw)} ${f(dy + 24 * op)} V${f(base - 24 * op)} L${f(dx)} ${f(base)} Z" fill="${K.wood}" ${st(1)}/>`;
    s += `<rect x="${f(dx + lw * 0.12)}" y="${f(dy + dh * 0.12)}" width="${f(lw * 0.7)}" height="${f(dh * 0.42)}" fill="${K.glass}" ${st(0.6)}/>`;
  } else {
    s += `<rect x="${f(dx + dw * 0.14)}" y="${f(dy + dh * 0.1)}" width="${f(dw * 0.72)}" height="${f(dh * 0.46)}" fill="${K.glass}" ${st(0.7)}/>`;
    s += `<circle cx="${f(dx + dw * 0.82)}" cy="${f(dy + dh * 0.62)}" r="9" fill="${K.yel}" ${st(0.5)}/>`;
  }
  // zócalo
  s += `<rect x="${x}" y="${f(base - ht * 0.05)}" width="${f(dx - x)}" height="${f(ht * 0.05)}" fill="${K.dred}" ${st(0.8)}/>`;
  return { s, door: [dx + dw / 2, dy + dh * 0.45] };
}
// PEATONES de la escena 1: personas con el estilo de María (mismas proporciones, contorno, colores planos y sombra
// del mismo color, nunca negra), DE ESPALDAS porque miran el escaparate. Sistema local de María: suelo y=204, centro
// x=190, cabeza en (190, 91.5). o.walk = fase de paso (undefined = quietos), o.look = giro leve de cabeza (grados).
const PEOPLE26 = [
  { hair: '#C58B3B', hairS: '#9C6A28', style: 'long', coat: '#3C9D5D', coatS: '#2C7A47', legs: '#22394F', shoe: '#5A3A2A', bag: '#A9743F', skin: '#F6C9A0', skinS: '#E9B88F' },
  { hair: '#3A2A22', hairS: '#24190F', style: 'short', coat: '#E0A53A', coatS: '#B9832A', legs: '#4A6FA5', shoe: '#2B2626', skin: '#D9A07A', skinS: '#C68A64' },
  { hair: '#C9C4C0', hairS: '#A39D99', style: 'bun', coat: '#7E57C2', coatS: '#5E3F99', legs: '#5A5252', shoe: '#7A4A2A', bag: '#D32F2F', skin: '#F6C9A0', skinS: '#E9B88F' }
];
function backPerson26(P, o) {
  const k = o.k || 1, w = v => f(v * k), sk = (v = 3) => `stroke="${INK}" stroke-width="${w(v)}" stroke-linejoin="round"`;
  const ph = o.walk, walking = ph !== undefined;
  const sw = walking ? Math.sin(ph) : 0;
  let g = '';
  // piernas (de espaldas) y zapatos; al andar se alternan
  const leg = (x, lift, col) => `<rect x="${x}" y="${f(170 - lift)}" width="7" height="${f(30)}" rx="2.6" fill="${col}" ${sk()}/>` +
    `<path d="M${f(x - 1.6)} ${f(204 - lift)} V${f(201.4 - lift)} Q${f(x - 1.6)} ${f(199 - lift)} ${f(x + 1)} ${f(199 - lift)} H${f(x + 6)} Q${f(x + 8.6)} ${f(199 - lift)} ${f(x + 8.6)} ${f(201.4 - lift)} V${f(204 - lift)}Z" fill="${P.shoe}" ${sk(2.6)}/>`;
  g += leg(181, walking ? Math.max(0, sw) * 4 : 0, P.legs) + leg(192, walking ? Math.max(0, -sw) * 4 : 0, P.legs);
  // brazos colgando (balanceo al andar)
  const arm = (x0, dir, swing, col) => {
    const hx = x0 + dir * 3 + swing, hy = 150;
    return `<path d="M${x0} 119 L${f(hx)} ${hy}" stroke="${INK}" stroke-width="${f(7.4 + +w(3))}" stroke-linecap="round"/><path d="M${x0} 119 L${f(hx)} ${hy}" stroke="${col}" stroke-width="${f(7.4 - +w(3))}" stroke-linecap="round"/>` +
      `<circle cx="${f(hx)}" cy="${f(hy + 3)}" r="3.6" fill="${P.skin}" ${sk(2.2)}/>`;
  };
  g += arm(175, -1, -4 * sw, P.coatS) + arm(205, 1, 4 * sw, P.coat);
  // abrigo / jersey de espaldas: costura central y lado en sombra del mismo color
  const body = 'M175.5 116 Q177 111 190 110 Q203 111 204.5 116 L207 174 Q190 177 173 174Z';
  g += `<path d="${body}" fill="${P.coat}"/><path d="M175.5 116 Q177 111 184 110.4 Q180 140 181 175.6 Q176 175 173 174Z" fill="${P.coatS}"/>`;
  g += `<path d="M190 118 V175" stroke="${P.coatS}" stroke-width="${w(1.3)}" stroke-linecap="round"/><path d="M175 160 Q190 163 205 160" stroke="${P.coatS}" stroke-width="${w(1.2)}" fill="none"/>`;
  g += `<path d="${body}" fill="none" ${sk()}/>`;
  // bolso cruzado
  if (P.bag) g += `<path d="M201 114 L180 156" stroke="${INK}" stroke-width="${w(4.2)}" stroke-linecap="round"/><path d="M201 114 L180 156" stroke="${P.bag}" stroke-width="${f(Math.max(0.6, 2.2 - +w(1)))}" stroke-linecap="round"/>` +
    `<rect x="170" y="152" width="15" height="12" rx="2.5" fill="${P.bag}" ${sk(2.4)}/>`;
  // cuello y cabeza vistos por detrás (orejas a los lados)
  let hd = `<rect x="186" y="101" width="8" height="12" rx="2" fill="${P.skinS}" ${sk()}/>`;
  hd += `<circle cx="174.6" cy="92" r="3.4" fill="${P.skinS}" ${sk(2.4)}/><circle cx="205.4" cy="92" r="3.4" fill="${P.skinS}" ${sk(2.4)}/>`;
  hd += `<ellipse cx="190" cy="91.6" rx="16" ry="16.4" fill="${P.skin}" ${sk()}/>`;
  if (P.style === 'long') {
    hd += `<path d="M173.6 92 Q171 72 190 71 Q209 72 206.4 92 Q209 108 207 121 Q190 125 173 121 Q171 108 173.6 92Z" fill="${P.hair}" ${sk()}/>`;
    hd += `<path d="M184 80 Q182 100 183.5 120 M196 80 Q198 100 196.5 120 M190 76 V121" stroke="${P.hairS}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/>`;
  } else if (P.style === 'short') {
    hd += `<path d="M174 95 Q172 74 190 73.5 Q208 74 206 95 Q204 101.5 197 102 Q190 99.5 183 102 Q176 101.5 174 95Z" fill="${P.hair}" ${sk()}/>`;
    hd += `<path d="M182 82 Q186 79 190 82 Q194 79 198 82" stroke="${P.hairS}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/>`;
  } else {
    hd += `<path d="M174 94 Q172 74 190 73.5 Q208 74 206 94 Q203 100 190 99 Q177 100 174 94Z" fill="${P.hair}" ${sk()}/>`;
    hd += `<circle cx="190" cy="73" r="7.6" fill="${P.hair}" ${sk()}/><path d="M185.5 73 Q190 69 194.5 73" stroke="${P.hairS}" stroke-width="${w(1.1)}" fill="none"/>`;
    hd += `<path d="M181 84 Q190 80 199 84 M179 90 Q190 86 201 90" stroke="${P.hairS}" stroke-width="${w(1.1)}" fill="none" stroke-linecap="round"/>`;
  }
  g += `<g transform="rotate(${f(o.look || 0)} 190 106)">${hd}</g>`;
  return `<g transform="translate(0 ${f(o.bob || 0)})">${g}</g>`;
}
function placePerson26(px, py, sc, P, o = {}) {
  o.k = SW / (3 * sc);
  return shadowEll(px, py + 4, 22 * sc) + `<g transform="translate(${f(px - 190 * sc)} ${f(py - 204 * sc)}) scale(${f(sc)})">${backPerson26(P, o)}</g>`;
}
// ticket con «€» y alas
function ticket26(x, y, sc, T, rot) {
  const fl = Math.sin(T * 2 * PI * 4);
  let g = '';
  const wing = side => `<g transform="scale(${side} 1) rotate(${f(-20 - 32 * fl)} 40 -6)"><path d="M40 -6 Q96 -64 124 -38 Q110 -24 118 -10 Q96 -6 104 8 Q70 10 40 6Z" fill="#FFFFFF" ${st(0.6)}/><path d="M62 -12 Q90 -30 108 -30 M60 -2 Q86 -10 100 -4" stroke="${INK}" stroke-width="3" fill="none" opacity="0.5"/></g>`;
  g += wing(1) + wing(-1);
  const zz = (() => { let d = 'M-50 -34 H50 V34'; for (let i = 0; i < 10; i++) d += ` L${f(50 - (i + 0.5) * 10)} ${i % 2 ? 34 : 26}`; return d + ' L-50 34Z'; })();
  g += `<path d="${zz}" transform="translate(6 6)" fill="${INK}"/><path d="${zz}" fill="${K26.ticket}" ${st(0.7)}/>`;
  g += text('€', 0, 0, { size: 52, fill: C.red, sw: SW * 0.9, sd: 3 });
  return at(x, y, sc, g, rot);
}

/* ===================== CARTEL ROJO, BURBUJA, RELOJ, MICRO ===================== */
// cartel rojo con letras blancas; lines = [[texto, tamaño, t0], …]; centro en (0,0)
function redSign26(wd, lines, t, o = {}) {
  const lh = lines.map(l => l[1] * 1.18);
  const ht = lh.reduce((a, b) => a + b, 0) + (o.pad || 110);
  let g = box22(wd, ht, C.red, { r: 36, sd: 18, sw: 1.3 });
  g += `<rect x="${f(-wd / 2 + 20)}" y="${f(-ht / 2 + 20)}" width="${f(wd - 40)}" height="${f(ht - 40)}" rx="22" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.6)}" stroke-dasharray="24 14" opacity="0.75"/>`;
  // tornillos de las esquinas
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { g += `<circle cx="${f(a * (wd / 2 - 46))}" cy="${f(b * (ht / 2 - 46))}" r="9" fill="#FFFFFF" ${st(0.5)}/>`; });
  let y = -ht / 2 + (o.pad || 110) / 2;
  lines.forEach(([str, size, t0], i) => {
    y += lh[i] / 2;
    g += at(0, y, pop(t, t0, 0.45), text(str, 0, 0, { size: fit(str, size, wd - 120), sw: SW * (size > 120 ? 2.6 : 2), sd: size > 120 ? 10 : 7 }), i % 2 ? 1.5 : -1.5);
    y += lh[i] / 2;
  });
  return g;
}
// burbuja blanca enorme (comentario o mensaje) con el texto que se teclea y cursor; centro (0,0)
function bubble26(wd, ht, str, nChars, t, o = {}) {
  const tail = o.tail || 'left';
  const tx = tail === 'left' ? -wd * 0.28 : wd * 0.28;
  const d = `M${f(-wd / 2 + 60)} ${f(-ht / 2)} H${f(wd / 2 - 60)} Q${f(wd / 2)} ${f(-ht / 2)} ${f(wd / 2)} ${f(-ht / 2 + 60)} V${f(ht / 2 - 60)} Q${f(wd / 2)} ${f(ht / 2)} ${f(wd / 2 - 60)} ${f(ht / 2)} H${f(tx + 70)} L${f(tx - 30)} ${f(ht / 2 + 110)} L${f(tx - 10)} ${f(ht / 2)} H${f(-wd / 2 + 60)} Q${f(-wd / 2)} ${f(ht / 2)} ${f(-wd / 2)} ${f(ht / 2 - 60)} V${f(-ht / 2 + 60)} Q${f(-wd / 2)} ${f(-ht / 2)} ${f(-wd / 2 + 60)} ${f(-ht / 2)}Z`;
  let g = `<path d="${d}" transform="translate(18 18)" fill="${INK}"/><path d="${d}" fill="#FFFFFF" ${st(1.3)}/>`;
  const size = o.size || fit(str, ht * 0.5, wd - 140);
  const shown = str.slice(0, nChars);
  const full = measure(str, size), part = measure(shown, size);
  const x0 = -full / 2;
  if (shown) g += text(shown, x0, o.ty || 4, { size, fill: o.col || C.red, sw: SW * 2, sd: 8, anchor: 'start' });
  // cursor que parpadea mientras se escribe y un poco después
  if (!o.noCursor && Math.floor(t * 2.4) % 2 === 0) g += `<rect x="${f(x0 + part + 10)}" y="${f(-size * 0.48)}" width="12" height="${f(size * 0.92)}" rx="4" fill="${INK}"/>`;
  return g;
}
// reloj con «5 MIN»
function clock26(r, t) {
  let g = `<circle cx="10" cy="10" r="${r}" fill="${INK}"/><circle r="${r}" fill="#FFFFFF" ${st(1.2)}/><circle r="${r * 0.86}" fill="none" stroke="${C.red}" stroke-width="10"/>`;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g += `<line x1="${f(Math.cos(a) * r * 0.7)}" y1="${f(Math.sin(a) * r * 0.7)}" x2="${f(Math.cos(a) * r * 0.78)}" y2="${f(Math.sin(a) * r * 0.78)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`; }
  // sector de 5 minutos
  const a0 = -PI / 2, a1 = a0 + 2 * PI * 5 / 60;
  g += `<path d="M0 0 L${f(Math.cos(a0) * r * 0.66)} ${f(Math.sin(a0) * r * 0.66)} A${f(r * 0.66)} ${f(r * 0.66)} 0 0 1 ${f(Math.cos(a1) * r * 0.66)} ${f(Math.sin(a1) * r * 0.66)}Z" fill="${C.red}" opacity="0.35"/>`;
  const am = a0 + (t * 2.4) % (2 * PI);
  g += `<line x1="0" y1="0" x2="${f(Math.cos(am) * r * 0.62)}" y2="${f(Math.sin(am) * r * 0.62)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`;
  g += `<line x1="0" y1="0" x2="0" y2="${f(-r * 0.4)}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><circle r="12" fill="${C.red}" ${st(0.5)}/>`;
  // patitas y campanas
  g += `<circle cx="${f(-r * 0.62)}" cy="${f(-r * 0.92)}" r="${f(r * 0.2)}" fill="${C.red}" ${st(0.8)}/><circle cx="${f(r * 0.62)}" cy="${f(-r * 0.92)}" r="${f(r * 0.2)}" fill="${C.red}" ${st(0.8)}/>`;
  return g;
}
// micrófono rojo en círculo con ondas que laten (centro 0,0)
function mic26(r, t) {
  let g = '';
  for (let i = 0; i < 3; i++) {
    const u = ((t * 1.3 + i / 3) % 1);
    g += `<circle r="${f(r * (1 + 0.9 * u))}" fill="none" stroke="${C.red}" stroke-width="${f(10 * (1 - u))}" opacity="${f(0.8 * (1 - u))}"/>`;
  }
  const beat = 1 + 0.08 * Math.max(0, Math.sin(t * 2 * PI * 1.6));
  let m = `<circle cx="8" cy="8" r="${r}" fill="${INK}"/><circle r="${r}" fill="${C.red}" ${st(1)}/>`;
  const mw = r * 0.34, mh = r * 0.62;
  m += `<rect x="${f(-mw / 2)}" y="${f(-mh * 0.85)}" width="${f(mw)}" height="${f(mh)}" rx="${f(mw / 2)}" fill="#FFFFFF" ${st(0.6)}/>`;
  m += `<path d="M${f(-mw * 0.95)} ${f(-mh * 0.25)} Q${f(-mw * 0.95)} ${f(mh * 0.42)} 0 ${f(mh * 0.42)} Q${f(mw * 0.95)} ${f(mh * 0.42)} ${f(mw * 0.95)} ${f(-mh * 0.25)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.09)}" stroke-linecap="round"/>`;
  m += `<path d="M0 ${f(mh * 0.42)} V${f(mh * 0.66)} M${f(-mw * 0.6)} ${f(mh * 0.66)} H${f(mw * 0.6)}" stroke="#FFFFFF" stroke-width="${f(r * 0.09)}" stroke-linecap="round"/>`;
  // ondas de sonido a los lados
  [1, -1].forEach(sd => {
    [0, 1].forEach(j => {
      const a = 0.5 + 0.5 * Math.sin(t * 9 - j * 1.2);
      const rr = r * (1.25 + 0.3 * j);
      g += `<path d="M${f(sd * rr * 0.86)} ${f(-rr * 0.5)} Q${f(sd * rr * 1.08)} 0 ${f(sd * rr * 0.86)} ${f(rr * 0.5)}" fill="none" stroke="${INK}" stroke-width="${f(12 - 3 * j)}" stroke-linecap="round" opacity="${f(0.4 + 0.6 * a)}"/>`;
    });
  });
  return g + at(0, 0, beat, m);
}
// confeti de estrellas desde (x0,y0)
function stars26(x0, y0, t, t0, n = 40, sp = 1, ymax = 1390) {
  if (t < t0) return '';
  const u = t - t0;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (hash(i * 3.1) - 0.5) * 2.9, v = (650 + 900 * hash(i * 7.7)) * sp;
    const x = x0 + Math.cos(a) * v * u * 1.1, y = y0 + Math.sin(a) * v * u + 0.5 * 1700 * u * u;
    if (y > ymax || x < -60 || x > W + 60) continue;
    const col = [K.yel, '#FFFFFF', C.red, K.yel][i % 4], r = 16 + 18 * hash(i * 1.3);
    s += at(x, y, Math.min(1, u * 5), `<path d="${starPath(r, r * 0.45, 5)}" fill="${col}" ${st(0.5)}/>`, u * 300 * (hash(i) - 0.5) * 2 + i * 20);
  }
  return s;
}
function whiteFlash26(t, t0, d = 0.25, op = 0.7) {
  const u = t - t0;
  return u >= 0 && u < d ? `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(op * (1 - u / d))}"/>` : '';
}
function sparkSet26(t, t0, pts) {
  let s = '';
  pts.forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, t0 + 0.06 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF'); });
  return s;
}
// flecha que apunta hacia abajo, botando
function arrow26(x, y, sz, k, t) {
  if (k <= 0.01) return '';
  const b = 18 * Math.abs(Math.sin(t * 5));
  const d = `M${-sz * 0.26} ${-sz * 0.7} H${sz * 0.26} V0 H${sz * 0.58} L0 ${sz * 0.62} L${-sz * 0.58} 0 H${-sz * 0.26} Z`;
  return at(x, y + b, k, `<path d="${d}" transform="translate(9 9)" fill="${INK}"/><path d="${d}" fill="#FFFFFF" ${st(1.1)}/>`);
}

/* ============================ ESCENAS DEL REEL ============================ */
const hd26 = T => { T26 = T; };

/* ---------- 0) PUERTA, CARTEL Y «TOC, TOC, TOC» (el hook: el primer fotograma ya es la puerta con el cartel) ---------- */
S[0] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { knocks: [0.1, 0.45, 0.8], wave: 4.4, tocOut: 3.2 });
  const s = doorScene26(t, T, { knocks: c.knocks, talk: sc.talk || [[0.8, 4.2]], wave: c.wave, tocOut: c.tocOut });
  return cam(lerp(1, 1.035, t / sc.duration), 540, 900, s);
};

/* ---------- 1) FUERA, DELANTE DE LA TIENDA ---------- */
S[1] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { l1: 0.15, l2: 0.55, tickets: [0.5, 1.2, 1.9, 2.6, 3.3, 4.0], leave: [1.0, 1.6, 2.2], uf: 3.0 });
  let w = `<rect width="${W}" height="${H}" fill="${K.sky}"/>` + whiteClouds(T);
  w += `<rect x="-20" y="1330" width="${W + 40}" height="${H}" fill="${K26.side}"/><line x1="-20" y1="1330" x2="${W + 20}" y2="1330" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  for (let x = -60; x < W + 200; x += 210) w += `<line x1="${x}" y1="1330" x2="${x - 120}" y2="${H}" stroke="${INK}" stroke-width="${f(SW * 0.5)}" opacity="0.5"/>`;
  const sh = shop26(70, 1330, 700, 760, T, { oferta: 'off' });
  w += sh.s;
  // tickets que salen volando de la puerta y se escapan
  c.tickets.forEach((t0, i) => {
    const u = t - t0;
    if (u < 0 || u > 2.4) return;
    const dir = i % 2 ? 1 : -1;
    const x = sh.door[0] + dir * (180 + 260 * hash(i * 2.3)) * u * 1.2 + 40 * Math.sin(u * 6 + i);
    const y = sh.door[1] - 520 * u + 120 * u * u * (0.3 + hash(i)) - 80;
    w += ticket26(x, y, 0.9 + 0.5 * easeOut(u / 0.3), T + i, dir * 12 * Math.sin(u * 5 + i));
  });
  // gente mirando el escaparate (de espaldas); mientras María habla se van andando hacia los lados sin entrar
  const SPOTS = [[175, 1418, 3.5, -1], [320, 1432, 3.7, -1], [470, 1412, 3.45, 1]];
  SPOTS.forEach(([x0, y0, scl, dir], i) => {
    const t0 = c.leave[i], u = t - t0, walking = u >= 0;
    const x = walking ? x0 + dir * 360 * u : x0;
    if (x < -220 || x > W + 220) return;
    const o = walking ? { walk: u * 11 + i, bob: -Math.abs(Math.sin(u * 11 + i)) * 2.2, look: dir * 6 }
      : { look: 4 * Math.sin(T * 0.9 + i * 2), bob: breathA(T + i * 0.5, scl) };
    w += placePerson26(x, y0, scl, PEOPLE26[i], o);
  });
  // María: gesto de «uf»
  const ku = clamp((t - c.uf) / 0.3), sigh = t >= c.uf && t < c.uf + 1.8;
  const o = { expr: sigh ? 'happy' : 'surprise', talk: talkR(sc, t), head: sigh ? -8 * ku : 3 * Math.sin(T * 1.4),
    blink: sigh && ku > 0.6 ? true : blinkA(T, 0.6),
    armB: sigh ? { h: lp2([169.5, 152], [181, 86], easeOut(ku)), side: 1, hand: 'open', hs: 1.35, hrot: 150 } : { h: [168, 150], side: 1, hand: 'open', hs: 1.3, hrot: -10 },
    armF: { h: [213, 148], side: -1, hand: 'open', hs: 1.3, hrot: 10 } };
  w += MW26(860, 1600, 4.3, o);
  if (sigh) {
    const ku2 = pop(t, c.uf + 0.1, 0.4);
    w += at(700, 870, ku2, text(TX('uf', 'UF…'), 0, 0, { size: 80, fill: '#FFFFFF', sw: SW * 1.8, sd: 6 }), -8);
    w += at(985, 940 + 50 * clamp((t - c.uf) / 1.5), ku2, `<path d="M0 -26 Q16 0 0 12 Q-16 0 0 -26Z" fill="#8FD3F4" ${st(0.6)}/>`);
  }
  let s = cam(comicZoom(t, 1.07) * lerp(1, 1.03, t / sc.duration), 540, 950, w);
  s += redBox22(540, 330, 1010, [[TX('s1a', 'TUS CLIENTES NO SE ENTERAN'), 76, c.l1], [TX('s1b', 'CADA DÍA SE ESCAPA UNA VENTA'), 70, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5), { lh: 96, pad: 60, rot: lerp(-5, -1.5, clamp(pop(t, c.l1 - 0.1, 0.5))) });
  return s;
};

/* ---------- 2) LA SOLUCIÓN: móvil con Escaparate de Tudela, micro que late y móviles de clientes ---------- */
const MINIS26 = [[900, 720, -6], [915, 980, 5], [895, 1240, -4]];
S[2] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { logo: 0.05, phone: 0, cards: [0.45, 0.85, 1.25, 1.65], mic: 2.0, minis: 2.6, notif: 3.0, every: 0.5, l1: 0.2, l2: 2.0 });
  let w = bg22();
  const PX = 90, PY = 600, PW = 470, PH = 790;
  const kp = pop(t, c.phone, 0.5);
  const scr = (x, y, w2, h2) => {
    let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#F7F2F1"/>`;
    q += `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2 * 0.11)}" fill="${C.red}"/>`;
    q += logoBadge(x + 46, y + h2 * 0.055, 72, 0, 1, 'logoI');
    q += text(TX('marca', 'Escaparate de Tudela'), x + 88, y + h2 * 0.055 + 2, { size: fit(TX('marca', 'Escaparate de Tudela'), 30, w2 - 104), stroke: null, shadow: false, anchor: 'start' });
    ['oferta', 'novedad', 'evento', 'dosx1'].forEach((kind, i) => {
      if (t < c.cards[i]) return;
      const kc = pop(t, c.cards[i], 0.6);
      const cy0 = y + h2 * 0.135 + i * h2 * 0.215 + (1 - kc) * 700;
      q += card22(x + 14, cy0, w2 - 28, h2 * 0.19, kind);
    });
    return q;
  };
  w += at(PX + PW / 2, PY + PH / 2, kp, `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, scr)}</g>`, -2);
  // líneas punteadas hacia los móviles de los clientes
  MINIS26.forEach(([mx, my], j) => {
    const kl = clamp((t - c.minis - 0.15 * j) / 0.4);
    if (kl <= 0) return;
    const x0 = PX + PW - 10, y0 = PY + 260 + j * 200;
    const d = `M${x0} ${y0} Q${f((x0 + mx) / 2)} ${f(Math.min(y0, my) - 120)} ${mx - 100} ${my}`;
    w += `<path d="${d}" fill="none" stroke="${C.red}" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 26" stroke-dashoffset="${f(-T * 90)}" opacity="${f(kl)}"/>`;
  });
  // móviles pequeños (sin caras), con notificación que llega
  const nN = Math.max(0, Math.floor((t - c.notif) / c.every) + 1);
  MINIS26.forEach(([mx, my, rot], j) => {
    const km = pop(t, c.minis + 0.12 * j, 0.5);
    let lastArr = -1;
    for (let i = 0; i < nN; i++) if (i % 3 === j) lastArr = c.notif + i * c.every;
    const arrived = lastArr >= 0 && t >= lastArr;
    const sh = arrived ? 8 * damp(t - lastArr, 40, 8) : 0;
    const mscr = (x, y, w2, h2) => {
      let q = `<rect x="${f(x)}" y="${f(y)}" width="${f(w2)}" height="${f(h2)}" fill="#DCE8F7"/>`;
      q += `<rect x="${f(x + w2 * 0.3)}" y="${f(y + h2 * 0.12)}" width="${f(w2 * 0.4)}" height="${f(h2 * 0.08)}" rx="6" fill="#FFFFFF" opacity="0.8"/>`;
      if (arrived) q += at(x + w2 / 2, y + h2 * 0.5, pop(t, lastArr, 0.4), `<rect x="${f(-w2 * 0.42)}" y="-34" width="${f(w2 * 0.84)}" height="68" rx="16" fill="#FFFFFF" ${st(0.5)}/>` + `<circle cx="${f(-w2 * 0.27)}" r="20" fill="${C.red}"/>` + `<rect x="${f(-w2 * 0.12)}" y="-14" width="${f(w2 * 0.46)}" height="12" rx="6" fill="#D9D1CF"/><rect x="${f(-w2 * 0.12)}" y="6" width="${f(w2 * 0.3)}" height="12" rx="6" fill="#E8E1DF"/>`);
      return q;
    };
    w += at(mx + sh, my, km, phone22(-75, -120, 150, 240, mscr, { sw: 0.7 }), rot);
    if (arrived) w += at(mx + 62, my - 112, pop(t, lastArr, 0.35), notifBadge22(30));
  });
  // micrófono rojo que late, encima del móvil
  const km = pop(t, c.mic, 0.5);
  w += at(PX + PW - 90, PY + PH - 130, km, mic26(70, t));
  if (t >= c.mic) w += flash22(PX + PW - 90, PY + PH - 130, t, c.mic, 190, 5);
  // logo pequeño arriba (va solo: logo con letras)
  w += logoBadge(540, 238, 104, 0, pop(t, c.logo, 0.5), 'logoR');
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.025, t / sc.duration), 540, 900, w);
  s += redBox22(540, 445, 1010, [[TX('s2a', 'PUBLICA EN UN MINUTO…'), 80, c.l1], [TX('s2b', '¡INCLUSO CON LA VOZ!'), 80, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5), { lh: 94, pad: 44, rot: -1.5 });
  return s;
};

/* ---------- 3) LA OFERTA: cartel rojo «PRUÉBALO GRATIS HASTA EL 31 DE ENERO» ---------- */
S[3] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { sign: 0.05, l: [0.15, 0.35, 0.6], flash: 0.35 });
  let s = bg22() + `<g opacity="0.5">${rays(540, 800, 18, t * 8, '#F8D9D3')}</g>`;
  const k = pop(t, c.sign, 0.55);
  const g = redSign26(940, [[TX('s3a', 'PRUÉBALO'), 120, c.l[0]], [TX('s3b', 'GRATIS'), 230, c.l[1]], [TX('s3c', 'HASTA EL 31 DE ENERO'), 84, c.l[2]]], t);
  s += at(540, 790 + 8 * Math.sin(t * 3), k * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), g, lerp(-8, -2.5, clamp(k)));
  s += flash22(540, 760, t, c.flash, 520, 8) + stars26(540, 760, t, c.flash, 46, 1);
  s += sparkSet26(t, c.flash, [[120, 330, 40], [960, 300, 34], [100, 1250, 30], [980, 1240, 36]]);
  return cam(comicZoom(t, 1.08), 540, 800, s) + whiteFlash26(t, c.flash, 0.22, 0.6);
};

/* ---------- 4) CTA: «COMENTA: QUIERO» y «O NOS PASAMOS POR TU COMERCIO» ---------- */
S[4] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { split: 3.5, bubble: 0.1, type: [0.5, 1.3], l1: 0.25, shop: 0.05, clock: 0.5, maria: 0.3, l2: 0.2 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>`;
  if (t < c.split) {
    // parte 1: burbuja blanca enorme con «QUIERO» tecleado
    s += rays(540, 820, 18, t * 7, K.dred);
    const kb = pop(t, c.bubble, 0.55);
    const word = TX('quiero', 'QUIERO');
    const n = Math.floor(word.length * clamp((t - c.type[0]) / (c.type[1] - c.type[0])) + 1e-6);
    s += at(540, 840, kb * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), bubble26(900, 420, word, n, t, { size: 190 }), lerp(-6, -2, clamp(kb)));
    s += at(540, 380, pop(t, c.l1, 0.5), text(TX('s4a', 'COMENTA: QUIERO'), 0, 0, { size: fit(TX('s4a', 'COMENTA: QUIERO'), 112, 980), sw: SW * 2.4, sd: 9 }), -2);
    // icono de comentario pequeño
    s += at(170, 1210, pop(t, c.type[1], 0.45), `<path d="M-60 -44 H60 Q80 -44 80 -24 V24 Q80 44 60 44 H-10 L-44 76 L-36 44 H-60 Q-80 44 -80 24 V-24 Q-80 -44 -60 -44Z" fill="#FFFFFF" ${st(1)}/><circle cx="-30" r="9" fill="${C.red}"/><circle r="9" fill="${C.red}"/><circle cx="30" r="9" fill="${C.red}"/>`, -8);
    s += whiteFlash26(t, c.bubble, 0.22, 0.5) + sparkSet26(t, c.type[1], [[140, 600, 36], [950, 560, 30], [930, 1180, 28], [330, 1240, 22]]);
    if (t >= c.type[1]) s += flash22(540, 840, t, c.type[1], 470, 0);
    return cam(comicZoom(t, 1.07), 540, 820, s);
  }
  // parte 2: tienda con la puerta abierta, reloj «5 MIN» y María que llega sonriendo
  const u = t - c.split;
  s += rays(540, 900, 18, u * 7, K.dred);
  const ks = pop(u, c.shop, 0.55);
  const sh = shop26(80, 1290, 620, 680, T, { open: easeOut(clamp((u - 0.4) / 0.5)), oferta: 'on' });
  s += at(390, 950, ks, `<g transform="translate(-390 -950)">${sh.s}</g>`, lerp(-4, 0, clamp(ks)));
  // reloj 5 MIN
  const kc = pop(u, c.clock, 0.5);
  s += at(855, 540, kc, clock26(100, u) + `<g transform="translate(0 156)">${box22(230, 84, '#FFFFFF', { r: 42, sd: 8, sw: 0.9 })}${text(TX('min5', '5 MIN'), 0, 3, { size: 54, fill: C.red, stroke: null, shadow: false })}</g>`, 6 * Math.sin(u * 3));
  // María llega desde la derecha dando saltitos, de frente y sonriendo
  const km = clamp((u - c.maria) / 0.8);
  const mx = lerp(1250, 830, easeOut(km)), hop = km < 1 ? -Math.abs(Math.sin(u * 11)) * 26 : 0;
  const arrived = km >= 1;
  const o = { expr: arrived ? 'joy' : 'happy', talk: talkR(sc, t), head: 3 * Math.sin(T * 1.5),
    armF: arrived ? { h: [219 + 2 * Math.sin(u * 13), 76], side: -1, hand: 'open', hrot: 14 * Math.sin(u * 13), hs: 1.4 } : { h: [214, 150], side: -1, hand: 'open', hs: 1.3 },
    armB: { h: [168, 150], side: 1, hand: 'open', hs: 1.3, hrot: -10 } };
  s += `<g transform="translate(0 ${f(hop)})">${MW26(mx, 1370, 3.6, o)}</g>`;
  s += redBox22(540, 330, 1010, [[TX('s4b', 'O NOS PASAMOS'), 92, c.l2], [TX('s4c', 'POR TU COMERCIO'), 92, c.l2 + 0.25, K.yel]], u, pop(u, c.l2 - 0.1, 0.5), { lh: 108, pad: 52, rot: -2 });
  s += whiteFlash26(u, 0, 0.22, 0.6) + sparkSet26(u, 0.6, [[130, 620, 34], [970, 1080, 28], [120, 1250, 24]]);
  if (u >= 0.9) s += flash22(330, 1000, u, 0.9, 200, 4);
  return cam(comicZoom(u, 1.07), 540, 900, s);
};

/* ---------- 5) CIERRE: pantalla roja, logo (icono, porque el nombre va escrito), nombre, lema y web ---------- */
S[5] = (t, T, sc) => {
  hd26(T);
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

/* ============================ STORY (10 s) ============================ */
// Todo lo importante entre y=250 y y=1250 (subtítulos en 1250–1500; el último 20 % queda libre para el sticker).
/* ---------- 10) puerta con el cartel y María golpeando + «¿TIENES UN COMERCIO EN TUDELA?» ---------- */
S[10] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { knocks: [0.1, 0.45, 0.8], l1: 0.15, l2: 0.4 });
  // la misma puerta, reducida: se ve la pared crema de dentro alrededor
  const k = 0.66, y0 = 360;
  let s = bg22() + `<rect x="0" y="${f(y0 + k * 1880)}" width="${W}" height="${H}" fill="#E9D7CC"/>`;
  const cid = 'sd' + (uid++);
  s += `<clipPath id="${cid}"><rect x="0" y="0" width="${W}" height="${f(y0 + k * 1880)}"/></clipPath>`;
  s += `<g clip-path="url(#${cid})"><g transform="translate(540 ${y0}) scale(${k}) translate(-540 -60)">${doorScene26(t, T, { knocks: c.knocks, talk: sc.talk || [[0.3, 2.9]], tocPos: [[860, 1010, -10], [920, 1150, 9], [850, 1290, -7]] })}</g></g>`;
  // zócalo y suelo
  s += `<line x1="0" y1="${f(y0 + k * 1880)}" x2="${W}" y2="${f(y0 + k * 1880)}" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  s += redBox22(540, 300, 1010, [[TX('st1a', '¿TIENES UN COMERCIO'), 88, c.l1], [TX('st1b', 'EN TUDELA?'), 96, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5), { lh: 104, pad: 44, rot: lerp(-6, -2, clamp(pop(t, c.l1 - 0.1, 0.5))) });
  return s;
};
/* ---------- 11) cartel rojo «PRUÉBALO CON TODAS LAS VENTAJAS» / «GRATIS HASTA EL 31 DE ENERO» ---------- */
S[11] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { sign: 0.05, l: [0.15, 0.4, 0.65, 0.85], flash: 0.4 });
  let s = bg22() + `<g opacity="0.5">${rays(540, 740, 18, t * 8, '#F8D9D3')}</g>`;
  const k = pop(t, c.sign, 0.55);
  const g = redSign26(960, [[TX('st2a', 'PRUÉBALO CON'), 92, c.l[0]], [TX('st2b', 'TODAS LAS VENTAJAS'), 92, c.l[1]], [TX('st2c', 'GRATIS'), 220, c.l[2]], [TX('st2d', 'HASTA EL 31 DE ENERO'), 96, c.l[3]]], t, { pad: 100 });
  s += at(540, 740 + 8 * Math.sin(t * 3), k * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), g, lerp(-8, -2.5, clamp(k)));
  s += flash22(540, 760, t, c.flash, 520, 8) + stars26(540, 760, t, c.flash, 46, 1, 1240);
  s += sparkSet26(t, c.flash, [[110, 290, 36], [970, 280, 30], [90, 1200, 28], [990, 1190, 32]]);
  return cam(comicZoom(t, 1.08), 540, 760, s) + whiteFlash26(t, c.flash, 0.22, 0.6);
};
/* ---------- 12) fondo rojo, burbuja «ESCRÍBEME: QUIERO» y flecha hacia abajo (al sticker) ---------- */
S[12] = (t, T, sc) => {
  hd26(T);
  const c = cues(sc, { bubble: 0.05, type: [0.35, 1.0], arrow: 0.9 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 640, 18, t * 7, K.dred);
  const kb = pop(t, c.bubble, 0.55);
  const pre = TX('st3a', 'ESCRÍBEME:'), word = TX('quiero', 'QUIERO');
  const n = Math.floor(word.length * clamp((t - c.type[0]) / (c.type[1] - c.type[0])) + 1e-6);
  let g = bubble26(920, 520, word, n, t, { size: 180, ty: 70 });
  g += text(pre, 0, -130, { size: fit(pre, 100, 800), fill: INK, stroke: null, shadow: false });
  s += at(540, 640, kb * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), g, lerp(-6, -2, clamp(kb)));
  s += arrow26(540, 1080, 170, pop(t, c.arrow, 0.5), t);
  s += whiteFlash26(t, c.bubble, 0.22, 0.5) + sparkSet26(t, c.type[1], [[130, 330, 36], [960, 320, 30], [120, 1100, 26], [960, 1120, 30]]);
  if (t >= c.type[1]) s += flash22(540, 660, t, c.type[1], 480, 0);
  return s;
};

/* ============================ HISTORIAS ESTÁTICAS (encuesta y respuesta) ============================ */
// Imágenes fijas 1080x1920 para dos stories (config26.historias.json). María igual que en el vídeo.
// Zonas: nada importante por encima de y=250; en la 20, la franja y=1400–1680 queda libre para el sticker de encuesta.
function card26(wd, ht, lines, o = {}) {
  let g = box22(wd, ht, o.fill || '#FFFFFF', { r: 30, sd: 14, sw: 1.2 });
  if (o.dash) g += `<rect x="${f(-wd / 2 + 16)}" y="${f(-ht / 2 + 16)}" width="${f(wd - 32)}" height="${f(ht - 32)}" rx="18" fill="none" stroke="${o.dash}" stroke-width="${f(SW * 0.55)}" stroke-dasharray="20 12" opacity="0.8"/>`;
  lines.forEach(([str, size, y, col, stroke]) => { g += text(str, 0, y, { size: fit(str, size, wd - 70), fill: col, stroke: stroke === undefined ? INK : stroke, sw: SW * 1.8, sd: 6, shadow: stroke !== null }); });
  return g;
}
S[20] = (t, T, sc) => {
  hd26(1.0);
  let s = bg22() + `<g opacity="0.45">${rays(540, 900, 18, 4, '#F8D9D3')}</g>`;
  // María sujeta un cartel en cada mano, a los lados (sin taparle la cara)
  const px = 540, py = 1330, sc_ = 4.9, hy = py - (204 - 128) * sc_;
  s += at(225, hy - 100, 1, card26(290, 240, [['2x1', 140, 6, C.red, '#FFFFFF']], { dash: C.red }), -6);
  s += at(865, hy - 100, 1, card26(320, 250, [['2ª UNIDAD', 58, -50, INK, null], ['GRATIS', 84, 42, C.red, '#FFFFFF']], { dash: C.red }), 5);
  s += MW26(px, py, sc_, { expr: 'happy', head: -5, blink: false, bob: 0, curl: 0,
    armB: { h: [160, 128], side: 1, hand: 'fist', hs: 1.35 }, armF: { h: [220, 128], side: -1, hand: 'fist', hs: 1.35 } });
  // la pregunta
  s += redBox22(540, 400, 1010, [['¿QUÉ PROMOCIÓN', 92, -1], ['CONVIERTE MÁS?', 104, -1, K.yel], ['¿Cuál le gusta más a la gente?', 56, -1]], 1, 1, { lh: 104, pad: 56, rot: -2 });
  s += pill22('¡VOTA AQUÍ!', 540, 1395, 1, { size: 44, fill: '#FFFFFF', col: C.red });
  s += sparkSet26(2, 0, [[110, 680, 34], [970, 660, 30], [90, 1150, 26], [990, 1180, 28]]);
  return s;
};
S[21] = (t, T, sc) => {
  hd26(1.0);
  let s = bg22() + `<g opacity="0.45">${rays(540, 460, 18, 4, '#F8D9D3')}</g>`;
  // la respuesta, en grande
  let g = box22(1000, 400, C.red, { r: 36, sd: 18, sw: 1.3 });
  g += `<rect x="-480" y="-180" width="960" height="360" rx="22" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.6)}" stroke-dasharray="24 14" opacity="0.75"/>`;
  g += text('LA RESPUESTA:', 0, -120, { size: 56, fill: '#FFFFFF', stroke: null, shadow: false });
  g += text('2ª UNIDAD', 0, -28, { size: 104, sw: SW * 2.2, sd: 8 });
  g += text('GRATIS', 0, 96, { size: 150, fill: K.yel, sw: SW * 2.6, sd: 10 });
  s += at(540, 470, 1, g, -2);
  s += at(930, 300, 1, check22(70), 8);
  s += sparkSet26(2, 0, [[70, 250, 34], [1010, 640, 30], [80, 700, 26], [560, 215, 24]]);
  // cartelico de los estudios
  let c = box22(900, 300, '#FFFFFF', { r: 28, sd: 14, sw: 1.1 });
  c += `<rect x="-300" y="-178" width="600" height="72" rx="36" fill="${INK}" transform="translate(6 6)"/><rect x="-300" y="-178" width="600" height="72" rx="36" fill="${C.red}" ${st(0.9)}/>`;
  c += text('SEGÚN DIFERENTES ESTUDIOS', 0, -142, { size: fit('SEGÚN DIFERENTES ESTUDIOS', 40, 560), fill: '#FFFFFF', stroke: null, shadow: false });
  c += text('conseguir algo GRATIS', 0, -32, { size: 58, fill: INK, stroke: null, shadow: false });
  c += text('atrae mucho más', 0, 38, { size: 58, fill: C.red, stroke: null, shadow: false });
  c += text('y convierte mejor', 0, 104, { size: 50, fill: INK, stroke: null, shadow: false });
  s += at(540, 900, 1, c, 1.5);
  // María, contenta, señala la respuesta
  s += MW26(560, 1690, 4.2, { expr: 'sparkle', head: 4, blink: false, bob: 0, curl: 0,
    armF: { h: [216, 72], side: -1, hand: 'point', dir: -70, hs: 1.4 }, armB: { h: [168, 150], side: 1, hand: 'thumb', hs: 1.35 } });
  s += sparkSet26(2, 0, [[110, 1180, 34], [960, 1200, 30], [120, 1480, 26], [980, 1460, 28]]);
  return s;
};
