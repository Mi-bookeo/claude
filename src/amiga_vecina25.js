/* Vídeo 25 — dos personajes nuevos, DE FRENTE y con cuello (regla del CLAUDE.md), con la misma construcción que María
   (src/maria.js): contorno negro de grosor constante, colores planos, sombra dura en el lado izquierdo.
   Sistema local igual que María: suelo y=204, centro x=190, cabeza en (190, 91.5).
   - AMIGA (placeAmiga): chica joven con ropa de invierno. Media melena lisa negra con flequillo, gorro de lana verde
     con pompón blanco, bufanda verde con flecos, plumífero mostaza acolchado, vaqueros azul marino y botas marrones
     con borde de borreguito.
   - VECINA (placeVecina): chica algo mayor con abrigo. Pelo castaño rojizo recogido en un moño alto con dos mechones,
     pendientes de perla, abrigo largo verde azulado cruzado (botones dorados y cinturón), fular beige, medias oscuras
     y botas altas granates. Ojos un poco más pequeños y arruguitas de sonrisa.
   o: expr ('happy'|'joy'|'sparkle'|'wink'|'surprise'|'sad'|'curious'), talk (0..1), blink, head (grados), bob,
      sway (vaivén de pelo/pompón, grados), look [dx, dy] (pupilas),
      armF / armB = { h:[x,y] mano, side:±1 codo, hand:'fist'|'open'|'point'|'thumb'|'phone', hs, dir, rot, hrot }
   Las manos se dibujan con hand11 (src/v11.js). */
'use strict';

const AV25 = {
  skin: '#F6C9A0', skinS: '#E9B88F', nose: '#D9A27A',
  // amiga
  aHair: '#2B2024', aHairL: '#4E3D44', aBrow: '#2B2024', aCoat: '#F2C12E', aCoatS: '#C99A1E', aCoatD: '#D9A923',
  aScarf: '#2E9E4F', aScarfS: '#22783B', aHat: '#2E9E4F', aHatS: '#22783B', aJeans: '#2D4A6B', aJeansS: '#22394F',
  aBoot: '#7A4A2A', aBootS: '#5A3620', aFur: '#FFF5E6',
  // vecina
  vHair: '#8A3B1F', vHairL: '#B45A35', vBrow: '#6E2E18', vCoat: '#2F7F78', vCoatS: '#22605A', vCoatD: '#1C504B',
  vScarf: '#E8D3B0', vScarfS: '#CDB48C', vBtn: '#F2C12E', vTights: '#3A3434', vBoot: '#8E1B1B', vBootS: '#6A1414',
  shF: [204.5, 121], shB: [175.5, 121]
};

