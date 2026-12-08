/* Vídeo 25 — «¿Dónde fue eso?» (para clientes). Se carga DESPUÉS de v22.js (fondo crema con semitono, cajas rojas,
   pastillas, destellos, móvil, tarjetas, init/renderFrame) y de v24.js (cielo de noche, copos, guirnaldas de luces,
   calle de comercios navideña), y sustituye las escenas S[0]…S[9].
   Personajes, todos DE FRENTE: MARTA (src/marta_frente.js: coleta con pinza roja, vestido azul, zapatos rojos),
   la AMIGA y la VECINA (src/amiga_vecina25.js).
   EL ADORNO: bola de Navidad pintada a mano (roja, copos blancos, estrella dorada y cinta para colgar), dibujada UNA
   sola vez en bola25() y reutilizada en todas las escenas (en la mano de Marta, en la burbuja, en el escaparate y en
   la tarjeta del móvil).
   Ambiente: calle de Tudela al atardecer en Navidad, cielo azul noche (#0F1B3D → #1B2B5E), guirnaldas y copos.
   Render determinista a partir de (t local, T global). Zona de subtítulos (y ≥ 1400) libre; margen superior y ≥ 192. */
'use strict';

let T25 = 0;
const hd25 = (t, T) => { T25 = T; };
const B25 = { red: '#D32F2F', redS: '#A32323', redD: '#7E1A1A', gold: '#F2C12E', goldS: '#C9961E', goldL: '#FFE27A', rib: '#2E9E4F', ribS: '#22783B' };
const FOOT = 1395;

/* ===================== EL ADORNO (una sola definición) ===================== */
// bola de Navidad pintada a mano, centro (0,0), radio r (px de pantalla). o.hang: el origen es el punto de la cinta
// (arriba) en vez del centro de la bola. o.glint: brillo que parpadea.
function bola25(r, T, o = {}) {
  const sw = Math.min(SW, Math.max(2, r * 0.1)), sk = v => `stroke="${INK}" stroke-width="${f(sw * v)}" stroke-linejoin="round"`;
  const id = 'bc' + (uid++);
  let g = '';
  // cinta para colgar (lazo verde) y tapa dorada
  const top = -r * 1.75;
  g += `<path d="M${f(-r * 0.16)} ${f(-r * 1.05)} Q${f(-r * 0.5)} ${f(top - r * 0.05)} 0 ${f(top)} Q${f(r * 0.5)} ${f(top - r * 0.05)} ${f(r * 0.16)} ${f(-r * 1.05)}" fill="none" stroke="${INK}" stroke-width="${f(r * 0.16 + sw * 1.6)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-r * 0.16)} ${f(-r * 1.05)} Q${f(-r * 0.5)} ${f(top - r * 0.05)} 0 ${f(top)} Q${f(r * 0.5)} ${f(top - r * 0.05)} ${f(r * 0.16)} ${f(-r * 1.05)}" fill="none" stroke="${B25.rib}" stroke-width="${f(r * 0.16)}" stroke-linecap="round"/>`;
  g += `<path d="M${f(-r * 0.36)} ${f(-r * 1.32)} Q${f(-r * 0.3)} ${f(-r * 1.6)} ${f(-r * 0.18)} ${f(-r * 1.6)}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.04)}" stroke-linecap="round" opacity="0.5"/>`;
  // lacito sobre la tapa
  const by = -r * 1.16, bw = r * 0.3;
  g += `<path d="M0 ${f(by)} L${f(-bw)} ${f(by - bw * 0.55)} L${f(-bw)} ${f(by + bw * 0.55)} Z M0 ${f(by)} L${f(bw)} ${f(by - bw * 0.55)} L${f(bw)} ${f(by + bw * 0.55)} Z" fill="${B25.rib}" ${sk(0.8)}/>`;
  g += `<rect x="${f(-r * 0.24)}" y="${f(-r * 1.1)}" width="${f(r * 0.48)}" height="${f(r * 0.24)}" rx="${f(r * 0.05)}" fill="${B25.gold}" ${sk(0.9)}/>`;
  g += `<path d="M${f(-r * 0.12)} ${f(-r * 1.06)} V${f(-r * 0.9)} M0 ${f(-r * 1.06)} V${f(-r * 0.9)} M${f(r * 0.12)} ${f(-r * 1.06)} V${f(-r * 0.9)}" stroke="${B25.goldS}" stroke-width="${f(sw * 0.5)}"/>`;
  g += `<circle cy="${f(by)}" r="${f(bw * 0.32)}" fill="${B25.ribS}" ${sk(0.6)}/>`;
  // sombra dura y bola
  g += `<circle cx="${f(r * 0.1)}" cy="${f(r * 0.1)}" r="${f(r)}" fill="${INK}"/>`;
  g += `<clipPath id="${id}"><circle r="${f(r)}"/></clipPath><circle r="${f(r)}" fill="${B25.red}"/>`;
  g += `<g clip-path="url(#${id})"><path d="M${f(-r * 0.2)} ${f(-r * 1.1)} Q${f(-r * 0.82)} 0 ${f(-r * 0.2)} ${f(r * 1.1)} H${f(-r * 1.2)} V${f(-r * 1.1)} Z" fill="${B25.redS}"/>`;
  // franjas pintadas (oro con puntitos) arriba y abajo
  g += `<path d="M${f(-r * 1.1)} ${f(-r * 0.5)} Q0 ${f(-r * 0.32)} ${f(r * 1.1)} ${f(-r * 0.5)}" fill="none" stroke="${B25.gold}" stroke-width="${f(r * 0.08)}"/>`;
  g += `<path d="M${f(-r * 1.1)} ${f(r * 0.56)} Q0 ${f(r * 0.74)} ${f(r * 1.1)} ${f(r * 0.56)}" fill="none" stroke="${B25.gold}" stroke-width="${f(r * 0.08)}"/>`;
  for (let i = 0; i < 9; i++) { const x = -r * 0.8 + i * r * 0.2; g += `<circle cx="${f(x)}" cy="${f(-r * 0.62 + 0.15 * r * (1 - (x / r) * (x / r)) - r * 0.02)}" r="${f(r * 0.03)}" fill="#FFFFFF"/><circle cx="${f(x + r * 0.1)}" cy="${f(r * 0.72 + 0.18 * r * (1 - (x / r) * (x / r)) - r * 0.06)}" r="${f(r * 0.03)}" fill="#FFFFFF"/>`; }
  g += `</g>`;
  // copos blancos pintados a mano (trazos algo irregulares)
  const flake = (x, y, s, a) => {
    let d = '';
    for (let k = 0; k < 3; k++) {
      const b = a + k * PI / 3, c = Math.cos(b) * s, e = Math.sin(b) * s;
      d += `M${f(x - c)} ${f(y - e)} L${f(x + c)} ${f(y + e)} `;
      [1, -1].forEach(sg => { const px = x + c * 0.62 * sg, py = y + e * 0.62 * sg, q = s * 0.26;
        d += `M${f(px)} ${f(py)} L${f(px + Math.cos(b + 0.7 * sg) * q * sg)} ${f(py + Math.sin(b + 0.7 * sg) * q * sg)} M${f(px)} ${f(py)} L${f(px + Math.cos(b - 0.7 * sg) * q * sg)} ${f(py + Math.sin(b - 0.7 * sg) * q * sg)} `; });
    }
    return `<path d="${d}" stroke="#FFFFFF" stroke-width="${f(Math.max(1.2, s * 0.16))}" stroke-linecap="round"/>`;
  };
  g += flake(-r * 0.52, -r * 0.08, r * 0.2, 0.3) + flake(r * 0.56, -r * 0.02, r * 0.18, 0.1) + flake(-r * 0.2, r * 0.5, r * 0.12, 0.5) + flake(r * 0.26, r * 0.46, r * 0.1, 0.2) + flake(r * 0.02, -r * 0.82, r * 0.09, 0.4);
  [[-0.72, 0.26], [0.78, 0.3], [-0.42, -0.74], [0.5, -0.6], [0.6, 0.6], [-0.6, 0.48]].forEach(([x, y]) => { g += `<circle cx="${f(x * r)}" cy="${f(y * r)}" r="${f(r * 0.035)}" fill="#FFFFFF"/>`; });
  // estrella dorada en el centro
  g += `<path d="${starPath(r * 0.34, r * 0.15, 5)}" transform="translate(${f(r * 0.03)} ${f(r * 0.05)})" fill="${INK}"/>`;
  g += `<path d="${starPath(r * 0.34, r * 0.15, 5)}" fill="${B25.gold}" ${sk(0.8)}/><path d="${starPath(r * 0.17, r * 0.08, 5)}" fill="${B25.goldL}"/>`;
  // brillo (luz por la derecha) y contorno
  g += `<ellipse cx="${f(r * 0.46)}" cy="${f(-r * 0.46)}" rx="${f(r * 0.16)}" ry="${f(r * 0.24)}" transform="rotate(38 ${f(r * 0.46)} ${f(-r * 0.46)})" fill="#FFFFFF" opacity="0.75"/>`;
  g += `<circle cx="${f(r * 0.64)}" cy="${f(-r * 0.12)}" r="${f(r * 0.05)}" fill="#FFFFFF" opacity="0.75"/>`;
  g += `<circle r="${f(r)}" fill="none" ${sk(1)}/>`;
  if (o.glint !== false) {
    const k = 0.5 + 0.5 * Math.sin(T * 3.1 + r);
    if (k > 0.55) g += sparkle(r * 0.5, -r * 0.5, r * 0.22 * k, 1, '#FFFFFF').replace(/stroke-width="[\d.]+"/, `stroke-width="${f(sw * 0.5)}"`);
  }
  return o.hang ? `<g transform="translate(0 ${f(-top)})">${g}</g>` : g;
}
// el adorno colgando de la mano (para el gancho front del personaje, en coordenadas locales):
// H = mano local, sc = escala del personaje, R = radio de la bola en pantalla, swing = balanceo (grados)
function holdBola25(H, sc, R, swing, hs = 1.3) {
  return w => `<g transform="translate(${f(H[0])} ${f(H[1])}) rotate(${f(swing)}) scale(${f(1 / sc)})">${bola25(R, T25, { hang: true })}</g>` +
    hand11('fist', H, w, { fill: '#F6C9A0', hs });
}
// centro de la bola en pantalla (aprox., sin el balanceo)
const bolaPt25 = (px, py, sc, H, R, bob = 0) => [px + (H[0] - 190) * sc, py + (H[1] - 204 + bob) * sc + R * 1.75];

