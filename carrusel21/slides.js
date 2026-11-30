/* Carrusel «Publica con tu voz» (vídeo 21) · 4 diapositivas 1080x1350 (4:5). Piezas del vídeo 21 (src/v21.js, María de
   src/maria.js) sin cambios, y dos capturas reales de la web dentro del móvil: la grabación («Cuéntanos qué quieres
   publicar») y la vista previa de la oferta (con el título de ejemplo cambiado a «Vaqueros al 50%», sin marcas).
   Margen de seguridad 80 px: todo lo importante entre x 80..1000 e y 80..1270. */
'use strict';
const CAR_H = 1350, M = 80, NSL = 4;

// barra de arriba: icono del logo SIN letras (el nombre va escrito al lado, regla de CLAUDE.md) + «Escaparate de Tudela»
function topBar21() {
  const str = 'Escaparate de Tudela', size = 44, tw = measure(str, size), wd = tw + 130, ht = 78, x0 = 540 - wd / 2, y0 = M;
  let s = `<rect x="${x0 + 7}" y="${y0 + 7}" width="${wd}" height="${ht}" rx="${ht / 2}" fill="${INK}"/>`;
  s += `<rect x="${x0}" y="${y0}" width="${wd}" height="${ht}" rx="${ht / 2}" fill="${C.red}" ${st21(0.9)}/>`;
  s += `<circle cx="${x0 + 44}" cy="${y0 + ht / 2}" r="30" fill="#FFFFFF" ${st21(0.6)}/>` + logoI13(x0 + 44, y0 + ht / 2, 54);
  s += text(str, x0 + 88, y0 + ht / 2 + 3, { size, anchor: 'start', sw: SW * 1.3, sd: 4 });
  return s;
}
function pager21(n, dark) {
  let s = '';
  for (let i = 1; i <= NSL; i++) s += `<circle cx="${494 + (i - 1) * 24}" cy="${CAR_H - M + 18}" r="${i === n ? 8 : 6}" fill="${i === n ? (dark ? C.yel : C.red) : '#FFFFFF'}" stroke="${INK}" stroke-width="2.5"/>`;
  s += `<rect x="${600}" y="${CAR_H - M - 4}" width="74" height="44" rx="22" fill="#FFFFFF" opacity="0.92" stroke="${INK}" stroke-width="2.5"/>`;
  s += text(`${n}/${NSL}`, 637, CAR_H - M + 19, { size: 28, fill: INK, stroke: null, shadow: false });
  return s;
}
// móvil con una captura real (imagen #id de iw x ih) ocupando el ancho de la pantalla, desde arriba
function shotPhone21(X, Y, PW, PH, id, iw, ih) {
  return bareP21(X, Y, PW, PH, (sx, sy, sw_, sh_) => {
    const k = sw_ / iw;
    return `<rect x="${sx}" y="${sy}" width="${sw_}" height="${sh_}" fill="#FFFFFF"/><g transform="translate(${f(sx)} ${f(sy)}) scale(${f(k)})"><use href="#${id}"/></g>`;
  });
}
// paso numerado: círculo amarillo con el número + franja roja
function step21(nn, str, y, w = 900) {
  let s = strip15(str, 540 + 40, y, 1, -2, { size: 70, h: 116, w });
  s += at(540 + 40 - w / 2 - 10, y - 4, 1, `<circle cx="7" cy="7" r="62" fill="${INK}"/><circle r="62" fill="${C.yel}" ${st21(1.1)}/>` + text(String(nn), 0, 4, { size: 84, font: 'G', fill: INK, stroke: null, shadow: false }), -6);
  return s;
}
function lines21(arr, x, y, size, o = {}) {
  return arr.map((ln, i) => text(ln, x, y + i * size * 1.25, { size: fit(ln, size, o.maxW || 900), anchor: o.anchor || 'middle', fill: o.fill || INK, stroke: o.stroke === undefined ? null : o.stroke, shadow: o.shadow || false, sw: o.sw, sd: o.sd })).join('');
}

