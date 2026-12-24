/* Vídeo 27 — «¡Feliz Navidad!» (felicitación). Se carga DESPUÉS de v22.js (fondo, textos, cajas, init/renderFrame),
   v24.js (cielo de noche, tejados, nieve, colores navideños N24) y maria.js (MARÍA, sin cambios: rizos, diadema negra,
   vestido azul, de frente).
   UN SOLO PLANO CONTINUO con cámara: empieza en primer plano (María de medio cuerpo colgando una bola roja en un árbol
   grande, «Esperemos que se cumplan todos vuestros deseos») y se abre hasta ver el árbol entero; las luces suben en
   espiral, se ilumina entero hasta la estrella y sale «¡FELIZ NAVIDAD!» en el centro.
   La cámara NO escala el dibujo (los contornos se quedarían gordísimos): cada pieza se dibuja ya en coordenadas de
   pantalla con P() y L(), así el contorno es siempre el de la serie (~3 px en base 380).
   Escenas: 0 = primer plano (config27.json), 1 = la cámara se abre, luces en espiral, estrella y texto.
   Render determinista a partir de (t local, T global). Zona de subtítulos (y ≥ 1400) libre de textos; margen superior y ≥ 192. */
'use strict';

const N27 = { tree: '#2E8B57', treeS: '#226B43', treeL: '#3FA06A', trunk: '#7A4A2A', pot: '#D32F2F', potS: '#A32323',
  gold: '#F2C12E', goldS: '#C9961E', dim: '#4C5A55', star0: '#B9A46A', glow: '#FFE7A0',
  bulbs: ['#FF5A4E', '#FFD400', '#5BD27A', '#5AA8FF', '#FF9A3D', '#FFFFFF'] };
// árbol (mundo): centro, vértice del cono, base del cono y semiancho abajo
const TR = { x: 560, apex: 455, bottom: 1545, hw: 450 };
const hw27 = y => TR.hw * clamp((y - TR.apex) / (TR.bottom - TR.apex));
// María (mundo) y bola que cuelga
const M27 = { x: 250, y: 1700, sc: 3.4 };
const BALL = { hook: [362, 1318], r: 30 };
// cámara: primer plano y plano general
const CAM_CU = { z: 3.6, x: 292, y: 1340 }, CAM_WIDE = { z: 1, x: 540, y: 960 };
let CAM = CAM_WIDE;
const P = (x, y) => [(x - CAM.x) * CAM.z + 540, (y - CAM.y) * CAM.z + 960];
const L = v => v * CAM.z;
const pt = (x, y) => { const [a, b] = P(x, y); return `${f(a)} ${f(b)}`; };
const glowId = () => 'g27_' + (uid++);