/* ===================== PERSONAJES EN EL MUNDO ===================== */
function MF25(px, py, sc, o = {}) {
  const b = breathA(T25, sc), oo = Object.assign({ bob: b, blink: blinkA(T25, 0.2), pony: 5 * Math.sin(T25 * 2.2) }, o);
  if (o.bola) {
    const [H, R, swing] = o.bola;
    oo.armF = Object.assign({}, oo.armF || {}, { h: H, hand: 'fist' });
    oo.front = holdBola25(H, sc, R, swing, (oo.armF.hs || 1.3));
  }
  return shadowEll(px, py + 4, 22 * sc) + placeMartaF(px, py, sc, oo);
}
const AF25 = (px, py, sc, o = {}) => shadowEll(px, py + 4, 22 * sc) + placeAmiga(px, py, sc, Object.assign({ bob: breathA(T25 + 0.5, sc), blink: blinkA(T25, 1.3), sway: 6 * Math.sin(T25 * 2.6) }, o));
const VF25 = (px, py, sc, o = {}) => shadowEll(px, py + 4, 22 * sc) + placeVecina(px, py, sc, Object.assign({ bob: breathA(T25 + 0.9, sc), blink: blinkA(T25, 2.1), sway: 4 * Math.sin(T25 * 2) }, o));
const swing25 = (T, a = 6) => a * Math.sin(T * 2.3);

/* ===================== FONDOS ===================== */
// calle navideña de la serie (v24) con nieve
const calle25 = (T, n = 40, seed = 9) => calleXmas24(T) + snow24(T, n, seed);

// burbuja de cómic (nube) centrada en (cx, cy), ancho wd, alto ht; inner = contenido (se recorta); tail = [x, y] punta
function bubble25(cx, cy, wd, ht, inner, k, tail, o = {}) {
  if (k <= 0.001) return '';
  const id = 'bb' + (uid++), x0 = -wd / 2, y0 = -ht / 2;
  const bumps = [];
  const nx = Math.round(wd / 120), ny = Math.round(ht / 120);
  for (let i = 0; i <= nx; i++) { bumps.push([x0 + wd * i / nx, y0, 46]); bumps.push([x0 + wd * i / nx, -y0, 46]); }
  for (let j = 1; j < ny; j++) { bumps.push([x0, y0 + ht * j / ny, 46]); bumps.push([-x0, y0 + ht * j / ny, 46]); }
  let cs = bumps.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}"/>`).join('') + `<rect x="${f(x0)}" y="${f(y0)}" width="${wd}" height="${ht}"/>`;
  let g = '';
  // colita de pompas hacia el personaje
  if (tail) {
    const [tx, ty] = [tail[0] - cx, tail[1] - cy];
    [[0.55, 30], [0.75, 20], [0.92, 13]].forEach(([q, r]) => {
      const x = lerp(0, tx, q) * 1, y = lerp(ht / 2, ty, (q - 0.4) / 0.6);
      g += `<circle cx="${f(x + 8)}" cy="${f(y + 8)}" r="${r}" fill="${INK}"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#FFFFFF" ${st(0.8)}/>`;
    });
  }
  g += `<g transform="translate(12 12)" fill="${INK}">${cs}</g>`;
  g += `<g fill="${INK}" stroke="${INK}" stroke-width="${f(SW * 2)}">${cs}</g><g fill="#FFFFFF">${cs}</g>`;
  g += `<clipPath id="${id}"><rect x="${f(x0 + 10)}" y="${f(y0 + 10)}" width="${wd - 20}" height="${ht - 20}" rx="26"/></clipPath>`;
  g += `<g clip-path="url(#${id})"><g transform="translate(${f(x0 + 10)} ${f(y0 + 10)})">${inner(wd - 20, ht - 20)}</g></g>`;
  g += `<rect x="${f(x0 + 10)}" y="${f(y0 + 10)}" width="${wd - 20}" height="${ht - 20}" rx="26" fill="none" ${st(0.8)}/>`;
  return at(cx, cy, k, g, o.rot || 0);
}