const SL = {};
/* 1) PORTADA: «¿MANOS OCUPADAS?» · «PUBLICA TUS OFERTAS CON TU VOZ» · las manos amasando y María */
SL[1] = T => {
  let s = wall21(T, { win: [90, 560, 300, 250] });
  // mostrador con las manos enharinadas y el móvil (el mundo del vídeo, reducido)
  let w = `<rect x="-40" y="1020" width="${W + 80}" height="400" fill="#D9B48A" ${st21()}/>`;
  w += at(300, 1150, 0.62, kneading21(0, 0, T));
  s += w;
  // María a la derecha, señalando el titular
  const SC = 4.6;
  s += placeMaria(820, CAR_H - 6, SC, Object.assign(mBase(T, SC), { expr: 'sparkle', head: -4, blink: false,
    armB: mArm(false, [158, 104], 'point', { dir: -150, hs: 1.4 }), armF: mArm(true, [222, 100], 'thumb', { hs: 1.45 }) }));
  s += at(600, 1130, 0.5, counterPhone21(0.1), 12);
  s += topBar21();
  s += bigT('¿MANOS OCUPADAS?', 540, 262, 116, 1, -3, { fill: C.yel, maxW: 920 });
  let g = redSign17(940, 250, [['PUBLICA TUS OFERTAS', 84, -50], ['CON TU VOZ', 96, 56, C.yel]]);
  g += at(measure('CON TU VOZ', 96) / 2 + 74, 52, 1, `<circle cx="5" cy="5" r="52" fill="${INK}"/><circle r="52" fill="${C.yel}" ${st21(0.9)}/>` + mic21(0, -2, 32, '#FFFFFF'), 10);
  s += at(540, 470, 1, g, 2);
  s += strip15('NOVEDAD', 250, 690, 1, -10, { size: 66, h: 100, w: 330, fill: '#FFFFFF' }) + sparkle(440, 650, 30, 1, C.yel) + sparkle(80, 740, 22);
  return s + pager21(1);
};
/* 2) PULSA Y HABLA: la captura de la grabación en el móvil y un globo con el ejemplo */
SL[2] = T => {
  let s = wall21(T);
  s += topBar21();
  s += step21(1, 'PULSA EL MICRO Y HABLA', 262);
  s += lines21(['Cuéntalo como se lo dirías', 'a un cliente. Sin escribir nada.'], 540, 392, 48);
  // móvil con la captura de la grabación
  const P = { X: 500, Y: 480, PW: 500, PH: 790 };
  s += shotPhone21(P.X, P.Y, P.PW, P.PH, 'shotRec', 1080, 1700);
  s += rings21(P.X + P.PW / 2, P.Y + 22 + 990 * (P.PW - 44) / 1080, 82, 0.4, 1);
  // globo con la frase de ejemplo
  const bx = 90, by = 520, bw = 380, bh = 380;
  let b = `<path d="M${bx + 24} ${by} H${bx + bw - 24} Q${bx + bw} ${by} ${bx + bw} ${by + 24} V${by + bh - 24} Q${bx + bw} ${by + bh} ${bx + bw - 24} ${by + bh} H${bx + 200} L${bx + 150} ${by + bh + 70} L${bx + 120} ${by + bh} H${bx + 24} Q${bx} ${by + bh} ${bx} ${by + bh - 24} V${by + 24} Q${bx} ${by} ${bx + 24} ${by}Z" fill="#FFFFFF" ${st21(1.1)}/>`;
  s += `<g transform="translate(12 12)" opacity="1"><path d="${b.match(/d="([^"]+)"/)[1]}" fill="${INK}"/></g>` + b;
  s += lines21(['«Hoy tartas de', 'queso a 12 €', 'en vez de 17,', 'hasta las 8,', 'quedan 10»'], bx + bw / 2, by + 62, 46, { maxW: bw - 40 });
  s += wave21(bx + bw / 2, by + bh - 34, bw - 120, 34, 2.3, 1, { n: 13 });
  // María pequeña debajo del globo, hablando
  const SC = 2.55;
  s += placeMaria(250, CAR_H - M - 4, SC, Object.assign(mBase(T, SC), { expr: 'happy', talk: 0.7, head: 3, blink: false,
    armF: mArm(true, [226, 120], 'open', { hrot: 50 }), armB: M_REST_B() }));
  s += sparkle(486, 520, 26, 1, C.yel) + sparkle(1020, 600, 24);
  return s + pager21(2);
};
/* 3) LA IA LO RELLENA Y TÚ REVISAS: lista de lo que rellena + la vista previa real en el móvil */
SL[3] = T => {
  let s = wall21(T, { fill: '#FCE4E1' });
  s += topBar21();
  s += step21(2, 'LA IA LO RELLENA', 262, 820);
  s += lines21(['Tú solo revisas la vista previa.'], 540, 392, 48);
  const items = ['Título', 'Descripción', 'Precio y precio antes', 'Unidades y hora', 'Foto de portada'];
  const x0 = 90, y0 = 500, iw = 420;
  s += `<rect x="${x0 + 10}" y="${y0 + 10}" width="${iw}" height="${items.length * 92 + 40}" rx="28" fill="${INK}"/><rect x="${x0}" y="${y0}" width="${iw}" height="${items.length * 92 + 40}" rx="28" fill="#FFFFFF" ${st21(1)}/>`;
  items.forEach((it, i) => {
    const y = y0 + 66 + i * 92;
    s += at(x0 + 52, y, 1, check21(26)) + text(it, x0 + 96, y + 2, { size: fit(it, 40, iw - 120), anchor: 'start', fill: INK, stroke: null, shadow: false });
  });
  s += sparkle(x0 + iw - 14, y0 + 8, 30, 1, C.yel);
  // la vista previa real
  const P = { X: 540, Y: 480, PW: 470, PH: 600 };
  s += shotPhone21(P.X, P.Y, P.PW, P.PH, 'shotPrev', 950, 1165);
  // «NUNCA SE PUBLICA SOLA» (sello) y «tú pulsas publicar»
  let g = `<rect x="-430" y="-82" width="860" height="164" rx="30" fill="#FFFFFF" opacity="0.92"/><rect x="-430" y="-82" width="860" height="164" rx="30" fill="none" stroke="${C.red}" stroke-width="16"/><rect x="-410" y="-62" width="820" height="124" rx="20" fill="none" stroke="${C.red}" stroke-width="5"/>`;
  g += text('NUNCA SE PUBLICA SOLA', 0, 4, { size: fit('NUNCA SE PUBLICA SOLA', 92, 780, 'G'), font: 'G', fill: C.red, stroke: C.dred, sw: SW * 0.7, shadow: false, ls: 3 });
  s += at(540, 1170, 1, g, -4);
  return s + pager21(3);
};
/* 4) PRUÉBALO GRATIS: hasta el 31 de enero; escaparatetudela.es; enlace en la descripción · o comenta ALTA */
SL[4] = T => {
  let s = `<rect width="${W}" height="${CAR_H}" fill="${C.red}"/>` + rays(540, 640, 18, 4, C.dred);
  s += topBar21();
  s += bigT('PRUÉBALO', 540, 262, 140, 1, -4);
  s += bigT('GRATIS', 540, 410, 196, 1, 3, { fill: C.yel });
  s += strip15('HASTA EL 31 DE ENERO', 540, 572, 1, -2, { size: 76, h: 118, w: 860, fill: '#FFFFFF' });
  s += lines21(['Navidad y rebajas · Tu opinión nos importa'], 540, 680, 40, { fill: '#FFFFFF', stroke: INK, sw: SW * 1.2, sd: 3, shadow: true });
  // botón del micro con check
  s += rings21(300, 870, 96, 0.5, 1, '#FFFFFF') + at(300, 870, 1, micButton21(96)) + at(372, 800, 1, check21(36));
  // web y cómo darse de alta
  const url = 'escaparatetudela.es', us = fit(url, 58, 520), uw = measure(url, us) + 80;
  s += at(720, 830, 1, `<rect x="${f(-uw / 2 + 8)}" y="-44" width="${f(uw)}" height="104" rx="52" fill="${INK}"/><rect x="${f(-uw / 2)}" y="-52" width="${f(uw)}" height="104" rx="52" fill="#FFFFFF" ${st21(1)}/>` + text(url, 0, 0, { size: us, fill: C.red, sw: SW * 1.2, sd: 4 }), -2);
  s += text('¿Tienes un comercio?', 720, 940, { size: 48, sw: SW * 1.4, sd: 4 });
  s += lines21(['Enlace al formulario', 'en la descripción'], 540, 1012, 54, { fill: '#FFFFFF', stroke: INK, sw: SW * 1.6, sd: 5, shadow: true });
  s += strip15('O COMENTA: ALTA', 540, 1205, 1, 2, { size: 72, h: 110, w: 640, fill: C.yel });
  [[110, 300, 40], [970, 330, 34], [120, 560, 24], [980, 640, 28]].forEach(([x, y, r], i) => { s += sparkle(x, y, r, 1, i % 2 ? C.yel : '#FFFFFF'); });
  return s + pager21(4, true);
};

window.renderSlide = function (n, T) {
  uid = 0;
  document.getElementById('dyn').innerHTML = SL[n](T);
};