/* ===================== FONDO: noche, tejados y plaza nevada (con paralaje suave) ===================== */
function back27(T) {
  const zb = 1 + (CAM.z - 1) * 0.3, bx = lerp(540, CAM.x, 0.3), by = lerp(960, CAM.y, 0.3);
  return `<g transform="translate(540 960) scale(${f(zb)}) translate(${f(-bx)} ${f(-by)})">${nightSky24(T, { roofY: 1450 })}</g>`;
}
// suelo nevado de la plaza (mundo): desde y=1450
function ground27() {
  const [, gy] = P(0, 1450);
  return `<rect x="-20" y="${f(gy)}" width="${W + 40}" height="${f(Math.max(0, H - gy + 20))}" fill="#E8EEF7"/>` +
    `<path d="M-20 ${f(gy)} H${W + 20}" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
}

/* ===================== EL ÁRBOL GRANDE (mundo -> pantalla) ===================== */
const TIERS = [1545, 1300, 1060, 830, 630];
let TIER_D = [];   // siluetas de los pisos del fotograma (para recortar el oscurecido al árbol)   // borde inferior festoneado de cada piso (de abajo arriba)
function tier27(yb, k) {
  const w2 = hw27(yb) + 22, n = Math.max(4, Math.round(w2 / 55));
  let d = `M${pt(TR.x, TR.apex - 10)} L${pt(TR.x + w2, yb)}`;
  for (let i = n - 1; i >= 0; i--) {
    const xa = TR.x - w2 + 2 * w2 * (i + 1) / n, xb = TR.x - w2 + 2 * w2 * i / n;
    d += ` Q${pt((xa + xb) / 2, yb + 34)} ${pt(xb, yb)}`;
  }
  d += 'Z';
  TIER_D.push(d);
  const sh = `M${pt(TR.x, TR.apex - 10)} L${pt(TR.x - w2, yb)} Q${pt(TR.x - w2 * 0.8, yb + 30)} ${pt(TR.x - w2 * 0.6, yb)} L${pt(TR.x - w2 * 0.15, yb - (yb - TR.apex) * 0.2)}Z`;
  let s = `<path d="${d}" fill="${N27.tree}" stroke="${INK}" stroke-width="${f(SW)}" stroke-linejoin="round"/>`;
  s += `<path d="${sh}" fill="${N27.treeS}"/>`;
  // ramitas claras
  for (let i = 0; i < 5; i++) {
    const x = TR.x - w2 * 0.6 + w2 * 1.2 * hash(i * 3.3 + k), y = yb - 40 - 60 * hash(i * 5.1 + k);
    if (Math.abs(x - TR.x) < hw27(y) - 30) s += `<path d="M${pt(x - 22, y)} Q${pt(x, y - 12)} ${pt(x + 22, y)}" stroke="${N27.treeL}" stroke-width="${f(L(6))}" fill="none" stroke-linecap="round"/>`;
  }
  return s;
}
// bolas fijas del árbol (todas delante)
const ORN = [[-0.55, 1480, 0], [0.1, 1500, 1], [0.62, 1470, 2], [-0.25, 1240, 3], [0.45, 1250, 0], [-0.6, 1010, 1], [0.2, 1000, 2], [0.65, 990, 3],
  [-0.3, 800, 0], [0.4, 790, 1], [0.05, 640, 2], [-0.8, 1520, 3], [0.85, 1290, 1]];
const ORNCOL = [[C.red, C.dred], [N27.gold, N27.goldS], ['#3F7CC4', '#2B5A99'], ['#C9CED6', '#9AA2AE']];
function ball27(x, y, r, col, colS, rot = 0) {
  // (x, y) = gancho; la bola cuelga debajo (mundo)
  const [hx, hy] = P(x, y), R = L(r);
  let g = `<path d="M0 0 V${f(R * 0.5)}" stroke="${INK}" stroke-width="${f(Math.max(2, L(2)))}"/>`;
  g += `<rect x="${f(-R * 0.28)}" y="${f(R * 0.45)}" width="${f(R * 0.56)}" height="${f(R * 0.4)}" rx="${f(R * 0.08)}" fill="${N27.goldS}" stroke="${INK}" stroke-width="${f(SW * 0.6)}"/>`;
  g += `<circle cy="${f(R * 1.8)}" r="${f(R)}" fill="${col}" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
  g += `<path d="M${f(-R * 0.6)} ${f(R * 1.95)} A${f(R)} ${f(R)} 0 0 0 ${f(R * 0.6)} ${f(R * 2.6)}" fill="none" stroke="${colS}" stroke-width="${f(R * 0.22)}" opacity="0.7"/>`;
  g += `<ellipse cx="${f(-R * 0.35)}" cy="${f(R * 1.45)}" rx="${f(R * 0.22)}" ry="${f(R * 0.3)}" fill="#FFFFFF" opacity="0.75"/>`;
  return `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(rot)})">${g}</g>`;
}
// espiral de luces: s de 0 (abajo) a 1 (arriba); prog = hasta dónde están encendidas
const TURNS = 5.5, NBULB = 120;
function spiral27(s) {
  const y = lerp(TR.bottom - 40, TR.apex + 70, s), th = s * TURNS * 2 * PI, r = hw27(y) * 0.9;
  return { x: TR.x + r * Math.sin(th), y: y + 26 * Math.cos(th) * (1 - s * 0.6), front: Math.cos(th) };
}
function lights27(prog, T, all) {
  let s = '';
  // cable (solo los tramos de delante)
  let d = '', on = false;
  for (let i = 0; i <= 600; i++) {
    const q = spiral27(i / 600);
    if (q.front > -0.05) { d += (on ? ' L' : ' M') + pt(q.x, q.y); on = true; } else on = false;
  }
  s += `<path d="${d}" fill="none" stroke="#1B3A2A" stroke-width="${f(Math.max(3, L(3.2)))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 0; i < NBULB; i++) {
    const u = (i + 0.5) / NBULB, q = spiral27(u);
    if (q.front < 0.05 || (u > 0.72 && i % 2) || (u > 0.88 && i % 3)) continue;
    const [x, y] = P(q.x, q.y), lit = u <= prog, col = N27.bulbs[i % N27.bulbs.length];
    const tw = 0.7 + 0.3 * Math.sin(T * 5 + i * 1.9);
    if (lit) {
      const born = clamp((prog - u) * 12);      // destello al encenderse
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(L(38) * (1 + 0.8 * (1 - born)) * tw)}" fill="${col}" opacity="${f(0.32 * tw + 0.3 * (1 - born))}"/>`;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(L(14))}" fill="${col}" stroke="${INK}" stroke-width="${f(SW * 0.45)}"/>`;
      s += `<circle cx="${f(x - L(3))}" cy="${f(y - L(3))}" r="${f(L(3.5))}" fill="#FFFFFF" opacity="${f(0.8 * tw)}"/>`;
    } else s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(L(12))}" fill="${N27.dim}" stroke="${INK}" stroke-width="${f(SW * 0.45)}"/>`;
  }
  // chispa que sube por la espiral encendiendo las luces
  if (prog > 0 && prog < 1 && !all) {
    const q = spiral27(prog), [x, y] = P(q.x, q.y);
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(L(46))}" fill="#FFFFFF" opacity="0.35"/>` + sparkle(x, y, L(30), 1, '#FFF6C8');
  }
  return s;
}
function star27(lit, t, T) {
  const [x, y] = P(TR.x, TR.apex - 20), R = L(74);
  let s = '';
  if (lit > 0) {
    s += `<g opacity="${f(0.55 * lit)}">`;
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 + T * 25) * PI / 180, r1 = R * 1.2, r2 = R * (2.6 + 0.5 * Math.sin(T * 3 + i));
      s += `<path d="M${f(x + Math.cos(a - 0.08) * r1)} ${f(y + Math.sin(a - 0.08) * r1)} L${f(x + Math.cos(a) * r2)} ${f(y + Math.sin(a) * r2)} L${f(x + Math.cos(a + 0.08) * r1)} ${f(y + Math.sin(a + 0.08) * r1)}Z" fill="${N27.glow}"/>`;
    }
    s += `</g><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.7)}" fill="${N27.glow}" opacity="${f(0.35 * lit)}"/>`;
  }
  const k = lit > 0 ? 1 + 0.06 * Math.sin(T * 4) : 1;
  s += at(x, y, k, `<path d="${starPath(R, R * 0.45, 5)}" transform="translate(${f(L(6))} ${f(L(6))})" fill="${INK}"/><path d="${starPath(R, R * 0.45, 5)}" fill="${lit > 0 ? N27.gold : N27.star0}" stroke="${INK}" stroke-width="${f(SW)}" stroke-linejoin="round"/>` +
    (lit > 0 ? `<path d="${starPath(R * 0.45, R * 0.2, 5)}" fill="#FFF6C8" opacity="${f(lit)}"/>` : ''));
  return s;
}
function tree27(t, T, o = {}) {
  let s = '';
  // brillo cálido detrás del árbol cuando se enciende entero
  if (o.glow > 0) {
    const id = glowId(), [cx, cy] = P(TR.x, 1000);
    s += `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${N27.glow}" stop-opacity="${f(0.55 * o.glow)}"/><stop offset="1" stop-color="${N27.glow}" stop-opacity="0"/></radialGradient></defs>`;
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(L(760))}" ry="${f(L(900))}" fill="url(#${id})"/>`;
  }
  // tronco y maceta
  s += `<rect x="${f(P(TR.x - 45, 0)[0])}" y="${f(P(0, 1520)[1])}" width="${f(L(90))}" height="${f(L(90))}" fill="${N27.trunk}" stroke="${INK}" stroke-width="${f(SW)}"/>`;
  s += `<path d="M${pt(TR.x - 120, 1590)} H${pt(TR.x + 120, 1590).split(' ')[0]} L${pt(TR.x + 96, 1700)} H${pt(TR.x - 96, 1700).split(' ')[0]}Z" fill="${N27.pot}" stroke="${INK}" stroke-width="${f(SW)}" stroke-linejoin="round"/>`;
  s += `<rect x="${f(P(TR.x - 130, 0)[0])}" y="${f(P(0, 1582)[1])}" width="${f(L(260))}" height="${f(L(34))}" rx="${f(L(8))}" fill="${N27.gold}" stroke="${INK}" stroke-width="${f(SW * 0.9)}"/>`;
  // pisos del árbol (de abajo arriba)
  TIER_D = [];
  TIERS.forEach((yb, i) => { s += tier27(yb, i); });
  // bolas
  ORN.forEach(([fx, y, c], i) => { const x = TR.x + fx * hw27(y) * 0.9; s += ball27(x, y - 40, 22, ORNCOL[c][0], ORNCOL[c][1], 4 * Math.sin(T * 1.3 + i)); });
  // el árbol está a oscuras y se ilumina de abajo arriba al paso de las luces (borde suave)
  const pr = o.prog || 0;
  if (pr < 1) {
    const yp = lerp(TR.bottom + 60, TR.apex - 120, pr), id = glowId(), [, sy0] = P(0, yp - 160), [, sy1] = P(0, yp);
    s += `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(sy0)}" x2="0" y2="${f(sy1)}"><stop offset="0" stop-color="#0B1430" stop-opacity="0.45"/><stop offset="1" stop-color="#0B1430" stop-opacity="0"/></linearGradient></defs>`;
    const cid = glowId();
    s += `<clipPath id="${cid}">${TIER_D.map(d => `<path d="${d}"/>`).join('')}</clipPath>`;
    s += `<rect x="-20" y="-20" width="${W + 40}" height="${f(Math.max(0, sy1 + 20))}" fill="url(#${id})" clip-path="url(#${cid})"/>`;
  }
  s += lights27(pr, T, pr >= 1);
  s += star27(o.star || 0, t, T);
  return s;
}