// persona sentada pintando (silueta sonriente sencilla): x = centro, ty = altura del borde de la mesa
function painter25(x, ty, s, col, T, i) {
  const bob = 2 * Math.sin(T * 3 + i);
  let g = `<rect x="${f(x - 34 * s)}" y="${f(ty - 70 * s + bob)}" width="${f(68 * s)}" height="${f(80 * s)}" rx="${f(26 * s)}" fill="${col}" ${st(0.6)}/>`;
  g += `<circle cx="${f(x)}" cy="${f(ty - 104 * s + bob)}" r="${f(30 * s)}" fill="${col}" ${st(0.6)}/>`;
  g += `<path d="M${f(x - 12 * s)} ${f(ty - 98 * s + bob)} Q${x} ${f(ty - 84 * s + bob)} ${f(x + 12 * s)} ${f(ty - 98 * s + bob)}" fill="none" stroke="#FFFFFF" stroke-width="${f(5 * s)}" stroke-linecap="round"/>`;
  g += `<circle cx="${f(x - 10 * s)}" cy="${f(ty - 112 * s + bob)}" r="${f(4 * s)}" fill="#FFFFFF"/><circle cx="${f(x + 10 * s)}" cy="${f(ty - 112 * s + bob)}" r="${f(4 * s)}" fill="#FFFFFF"/>`;
  // brazo con pincel que pinta la bola de la mesa
  const a = 10 * Math.sin(T * 7 + i * 1.7), hx = x + 26 * s, hy = ty - 22 * s;
  g += `<path d="M${f(x + 20 * s)} ${f(ty - 50 * s + bob)} L${f(hx)} ${f(hy)}" stroke="${INK}" stroke-width="${f(16 * s + 5)}" stroke-linecap="round"/><path d="M${f(x + 20 * s)} ${f(ty - 50 * s + bob)} L${f(hx)} ${f(hy)}" stroke="${col}" stroke-width="${f(16 * s)}" stroke-linecap="round"/>`;
  g += at(hx, hy, 1, `<path d="M0 0 L${f(18 * s)} ${f(-34 * s)}" stroke="${INK}" stroke-width="${f(7 * s + 4)}" stroke-linecap="round"/><path d="M0 0 L${f(18 * s)} ${f(-34 * s)}" stroke="#C98A4B" stroke-width="${f(7 * s)}" stroke-linecap="round"/><path d="M${f(18 * s)} ${f(-34 * s)} l${f(4 * s)} ${f(-10 * s)}" stroke="${[B25.gold, '#FFFFFF', B25.rib][i % 3]}" stroke-width="${f(8 * s)}" stroke-linecap="round"/>`, a);
  return g;
}
// interior de la TIENDA con la mesa larga del taller (para la burbuja del recuerdo): wd x ht en (0,0)
function taller25(wd, ht, T) {
  let s = bg22('#FFF1E4');
  s += garland24(-20, wd + 20, 30, 40, T, 10);
  // pared con estantería de adornos
  s += `<rect x="${f(wd * 0.06)}" y="${f(ht * 0.22)}" width="${f(wd * 0.88)}" height="12" fill="#C98A4B" ${st(0.5)}/>`;
  for (let i = 0; i < 7; i++) s += at(wd * 0.12 + i * wd * 0.127, ht * 0.22 - 26, 1, bola25(20, T + i, { glint: false }));
  const ty = ht * 0.68;
  [['#3F7CC4', 0.12], ['#2E9E4F', 0.3], ['#7E57C2', 0.48], ['#FF8A3D', 0.66], ['#E05C8A', 0.84]].forEach(([col, q], i) => { s += painter25(wd * q, ty, 0.85, col, T, i); });
  // mesa larga con mantel
  s += `<rect x="-20" y="${f(ty)}" width="${wd + 40}" height="${f(ht - ty + 20)}" fill="${C.red}" ${st(0.7)}/><rect x="-20" y="${f(ty)}" width="${wd + 40}" height="18" fill="#FFFFFF" ${st(0.5)}/>`;
  for (let x = 10; x < wd; x += 56) s += `<path d="M${x} ${f(ty + 18)} v${f(ht - ty)}" stroke="#FFFFFF" stroke-width="8" opacity="0.25"/>`;
  // bolas en la mesa, botes de pintura y purpurina
  [0.17, 0.35, 0.53, 0.71, 0.89].forEach((q, i) => { s += at(wd * q, ty - 14, 1, bola25(26, T + i * 0.7, { glint: false })); });
  [[0.06, B25.gold], [0.25, '#FFFFFF'], [0.44, B25.rib], [0.62, '#3F7CC4'], [0.8, B25.gold], [0.97, '#FFFFFF']].forEach(([q, col]) => {
    const x = wd * q, y = ty + 6;
    s += `<rect x="${f(x - 16)}" y="${f(y - 30)}" width="32" height="34" rx="5" fill="#D9D9D9" ${st(0.45)}/><rect x="${f(x - 16)}" y="${f(y - 32)}" width="32" height="10" rx="4" fill="${col}" ${st(0.45)}/>`;
  });
  for (let i = 0; i < 16; i++) {
    const x = hash(i * 3.3) * wd, y = ty - 120 + hash(i * 5.7) * 100, k = 0.5 + 0.5 * Math.sin(T * 6 + i * 1.9);
    if (k > 0.35) s += at(x, y, k, `<path d="${starPath(9, 3.5, 4)}" fill="${i % 2 ? B25.gold : '#FFFFFF'}" stroke="${INK}" stroke-width="2"/>`, T * 40);
  }
  return s;
}

// fachada de la TIENDA al fondo de la calle, rótulo iluminado y bolas pintadas en el escaparate
function tienda25(cx, base, wd, ht, T, o = {}) {
  const x = cx - wd / 2, y = base - ht, glow = 0.8 + 0.2 * Math.sin(T * 4);
  let s = `<rect x="${f(x + 12)}" y="${f(y + 12)}" width="${wd}" height="${ht}" fill="${INK}"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${wd}" height="${ht}" fill="#F3E3D3" ${st(1)}/>`;
  for (let i = 1; i < 6; i++) s += `<path d="M${f(x)} ${f(y + ht * 0.3 + i * 40)} H${f(x + wd)}" stroke="#E3CDB8" stroke-width="4"/>`;
  // rótulo iluminado
  const rh = ht * 0.2, rw = wd * 0.86, rx = cx - rw / 2, ry = y + ht * 0.05;
  s += `<rect x="${f(rx - 30)}" y="${f(ry - 30)}" width="${f(rw + 60)}" height="${f(rh + 60)}" rx="40" fill="${B25.goldL}" opacity="${f(0.35 * glow)}"/>`;
  s += `<rect x="${f(rx + 8)}" y="${f(ry + 8)}" width="${f(rw)}" height="${f(rh)}" rx="14" fill="${INK}"/><rect x="${f(rx)}" y="${f(ry)}" width="${f(rw)}" height="${f(rh)}" rx="14" fill="${C.red}" ${st(1)}/>`;
  for (let i = 0; i < 12; i++) { const bx = rx + 16 + i * (rw - 32) / 11; s += `<circle cx="${f(bx)}" cy="${f(ry + 12)}" r="5" fill="${B25.goldL}" opacity="${f(0.6 + 0.4 * Math.sin(T * 5 + i))}"/><circle cx="${f(bx)}" cy="${f(ry + rh - 12)}" r="5" fill="${B25.goldL}" opacity="${f(0.6 + 0.4 * Math.cos(T * 5 + i))}"/>`; }
  const tw = TX('tienda', 'TIENDA');
  s += text(tw, cx, ry + rh / 2 + 3, { size: fit(tw, rh * 0.62, rw * 0.8), fill: '#FFF4B8', sw: SW * 1.6, sd: 5 });
  // toldo
  const ay = ry + rh + 16, n = 7, bw = (wd + 30) / n;
  for (let i = 0; i < n; i++) { const x0 = x - 15 + i * bw; s += `<path d="M${f(x0)} ${f(ay)} H${f(x0 + bw)} V${f(ay + 40)} Q${f(x0 + bw / 2)} ${f(ay + 40 + bw * 0.4)} ${f(x0)} ${f(ay + 40)} Z" fill="${i % 2 ? '#FFFFFF' : C.red}" ${st(0.7)}/>`; }
  s += snowCap24(x - 18, x + wd + 18, ay - 4, 3);
  // escaparate iluminado con bolas pintadas colgando
  const gx = x + wd * 0.06, gy = ay + 76, gw = wd * 0.58, gh = base - gy - 30;
  s += `<rect x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" fill="#FFE9B8" ${st(0.9)}/>`;
  s += `<rect x="${f(gx)}" y="${f(gy + gh * 0.78)}" width="${f(gw)}" height="${f(gh * 0.22)}" fill="#C98A4B" ${st(0.6)}/>`;
  const R = o.ballR || gw * 0.085;
  [[0.18, 0.16], [0.4, 0.3], [0.62, 0.12], [0.84, 0.28], [0.29, 0.52], [0.73, 0.5]].forEach(([qx, qy], i) => {
    const bx = gx + gw * qx, by = gy + gh * qy, sw2 = 5 * Math.sin(T * 1.8 + i);
    s += `<path d="M${f(bx)} ${f(gy)} V${f(by)}" stroke="${INK}" stroke-width="2.5"/>` + at(bx, by, 1, bola25(R, T + i, { hang: true, glint: i % 2 === 0 }), sw2);
  });
  s += garland24(gx + 6, gx + gw - 6, gy + 8, 16, T, 7);
  s += `<path d="M${f(gx + gw * 0.7)} ${f(gy + 10)} L${f(gx + gw * 0.5)} ${f(gy + gh - 10)}" stroke="#FFFFFF" stroke-width="16" opacity="0.35" stroke-linecap="round"/>`;
  // puerta con corona
  const dx = x + wd * 0.7, dw = wd * 0.24, dy = ay + 70;
  s += `<rect x="${f(dx)}" y="${f(dy)}" width="${f(dw)}" height="${f(base - dy)}" fill="#8B5A3C" ${st(0.9)}/><rect x="${f(dx + dw * 0.18)}" y="${f(dy + 24)}" width="${f(dw * 0.64)}" height="${f((base - dy) * 0.36)}" fill="#FFE9B8" ${st(0.5)}/>`;
  s += wreath24(dx + dw / 2, dy + (base - dy) * 0.55, Math.min(28, dw * 0.3), T);
  // luz cálida en la acera
  s += `<ellipse cx="${f(cx)}" cy="${f(base + 20)}" rx="${f(wd * 0.6)}" ry="40" fill="${B25.goldL}" opacity="${f(0.25 * glow)}"/>`;
  return s;
}
// la calle hacia el fondo con la TIENDA al final (escena 3)
function calleFondo25(T) {
  let s = nightSky24(T, { roofs: false });
  const base = 1130, vx = 760;
  // edificios laterales en perspectiva hacia la tienda
  s += `<path d="M-60 300 L${vx - 330} 560 L${vx - 330} ${base} L-60 1500 Z" fill="#E7C9B6" ${st(1)}/><path d="M${W + 60} 260 L${vx + 330} 560 L${vx + 330} ${base} L${W + 60} 1500 Z" fill="#E0BFA9" ${st(1)}/>`;
  [[0.15, 0.32], [0.55, 0.72]].forEach(([a, b], i) => {
    // ventanas encendidas en el lado izquierdo
    const xa = lerp(-60, vx - 330, a), xb = lerp(-60, vx - 330, b);
    const ya = lerp(300, 560, a), yb = lerp(300, 560, b);
    s += `<path d="M${f(xa)} ${f(ya + 90)} L${f(xb)} ${f(yb + 90)} L${f(xb)} ${f(yb + 260)} L${f(xa)} ${f(ya + 300)} Z" fill="${N24.win}" ${st(0.6)} opacity="0.9"/>`;
    const xc = lerp(W + 60, vx + 330, a), xd = lerp(W + 60, vx + 330, b), yc = lerp(260, 560, a), yd = lerp(260, 560, b);
    s += `<path d="M${f(xc)} ${f(yc + 90)} L${f(xd)} ${f(yd + 90)} L${f(xd)} ${f(yd + 260)} L${f(xc)} ${f(yc + 300)} Z" fill="${N24.win}" ${st(0.6)} opacity="0.9"/>`;
  });
  // suelo de la calle
  s += `<path d="M-400 1500 L${vx - 330} ${base} L${vx + 330} ${base} L${W + 400} 1500 V${H + 200} H-400 Z" fill="${C.ground}"/>`;
  s += `<path d="M-60 1500 L${vx - 330} ${base} M${W + 60} 1500 L${vx + 330} ${base}" stroke="${INK}" stroke-width="${f(SW * 0.8)}"/>`;
  s += `<path d="M${vx} ${base + 30} L${vx - 140} ${H}" stroke="#FFFFFF" stroke-width="18" stroke-dasharray="60 50" opacity="0.6"/>`;
  s += tienda25(vx, base, 560, 600, T);
  // guirnaldas que cruzan la calle
  s += garland24(-60, W + 60, 240, 110, T, 14) + garland24(120, W - 40, 420, 70, T, 11, { off: 2 });
  return s + snow24(T, 50, 3);
}

