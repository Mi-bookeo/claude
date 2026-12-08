/* MARTA DE FRENTE (desde el vídeo 25): la Marta de la serie (vídeos 01 y 11: chica delgada, pelo castaño con coleta y
   pinza roja, vestido azul sin mangas con costura en la cintura, zapatos rojos) redibujada DE FRENTE como el resto de
   personajes: cara a cámara, cuello visible y dos piernas. Misma construcción que María (src/maria.js).
   Sistema local: suelo y=204, centro x=190, cabeza en (190, 91.5).
   o: expr ('happy'|'joy'|'sparkle'|'wink'|'surprise'|'sad'|'curious'), talk, blink, head, bob, pony (vaivén de la
      coleta, grados), look, armF / armB = { h:[x,y], side, hand, hs, dir, rot, hrot } (manos con hand11 de v11.js).
   Usa face25 de src/amiga_vecina25.js. */
'use strict';

const MT = { hair: '#5A3A2A', hairL: '#7E5440', dress: '#3F7CC4', dressS: '#2B5A99', dressD: '#2A5C9E', shoe: '#D32F2F', shoeS: '#8E1B1B',
  skin: '#F6C9A0', skinS: '#E9B88F', shF: [203.6, 118.4], shB: [176.4, 118.4] };

// brazo desnudo (vestido sin mangas), dos segmentos con codo
function mtArm(S, A, w, back) {
  const L_ = 18.2;
  let H = A.h || [S[0] + (back ? -5 : 5), 154];
  let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy) || 0.01;
  const max = 2 * L_ - 0.01;
  if (d > max) { H = [S[0] + dx / d * max, S[1] + dy / d * max]; dx = H[0] - S[0]; dy = H[1] - S[1]; d = max; }
  const hg = Math.sqrt(Math.max(0, L_ * L_ - d * d / 4)), sd = A.side || (back ? 1 : -1);
  const E = [(S[0] + H[0]) / 2 - dy / d * hg * sd, (S[1] + H[1]) / 2 + dx / d * hg * sd];
  const pd = `M${f(S[0])} ${f(S[1])} L${f(E[0])} ${f(E[1])} L${f(H[0])} ${f(H[1])}`, fill = back ? MT.skinS : MT.skin;
  let s = `<path d="${pd}" fill="none" stroke="${INK}" stroke-width="${f(5.6 + +w(3))}" stroke-linecap="round" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="${fill}" stroke-width="${f(5.6 - +w(3))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += hand11(A.hand || 'fist', H, w, Object.assign({ fill: MT.skin, hs: 1.2 }, A));
  return s;
}
function martaGirl(o) {
  const k = o.k || 1, w = v => f(v * k), st = (v = 3) => `stroke="${INK}" stroke-width="${w(v)}" stroke-linejoin="round"`;
  const F = o.armF || {}, B = o.armB || {};
  let g = '';
  // dos piernas y zapatos rojos
  g += `<rect x="181.8" y="166" width="5.8" height="34" rx="2.4" fill="${MT.skinS}" ${st()}/><rect x="192.4" y="166" width="5.8" height="34" rx="2.4" fill="${MT.skin}" ${st()}/>`;
  g += `<path d="M179.2 204 V201.4 Q179.2 198.8 181.8 198.8 H186.8 Q189.4 198.8 189.4 201.4 V204Z" fill="${MT.shoeS}" ${st(2.6)}/><path d="M190.6 204 V201.4 Q190.6 198.8 193.2 198.8 H198.2 Q200.8 198.8 200.8 201.4 V204Z" fill="${MT.shoe}" ${st(2.6)}/>`;
  g += `<path d="M193 200.6 H198" stroke="#FFFFFF" stroke-width="${w(1)}" stroke-linecap="round" opacity="0.5"/>`;
  let b = '';
  // coleta (asoma por el lado izquierdo de la cabeza, con vaivén)
  b += `<g transform="rotate(${f(o.pony || 0)} 176 76)"><path d="M178 74 Q160 70 158.6 88 Q157.6 102 163.6 110.4 Q166.4 99 171.4 92 Q175 86 180.4 82Z" fill="${MT.hair}" ${st()}/>` +
    `<path d="M164 90 Q162.4 98 164.4 104" stroke="${MT.hairL}" stroke-width="${w(1.3)}" fill="none" stroke-linecap="round"/></g>`;
  // cuello
  b += `<rect x="186.4" y="103" width="7.2" height="12" rx="2" fill="${MT.skinS}" ${st()}/>`;
  // vestido azul sin mangas: cuerpo y falda en A, costura en la cintura
  const dress = 'M180 113.6 Q190 118.4 200 113.6 L203.4 116.4 Q204.4 128 203.6 136.6 L210.4 168.6 Q190 173 169.6 168.6 L176.4 136.6 Q175.6 128 176.6 116.4Z';
  b += `<path d="${dress}" fill="${MT.dress}"/><path d="M180 113.6 L184.4 115.8 L180.4 171.6 Q174.6 170.4 169.6 168.6 L176.4 136.6 Q175.6 128 176.6 116.4Z" fill="${MT.dressS}"/>`;
  b += `<path d="M176.2 136.4 Q190 140.4 203.8 136.4" stroke="${INK}" stroke-width="${w(2.4)}" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M184.4 141 L182 168 M195.6 141 L198 168" stroke="${MT.dressD}" stroke-width="${w(1.2)}" stroke-linecap="round"/>`;
  b += `<path d="M181.6 120 L181 132" stroke="#FFFFFF" stroke-width="${w(1.3)}" stroke-linecap="round" opacity="0.4"/>`;
  b += `<path d="${dress}" fill="none" ${st()}/>`;
  b += `<path d="M183.4 114.8 Q190 119.4 196.6 114.8" stroke="${INK}" stroke-width="${w(1.8)}" fill="none" stroke-linecap="round"/>`;
  // brazos
  b += mtArm(MT.shB, B, w, true) + mtArm(MT.shF, F, w, false);
  if (o.front0) b += o.front0(w);
  // cabeza
  let hd = `<circle cx="174.6" cy="92" r="3.3" fill="${MT.skinS}" ${st(2.4)}/><circle cx="205.4" cy="92" r="3.3" fill="${MT.skinS}" ${st(2.4)}/>`;
  hd += `<ellipse cx="190" cy="91.6" rx="15.8" ry="16.4" fill="${MT.skin}" ${st()}/>`;
  // pelo con raya al lado y flequillo barrido (como el de Marta), recogido atrás
  hd += `<path d="M174.2 90 Q172 72 188 70.6 Q206 70 206 88.6 Q204.4 81.4 199.4 79.6 Q191 79 182.6 84.4 Q177 86.4 174.2 90Z" fill="${MT.hair}" ${st()}/>`;
  hd += `<path d="M186 74.6 Q195 73.6 201.6 79 M180 79.6 Q186 76.6 192 76" stroke="${MT.hairL}" stroke-width="${w(1.2)}" fill="none" stroke-linecap="round"/>`;
  // pinza roja
  hd += `<circle cx="177.4" cy="79.4" r="3.4" fill="${C.red}" stroke="${INK}" stroke-width="${w(2)}"/><circle cx="176.6" cy="78.4" r="0.9" fill="#FFFFFF" opacity="0.7"/>`;
  hd += face25(o, w, { brow: MT.hair });
  b += `<g transform="rotate(${f(o.head || 0)} 190 106)">${hd}</g>`;
  if (o.front) b += o.front(w);
  g += `<g transform="translate(0 ${f(o.bob || 0)})">${b}</g>`;
  return g;
}
function placeMartaF(px, py, sc, o) {
  o.k = SW / (3 * sc);
  return `<g transform="translate(${f(px - 190 * sc)} ${f(py - 204 * sc)}) scale(${f(sc)})">${martaGirl(o)}</g>`;
}