/* ===================== MARÍA Y LA BOLA ===================== */
// mano delantera (local de María) mientras cuelga la bola: de la cintura a la rama
const HAND_A = [210, 146], HAND_B = [222.5, 95.5];
const toWorld27 = (lx, ly) => [M27.x + (lx - 190) * M27.sc, M27.y - (204 - ly) * M27.sc];
function maria27(t, T, o) {
  const [px, py] = P(M27.x, M27.y), sc = M27.sc * CAM.z;
  return shadowEll(px, py + 4, 22 * sc) + placeMaria(px, py, sc, Object.assign({ bob: breathA(T, sc), blink: blinkA(T, 0.6), curl: 2.2 * Math.sin(T * 2.4) }, o));
}
// sparkles alrededor
function twinkles27(t, pts) {
  let s = '';
  pts.forEach(([x, y, r], i) => { const [a, b] = P(x, y); s += sparkle(a, b, L(r), (0.6 + 0.4 * Math.sin(t * 6 + i * 1.7)), i % 2 ? N27.gold : '#FFFFFF'); });
  return s;
}
// confeti de estrellas desde (x0, y0) en pantalla
function starRain27(x0, y0, t, t0, n = 40) {
  if (t < t0) return '';
  const u = t - t0;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (hash(i * 3.1) - 0.5) * 3.0, v = 650 + 900 * hash(i * 7.7);
    const x = x0 + Math.cos(a) * v * u, y = y0 + Math.sin(a) * v * u + 0.5 * 1500 * u * u;
    if (y > 1400 || x < -60 || x > W + 60) continue;
    const col = [N27.gold, '#FFFFFF', C.red, N27.gold][i % 4], r = 14 + 16 * hash(i * 1.3);
    s += at(x, y, Math.min(1, u * 5), `<path d="${starPath(r, r * 0.45, 5)}" fill="${col}" ${st(0.5)}/>`, u * 300 * (hash(i) - 0.5) * 2 + i * 20);
  }
  return s;
}

