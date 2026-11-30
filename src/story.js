/* Story «¿Y después de poner una oferta?» (9:16, ~20 s). Reutiliza escenas y piezas del vídeo 06.
   Textos entre y≈330 y y≈1400 (zona segura de las stories: barra superior y respuesta inferior libres). */
'use strict';

/* ---------- 101) Mari Carmen espera tras el mostrador: «¿Y después de poner una oferta, qué haces?» / «¿Esperar a que lleguen?» ---------- */
S[101] = (t, T, sc) => {
  const sw2 = (sc && sc.swap) || 2.5;
  let w = detalleBack(T, { tm: 10 * 60 + t * 45, clockWob: t > sw2 ? 4 * Math.sin(t * 20) * Math.max(0, damp(t - sw2, 10, 2)) : 0 });
  const ph = t * 14;
  w += placeMC(MC3.x, MC3.y, MC3.sc, Object.assign(MCB_(T), {
    flip: true, expr: 'expect', look: t > sw2 ? [-0.6, -1] : [1.2, -0.2], head: t > sw2 ? 3 : -3 + 1.5 * Math.sin(t * 1.4),
    armF: -24, armB: -10, handF: tapHand(ph), handB: w2 => mHand(w2, 175.5, 143, C.skinS)
  }));
  w += shopCounter();
  w += register(950, DI.counter);
  const [fx, fy] = mcPt(MC3.x, MC3.y, MC3.sc, ...mcHand(MCF, -24), true);
  if (Math.sin(ph) > 0.2) w += `<path d="M${f(fx - 70)} ${f(fy - 50)} l-22 -22 M${f(fx - 40)} ${f(fy - 66)} l-6 -30 M${f(fx - 92)} ${f(fy - 18)} l-30 -6" stroke="${INK}" stroke-width="${f(SW)}" stroke-linecap="round"/>`;
  // «zzz» de aburrimiento al esperar
  if (t > sw2 + 0.3) ['z', 'z', 'Z'].forEach((z, i) => {
    const u = ((t - sw2 - 0.3 - i * 0.35) % 1.4 + 1.4) % 1.4 / 1.4;
    if (t - sw2 - 0.3 - i * 0.35 < 0) return;
    w += at(520 - 40 * i - 30 * u, 600 - 120 * u - 50 * i, (1 - u * 0.4) * pop(t, sw2 + 0.3 + i * 0.35, 0.3), text(z, 0, 0, { size: 60 + 14 * i, font: 'G', fill: '#FFFFFF', sw: SW * 1.4, sd: 4 }), -12);
  });
  let s = cam(zoomIn(t, 0, 1.14, 0.22) * bump(t, [sw2], 0.035), 540, 950, w);
  if (t < sw2) {
    const k1 = pop(t, 0.25, 0.5), k2 = pop(t, 0.5, 0.5), out = 1 - easeOut((t - sw2 + 0.1) / 0.1);
    s += big('¿Y después de poner', 540, 360, 110, k1 * out, lerp(-8, -3, k1));
    s += big('una oferta, qué haces?', 540, 480, 110, k2 * out, lerp(7, 2, k2), { fill: C.yel });
  } else {
    const k1 = pop(t, sw2, 0.5), k2 = pop(t, sw2 + 0.2, 0.5);
    s += big('¿Esperar a', 540, 360, 140, k1, lerp(-8, -3, k1));
    s += big('que lleguen?', 540, 500, 150, k2, lerp(8, 2, k2), { fill: C.yel });
  }
  return s;
};

/* ---------- 102) «¡Pues es momento de cambiar eso!» y se publica la oferta ---------- */
S[102] = (t, T, sc) => {
  const sw2 = (sc && sc.swap) || 1.3;
  if (t < sw2) {
    let s = `<rect width="${W}" height="${H}" fill="${C.red}"/>` + rays(540, 820, 16, t * 20, C.dred);
    s += speedLinesRadial(540, 820, 0.6 + 0.2 * Math.sin(t * 30));
    const k1 = pop(t, 0.05, 0.45), k2 = pop(t, 0.22, 0.45), k3 = pop(t, 0.4, 0.45);
    s += big('¡Pues es', 540, 620, 170, k1, lerp(-10, -4, k1));
    s += big('momento de', 540, 800, 170, k2, lerp(8, 3, k2));
    s += big('cambiar eso!', 540, 990, 180, k3, lerp(-8, -3, k3), { fill: C.yel });
    s += sparkle(160, 470, 36, pop(t, 0.5, 0.3) * (1 + 0.2 * Math.sin(t * 16)));
    s += sparkle(930, 1150, 30, pop(t, 0.6, 0.3) * (1 + 0.2 * Math.sin(t * 14)));
    return cam(zoomIn(t, 0, 1.3, 0.25), 540, 820, s);
  }
  // el móvil de la escena 5, ya con la tarjeta: «Publicar» se pulsa a los 2,05 s de la escena original
  return S[5](t - sw2 + (sc.from || 0.9), T, { swap: 99 });
};

/* ---------- 103) la gente lo recibe en el móvil (escena 6) ---------- */
S[103] = (t, T) => S[6](t, T);

/* ---------- 104) ¿Tienes un negocio? + tarjeta final (escena 9 acortada) ---------- */
S[104] = (t, T, sc) => S[9](t, T, sc);