// cartel pequeño (lo que se ha perdido): centro (0,0)
function cartelito25(str, col) {
  const size = 46, wd = measure(str, size) + 60, ht = 86;
  return `<rect x="${f(-wd / 2 + 8)}" y="${f(-ht / 2 + 8)}" width="${f(wd)}" height="${ht}" rx="12" fill="${INK}"/>` +
    `<rect x="${f(-wd / 2)}" y="${f(-ht / 2)}" width="${f(wd)}" height="${ht}" rx="12" fill="#FFFFFF" ${st(0.9)}/>` +
    `<rect x="${f(-wd / 2 + 8)}" y="${f(-ht / 2 + 8)}" width="${f(wd - 16)}" height="${ht - 16}" rx="8" fill="none" stroke="${col}" stroke-width="4"/>` +
    text(str, 0, 3, { size, fill: col, stroke: null, shadow: false });
}
const qMark25 = (x, y, k, rot = 0) => at(x, y, k, text('?', 0, 0, { size: 170, font: 'G', fill: C.red, sw: SW * 2.2, sd: 9, stroke: '#FFFFFF' }) , rot);
// estrellita de cómic
const star25 = (x, y, r, k, col, rot = 0) => at(x, y, k, `<path d="${starPath(r * 1.2, r * 0.5, 5)}" fill="${col}" ${st(0.7)}/>`, rot);

/* ===================== PANTALLA DE LA APP (escena 5) ===================== */
function appScreen25(sx, sy, sw, sh, t, T, c) {
  let s = `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" fill="${C.cream}"/>`;
  // cabecera roja con el icono (sin letras: el nombre va escrito al lado)
  const hh = sh * 0.11;
  s += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(hh)}" fill="${C.red}"/>`;
  s += `<rect x="${f(sx + 22)}" y="${f(sy + hh * 0.16)}" width="${f(hh * 0.68)}" height="${f(hh * 0.68)}" rx="14" fill="#FFFFFF"/>` + logoBadge(sx + 22 + hh * 0.34, sy + hh * 0.5, hh * 0.6, 0, 1, 'logoI');
  const mk = TX('marca', 'Escaparate de Tudela');
  s += text(mk, sx + 40 + hh * 0.7, sy + hh * 0.52, { size: fit(mk, 40, sw - hh - 70), fill: '#FFFFFF', stroke: null, shadow: false, anchor: 'start' });
  // pestañas
  const ty = sy + hh + 22;
  [[TX('tEvento', 'EVENTOS'), K.blue, '#FFFFFF'], [TX('tOfertas', 'OFERTAS'), '#FFFFFF', INK], [TX('tNovedades', 'NOVEDADES'), '#FFFFFF', INK]].forEach(([str, bg, col], i) => {
    const sz = 26, tw = measure(str, sz) + 34, x = sx + 22 + [0, 1, 2].slice(0, i).reduce((u, j) => u + measure([TX('tEvento', 'EVENTOS'), TX('tOfertas', 'OFERTAS'), TX('tNovedades', 'NOVEDADES')][j], sz) + 34 + 12, 0);
    s += `<rect x="${f(x)}" y="${f(ty)}" width="${f(tw)}" height="46" rx="23" fill="${bg}" ${st(0.4)}/>` + text(str, x + tw / 2, ty + 24, { size: sz, fill: col, stroke: null, shadow: false });
  });
  // tarjeta del evento
  const kc = pop(t, c.card, 0.5), cx0 = sx + 22, cy0 = ty + 76, cw = sw - 44, ch = sh * 0.6;
  if (kc > 0.01) {
    let g = `<rect x="${f(cx0 + 8)}" y="${f(cy0 + 8)}" width="${f(cw)}" height="${f(ch)}" rx="22" fill="${INK}"/><rect x="${f(cx0)}" y="${f(cy0)}" width="${f(cw)}" height="${f(ch)}" rx="22" fill="#FFFFFF" ${st(0.7)}/>`;
    // imagen: la mesa del taller con el adorno grande
    const ih = ch * 0.5, id = 'im' + (uid++);
    g += `<clipPath id="${id}"><rect x="${f(cx0 + 14)}" y="${f(cy0 + 14)}" width="${f(cw - 28)}" height="${f(ih)}" rx="14"/></clipPath>`;
    g += `<g clip-path="url(#${id})"><rect x="${f(cx0)}" y="${f(cy0)}" width="${f(cw)}" height="${f(ih + 20)}" fill="#DCE8F7"/>`;
    g += garland24(cx0, cx0 + cw, cy0 + 20, 30, T, 8);
    g += `<rect x="${f(cx0)}" y="${f(cy0 + ih * 0.74)}" width="${f(cw)}" height="${f(ih)}" fill="${C.red}"/>`;
    g += at(cx0 + cw * 0.5, cy0 + ih * 0.5, 1, bola25(ih * 0.26, T, { hang: false }));
    g += at(cx0 + cw * 0.2, cy0 + ih * 0.66, 1, bola25(ih * 0.13, T + 1, { glint: false })) + at(cx0 + cw * 0.8, cy0 + ih * 0.66, 1, bola25(ih * 0.13, T + 2, { glint: false }));
    g += `</g><rect x="${f(cx0 + 14)}" y="${f(cy0 + 14)}" width="${f(cw - 28)}" height="${f(ih)}" rx="14" fill="none" ${st(0.5)}/>`;
    // etiqueta EVENTO, título y subtítulo
    const tg = TX('evTag', 'EVENTO'), tsz = 30, tw = measure(tg, tsz) + 40, ly = cy0 + 14 + ih + 22;
    g += `<rect x="${f(cx0 + 20)}" y="${f(ly)}" width="${f(tw)}" height="48" rx="24" fill="${K.blue}" ${st(0.45)}/>` + text(tg, cx0 + 20 + tw / 2, ly + 25, { size: tsz, fill: '#FFFFFF', stroke: null, shadow: false });
    const t1 = TX('evT1', 'Taller de adornos'), t2 = TX('evT2', 'navideños'), tsz2 = Math.min(fit(t1, 52, cw - 50), fit(t2, 52, cw - 50));
    g += text(t1, cx0 + 22, ly + 98, { size: tsz2, fill: INK, stroke: null, shadow: false, anchor: 'start' });
    g += text(t2, cx0 + 22, ly + 98 + tsz2 * 1.08, { size: tsz2, fill: INK, stroke: null, shadow: false, anchor: 'start' });
    const sub = TX('evSub', 'Pinta tu propio adorno · Tienda');
    g += text(sub, cx0 + 22, ly + 112 + tsz2 * 2.1, { size: fit(sub, 32, cw - 50), fill: C.red, stroke: null, shadow: false, anchor: 'start' });
    s += at(cx0 + cw / 2, cy0 + ch / 2, kc, `<g transform="translate(${f(-(cx0 + cw / 2))} ${f(-(cy0 + ch / 2))})">${g}</g>`);
  }
  // más tarjetas debajo (genéricas)
  if (kc > 0.01) s += card22(sx + 22, cy0 + ch + 26, sw - 44, sh * 0.13, 'oferta');
  // notificación que entra con rebote desde arriba
  const kn = pop(t, c.notif, 0.55);
  if (kn > 0.01) {
    const nw = sw - 30, nh = 150, nx = sx + 15, ny = lerp(sy - nh - 40, sy + 14, kn);
    let g = `<rect x="${f(nx + 7)}" y="${f(ny + 7)}" width="${f(nw)}" height="${nh}" rx="26" fill="${INK}"/><rect x="${f(nx)}" y="${f(ny)}" width="${f(nw)}" height="${nh}" rx="26" fill="#FFFFFF" ${st(0.8)}/>`;
    g += `<rect x="${f(nx + 18)}" y="${f(ny + 22)}" width="64" height="64" rx="14" fill="#FFFFFF" ${st(0.4)}/>` + logoBadge(nx + 50, ny + 54, 56, 0, 1, 'logoI');
    g += text(TX('marca', 'Escaparate de Tudela'), nx + 98, ny + 40, { size: 26, fill: '#6E6E6E', stroke: null, shadow: false, anchor: 'start' });
    g += text(TX('notif1', 'Nuevo evento'), nx + 98, ny + 78, { size: 32, fill: INK, stroke: null, shadow: false, anchor: 'start' });
    const n2 = TX('notif2', 'Taller de adornos navideños');
    g += text(n2, nx + 98, ny + 116, { size: fit(n2, 28, nw - 120), fill: INK, stroke: null, shadow: false, anchor: 'start' });
    g += `<circle cx="${f(nx + nw - 26)}" cy="${f(ny + 30)}" r="10" fill="${C.red}"/>`;
    s += g;
  }
  return s;
}

