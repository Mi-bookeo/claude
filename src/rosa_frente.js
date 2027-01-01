/* ROSA DE FRENTE (vídeo 27) — la Rosa de la serie (src/rosa.js, vídeo 03) con su mismo diseño, pero DE FRENTE y con
   cuello (regla del proyecto: todos los personajes de frente, mirando a cámara): pelo castaño con moño arriba,
   pañuelo rojo con lunares blancos, blusa roja de manga corta, delantal blanco con bolsillo crema, pantalón azul
   marino y zapatos marrones. Mediana edad: unas arruguitas de sonrisa junto a los ojos.
   Mismo esqueleto que Pedro de frente (pedro_frente.js): suelo en y=208, centro x=190, cabeza (190,76), hombros 174/206,104.
   o: expr ('happy'|'sparkle'|'joy'|'shock'|'focus'|'proud'), blink, look [dx,dy], talk (0..1), shout (boca muy abierta),
      bob, head (grados), armF / armB = { h:[x,y], side:±1, hand, hs, hrot, dir, L, item(w,x,y) }, armBFront, front(w). */
'use strict';

const RF = { hair: '#5A3A2A', hairL: '#7A5440', scarf: '#D32F2F', scarfS: '#A32323', blouse: '#D32F2F', blouseS: '#A32323',
  apron: '#FFFFFF', apronS: '#E2D6D3', pocket: '#FFF5F3', pants: '#2D4A6B', pantsS: '#22394F', shoe: '#5A4137', cheek: '#F48FB1' };
const RF_SF = [206, 104], RF_SB = [174, 104];

