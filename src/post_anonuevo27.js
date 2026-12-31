/* Post de Instagram «¡Feliz Año Nuevo!» (imagen fija 1080x1350, 4:5). Se carga después de v27.js.
   María (src/maria.js, rizos, diadema negra, vestido azul) y Pedro (src/pedro_frente.js, camiseta verde, gafas),
   los dos DE FRENTE, celebrando con gorrito de fiesta y matasuegras en la boca. Detrás, «¡FELIZ AÑO NUEVO!» en
   letras doradas; confeti cayendo desde arriba. Escena S[30] (config27.post.json -> posts27/).
   Gorros y matasuegras se dibujan en el sistema local de cada personaje (o.front), así tienen su mismo contorno. */
'use strict';

const HP = 1350;   // alto del post
const ANY = { gold0: '#FFE9A3', gold1: '#F2C12E', gold2: '#C98A12', night0: '#13204A', night1: '#2A1748' };

// gorrito de fiesta (local): base centrada en (x, y), alto h, inclinación rot; rayas y pompón
function partyHat(x, y, h, rot, col, stripe, w) {
  const b = h * 0.42, id = 'hat' + (uid++);
  const cone = `M${f(-b)} 0 L0 ${f(-h)} L${f(b)} 0 Q0 ${f(h * 0.1)} ${f(-b)} 0Z`;
  let g = `<defs><clipPath id="${id}"><path d="${cone}"/></clipPath></defs>`;
  g += `<path d="${cone}" fill="${col}"/>`;
  g += `<g clip-path="url(#${id})">`;
  for (let i = 0; i < 4; i++) { const yy = -h * (0.18 + i * 0.24); g += `<path d="M${f(-b * 1.2)} ${f(yy + 3)} L${f(b * 1.2)} ${f(yy - 4)}" stroke="${stripe}" stroke-width="${w(3.2)}"/>`; }
  g += `<path d="M${f(-b)} 0 L0 ${f(-h)} L${f(-b * 0.25)} 0Z" fill="#000000" opacity="0.14"/>`;
  for (let i = 0; i < 6; i++) { const q = (i + 0.5) / 6; g += `<circle cx="${f(lerp(-b, b, q) * 0.9)}" cy="${f(-h * lerp(0.1, 0.7, hash(i * 2.3)))}" r="${w(0.9)}" fill="#FFFFFF" opacity="0.9"/>`; }
  g += `</g><path d="${cone}" fill="none" stroke="${INK}" stroke-width="${w(1.6)}" stroke-linejoin="round"/>`;
  // goma de la base y pompón
  g += `<path d="M${f(-b)} 0 Q0 ${f(h * 0.1)} ${f(b)} 0" fill="none" stroke="${ANY.gold1}" stroke-width="${w(2.6)}" stroke-linecap="round"/><path d="M${f(-b)} 0 Q0 ${f(h * 0.1)} ${f(b)} 0" fill="none" stroke="${INK}" stroke-width="${w(0.9)}" stroke-dasharray="${w(0.1)} ${w(2.2)}" stroke-linecap="round" opacity="0.4"/>`;
  let pom = '';
  for (let i = 0; i < 9; i++) { const a = i * 40 * PI / 180, r = h * 0.12; pom += `<path d="M0 ${f(-h)} L${f(Math.cos(a) * r)} ${f(-h + Math.sin(a) * r)}" stroke="${ANY.gold1}" stroke-width="${w(2.4)}" stroke-linecap="round"/>`; }
  g += pom.replace(/stroke="#F2C12E" stroke-width="([0-9.]+)"/g, (m, v) => `stroke="${INK}" stroke-width="${f(+v * 1.8)}"`) + pom;
  g += `<circle cx="0" cy="${f(-h)}" r="${f(h * 0.07)}" fill="#FFF3C4" stroke="${INK}" stroke-width="${w(1)}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${g}</g>`;
}
// matasuegras (local): boquilla en (x, y), dirección ang (grados, 0 = derecha), largo len, abierto (desenrollado)
function partyHorn(x, y, ang, len, col, stripe, w, dir = 1) {
  let g = '';
  // boquilla dorada
  g += `<rect x="-3" y="-2.6" width="10" height="5.2" rx="1.6" fill="${ANY.gold1}" stroke="${INK}" stroke-width="${w(1.3)}"/>`;
  // tubo de papel que se ensancha un poco y ondea
  const n = 10, top = [], bot = [];
  for (let i = 0; i <= n; i++) {
    const q = i / n, xx = 7 + q * len, yy = dir * Math.sin(q * PI * 1.6) * 2.4 * q, hw = 2.6 + q * 1.6;
    top.push(`${f(xx)} ${f(yy - hw)}`); bot.unshift(`${f(xx)} ${f(yy + hw)}`);
  }
  const tube = `M${top.join(' L')} L${bot.join(' L')}Z`;
  g += `<path d="${tube}" fill="${col}" stroke="${INK}" stroke-width="${w(1.4)}" stroke-linejoin="round"/>`;
  for (let i = 1; i < 6; i++) { const q = i / 6, xx = 7 + q * len, yy = dir * Math.sin(q * PI * 1.6) * 2.4 * q, hw = 2.6 + q * 1.6; g += `<path d="M${f(xx - 1.5)} ${f(yy - hw)} L${f(xx + 1.5)} ${f(yy + hw)}" stroke="${stripe}" stroke-width="${w(1.6)}"/>`; }
  // punta enrollada y flecos
  const ex = 7 + len, ey = dir * Math.sin(PI * 1.6) * 2.4;
  g += `<circle cx="${f(ex + 2)}" cy="${f(ey)}" r="4.6" fill="${col}" stroke="${INK}" stroke-width="${w(1.4)}"/><circle cx="${f(ex + 2)}" cy="${f(ey)}" r="2" fill="none" stroke="${stripe}" stroke-width="${w(1.2)}"/>`;
  [-40, 0, 40].forEach(a => { const r = a * PI / 180; g += `<path d="M${f(ex + 6.6)} ${f(ey)} l${f(Math.cos(r) * 7)} ${f(Math.sin(r) * 7)}" stroke="${ANY.gold1}" stroke-width="${w(1.8)}" stroke-linecap="round"/>`; });
  // líneas de soplido
  g += `<path d="M${f(ex + 16)} ${f(ey - 8)} q3 2 0 5 M${f(ex + 19)} ${f(ey + 2)} q3 2 0 5" fill="none" stroke="#FFFFFF" stroke-width="${w(1.3)}" stroke-linecap="round"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">${g}</g>`;
}
// fondo: noche de fiesta (azul a morado), resplandor dorado y fuegos artificiales dorados
function bgNY(T) {
  const g = 'gny' + (uid++), r = 'rny' + (uid++);
  let s = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ANY.night0}"/><stop offset="1" stop-color="${ANY.night1}"/></linearGradient>` +
    `<radialGradient id="${r}" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="${ANY.gold1}" stop-opacity="0.45"/><stop offset="1" stop-color="${ANY.gold1}" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="${W}" height="${HP}" fill="url(#${g})"/><rect width="${W}" height="${HP}" fill="url(#${r})"/>`;
  // semitono suave
  for (let y = 20; y < HP; y += 34) for (let x = (y / 34) % 2 ? 17 : 0; x < W; x += 34) s += `<circle cx="${x}" cy="${y}" r="3.2" fill="#FFFFFF" opacity="0.045"/>`;
  // fuegos artificiales
  [[170, 210, 120, ANY.gold1], [920, 190, 140, '#FF6B8A'], [880, 760, 95, ANY.gold0], [150, 790, 90, '#7FD3FF']].forEach(([x, y, R, col], k) => {
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5 + k * 9) * PI / 180, r1 = R * 0.3, r2 = R * (0.85 + 0.2 * hash(i + k * 5));
      s += `<path d="M${f(x + Math.cos(a) * r1)} ${f(y + Math.sin(a) * r1)} L${f(x + Math.cos(a) * r2)} ${f(y + Math.sin(a) * r2)}" stroke="${col}" stroke-width="7" stroke-linecap="round" opacity="0.75"/>`;
      s += `<circle cx="${f(x + Math.cos(a) * (r2 + 14))}" cy="${f(y + Math.sin(a) * (r2 + 14))}" r="5" fill="${col}" opacity="0.8"/>`;
    }
  });
  for (let i = 0; i < 26; i++) s += `<circle cx="${f(hash(i * 4.4) * W)}" cy="${f(hash(i * 7.9) * 900)}" r="${f(2 + 3 * hash(i))}" fill="#FFFFFF" opacity="0.6"/>`;
  return s;
}
// confeti que cae desde arriba (más denso arriba): papelitos, serpentinas y estrellas
function confettiNY() {
  let s = '';
  const cols = [ANY.gold1, C.red, '#FFFFFF', '#5BD27A', '#5AA8FF', '#FF6B8A', ANY.gold0];
  for (let i = 0; i < 260; i++) {
    const x = hash(i * 3.17) * (W + 80) - 40, y = -30 + Math.pow(hash(i * 5.71), 2.2) * 1050;
    // fuera de las letras doradas y de las caras
    if ((y > 150 && y < 540 && x > 40 && x < 1050) || (Math.hypot(x - 340, y - 840) < 150) || (Math.hypot(x - 740, y - 760) < 140)) continue;
    const col = cols[i % cols.length], r = 11 + 13 * hash(i * 1.9), rot = hash(i * 8.3) * 360, kind = i % 5;
    let p;
    if (kind === 0) p = `<path d="${starPath(r, r * 0.45, 5)}" fill="${col}" ${st(0.45)}/>`;
    else if (kind === 1) p = `<path d="M${f(-r * 1.4)} 0 q${f(r * 0.7)} ${f(-r * 0.9)} ${f(r * 1.4)} 0 t${f(r * 1.4)} 0" fill="none" stroke="${INK}" stroke-width="${f(r * 0.55 + 5)}" stroke-linecap="round"/><path d="M${f(-r * 1.4)} 0 q${f(r * 0.7)} ${f(-r * 0.9)} ${f(r * 1.4)} 0 t${f(r * 1.4)} 0" fill="none" stroke="${col}" stroke-width="${f(r * 0.55)}" stroke-linecap="round"/>`;
    else if (kind === 2) p = `<circle r="${f(r * 0.5)}" fill="${col}" ${st(0.4)}/>`;
    else p = `<rect x="${f(-r * 0.4)}" y="${f(-r * 0.7)}" width="${f(r * 0.8)}" height="${f(r * 1.4)}" rx="2" fill="${col}" ${st(0.4)}/>`;
    s += at(x, y, 1, p, rot);
  }
  return s;
}
// «¡FELIZ AÑO NUEVO!» en dorado (relleno degradado, contorno oscuro, sombra)
function goldTitle(str, x, y, size, rot) {
  const g = 'gold' + (uid++);
  const defs = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ANY.gold0}"/><stop offset="0.5" stop-color="${ANY.gold1}"/><stop offset="1" stop-color="${ANY.gold2}"/></linearGradient></defs>`;
  return defs + at(x, y, 1, text(str, 0, 0, { size, fill: `url(#${g})`, sw: SW * 3, sd: 12 }), rot);
}