/* ============================ ESCENAS ============================ */

/* ---------- 0) HOOK ---------- */
S[0] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { box: 0.1, l1: 0.15, l2: 0.45 });
  let w = calleXmas24(T) + `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="${N24.sky0}" opacity="0.45"/>` + garland24(-40, W + 40, 150, 70, T, 12) + snow24(T, 80, 1);
  let s = cam(comicZoom(t, 1.08) * lerp(1, 1.04, t / sc.duration), 540, 800, w);
  s += redBox22(540, 820, 1010, [[TX('h1', '¿TE ENTERAS DE LO QUE PASA EN TUDELA…'), 70, c.l1], [TX('h2', 'CUANDO YA HA PASADO?'), 104, c.l2, K.yel]], t, pop(t, c.box, 0.5), { lh: 128, pad: 80, rot: lerp(-6, -2, clamp(pop(t, c.box, 0.5))) });
  [[140, 560, 34], [950, 590, 28], [120, 1090, 24], [960, 1070, 30]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.l2 + 0.08 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 8 + i)), i % 2 ? N24.gold : '#FFFFFF'); });
  return s;
};

/* ---------- 1) EL RELATO DE MARTA ---------- */
S[1] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { show: 0.2, bubble: 0.9, react: 3.2, point: 3.6, talk: [[0.3, 3.4]], talkA: [[4.4, 5.6]] });
  let w = calle25(T);
  const SC = 4.9, mx = 330, ax = 780;
  // Marta enseña el adorno con orgullo y cuenta con gestos amplios
  const ks = easeOut(seg(t, c.show, c.show + 0.4));
  const HB = [lerp(208, 224, ks), lerp(150, 106, ks)], R = 80;
  const g = Math.sin(t * 2 * PI * 0.9), tk = talking(t, c.talk);
  const armB = tk ? { h: [lerp(160, 156, 0.5 + 0.5 * g), lerp(116, 98, 0.5 + 0.5 * g)], side: 1, hand: 'open', hs: 1.35, hrot: -20 + 12 * g } : { h: [172, 154], side: 1, hand: 'fist', hs: 1.2 };
  w += MF25(mx, FOOT, SC, { expr: t >= c.react ? 'sparkle' : 'happy', talk: talkAmt(t, c.talk), head: tk ? 3 * Math.sin(t * 2 * PI * 1.2) : 2, look: [0.6, 0], armB, bola: [HB, R, swing25(T, 7) * ks], armF: { side: 1, hs: 1.3 } });
  // la amiga: escucha, abre los ojos, señala el adorno y sonríe
  const kp = easeOut(seg(t, c.point, c.point + 0.35));
  const aArmB = kp > 0.01 ? { h: lerp2([172, 152], [158, 112], kp), side: 1, hand: 'point', dir: lerp(120, 200, kp), hs: 1.4 } : { h: [172, 152], side: 1, hand: 'fist', hs: 1.2 };
  const aExpr = t >= c.point + 0.5 ? 'joy' : t >= c.react ? 'surprise' : 'happy';
  let ao = { expr: aExpr, talk: talkAmt(t, c.talkA), look: [-1.2, 0.4], head: -3, armB: aArmB, armF: { h: [208, 154], side: -1, hand: 'fist', hs: 1.2 } };
  if (t >= c.react && t < c.react + 0.4) ao.bob = -14 * Math.max(0, damp(t - c.react, 14, 6));
  w += AF25(ax, FOOT, SC, ao);
  if (t >= c.react) { const bp = bolaPt25(mx, FOOT, SC, HB, R); w += flash22(bp[0], bp[1], t, c.react, 150, 5); }
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  // burbuja del recuerdo: la TIENDA con el taller
  s += bubble25(540, 392, 940, 360, (wd, ht) => taller25(wd, ht, T), pop(t, c.bubble, 0.55), [mx - 30, 760], { rot: -1.5 });
  return s;
};