// cara (misma familia que la de María, con cejas y tamaño de ojos propios)
function face25(o, w, P) {
  const e = o.expr || 'happy', m = clamp(o.talk || 0), lx = o.look ? o.look[0] : 0, ly = o.look ? o.look[1] : 0;
  const L = (d, sw = 1.4, col = INK) => `<path d="${d}" stroke="${col}" stroke-width="${w(sw)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const E = [183.6, 196.4], EY = 90.3, MX = 190, MY = 100.4, es = P.eye || 1;
  let s = `<ellipse cx="181.6" cy="97.6" rx="3" ry="1.8" fill="${C.pink}" opacity="0.7"/><ellipse cx="198.4" cy="97.6" rx="3" ry="1.8" fill="${C.pink}" opacity="0.7"/>`;
  if (P.freckles) [[180, 95.4], [182.4, 96.6], [184.4, 95.2], [195.6, 95.2], [197.6, 96.6], [200, 95.4]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="0.55" fill="#C98A5E"/>`; });
  // cejas
  const br = P.brow;
  if (e === 'surprise' || e === 'sparkle' || e === 'curious') s += L('M180.6 82.6 Q183.4 80.6 186.4 82.2 M193.6 82.2 Q196.6 80.6 199.4 82.6', 1.5, br);
  else if (e === 'sad') s += L('M180.6 84.4 Q183.6 84 186.4 82.4 M193.6 82.4 Q196.4 84 199.4 84.4', 1.5, br);
  else if (e === 'wink') s += L('M180.6 85 Q183.4 84.2 186.4 84.8 M193.6 83 Q196.6 81.6 199.4 83.4', 1.5, br);
  else s += L('M180.6 84.6 Q183.4 83 186.4 84.2 M193.6 84.2 Q196.6 83 199.4 84.6', 1.5, br);
  // ojos
  const eye = (x, big) => `<ellipse cx="${f(x + lx)}" cy="${f(EY + ly)}" rx="${f((big ? 2.9 : 2.6) * es)}" ry="${f((big ? 3.4 : 3.1) * es)}" fill="${INK}"/>` +
    `<circle cx="${f(x + lx + 0.9 * es)}" cy="${f(EY + ly - 1.1 * es)}" r="${f((big ? 1.25 : 1.05) * es)}" fill="#FFFFFF"/><circle cx="${f(x + lx - 0.8 * es)}" cy="${f(EY + ly + 1.3 * es)}" r="0.5" fill="#FFFFFF"/>`;
  const lash = x => P.lash === false ? '' : L(x < 190 ? `M${f(x - 2.3)} ${f(EY - 2.6)} L${f(x - 3.6)} ${f(EY - 3.6)}` : `M${f(x + 2.3)} ${f(EY - 2.6)} L${f(x + 3.6)} ${f(EY - 3.6)}`, 1.2);
  const arc = x => L(`M${f(x - 2.7)} ${f(EY + 0.8)} Q${x} ${f(EY - 2.2)} ${f(x + 2.7)} ${f(EY + 0.8)}`, 1.6);
  if (o.blink && e !== 'wink' && e !== 'joy') s += L(`M${E[0] - 2.6} ${EY + 0.4} Q${E[0]} ${EY + 1.8} ${E[0] + 2.6} ${EY + 0.4} M${E[1] - 2.6} ${EY + 0.4} Q${E[1]} ${EY + 1.8} ${E[1] + 2.6} ${EY + 0.4}`, 1.4);
  else if (e === 'joy') s += arc(E[0]) + arc(E[1]);
  else if (e === 'wink') s += arc(E[0]) + eye(E[1]) + lash(E[1]);
  else if (e === 'surprise') E.forEach(x => { s += `<ellipse cx="${x}" cy="${EY}" rx="3" ry="3.4" fill="#FFFFFF" stroke="${INK}" stroke-width="${w(1.3)}"/><circle cx="${f(x + lx * 0.5)}" cy="${f(EY + 0.3 + ly * 0.5)}" r="1.5" fill="${INK}"/>`; });
  else if (e === 'sad') E.forEach(x => { s += eye(x, false) + L(`M${f(x - 2.8)} ${f(EY - 2.2)} Q${x} ${f(EY - 3.6)} ${f(x + 2.8)} ${f(EY - 2.2)}`, 1.1); });
  else E.forEach(x => { s += eye(x, e === 'sparkle' || e === 'curious') + lash(x); });
  if (e === 'sparkle') s += `<path d="M${f(E[1] + 4.6)} ${f(EY - 4.6)} l0.7 -1.6 0.7 1.6 1.6 0.7 -1.6 0.7 -0.7 1.6 -0.7 -1.6 -1.6 -0.7z" fill="#FFFFFF" stroke="${INK}" stroke-width="${w(0.6)}"/>`;
  // arruguitas de sonrisa (vecina)
  if (P.lines) s += L(`M${f(E[0] - 4.4)} ${f(EY + 0.6)} l-1.6 0.9 M${f(E[0] - 4.2)} ${f(EY + 2.4)} l-1.4 0.2 M${f(E[1] + 4.4)} ${f(EY + 0.6)} l1.6 0.9 M${f(E[1] + 4.2)} ${f(EY + 2.4)} l1.4 0.2`, 0.8, '#B98A66');
  // nariz
  s += L('M190.4 93.2 Q188.9 95 190.6 96.1', 1, AV25.nose);
  // boca
  const grin = e === 'sparkle' || e === 'joy' || e === 'wink';
  if (m > 0.05) {
    const hw = grin ? 4.4 : 3.8, op = (grin ? 1.8 : 0.9) + 5.2 * m;
    s += `<path d="M${f(MX - hw)} ${MY} Q${MX} ${f(MY + 0.8)} ${f(MX + hw)} ${MY} Q${MX} ${f(MY + op)} ${f(MX - hw)} ${MY}Z" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.4)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(MX - hw * 0.7)} ${f(MY + 0.35)} Q${MX} ${f(MY + 1.1)} ${f(MX + hw * 0.7)} ${f(MY + 0.35)}" stroke="#FFFFFF" stroke-width="${w(1)}" fill="none" stroke-linecap="round"/>`;
  } else if (e === 'surprise' || e === 'curious') s += `<ellipse cx="${MX}" cy="${f(MY + 1.2)}" rx="${e === 'curious' ? 1.5 : 1.8}" ry="${e === 'curious' ? 1.9 : 2.4}" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.3)}"/>`;
  else if (e === 'sad') s += L(`M${MX - 3.6} ${MY + 2.2} Q${MX} ${MY - 1} ${MX + 3.6} ${MY + 2.2}`, 1.5);
  else {
    const hw = grin ? 4.6 : 4.2, dp = grin ? 5.4 : 3.6;
    s += `<path d="M${f(MX - hw)} ${f(MY - 0.3)} Q${MX} ${f(MY + dp)} ${f(MX + hw)} ${f(MY - 0.3)} Q${MX} ${f(MY + 0.9)} ${f(MX - hw)} ${f(MY - 0.3)}Z" fill="${C.dred}" stroke="${INK}" stroke-width="${w(1.3)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f(MX - hw * 0.72)} ${f(MY + 0.25)} Q${MX} ${f(MY + 1.5)} ${f(MX + hw * 0.72)} ${f(MY + 0.25)}" stroke="#FFFFFF" stroke-width="${w(0.9)}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}

// brazo con manga (dos segmentos con codo) y mano de hand11; cuff = color del puño de la manga
function sleeveArm25(S, A, w, back, col, colS, cuff) {
  const L_ = 18.4;
  let H = A.h || [S[0] + (back ? -5.5 : 5.5), 156];
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 0.01;
  const max = 2 * L_ - 0.01;
  if (d > max) { H = [S[0] + dx / d * max, S[1] + dy / d * max]; dx = H[0] - S[0]; dy = H[1] - S[1]; d = max; }
  const hg = Math.sqrt(Math.max(0, L_ * L_ - d * d / 4)), sd = A.side || (back ? 1 : -1);
  const E = [(S[0] + H[0]) / 2 - dy / d * hg * sd, (S[1] + H[1]) / 2 + dx / d * hg * sd];
  // la manga acaba un poco antes de la mano
  const q = 0.8, Hc = [lerp(E[0], H[0], q), lerp(E[1], H[1], q)];
  const pd = `M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(Hc[0])} ${f(Hc[1])}`, wd = 8.4;
  let s = `<path d="${pd}" fill="none" stroke="${INK}" stroke-width="${f(wd + +w(3))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="${back ? colS : col}" stroke-width="${f(wd - +w(3))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += hand11(A.hand || 'fist', H, w, Object.assign({ fill: AV25.skin, hs: 1.2 }, A));
  if (cuff) {
    const a = Math.atan2(H[1] - E[1], H[0] - E[0]) * 180 / PI;
    s += `<g transform="translate(${f(Hc[0])} ${f(Hc[1])}) rotate(${f(a)})"><rect x="-1.8" y="-4.9" width="3.6" height="9.8" rx="1.6" fill="${cuff}" stroke="${INK}" stroke-width="${w(2)}"/></g>`;
  }
  return s;
}

