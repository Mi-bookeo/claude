/* Vídeo 24 — fondo «calle de Tudela de noche con luces de Navidad de edificio a edificio» (estilo cómic de la serie).
   Recreación genérica en perspectiva de una calle peatonal (fachadas de ladrillo y crema con balcones y miradores verdes,
   árboles de hoja morada en jardineras, farolas blancas), SIN rótulos ni marcas. Filas de bombillas colgadas de fachada a
   fachada. Coordenadas 1080x1920; determinista (T). */
'use strict';
const h2r24 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix24 = (a, b, u) => '#' + h2r24(a).map((v, i) => Math.round(lerp(v, h2r24(b)[i], clamp(u))).toString(16).padStart(2, '0')).join('');
function street24(T, o = {}) {
  const VX = o.vx || 540, VY = o.vy || 1010, F = 400, EYE = 1.7, WL = -5.6, WR = 5.6, ZMAX = 80;
  const P = (x, y, z) => [VX + F * x / z, VY + F * (EYE - y) / z];
  const pt = p => `${f(p[0])} ${f(p[1])}`;
  const poly = (ps, fill, ex = '') => `<path d="M${ps.map(pt).join(' L')} Z" fill="${fill}" ${ex}/>`;
  const wq = (x, y0, y1, z0, z1) => [P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0)];
  const FOG = '#24305C', fog = (c, z) => mix24(c, FOG, 0.12 + 0.6 * clamp((z - 6) / 60));
  const lw = z => Math.max(0.8, Math.min(SW, SW * 4 / z));
  let s = '';
  // cielo de noche (cuña entre las fachadas)
  const id = 'st' + (uid++);
  s += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N24.sky0}"/><stop offset="1" stop-color="${N24.sky1}"/></linearGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="${VY + 400}" fill="url(#${id})"/>`;
  for (let i = 0; i < 26; i++) s += `<circle cx="${f(300 + hash(i * 4.1) * 480)}" cy="${f(hash(i * 2.7) * 640)}" r="${f(2 + 2.5 * hash(i * 6.3))}" fill="#FFF" opacity="${f(0.4 + 0.4 * Math.abs(Math.sin(T * 1.5 + i)))}"/>`;
  // edificio del fondo
  s += poly([P(WL, 0, ZMAX), P(WR, 0, ZMAX), P(WR, 24, ZMAX), P(WL, 24, ZMAX)], fog('#B07A5A', ZMAX));
  for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) if (hash(r * 7 + k) > 0.35) { const a = P(WL + 1 + k * 1.8, 4 + r * 3.3, ZMAX), b = P(WL + 1.9 + k * 1.8, 5.8 + r * 3.3, ZMAX); s += `<rect x="${f(a[0])}" y="${f(b[1])}" width="${f(b[0] - a[0])}" height="${f(a[1] - b[1])}" fill="${N24.win}" opacity="0.8"/>`; }
  // suelo: adoquín gris con juntas que convergen y franja central más clara
  s += poly([P(WL, 0, 0.45), P(WR, 0, 0.45), P(WR, 0, ZMAX), P(WL, 0, ZMAX)], '#4E5672');
  s += poly([P(-2.2, 0, 0.45), P(2.2, 0, 0.45), P(2.2, 0, ZMAX), P(-2.2, 0, ZMAX)], '#5C6582');
  for (let z = 1; z < ZMAX; z *= 1.16) s += `<path d="M${pt(P(WL, 0, z))} L${pt(P(WR, 0, z))}" stroke="#3E4560" stroke-width="${f(lw(z) * 0.5)}"/>`;
  for (let x = -5; x <= 5; x += 1.25) s += `<path d="M${pt(P(x, 0, 0.45))} L${pt(P(x, 0, ZMAX))}" stroke="#3E4560" stroke-width="2"/>`;
  [-2.2, 2.2].forEach(x => { s += `<path d="M${pt(P(x, 0, 0.45))} L${pt(P(x, 0, ZMAX))}" stroke="#7A84A3" stroke-width="5"/>`; });
  // brillo cálido de las luces en el suelo
  // fachadas: [z0, z1, alto, color, tipo]
  const LEFT = [[0.45, 9, 19, '#8C5A48', 'b'], [9, 17, 21, '#A0684A', 'b'], [17, 25, 18, '#7E5A5E', 'b'], [25, 34, 20, '#B07A55', 'b'], [34, 44, 17, '#8A5C4A', 'b'], [44, 56, 19, '#A57658', 'b'], [56, ZMAX, 18, '#946A55', 'b']];
  const RIGHT = [[0.45, 7, 22, '#D8B898', 'c'], [7, 16, 20, '#CDB79C', 'm'], [16, 24, 21, '#C9A07E', 'c'], [24, 33, 18, '#D2B496', 'm'], [33, 44, 22, '#B98468', 'b'], [44, 58, 19, '#CDAA88', 'm'], [58, ZMAX, 20, '#C49878', 'c']];
  const side = (x, B, sg) => {
    let q = '';
    B.slice().reverse().forEach(([z0, z1, h, col, ty], bi) => {
      const zm = (z0 + z1) / 2, c = fog(col, zm);
      q += poly(wq(x, 0, h, z0, z1), c, `stroke="${INK}" stroke-width="${f(lw(zm) * 0.6)}" stroke-linejoin="round"`);
      q += poly(wq(x, h - 0.6, h, z0, z1), mix24(c, '#000000', 0.25));            // cornisa
      // planta baja: escaparates iluminados (sin rótulos) y toldo/franja de color
      for (let z = z0 + 0.6; z + 2.6 < z1; z += 3.4) {
        q += poly(wq(x, 0.3, 3.0, z, z + 2.6), fog('#FFD98A', z + 1), `opacity="0.95"`);
        q += poly(wq(x, 0.3, 3.0, z, z + 2.6), 'none', `stroke="${INK}" stroke-width="${f(lw(z) * 0.5)}"`);
        if (hash(z * 3 + sg) > 0.5) q += poly(wq(x, 3.0, 3.6, z - 0.2, z + 2.8), fog(hash(z) > 0.5 ? C.red : '#2E7D5B', z + 1));
      }
      // pisos: ventanas encendidas o a oscuras; balcones (ladrillo) o miradores verdes
      for (let fl = 4.3; fl + 2.6 < h - 0.6; fl += 3.2) for (let z = z0 + 0.7; z + 1.3 < z1; z += 2.3) {
        const on = hash(z * 1.7 + fl * 3.1 + sg * 9) > 0.45, zc = z + 0.65;
        if (ty === 'm' && hash(z * 2.3 + fl) > 0.4) {
          q += poly(wq(x, fl, fl + 2.5, z - 0.15, z + 1.45), fog('#2F6B55', zc), `stroke="${INK}" stroke-width="${f(lw(zc) * 0.45)}"`);
          q += poly(wq(x, fl + 0.4, fl + 2.2, z + 0.05, z + 1.25), on ? fog('#FFE29A', zc) : fog('#3A4A78', zc));
        } else {
          q += poly(wq(x, fl + 0.3, fl + 2.3, z, z + 1.3), on ? fog('#FFD37A', zc) : fog('#2C3966', zc), `stroke="${INK}" stroke-width="${f(lw(zc) * 0.4)}"`);
          if (ty === 'b' || ty === 'c') q += `<path d="M${pt(P(x, fl + 0.95, z - 0.25))} L${pt(P(x, fl + 0.95, z + 1.55))}" stroke="${INK}" stroke-width="${f(lw(zc) * 0.9)}"/>` +
            `<path d="M${pt(P(x, fl + 0.3, z - 0.25))} L${pt(P(x, fl + 0.3, z + 1.55))}" stroke="${fog(ty === 'c' ? '#F3E6CF' : '#3A3434', zc)}" stroke-width="${f(lw(zc) * 1.2)}"/>`;
        }
      }
    });
    return q;
  };
  s += side(WL, LEFT, 1) + side(WR, RIGHT, 2);
  // objetos de la calle ordenados de lejos a cerca: árboles, jardineras, farolas, bancos y filas de luces
  const items = [];
  for (let z = 3.5; z < 60; z += 4.5) items.push(['tree', -4.3, z]);
  for (let z = 6; z < 64; z += 8) { items.push(['lamp', -3.4, z]); items.push(['lamp', 3.6, z + 4]); }
  [9, 21].forEach(z => items.push(['bench', 3.4, z]));
  for (let z = 4.4; z < 62; z *= 1.3) items.push(['lights', 0, z]);
  items.sort((a, b) => b[2] - a[2]);
  items.forEach(([k, x, z], i) => {
    const sc = F / z;
    if (k === 'tree') {
      const b = P(x, 0, z), top = P(x, 4.6, z), c = fog('#7A2E4A', z), c2 = fog('#9C3F5E', z);
      s += poly([P(x - 0.9, 0, z), P(x + 0.9, 0, z), P(x + 0.9, 0.8, z), P(x - 0.9, 0.8, z)], fog('#E8E4DC', z), `stroke="${INK}" stroke-width="${f(lw(z) * 0.6)}"`);
      s += `<path d="M${pt(P(x, 0.8, z))} L${pt(P(x, 3, z))}" stroke="${fog('#5A3A2A', z)}" stroke-width="${f(sc * 0.18)}"/>`;
      s += `<circle cx="${f(top[0])}" cy="${f(top[1] + sc * 0.6)}" r="${f(sc * 1.3)}" fill="${c}" stroke="${INK}" stroke-width="${f(lw(z) * 0.6)}"/><circle cx="${f(top[0] - sc * 0.6)}" cy="${f(top[1] + sc * 1.1)}" r="${f(sc * 0.9)}" fill="${c}" stroke="${INK}" stroke-width="${f(lw(z) * 0.6)}"/><circle cx="${f(top[0] + sc * 0.3)}" cy="${f(top[1] + sc * 0.3)}" r="${f(sc * 0.7)}" fill="${c2}"/>`;
    } else if (k === 'lamp') {
      const b = P(x, 0, z), tp = P(x, 7, z), g = 0.85 + 0.15 * Math.sin(T * 2 + i);
      s += `<path d="M${pt(b)} L${pt(tp)}" stroke="${INK}" stroke-width="${f(sc * 0.13 + lw(z))}"/><path d="M${pt(b)} L${pt(tp)}" stroke="${fog('#E9ECF2', z)}" stroke-width="${f(sc * 0.13)}"/>`;
      s += `<circle cx="${f(tp[0])}" cy="${f(tp[1])}" r="${f(sc * 0.9 * g)}" fill="#FFE9A8" opacity="0.22"/><ellipse cx="${f(tp[0])}" cy="${f(tp[1])}" rx="${f(sc * 0.28)}" ry="${f(sc * 0.18)}" fill="#FFF4C8" stroke="${INK}" stroke-width="${f(lw(z) * 0.5)}"/>`;
    } else if (k === 'bench') {
      s += poly([P(x - 0.3, 0, z), P(x - 0.3, 0, z + 1.8), P(x - 0.3, 0.5, z + 1.8), P(x - 0.3, 0.5, z)], fog('#B8B2A8', z), `stroke="${INK}" stroke-width="${f(lw(z) * 0.6)}"`);
      s += poly([P(x - 0.3, 0.5, z), P(x + 0.3, 0.5, z), P(x + 0.3, 0.5, z + 1.8), P(x - 0.3, 0.5, z + 1.8)], fog('#D8D2C6', z), `stroke="${INK}" stroke-width="${f(lw(z) * 0.6)}"`);
    } else if (k === 'lights') {
      // fila de bombillas colgada de fachada a fachada (catenaria), con una estrella en el centro
      const Y = 8.6 + (hash(z) - 0.5) * 0.8, sag = 0.9, n = 26, line = [];
      for (let j = 0; j <= 40; j++) { const q = j / 40; line.push(P(lerp(WL, WR, q), Y - sag * 4 * q * (1 - q), z)); }
      s += `<path d="M${line.map(pt).join(' L')}" fill="none" stroke="#1E1A1A" stroke-width="${f(Math.max(1.2, sc * 0.03))}" opacity="0.85"/>`;
      for (let j = 1; j < n; j++) {
        const q = j / n, p = P(lerp(WL, WR, q), Y - sag * 4 * q * (1 - q) - 0.18, z), g = 0.65 + 0.35 * Math.sin(T * 4 + j * 1.3 + z);
        const col = (j + Math.round(z)) % 3 ? '#FFE9A8' : '#FFC23D', r = Math.max(1.6, sc * 0.09);
        s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r * 3.2 * g)}" fill="${col}" opacity="${f(0.22 * g)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${col}"/><circle cx="${f(p[0] - r * 0.3)}" cy="${f(p[1] - r * 0.3)}" r="${f(r * 0.4)}" fill="#FFFFFF" opacity="${f(g)}"/>`;
      }
      const m = P(0, Y - sag - 0.9, z), r = sc * 0.55, g = 0.8 + 0.2 * Math.sin(T * 3 + z);
      s += `<path d="M${pt(P(0, Y - sag, z))} L${f(m[0])} ${f(m[1] - r)}" stroke="#1E1A1A" stroke-width="${f(Math.max(1, sc * 0.02))}"/>`;
      s += `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(r * 1.8 * g)}" fill="#FFD45A" opacity="0.25"/><path d="${starPath(r, r * 0.45, 5)}" transform="translate(${f(m[0])} ${f(m[1])})" fill="#FFE27A" stroke="#C9961E" stroke-width="${f(Math.max(1, sc * 0.04))}"/>`;
    }
  });
  // tinte de noche general
  s += `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#0F1B3D" opacity="0.12"/>`;
  return s;
}
// escena de prueba (solo para la vista previa; no está en config24.json)
S[90] = (t, T, sc) => { T24 = T; return cam(1, 540, 800, street24(T) + snow24(T, 50, 9)); };
S[91] = (t, T, sc) => { T24 = T; const c = { box: 0, l1: 0, l2: 0 };
  let s = cam(1, 540, 800, street24(T) + snow24(T, 50, 9));
  s += MW(300, 1395, 4.6, { expr: 'happy', armF: { h: [229, 104], side: 1, hand: 'point', dir: -40, hs: 1.4 }, armB: { h: [169.5, 152], side: 1, hand: 'fist', hs: 1.2 } });
  s += redBox22(540, 330, 1010, [[TX('h1', '¿TE HAS ENTERADO?'), 104, 0], [TX('h2', 'COMPRAR EN TUDELA TIENE PREMIO'), 70, 0]], 1, 1, { lh: 116, pad: 70, rot: -2 });
  return s; };