/* ---------- 2) LA VECINA SE ACERCA ---------- */
S[2] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { enter: [0.2, 1.6], q: 1.7, zoom: [2.0, 3.2], talkV: [[2.6, 4.6]] });
  let w = calle25(T, 40, 11);
  const SC = 4.6, R = 70;
  // Marta y la amiga a los lados, miran a la vecina
  const ke = easeInOut(seg(t, c.enter[0], c.enter[1]));
  const vx = lerp(1300, 540, ke), walking = t > c.enter[0] && t < c.enter[1];
  const HB = [222, 112];
  w += MF25(200, FOOT, SC, { expr: 'happy', look: [ke > 0.3 ? 1.4 : 0.6, 0], head: 3, bola: [HB, R, swing25(T, 6)], armF: { side: 1, hs: 1.3 }, armB: { h: [172, 154], side: 1, hand: 'fist', hs: 1.2 } });
  w += AF25(880, FOOT, SC, { expr: 'happy', look: [ke > 0.5 ? -1.4 : 0, 0], head: -3, armB: { h: [173, 154], side: 1, hand: 'fist', hs: 1.2 }, armF: { h: [207, 154], side: -1, hand: 'fist', hs: 1.2 } });
  // la vecina entra por la derecha, con curiosidad por el adorno
  const hop = walking ? -10 * Math.abs(Math.sin(t * 2 * PI * 1.8)) / SC : 0;
  const vo = { expr: t >= c.q ? 'curious' : 'happy', talk: talkAmt(t, c.talkV), look: t >= c.enter[1] ? [-1.4, 0.8] : [-1, 0], head: t >= c.enter[1] ? -6 : 2 * Math.sin(t * 8),
    armB: { h: [171, walking ? 150 + 4 * Math.sin(t * 11) : 152], side: 1, hand: 'fist', hs: 1.2 }, armF: t >= c.q + 0.3 ? { h: [204, 104], side: -1, hand: 'point', dir: -110, hs: 1.3 } : { h: [209, walking ? 150 - 4 * Math.sin(t * 11) : 152], side: -1, hand: 'fist', hs: 1.2 } };
  vo.bob = breathA(T25, SC) + hop;
  w += VF25(vx, FOOT, SC * 1.04, vo);
  // «?» que salta sobre su cabeza
  if (t >= c.q) w += qMark25(vx + 40, 560 - 26 * Math.abs(Math.sin((t - c.q) * 2 * PI * 1.1)), pop(t, c.q, 0.45), 10 * Math.sin(t * 3));
  const z = lerp(1, 1.14, easeInOut(seg(t, c.zoom[0], c.zoom[1])));
  return cam(z * comicZoom(t, 1.05), 540, 860, w);
};

/* ---------- 3) «UNA TIENDA DEL CENTRO» ---------- */
S[3] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { point: 0.3, bubble: 1.0, sign: 0.6, talk: [[0.4, 4.6]] });
  let w = calleFondo25(T);
  // el rótulo se enciende con destello
  if (t >= c.sign) w += flash22(760, 690, t, c.sign, 300, 6);
  const SC = 5.4, mx = 260, R = 82;
  const kp = easeOut(seg(t, c.point, c.point + 0.4));
  const HB = lerp2([214, 150], [228, 100], kp);
  w += MF25(mx, FOOT, SC, { expr: 'happy', talk: talkAmt(t, c.talk), look: [1.2, -0.8], head: 4, bola: [HB, R, swing25(T, 8) + 10 * (1 - kp)], armF: { side: 1, hs: 1.3 }, armB: { h: [168, 148], side: 1, hand: 'fist', hs: 1.2 } });
  // flechita de cómic desde el adorno hacia la tienda
  const ka = pop(t, c.point + 0.5, 0.45);
  if (ka > 0.01) w += at(600, 900, ka, `<path d="M-60 40 Q0 -10 60 -40" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M-60 40 Q0 -10 60 -40" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/><path d="M40 -70 L90 -55 L62 -12 Z" fill="#FFFFFF" ${st(0.8)}/>`, -10);
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.04, t / sc.duration), 600, 860, w);
  // burbuja con un pincel y copos de nieve
  s += bubble25(330, 380, 420, 250, (wd, ht) => {
    let g = `<rect width="${wd}" height="${ht}" fill="#DCE8F7"/>`;
    g += at(wd * 0.5, ht * 0.55, 1, `<path d="M-110 70 L70 -70" stroke="${INK}" stroke-width="40" stroke-linecap="round"/><path d="M-110 70 L70 -70" stroke="#C98A4B" stroke-width="26" stroke-linecap="round"/>` +
      `<rect x="40" y="-86" width="40" height="34" rx="6" transform="rotate(-38 60 -70)" fill="#C9CED6" ${st(0.6)}/><path d="M78 -86 Q120 -120 112 -138 Q92 -128 80 -100 Z" fill="${C.red}" ${st(0.7)}/>`, 6 * Math.sin(T * 5));
    [[0.16, 0.25, 26], [0.84, 0.3, 30], [0.2, 0.78, 18], [0.86, 0.78, 22], [0.5, 0.18, 16]].forEach(([qx, qy, r], i) => {
      const a = T * 0.8 + i;
      let d = ''; for (let k = 0; k < 3; k++) { const b = a + k * PI / 3; d += `M${f(-Math.cos(b) * r)} ${f(-Math.sin(b) * r)} L${f(Math.cos(b) * r)} ${f(Math.sin(b) * r)} `; }
      g += `<path d="${d}" transform="translate(${f(wd * qx)} ${f(ht * qy)})" stroke="${INK}" stroke-width="${f(r * 0.3 + 5)}" stroke-linecap="round"/><path d="${d}" transform="translate(${f(wd * qx)} ${f(ht * qy)})" stroke="#FFFFFF" stroke-width="${f(r * 0.3)}" stroke-linecap="round"/>`;
    });
    return g;
  }, pop(t, c.bubble, 0.5), [300, 640], { rot: 2 });
  return s;
};

/* ---------- 4) «YO NO ME ENTERÉ» ---------- */
const LOST4 = [['cTaller', 'TALLER', K.blue, 640, -14], ['cAdornos', 'ADORNOS', C.red, 790, 10], ['cEvento', 'EVENTO', '#2E9E4F', 950, -6]];
S[4] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { head: 0.2, signs: 0.6, every: 0.3, fall: 1.9, phone: 3.6, talkV: [[0.3, 2.6]], talkM: [[3.7, 5.6]] });
  let w = calle25(T, 40, 21);
  const SC = 5, mx = 270, vx = 780, R = 74;
  // la vecina se lleva las manos a la cabeza con pena
  const kh = easeOut(seg(t, c.head, c.head + 0.3)), sh = kh > 0.5 ? 4 * Math.sin(t * 2 * PI * 1.4) : 0;
  w += VF25(vx, FOOT, SC * 1.04, { expr: kh > 0.5 ? 'sad' : 'surprise', talk: talkAmt(t, c.talkV), head: sh, look: [0, 0.6],
    armF: { h: lerp2([209, 152], [211, 88], kh), side: 1, hand: 'open', hs: 1.3, hrot: lerp(0, -20, kh) }, armB: { h: lerp2([171, 152], [169, 88], kh), side: -1, hand: 'open', hs: 1.3, hrot: lerp(0, 20, kh) } });
  // Marta sonríe y saca el móvil sin soltar el adorno
  const kph = easeOut(seg(t, c.phone, c.phone + 0.4));
  w += MF25(mx, FOOT, SC, { expr: t >= c.phone ? 'smile' : 'happy', talk: talkAmt(t, c.talkM), look: [1.2, 0], head: 3,
    bola: [[222, 128], R, swing25(T, 6)], armF: { side: 1, hs: 1.3 },
    armB: kph > 0.01 ? { h: lerp2([172, 154], [159, 126], kph), side: 1, hand: 'phone', hs: 1.5, rot: -8 } : { h: [172, 154], side: 1, hand: 'fist', hs: 1.2 } });
  if (t >= c.phone + 0.3) w += flash22(mx + (164 - 190) * SC, FOOT + (100 - 204) * SC, t, c.phone + 0.3, 110, 4);
  // carteles de lo que se ha perdido: aparecen sobre ella, caen y se quedan en el suelo
  LOST4.forEach(([key, def, col, x, rot], i) => {
    const t0 = c.signs + i * c.every, tf = c.fall + i * 0.12;
    if (t < t0) return;
    const k = pop(t, t0, 0.4);
    let y = 280 + i * 85, r = rot * 0.4;
    if (t >= tf) {
      const u = t - tf, yEnd = 1330 - (i % 2) * 18, g = 2600;
      const tHit = Math.sqrt(2 * (yEnd - y) / g);
      if (u < tHit) { y = y + 0.5 * g * u * u; r = lerp(rot * 0.4, rot * 2.2, u / tHit); }
      else { const b = u - tHit; y = yEnd - 50 * Math.max(0, Math.sin(b * 9) * Math.exp(-b * 6)); r = rot * 2.2; }
    } else y += 8 * Math.sin(T * 3 + i);
    w += at(x, y, k * 0.9, cartelito25(TX(key, def), col), r);
  });
  return cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
};