/* ===================== AMIGA ===================== */
function amigaGirl(o) {
  const k = o.k || 1, w = v => f(v * k), st = (v = 3) => `stroke="${INK}" stroke-width="${w(v)}" stroke-linejoin="round"`;
  const F = o.armF || {}, B = o.armB || {}, sway = o.sway || 0;
  let g = '';
  // piernas (vaqueros) y botas con borreguito
  g += `<rect x="180.6" y="160" width="8" height="34" rx="2.6" fill="${AV25.aJeansS}" ${st()}/><rect x="191.4" y="160" width="8" height="34" rx="2.6" fill="${AV25.aJeans}" ${st()}/>`;
  const boot = (x, col) => `<path d="M${x} 204 V192 Q${x} 189.6 ${x + 2.4} 189.6 H${x + 7.4} Q${x + 9.8} 189.6 ${x + 9.8} 192 V198 Q${x + 11.6} 198.6 ${x + 11.6} 201.6 V204Z" fill="${col}" ${st(2.6)}/>`;
  g += boot(179.2, AV25.aBootS) + `<g transform="translate(380 0) scale(-1 1)">${boot(178.8, AV25.aBoot)}</g>`;
  g += `<rect x="178.4" y="188.4" width="11.6" height="4.6" rx="2.3" fill="${AV25.aFur}" ${st(2)}/><rect x="190" y="188.4" width="11.6" height="4.6" rx="2.3" fill="${AV25.aFur}" ${st(2)}/>`;
  let b = '';
  // pelo trasero (media melena lisa)
  b += `<g transform="rotate(${f(sway * 0.4)} 190 80)"><path d="M172.4 86 Q170.6 104 173.2 111.4 Q181 113.6 190 113.2 Q199 113.6 206.8 111.4 Q209.4 104 207.6 86 Z" fill="${AV25.aHair}" ${st()}/>` +
    `<path d="M176 100 Q175.6 106 177.4 110 M203.6 101 Q204.4 106 202.6 110" stroke="${AV25.aHairL}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/></g>`;
  // cuello
  b += `<rect x="186.3" y="103" width="7.4" height="10" rx="2" fill="${AV25.skinS}" ${st()}/>`;
  // plumífero acolchado (hasta la cadera)
  const coat = 'M178.6 112.6 Q190 116.6 201.4 112.6 L206.6 117.4 Q208.6 140 207.4 163.4 Q190 166.6 172.6 163.4 Q171.4 140 173.4 117.4Z';
  b += `<path d="${coat}" fill="${AV25.aCoat}"/><path d="M178.6 112.6 L183.4 114.6 L181.8 165.2 Q176.2 164.6 172.6 163.4 Q171.4 140 173.4 117.4Z" fill="${AV25.aCoatS}"/>`;
  [125.4, 136.6, 147.8, 157.6].forEach(y => { b += `<path d="M${f(173.6)} ${f(y)} Q190 ${f(y + 2.4)} ${f(206.4)} ${f(y)}" stroke="${AV25.aCoatD}" stroke-width="${w(1.6)}" fill="none" stroke-linecap="round"/>`; });
  b += `<path d="M190 117 V165.4" stroke="${INK}" stroke-width="${w(1.6)}"/><rect x="188.6" y="128" width="2.8" height="4.4" rx="1" fill="#C9CED6" stroke="${INK}" stroke-width="${w(1.1)}"/>`;
  b += `<path d="M183 121 L182.2 158" stroke="#FFFFFF" stroke-width="${w(1.3)}" stroke-linecap="round" opacity="0.35"/>`;
  b += `<path d="${coat}" fill="none" ${st()}/>`;
  // brazos (mangas del plumífero, puño verde)
  b += sleeveArm25(AV25.shB, B, w, true, AV25.aCoat, AV25.aCoatS, AV25.aScarfS) + sleeveArm25(AV25.shF, F, w, false, AV25.aCoat, AV25.aCoatS, AV25.aScarf);
  // hombros acolchados
  b += `<circle cx="176.2" cy="118.4" r="5.6" fill="${AV25.aCoatS}" ${st()}/><circle cx="203.8" cy="118.4" r="5.6" fill="${AV25.aCoat}" ${st()}/>`;
  // bufanda verde con flecos
  b += `<path d="M179 108.6 Q190 113.4 201 108.6 Q203.6 112 201.6 116.4 Q190 120.6 178.4 116.4 Q176.4 112 179 108.6Z" fill="${AV25.aScarf}" ${st()}/>`;
  b += `<path d="M183 114 L180.2 134.8 H187.2 L188.4 116.4Z" fill="${AV25.aScarfS}" ${st(2.6)}/>`;
  b += `<path d="M181 134.8 v3.4 M183.6 134.8 v3.6 M186.2 134.8 v3.4" stroke="${INK}" stroke-width="${w(1.6)}" stroke-linecap="round"/>`;
  b += `<path d="M182.2 120 H187.6 M181.6 126 H187.2" stroke="${AV25.aScarf}" stroke-width="${w(1.3)}"/>`;
  if (o.front0) b += o.front0(w);
  // cabeza
  let hd = '';
  hd += `<circle cx="174.6" cy="92" r="3.3" fill="${AV25.skinS}" ${st(2.4)}/><circle cx="205.4" cy="92" r="3.3" fill="${AV25.skinS}" ${st(2.4)}/>`;
  hd += `<ellipse cx="190" cy="91.6" rx="16" ry="16.4" fill="${AV25.skin}" ${st()}/>`;
  // flequillo recto y laterales lisos
  hd += `<path d="M173.4 96 Q171.4 77 179 72.4 L201 72.4 Q208.6 77 206.6 96 Q205.2 90 204 85.4 L176 85.4 Q174.8 90 173.4 96Z" fill="${AV25.aHair}" ${st()}/>`;
  hd += `<path d="M180 85.4 V81.8 M186 85.4 V82.4 M193 85.4 V82.4 M199.6 85.4 V81.8" stroke="${AV25.aHairL}" stroke-width="${w(1.1)}" stroke-linecap="round"/>`;
  hd += face25(o, w, { brow: AV25.aBrow, freckles: true });
  // gorro de lana con vuelta y pompón
  hd += `<path d="M174.4 77.4 Q174 60.6 190 59.6 Q206 60.6 205.6 77.4Z" fill="${AV25.aHat}" ${st()}/>`;
  hd += `<path d="M176 76 Q176.6 63.6 186 61" stroke="${AV25.aHatS}" stroke-width="${w(2.4)}" fill="none" stroke-linecap="round"/>`;
  [182.4, 190, 197.6].forEach(x => { hd += `<path d="M${x} ${x === 190 ? 61.4 : 63} V73.6" stroke="${AV25.aHatS}" stroke-width="${w(1.2)}" stroke-linecap="round"/>`; });
  hd += `<rect x="172.2" y="73.6" width="35.6" height="7.6" rx="3.4" fill="${AV25.aHatS}" ${st()}/>`;
  hd += `<path d="M175.6 77.4 H204.4" stroke="#FFFFFF" stroke-width="${w(1.2)}" stroke-dasharray="${w(1.6)} ${w(1.6)}" opacity="0.6"/>`;
  hd += `<g transform="rotate(${f(sway)} 190 60)"><circle cx="190" cy="56.4" r="5.6" fill="#FFFFFF" ${st()}/><path d="M187.4 54.6 l1.4 1 M191 53.6 l0.6 1.4 M192.4 57.2 l-1 0.6" stroke="#D9D1CF" stroke-width="${w(1)}" stroke-linecap="round"/></g>`;
  b += `<g transform="rotate(${f(o.head || 0)} 190 106)">${hd}</g>`;
  if (o.front) b += o.front(w);
  g += `<g transform="translate(0 ${f(o.bob || 0)})">${b}</g>`;
  return g;
}
function placeAmiga(px, py, sc, o) {
  o.k = SW / (3 * sc);
  return `<g transform="translate(${f(px - 190 * sc)} ${f(py - 204 * sc)}) scale(${f(sc)})">${amigaGirl(o)}</g>`;
}