/* ============================ ESCENAS ============================ */
// estado común del plano: cámara, mano, bola, luces, estrella
function frame27(t, T, o) {
  let s = back27(T) + ground27();
  s += tree27(t, T, { prog: o.prog, star: o.star, glow: o.glow });
  // bola de María: en la mano hasta soltarla, luego colgada de la rama y balanceándose
  const rel = o.release;
  let ballS;
  if (o.hand !== undefined && (rel === undefined || o.tl < rel)) {
    const [hx, hy] = toWorld27(...o.hand);
    ballS = ball27(hx, hy + 4, BALL.r, C.red, C.dred, 6 * Math.sin(o.tl * 4));
  } else {
    const u = rel === undefined ? 9 : o.tl - rel;
    ballS = ball27(BALL.hook[0], BALL.hook[1], BALL.r, C.red, C.dred, 16 * damp(u, 7, 2.2));
  }
  s += maria27(t, T, o.maria);
  s += ballS;
  return s;
}

/* ---------- 0) primer plano: María cuelga la bola roja y dice la frase ---------- */
S[0] = (t, T, sc) => {
  const c = cues(sc, { reach: [0.15, 1.0], release: 1.25, back: [1.45, 1.9] });
  CAM = { z: lerp(CAM_CU.z, CAM_CU.z * 1.06, t / sc.duration), x: CAM_CU.x, y: CAM_CU.y };
  // brazo: sube con la bola, la cuelga, vuelve
  let hand, side = -1, kind = 'fist';
  if (t < c.reach[0]) hand = HAND_A;
  else if (t < c.release) hand = lerp2(HAND_A, HAND_B, easeInOut((t - c.reach[0]) / (c.reach[1] - c.reach[0])));
  else if (t < c.back[0]) { hand = HAND_B; kind = 'open'; }
  else { hand = lerp2(HAND_B, [214, 150], easeInOut((t - c.back[0]) / (c.back[1] - c.back[0]))); kind = 'open'; }
  const placing = t < c.release + 0.15;
  const mo = { expr: placing ? 'happy' : 'sparkle', head: placing ? 7 : 2 * Math.sin(T * 1.3), talk: talkA(t, sc.talk || [], 10),
    armF: { h: hand, side, hand: kind, hs: 1.35, hrot: kind === 'open' ? -15 : 0 }, armB: { h: [169.5, 150], side: 1, hand: 'fist', hs: 1.3 } };
  let s = frame27(t, T, { prog: 0, star: 0, glow: 0, hand: t < c.release ? hand : undefined, release: c.release, tl: t, maria: mo });
  // destello de la bola al quedar colgada
  if (t >= c.release) {
    const [bx, by] = P(BALL.hook[0], BALL.hook[1] + BALL.r * 1.8);
    s += flash22(bx, by, t, c.release, L(70), 5);
  }
  s += snow24(T, 40, 7, -40, H + 40, { r: 1.3 });
  return s;
};