S[30] = (t, T, sc) => {
  T = 0.35;
  let s = bgNY(T);
  // letras doradas detrás de los personajes
  s += goldTitle('¡FELIZ', 540, 255, 200, -3);
  s += goldTitle('AÑO NUEVO!', 540, 470, fit('AÑO NUEVO!', 200, 990), 2);
  [[95, 360, 30], [990, 330, 34], [70, 560, 22], [1010, 590, 26], [540, 85, 24]].forEach(([x, y, r]) => { s += sparkle(x, y, r, 1, ANY.gold0); });
  // suelo: resplandor bajo los pies
  s += `<ellipse cx="540" cy="1300" rx="560" ry="70" fill="${ANY.gold1}" opacity="0.18"/>`;
  const GY = 1312, SCM = 4.15, SCP = 3.95;
  // María (izquierda): brazo de fuera arriba celebrando; gorrito rojo con rayas doradas; matasuegras hacia la izquierda
  s += shadowEll(340, GY + 4, 22 * SCM) + placeMaria(340, GY, SCM, {
    expr: 'sparkle', head: 0, curl: -2,
    armB: { h: [156, 66], side: 1, hand: 'open', hs: 1.35, hrot: -20 },
    armF: { h: [212, 150], side: -1, hand: 'fist', hs: 1.3 },
    front: w => partyHat(193, 62, 40, 10, C.red, ANY.gold1, w) + partyHorn(185.5, 101.5, 168, 34, ANY.gold1, C.red, w, -1) });
  // Pedro (derecha): brazo de fuera arriba con el puño; gorrito azul con rayas blancas; matasuegras hacia la derecha
  s += shadowEll(740, GY + 4, 22 * SCP * 1.08) + placePF(740, GY, SCP, {
    expr: 'grin', head: 0,
    armF: { h: [228, 44], side: -1, hand: 'fist', hs: 1.3 },
    armB: { h: [168, 141], side: 1, hand: 'fist', hs: 1.2 },
    front: w => partyHat(189, 57, 38, -8, '#3F7CC4', '#FFFFFF', w) + partyHorn(194, 89.6, 10, 32, '#FF6B8A', '#FFFFFF', w, 1) });
  s += confettiNY();
  return s;
};