/* ===================== VECINA ===================== */
function vecinaGirl(o) {
  const k = o.k || 1, w = v => f(v * k), st = (v = 3) => `stroke="${INK}" stroke-width="${w(v)}" stroke-linejoin="round"`;
  const F = o.armF || {}, B = o.armB || {}, sway = o.sway || 0;
  let g = '';
  // medias oscuras y botas altas granates
  g += `<rect x="181.4" y="172" width="6.6" height="20" rx="2.4" fill="${AV25.vTights}" ${st()}/><rect x="192" y="172" width="6.6" height="20" rx="2.4" fill="${AV25.vTights}" ${st()}/>`;
  const boot = (x, col) => `<path d="M${x} 204 V184 Q${x} 181.6 ${x + 2.2} 181.6 H${x + 6.6} Q${x + 8.8} 181.6 ${x + 8.8} 184 V198.4 Q${x + 11} 199 ${x + 11} 201.8 V204Z" fill="${col}" ${st(2.6)}/>`;
  g += boot(180.2, AV25.vBootS) + `<g transform="translate(380 0) scale(-1 1)">${boot(179.8, AV25.vBoot)}</g>`;
  let b = '';
  // mechones laterales sueltos (detrás)
  b += `<g transform="rotate(${f(sway * 0.5)} 190 86)"><path d="M173.2 86 Q170.4 96 172.6 105 Q175 102 175.6 96Z M206.8 86 Q209.6 96 207.4 105 Q205 102 204.4 96Z" fill="${AV25.vHair}" ${st(2.6)}/></g>`;
  // cuello
  b += `<rect x="186.3" y="103" width="7.4" height="10" rx="2" fill="${AV25.skinS}" ${st()}/>`;
  // abrigo largo cruzado (hasta la rodilla)
  const coat = 'M178.8 112.6 Q190 116.4 201.2 112.6 L206.4 117 Q207.6 134 207 146 L212 175 Q190 179.4 168 175 L173 146 Q172.4 134 173.6 117Z';
  b += `<path d="${coat}" fill="${AV25.vCoat}"/><path d="M178.8 112.6 L183.6 114.4 L180.4 177.6 Q173.6 176.6 168 175 L173 146 Q172.4 134 173.6 117Z" fill="${AV25.vCoatS}"/>`;
  // solapas, cruce, cinturón y botones
  b += `<path d="M180 113.6 L186.6 128.6 L183.4 131.6 L176.8 119Z M200 113.6 L193.4 128.6 L196.6 131.6 L203.2 119Z" fill="${AV25.vCoatD}" ${st(2.4)}/>`;
  b += `<path d="M193.4 128.6 L196 177.8" stroke="${INK}" stroke-width="${w(1.6)}"/>`;
  b += `<path d="M172.8 145.4 Q190 148.6 207.2 145.4 L207.4 150.4 Q190 153.6 172.6 150.4Z" fill="${AV25.vCoatD}" ${st(2.4)}/>`;
  b += `<rect x="191" y="145.2" width="7.2" height="6.4" rx="1.2" fill="none" stroke="${AV25.vBtn}" stroke-width="${w(1.6)}"/>`;
  [[185.4, 136], [199.4, 136], [185.8, 159], [200.4, 159]].forEach(([x, y]) => { b += `<circle cx="${x}" cy="${y}" r="1.7" fill="${AV25.vBtn}" stroke="${INK}" stroke-width="${w(1.2)}"/>`; });
  b += `<path d="M175.6 158 L174.6 170 M205 158 L206 170" stroke="${AV25.vCoatD}" stroke-width="${w(1.3)}" stroke-linecap="round"/>`;
  b += `<path d="M182 120 L180.8 142" stroke="#FFFFFF" stroke-width="${w(1.3)}" stroke-linecap="round" opacity="0.3"/>`;
  b += `<path d="${coat}" fill="none" ${st()}/>`;
  // brazos (mangas del abrigo, puño oscuro)
  b += sleeveArm25(AV25.shB, B, w, true, AV25.vCoat, AV25.vCoatS, AV25.vCoatD) + sleeveArm25(AV25.shF, F, w, false, AV25.vCoat, AV25.vCoatS, AV25.vCoatD);
  b += `<circle cx="176.4" cy="118.2" r="5.2" fill="${AV25.vCoatS}" ${st()}/><circle cx="203.6" cy="118.2" r="5.2" fill="${AV25.vCoat}" ${st()}/>`;
  // fular beige al cuello
  b += `<path d="M180 109.6 Q190 114.4 200 109.6 Q202.4 113 200.2 117 Q190 121 179.8 117 Q177.6 113 180 109.6Z" fill="${AV25.vScarf}" ${st()}/>`;
  b += `<path d="M183.4 116.4 Q186 121.4 184.6 126.4 L188.6 125 Q189.6 120 187.8 117.4Z" fill="${AV25.vScarfS}" ${st(2.4)}/>`;
  if (o.front0) b += o.front0(w);
  // cabeza
  let hd = '';
  // moño alto
  hd += `<g transform="rotate(${f(sway * 0.3)} 190 66)"><circle cx="190" cy="64.4" r="8.6" fill="${AV25.vHair}" ${st()}/><path d="M184.6 62.4 Q190 58.6 195.4 62.4 M184.2 66.6 Q190 70 195.8 66.6" stroke="${AV25.vHairL}" stroke-width="${w(1.3)}" fill="none" stroke-linecap="round"/></g>`;
  hd += `<circle cx="174.6" cy="92" r="3.3" fill="${AV25.skinS}" ${st(2.4)}/><circle cx="205.4" cy="92" r="3.3" fill="${AV25.skinS}" ${st(2.4)}/>`;
  hd += `<circle cx="174.4" cy="96.6" r="1.6" fill="#FFFFFF" stroke="${INK}" stroke-width="${w(1.1)}"/><circle cx="205.6" cy="96.6" r="1.6" fill="#FFFFFF" stroke="${INK}" stroke-width="${w(1.1)}"/>`;
  hd += `<ellipse cx="190" cy="92" rx="15.6" ry="16.8" fill="${AV25.skin}" ${st()}/>`;
  // pelo recogido hacia atrás con raya al lado
  hd += `<path d="M174 91 Q171.6 73 186 71.4 Q190 71 194 71.4 Q208.4 73 206 91 Q204.6 82.4 198 80 Q192.4 78.4 186.6 76.6 Q183 79.6 178.4 81.6 Q175.2 85.4 174 91Z" fill="${AV25.vHair}" ${st()}/>`;
  hd += `<path d="M186.6 76.6 Q193 75.4 200 78.8 M180 79 Q177.6 82 176.8 86" stroke="${AV25.vHairL}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/>`;
  hd += face25(o, w, { brow: AV25.vBrow, eye: 0.88, lines: true, lash: false });
  b += `<g transform="rotate(${f(o.head || 0)} 190 106)">${hd}</g>`;
  if (o.front) b += o.front(w);
  g += `<g transform="translate(0 ${f(o.bob || 0)})">${b}</g>`;
  return g;
}
function placeVecina(px, py, sc, o) {
  o.k = SW / (3 * sc);
  return `<g transform="translate(${f(px - 190 * sc)} ${f(py - 204 * sc)}) scale(${f(sc)})">${vecinaGirl(o)}</g>`;
}
// punto local (lx, ly) -> mundo, para los personajes con centro x=190 y suelo y=204
const avPt = (px, py, sc, lx, ly) => [px + (lx - 190) * sc, py + (ly - 204) * sc];