/* ---------- 5) «LO ANUNCIARON EN ESCAPARATE DE TUDELA» ---------- */
S[5] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { phone: 0, card: 0.4, notif: 1.2, stamp: 2.6, wink: 3.8, talk: [[0.2, 3.6]] });
  let w = calle25(T, 30, 31) + `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="${N24.sky0}" opacity="0.35"/>`;
  // Marta a la derecha: guiña un ojo y levanta el adorno
  const SC = 3.7, mx = 880, R = 62, kw = easeOut(seg(t, c.wink, c.wink + 0.35));
  const HB = lerp2([214, 140], [226, 96], kw);
  let mo = { expr: kw > 0.5 ? 'wink' : 'happy', talk: talkAmt(t, c.talk), look: [-1, 0], head: kw > 0.5 ? 6 : -3, bola: [HB, R, swing25(T, 7)], armF: { side: 1, hs: 1.3 }, armB: { h: [172, 154], side: 1, hand: 'fist', hs: 1.2 } };
  if (t >= c.wink && t < c.wink + 0.5) mo.bob = -12 * Math.max(0, damp(t - c.wink, 14, 6));
  w += MF25(mx, FOOT, SC, mo);
  if (t >= c.wink) { const bp = bolaPt25(mx, FOOT, SC, HB, R); w += flash22(bp[0], bp[1], t, c.wink + 0.15, 140, 5); }
  // móvil grande con la app
  const PX = 80, PY = 250, PW = 640, PH = 1110, kp = pop(t, c.phone, 0.5);
  w += at(PX + PW / 2, PY + PH / 2, kp, `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, (sx, sy, sw, sh) => appScreen25(sx, sy, sw, sh, t, T, c))}</g>`, -2);
  let s = cam(comicZoom(t, 1.05), 540, 860, w);
  // sello «¡ESTABA A TOPE!»
  if (t >= c.stamp) {
    const u = t - c.stamp, ks = u < 0.22 ? lerp(2.4, 0.94, u / 0.22) : 1 - 0.06 * Math.max(0, damp(u - 0.22, 16, 6));
    const a = TX('sello1', '¡ESTABA'), b = TX('sello2', 'A TOPE!'), sz = 84, bw = Math.max(measure(a, sz), measure(b, sz)) + 90, bh = 220;
    let g = `<rect x="${f(-bw / 2 + 12)}" y="${f(-bh / 2 + 12)}" width="${f(bw)}" height="${bh}" rx="26" fill="${INK}"/><rect x="${f(-bw / 2)}" y="${f(-bh / 2)}" width="${f(bw)}" height="${bh}" rx="26" fill="${C.red}" ${st(1.2)}/>`;
    g += `<rect x="${f(-bw / 2 + 16)}" y="${f(-bh / 2 + 16)}" width="${f(bw - 32)}" height="${bh - 32}" rx="16" fill="none" stroke="#FFFFFF" stroke-width="7"/>`;
    g += text(a, 0, -46, { size: sz, sw: SW * 2, sd: 6 }) + text(b, 0, 50, { size: sz, fill: K.yel, sw: SW * 2, sd: 6 });
    s += `<g opacity="${f(clamp(u / 0.1))}">${at(450, 1262, ks, g, -8)}</g>`;
    if (u > 0.22) s += flash22(450, 1262, t, c.stamp + 0.22, 300, 6);
  }
  return s;
};

/* ---------- 6) LA VECINA SACA EL MÓVIL ---------- */
S[6] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { phone: 0.2, thumb: 0.8, stars: 0.9, l1: 1.0, l2: 1.35, talk: [[1.0, 3.2]] });
  let w = calle25(T, 45, 41);
  const SC = 5.4, vx = 540;
  const kph = easeOut(seg(t, c.phone, c.phone + 0.35)), kt = easeOut(seg(t, c.thumb, c.thumb + 0.3));
  let vo = { expr: t >= c.thumb ? 'joy' : 'happy', talk: talkAmt(t, c.talk), head: t >= c.thumb ? 4 * Math.sin(t * 4) : 0,
    armB: { h: lerp2([171, 152], [163, 112], kph), side: 1, hand: kph > 0.01 ? 'phone' : 'fist', hs: 1.5, rot: -8 },
    armF: { h: lerp2([209, 152], [222, 102], kt), side: 1, hand: kt > 0.01 ? 'thumb' : 'fist', hs: 1.55 } };
  if (t >= c.thumb && t < c.thumb + 0.5) vo.bob = -12 * Math.max(0, damp(t - c.thumb, 14, 6));
  w += VF25(vx, FOOT, SC, vo);
  if (t >= c.thumb) w += flash22(vx + (222 - 190) * SC, FOOT + (92 - 204) * SC, t, c.thumb + 0.1, 120, 4);
  let s = cam(comicZoom(t, 1.06) * lerp(1, 1.03, t / sc.duration), 540, 900, w);
  // estrellitas alrededor
  [[170, 700, 40], [910, 720, 34], [130, 1000, 30], [960, 1010, 38], [210, 1250, 26], [880, 1260, 30], [330, 600, 22], [760, 600, 24]].forEach(([x, y, r], i) => {
    s += star25(x, y, r, pop(t, c.stars + 0.07 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 7 + i * 1.3)), i % 2 ? N24.gold : '#FFFFFF', T * 30 * (i % 2 ? 1 : -1));
  });
  s += redBox22(540, 340, 1010, [[TX('s6a', '¡PUES NO ME PIERDO'), 96, c.l1], [TX('s6b', 'EL SIGUIENTE!'), 116, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5) * (1 + 0.02 * Math.sin(t * 2 * PI * 1.1)), { lh: 128, pad: 60, rot: lerp(-6, -2, clamp(pop(t, c.l1 - 0.1, 0.5))) });
  return s;
};

/* ---------- 7) EL VALOR: móvil con tarjetas que entran desde abajo ---------- */
S[7] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { logo: 0.05, phone: 0.1, cards: 0.5, every: 0.35, l1: 0.3, l2: 0.6 });
  let s = nightSky24(T, { roofs: false }) + garland24(-40, W + 40, 120, 50, T, 12) + snow24(T, 60, 6);
  const PX = 240, PY = 630, PW = 600, PH = 750;
  const kinds = ['evento', 'oferta', 'novedad', 'evento', 'oferta'];
  const screen = (sx, sy, sw, sh) => {
    let g = `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" fill="${C.cream}"/><rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="84" fill="${C.red}"/>`;
    g += `<rect x="${f(sx + 18)}" y="${f(sy + 14)}" width="56" height="56" rx="12" fill="#FFFFFF"/>` + logoBadge(sx + 46, sy + 42, 50, 0, 1, 'logoI');
    g += text(TX('marca', 'Escaparate de Tudela'), sx + 90, sy + 44, { size: fit(TX('marca', 'Escaparate de Tudela'), 34, sw - 110), fill: '#FFFFFF', stroke: null, shadow: false, anchor: 'start' });
    kinds.forEach((k, i) => {
      const t0 = c.cardT ? c.cardT[i] : c.cards + i * c.every, u = pop(t, t0, 0.55);   // cardT: cada tarjeta cuando la voz la nombra
      if (u <= 0.001) return;
      const yy = sy + 104 + i * 136, y0 = yy + lerp(sh, 0, u);
      g += card22(sx + 18, y0, sw - 36, 116, k);
    });
    return g;
  };
  s += at(PX + PW / 2, PY + PH / 2, pop(t, c.phone, 0.5), `<g transform="translate(${-(PX + PW / 2)} ${-(PY + PH / 2)})">${phone22(PX, PY, PW, PH, screen)}</g>`, 2);
  s = cam(comicZoom(t, 1.05), 540, 900, s);
  // logo pequeño arriba (va solo, sin el nombre al lado: letras blancas sobre el cielo)
  const kL = pop(t, c.logo, 0.5);
  if (kL > 0.01) s += at(540, 262, kL, `<svg x="-85" y="-85" width="170" height="170" viewBox="0 0 500 500"><use href="#logoW"/></svg>`);
  s += redBox22(540, 478, 1010, [[TX('s7a', 'TODO LO QUE PASA EN TUDELA,'), 74, c.l1], [TX('s7b', 'EN TU MÓVIL'), 100, c.l2, K.yel]], t, pop(t, c.l1 - 0.1, 0.5), { lh: 104, pad: 46, rot: -1.5 });
  [[110, 760, 30], [970, 800, 26], [120, 1180, 22], [960, 1200, 28]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, (c.cardT ? c.cardT[0] : c.cards) + 0.3 * i, 0.4) * (0.75 + 0.25 * Math.sin(T * 8 + i)), i % 2 ? N24.gold : '#FFFFFF'); });
  return s;
};