function rosaFrontFace(o, w) {
  const e = o.expr || 'happy', lx = o.look ? o.look[0] : 0, ly = o.look ? o.look[1] : 0, m = clamp(o.talk || 0);
  const L = (d, sw = 1.6, col = INK) => `<path d="${d}" stroke="${col}" stroke-width="${w(sw)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const dot = (cx, cy, r = 2.1) => `<circle cx="${f(cx + lx)}" cy="${f(cy + ly)}" r="${r}" fill="${INK}"/><circle cx="${f(cx + lx + 0.7)}" cy="${f(cy + ly - 0.7)}" r="0.6" fill="#FFFFFF"/>`;
  const big = (cx, cy, r = 3.6) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${INK}" stroke-width="${w(1.2)}"/><circle cx="${f(cx + lx * 0.5)}" cy="${f(cy + ly * 0.5)}" r="${f(r * 0.42)}" fill="${INK}"/>`;
  let s = `<ellipse cx="179.6" cy="84.6" rx="3.4" ry="2.3" fill="${RF.cheek}" opacity="${e === 'shock' ? 0.3 : 0.6}"/><ellipse cx="200.4" cy="84.6" rx="3.4" ry="2.3" fill="${RF.cheek}" opacity="${e === 'shock' ? 0.3 : 0.6}"/>`;
  // cejas
  if (e === 'shock') s += L('M180.6 70.6 Q184 67.6 187.4 69.8 M192.6 69.8 Q196 67.6 199.4 70.6', 1.6);
  else if (e === 'focus') s += L('M181 72.4 L187.2 72.8 M192.8 72.8 L199 72.4', 1.5);
  else s += L('M181 72 Q184 70.4 187 71.6 M193 71.6 Q196 70.4 199 72', 1.4);
  // ojos
  if (o.blink && e !== 'joy' && e !== 'proud') s += L('M181.6 78 Q184 79.2 186.4 78 M193.6 78 Q196 79.2 198.4 78', 1.6);
  else if (e === 'joy' || e === 'proud') s += L('M181.4 78.6 Q184 75.4 186.6 78.6 M193.4 78.6 Q196 75.4 198.6 78.6', 1.8);
  else if (e === 'shock') s += big(184, 77.6) + big(196, 77.6);
  else if (e === 'sparkle') s += `<circle cx="${f(184 + lx)}" cy="${f(77.6 + ly)}" r="2.7" fill="${INK}"/><circle cx="${f(196 + lx)}" cy="${f(77.6 + ly)}" r="2.7" fill="${INK}"/><circle cx="${f(185 + lx)}" cy="${f(76.6 + ly)}" r="1" fill="#FFFFFF"/><circle cx="${f(197 + lx)}" cy="${f(76.6 + ly)}" r="1" fill="#FFFFFF"/>`;
  else if (e === 'focus') s += dot(184, 78.4, 1.8) + dot(196, 78.4, 1.8);
  else s += dot(184, 77.8) + dot(196, 77.8);
  // arruguitas de sonrisa (mediana edad)
  if (e !== 'shock') s += L('M177.6 77 l-1.8 -0.8 M177.6 79 l-1.9 0.5 M202.4 77 l1.8 -0.8 M202.4 79 l1.9 0.5', 0.8);
  // nariz
  s += L('M190 80.6 Q191.4 83.4 189.6 84', 1.1, '#C98E6A');
  // boca
  if (o.shout || e === 'shock') {
    const k = o.shout ? 1 : 0.6;
    s += `<path d="M185.4 87.6 Q190 85.6 194.6 87.6 Q195 ${f(92 + 3 * k)} 190 ${f(93.4 + 3 * k)} Q185 ${f(92 + 3 * k)} 185.4 87.6Z" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.5)}" stroke-linejoin="round"/>`;
    s += `<path d="M187 ${f(91.6 + 2.6 * k)} Q190 ${f(89.6 + 2.6 * k)} 193 ${f(91.6 + 2.6 * k)}" fill="${C.pink}" opacity="0.9"/>`;
  } else if (m > 0.05) s += `<path d="M185.6 87.2 Q190 ${f(88 + lerp(2.4, 6, m))} 194.4 87.2Z" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.5)}" stroke-linejoin="round"/>`;
  else if (e === 'focus') s += L('M187 88 Q190 88.8 193 88', 1.6) + `<path d="M191.4 88.5 Q192 91.4 193.8 90.9 Q195 90.2 194 88.2Z" fill="${C.pink}" stroke="${INK}" stroke-width="${w(1.2)}" stroke-linejoin="round"/>`;
  else if (e === 'happy') s += L('M185.2 86.8 Q190 91.4 194.8 86.8', 1.8);
  else s += `<path d="M185 86.6 Q190 93.6 195 86.6Z" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.5)}" stroke-linejoin="round"/><path d="M186.6 87.2 H193.4 L193 88.4 H187Z" fill="#FFFFFF"/>`;
  return s;
}
function rfArm(S, A, w, back) {
  const { E, H } = ik2(S, A.h, A.side || 1, A.L || 18);
  const sk = back ? C.skinS : C.skin;
  let g = capsule([S, E, H], 7.2, sk, w);
  g += capsule([S, lerp2(S, E, 0.45)], 10.8, back ? RF.blouseS : RF.blouse, w);
  if (A.item) g += A.item(w, H[0], H[1]);
  if (A.hand !== 'none') g += hand11(A.hand || 'fist', H, w, Object.assign({ fill: sk, hs: 1.25 }, A));
  return g;
}
const RFP = {
  restF: { h: [211, 141], side: -1, hand: 'fist', hs: 1.2 },
  restB: { h: [169, 141], side: 1, hand: 'fist', hs: 1.2 }
};
function rosaFront(o) {
  const k = o.k || 1, w = v => f(v * k);
  if (o.onlyArmF) return `<g transform="translate(0 ${f(o.bob || 0)})">${rfArm(RF_SF, o.armF, w, false)}</g>`;   // solo el brazo delantero (por delante de lo que sostiene)
  let g = '';
  // piernas: pantalón azul marino y zapatos marrones
  const wl = o.walk === undefined ? 0 : Math.sin(o.walk), upL = 4 * Math.max(0, wl), upR = 4 * Math.max(0, -wl);
  const leg = (x, up, shoeD) => `<g transform="translate(0 ${f(-up)})"><rect x="${x}" y="146" width="11" height="56" rx="4" fill="${RF.pants}" ${stA(w)}/>` +
    `<path d="M${x + 3} 160 V196" stroke="${RF.pantsS}" stroke-width="${w(1.3)}" stroke-linecap="round"/><path d="${shoeD}" fill="${RF.shoe}" ${stA(w)}/></g>`;
  g += leg(178, upL, 'M175 200.6 h14 a3 3 0 0 1 3 3 v4.4 h-19 a3 3 0 0 1 2 -7.4z');
  g += leg(191, upR, 'M191 200.6 h14 a3 3 0 0 1 2 7.4 h-19 v-4.4 a3 3 0 0 1 3 -3z');
  let b = '';
  // blusa roja y delantal blanco con bolsillo crema y tiras al cuello
  const torso = 'M174.6 99 Q190 94.4 205.4 99 Q211.4 103.6 211.2 120 Q212 138 208 152 H172 Q168 138 168.8 120 Q168.6 103.6 174.6 99Z';
  b += `<path d="${torso}" fill="${RF.blouse}"/><path d="M174.6 99 Q179 97.4 181 97 L179 152 H172 Q168 138 168.8 120 Q168.6 103.6 174.6 99Z" fill="${RF.blouseS}"/><path d="${torso}" fill="none" ${stA(w)}/>`;
  b += `<rect x="185.4" y="87" width="9.2" height="11" rx="2" fill="${C.skinS}" ${stA(w, 2.4)}/>`;
  b += `<path d="M183 96.6 Q190 101.6 197 96.6" fill="none" stroke="${INK}" stroke-width="${w(2.2)}" stroke-linecap="round"/>`;
  const apron = 'M178.6 110 H201.4 Q203 112 203.4 118 L206 154 Q190 158 174 154 L176.6 118 Q177 112 178.6 110Z';
  b += `<path d="M179.4 110.4 L182.6 98.6 M200.6 110.4 L197.4 98.6" stroke="${INK}" stroke-width="${w(3.6)}" stroke-linecap="round"/><path d="M179.4 110.4 L182.6 98.6 M200.6 110.4 L197.4 98.6" stroke="#FFFFFF" stroke-width="${w(1.6)}" stroke-linecap="round"/>`;
  b += `<path d="${apron}" fill="${RF.apron}"/><path d="M178.6 110 H183 L181 156 Q177 155.4 174 154 L176.6 118 Q177 112 178.6 110Z" fill="${RF.apronS}"/><path d="${apron}" fill="none" ${stA(w)}/>`;
  b += `<path d="M174.8 128 Q190 131 205.2 128" stroke="${INK}" stroke-width="${w(1.2)}" fill="none" opacity="0.35"/>`;
  b += `<rect x="184" y="134" width="12" height="11" rx="2.6" fill="${RF.pocket}" ${stA(w, 2.2)}/>`;
  if (o.under) b += o.under(w);
  if (o.armB && !o.armBFront) b += rfArm(RF_SB, o.armB, w, true);
  // cabeza: moño arriba, orejas, cara, pelo con raya y pañuelo rojo con lunares blancos
  let hd = `<circle cx="190" cy="52.6" r="7.4" fill="${RF.hair}" ${stA(w)}/><path d="M185.4 51 Q190 48 194.6 51" stroke="${RF.hairL}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/>`;
  hd += `<ellipse cx="175.6" cy="79" rx="3.1" ry="3.8" fill="${C.skinS}" ${stA(w, 2.4)}/><ellipse cx="204.4" cy="79" rx="3.1" ry="3.8" fill="${C.skinS}" ${stA(w, 2.4)}/>`;
  hd += `<path d="M175.4 74 Q175.6 91.6 190 94.4 Q204.4 91.6 204.6 74 Q204.6 58.4 190 58.4 Q175.4 58.4 175.4 74Z" fill="${C.skin}" ${stA(w)}/>`;
  // pelo: cubre los lados de la frente, mechones hasta las orejas
  hd += `<path d="M174.4 80 Q171.6 60 190 58.2 Q208.4 60 205.6 80 Q204 71 200.6 68.4 Q195 72 190 68.6 Q185 72 179.4 68.4 Q176 71 174.4 80Z" fill="${RF.hair}" ${stA(w)}/>`;
  hd += `<path d="M190 68.6 V64" stroke="${RF.hairL}" stroke-width="${w(1.1)}" stroke-linecap="round"/>`;
  // pañuelo rojo (banda sobre la cabeza) con lunares blancos
  hd += `<path d="M174.6 68.6 Q190 52.4 205.4 68.6 L204.2 63.6 Q190 49.6 175.8 63.6Z" fill="${RF.scarf}" ${stA(w)}/>`;
  [[180, 63], [186, 58.8], [193.6, 58.4], [200, 62.4]].forEach(([x, y]) => { hd += `<circle cx="${x}" cy="${y}" r="1.35" fill="#FFFFFF"/>`; });
  hd += `<path d="M204.8 64.8 L210.4 62 L209.4 67.6Z" fill="${RF.scarf}" ${stA(w, 2.2)}/>`;
  hd += rosaFrontFace(o, w);
  b += `<g transform="rotate(${f(o.head || 0)} 190 96)">${hd}</g>`;
  if (o.armB && o.armBFront) b += rfArm(RF_SB, o.armB, w, true);
  if (o.armF) b += rfArm(RF_SF, o.armF, w, false);
  if (o.front) b += o.front(w);
  g += `<g transform="translate(0 ${f(o.bob || 0)})">${b}</g>`;
  if (o.lean) g = `<g transform="rotate(${f(o.lean)} 190 208)">${g}</g>`;
  return g;
}
// (px,py) = punto del suelo bajo Rosa; sc = escala de la serie
function placeRF(px, py, sc, o) {
  o.k = SW / (3 * sc);
  o.armF = o.armF || RFP.restF; o.armB = o.armB || RFP.restB;
  return `<g transform="translate(${f(px - 190 * sc)} ${f(py - 208 * sc)}) scale(${f(sc)})">${rosaFront(o)}</g>`;
}
const rfPt = (px, py, sc, lx, ly) => [px + (lx - 190) * sc, py + (ly - 208) * sc];
const rfLoc = (px, py, sc, X, Y) => [190 + (X - px) / sc, 208 + (Y - py) / sc];