/* ---------- 1) la cámara se abre; luces en espiral; estrella; «¡FELIZ NAVIDAD!» ---------- */
S[1] = (t, T, sc) => {
  const c = cues(sc, { pull: [0, 1.2], lights: [0.9, 3.1], star: 3.15, feliz: 3.25 });
  const u = easeInOut(clamp((t - c.pull[0]) / (c.pull[1] - c.pull[0])));
  const z = Math.exp(lerp(Math.log(CAM_CU.z * 1.06), Math.log(CAM_WIDE.z), u));
  const after = Math.max(0, t - c.pull[1]);
  CAM = { z: z * (1 + 0.025 * clamp(after / 5)), x: lerp(CAM_CU.x, CAM_WIDE.x, u), y: lerp(CAM_CU.y, CAM_WIDE.y, u) };
  const prog = clamp((t - c.lights[0]) / (c.lights[1] - c.lights[0]));
  const star = clamp((t - c.star) / 0.25), glow = clamp((t - c.star) / 0.6);
  const mo = { expr: t > c.star ? 'joy' : 'sparkle', head: 2 * Math.sin(T * 1.3), talk: talkA(t, sc.talk || [], 10),
    armF: t > c.star + 0.2 ? { h: [219 + 2 * Math.sin(t * 13), 76], side: -1, hand: 'open', hrot: 14 * Math.sin(t * 13), hs: 1.4 } : { h: [214, 150], side: -1, hand: 'open', hs: 1.35, hrot: -15 },
    armB: { h: [169.5, 150], side: 1, hand: 'fist', hs: 1.3 } };
  let s = frame27(t, T, { prog, star, glow, release: -9, tl: t, maria: mo });
  if (t >= c.star) {
    const [sx, sy] = P(TR.x, TR.apex - 20);
    s += flash22(sx, sy, t, c.star, L(260), 8);
    if (t - c.star < 0.25) s += `<rect width="${W}" height="${H}" fill="#FFF6C8" opacity="${f(0.5 * (1 - (t - c.star) / 0.25))}"/>`;
  }
  if (CAM.z < 1.5) s += twinkles27(T, [[150, 700, 26], [980, 760, 22], [120, 1150, 20], [1000, 1180, 24]]);
  s += snow24(T, 55, 7, -40, H + 40, { r: 1 });
  // «¡FELIZ NAVIDAD!» en el centro
  const k1 = pop(t, c.feliz, 0.5), k2 = pop(t, c.feliz + 0.2, 0.5), pulse = 1 + 0.025 * Math.sin(t * 2 * PI * 1.1);
  if (k1 > 0.01) s += at(540, 880, k1 * pulse, text('¡FELIZ', 0, 0, { size: 200, fill: '#FFFFFF', sw: SW * 3, sd: 11 }), -4);
  if (k2 > 0.01) s += at(540, 1080, k2 * pulse, text('NAVIDAD!', 0, 0, { size: fit('NAVIDAD!', 190, 1000), fill: N27.gold, sw: SW * 3, sd: 11 }), 3);
  if (t >= c.feliz) s += flash22(540, 980, t, c.feliz, 480, 8) + starRain27(540, 980, t, c.feliz + 0.05, 46);
  return s;
};