/* ---------- 8) CTA (clientes): pregunta, enlace al canal en la descripción, botón «COMENTA: CANAL»; y en cues.big
   el «Comenta / CANAL» en grande (regla fija del CLAUDE.md: primero el enlace, después el comentario) ---------- */
S[8] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { board: 0.1, link: 0.6, btn: 1.3, flash: 0.1, big: 4.0 });
  if (c.big !== undefined && t >= c.big) {
    const u = t - c.big;
    let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 820, 18, t * 7, K.dred);
    if (u < 0.25) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (1 - u / 0.25))}"/>`;
    const pulse = 1 + 0.025 * Math.sin(u * 2 * PI * 1.1), w1 = TX('com1', 'Comenta'), w2 = TX('com2', 'CANAL');
    s += at(540, 600, pop(u, 0, 0.45) * pulse, text(w1, 0, 0, { size: fit(w1, 170, 960), sw: SW * 2.6, sd: 10 }), -3);
    const kb = pop(u, 0.12, 0.5);
    if (kb > 0.01) {
      const sz = fit(w2, 300, 860), bw = measure(w2, sz) + 160, bh = sz * 1.25;
      let g = box22(bw, bh, C.red, { r: 30, sd: 18, sw: 1.4 });
      g += `<rect x="${f(-bw / 2 + 18)}" y="${f(-bh / 2 + 18)}" width="${f(bw - 36)}" height="${f(bh - 36)}" rx="18" fill="none" stroke="#FFFFFF" stroke-width="${f(SW * 0.6)}" stroke-dasharray="24 16" opacity="0.75"/>`;
      g += text(w2, 0, 8, { size: sz, fill: K.yel, sw: SW * 3, sd: 12 });
      s += at(540, 930, kb * pulse, g, 2);
    }
    s += flash22(540, 930, t, c.big + 0.12, 520, 0);
    [[130, 380, 44], [950, 400, 38], [110, 1180, 30], [970, 1200, 34]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(u, 0.1 + 0.05 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF'); });
    return s;
  }
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 700, 18, t * 7, K.dred) + snow24(T, 30, 8).replace(/opacity="0\.\d+"/g, 'opacity="0.35"');
  const pulse = 1 + 0.025 * Math.sin(t * 2 * PI * 1.1), kb = pop(t, c.board, 0.5);
  let g = box22(940, 300, '#FFFFFF', { r: 36, sd: 16, sw: 1.2 });
  g += `<rect x="-450" y="-130" width="900" height="260" rx="24" fill="none" stroke="${C.red}" stroke-width="${f(SW * 0.6)}" stroke-dasharray="22 14" opacity="0.7"/>`;
  g += text(TX('s8a', '¿QUIERES'), 0, -56, { size: fit(TX('s8a', '¿QUIERES'), 110, 840), fill: C.red, sw: SW * 2, sd: 7 }) + text(TX('s8b', 'ENTERARTE?'), 0, 62, { size: fit(TX('s8b', 'ENTERARTE?'), 120, 840), fill: C.red, sw: SW * 2, sd: 7 });
  s += at(540, 440, kb * pulse, g, lerp(-6, -2, clamp(kb)));
  // botón (debajo del cartel)
  const kbt = pop(t, c.btn, 0.5), press = t > c.btn + 0.8 ? 1 - 0.05 * Math.max(0, Math.sin((t - c.btn - 0.8) * 2 * PI * 0.8)) : 1;
  const bs = TX('s8c', 'COMENTA: CANAL');
  let bt = box22(860, 176, '#FFFFFF', { r: 88, sd: 12, sw: 1.2 }) + text(bs, 0, 6, { size: fit(bs, 100, 760), fill: C.red, sw: SW * 2, sd: 6 });
  s += at(540, 760, kbt * press, bt, 1.5);
  // enlace en la descripción (aparece antes que el botón)
  s += at(540, 1010, pop(t, c.link, 0.5), text(TX('s8d', 'Enlace al canal'), 0, 0, { size: fit(TX('s8d', 'Enlace al canal'), 80, 960), sw: SW * 2, sd: 7 }), -1);
  s += at(540, 1110, pop(t, c.link + 0.12, 0.5), text(TX('s8e', 'en la descripción'), 0, 0, { size: fit(TX('s8e', 'en la descripción'), 80, 960), sw: SW * 2, sd: 7 }), -1);
  s += arrowDown22(540, 1260, 80, pop(t, c.link + 0.3, 0.45), t);
  if (t >= c.flash) {
    const u = t - c.flash;
    if (u < 0.3) s += `<rect width="${W}" height="${H}" fill="#FFFFFF" opacity="${f(0.6 * (1 - u / 0.3))}"/>`;
    [[110, 260, 48], [970, 300, 40], [90, 650, 30], [990, 930, 36], [140, 1060, 28], [960, 1200, 30]].forEach(([x, y, r], i) => {
      s += sparkle(x, y, r, pop(t, c.flash + 0.05 * i, 0.4) * (0.75 + 0.25 * Math.sin(u * 8 + i * 1.7)), i % 2 ? K.yel : '#FFFFFF');
    });
  }
  if (t >= c.btn) s += flash22(540, 760, t, c.btn, 480, 0);
  return s;
};

/* ---------- 9) CIERRE: pantalla roja, logo con rebote, nombre, lema y web ----------
   Regla del CLAUDE.md: como «Escaparate de Tudela» va escrito debajo, el logo va SIN letras (icono de logo.png). */
S[9] = (t, T, sc) => {
  hd25(t, T);
  const c = cues(sc, { logo: 0.05, t1: 0.4, t2: 0.6, url: 0.85 });
  let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 600, 16, t * 8, K.dred) + snow24(T, 30, 5).replace(/opacity="0\.\d+"/g, 'opacity="0.35"');
  const pulse = 1 + 0.03 * Math.sin(t * 2 * PI * 1.1), kl = pop(t, c.logo, 0.5);
  s += at(540, 560 + 6 * Math.sin(t * 3), kl * pulse, `<rect x="-246" y="-246" width="520" height="520" rx="80" fill="${INK}"/><rect x="-260" y="-260" width="520" height="520" rx="80" fill="#FFFFFF" ${st(1.4)}/>` + logoBadge(0, 6, 440, 0, 1, 'logoI'), lerp(-10, 0, clamp(kl)));
  const t1 = TX('marca', 'Escaparate de Tudela');
  s += at(540, 935, pop(t, c.t1, 0.5) * pulse, text(t1, 0, 0, { size: fit(t1, 100, 980), sw: SW * 2.2, sd: 9 }), -2);
  const k2 = pop(t, c.t2, 0.5);
  if (k2 > 0.01) {
    const a = TX('lema', 'Que no se te pase nada'), sz = fit(a, 60, 860), tw = measure(a, sz) + 90;
    s += at(540, 1090, k2, `<rect x="${f(-tw / 2 + 10)}" y="-50" width="${f(tw)}" height="110" rx="40" fill="${INK}"/><rect x="${f(-tw / 2)}" y="-60" width="${f(tw)}" height="110" rx="40" fill="${K.yel}" ${st(1)}/>` + text(a, 0, -4, { size: sz, fill: INK, stroke: null, shadow: false }), 2);
  }
  s += pill22(TX('web', 'escaparatetudela.es'), 540, 1260, pop(t, c.url, 0.5), { size: 54, col: INK });
  [[150, 900, 30], [930, 890, 26], [120, 1230, 18], [960, 1240, 20]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, pop(t, c.t1 + 0.1 * i, 0.4) * (0.75 + 0.25 * Math.sin(t * 8 + i)), i % 2 ? K.yel : '#FFFFFF'); });
  return s;
};
