#!/usr/bin/env node
/* Carrusel de Instagram «Publica con tu voz» (vídeo 21). Dibuja las 4 diapositivas (1080x1350, 4:5) con las piezas del
   vídeo 21 (src/*.js) y dos capturas de la web (carrusel21/captura_grabar.png, carrusel21/captura_vista_previa.png) y
   las guarda como carrusel21/salida/carrusel21_01.jpg … _04.jpg (no se suben al repo; se envían por el chat).
   Uso: node carrusel21/generar.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config21.json'), 'utf8'));
const B64 = p => fs.readFileSync(path.join(ROOT, p)).toString('base64');
(async () => {
  const OUT = path.join(__dirname, 'salida'); fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('ERROR en la página:', e.message));
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  const fonts = [['Baloo2', 800, B64('fonts/Baloo2-ExtraBold.ttf')], ['Bangers', 400, B64('fonts/Bangers-Regular.ttf')]];
  const logos = [['logoW', 'data:image/png;base64,' + B64('assets/logo_blanco_t.png')], ['logoR', 'data:image/png;base64,' + B64('assets/logo_rojo_t.png')],
    ['logoI', 'data:image/png;base64,' + B64('logo.png')],
    ['shotRec', 'data:image/png;base64,' + B64('carrusel21/captura_grabar.png'), 1080, 1700],
    ['shotPrev', 'data:image/png;base64,' + B64('carrusel21/captura_vista_previa.png'), 950, 1165]];
  await page.evaluate(([c, f, l]) => window.init(c, f, l), [cfg, fonts, logos]);
  for (let n = 1; n <= 4; n++) {
    await page.evaluate(n => window.renderSlide(n, 10), n);
    const png = path.join(OUT, `carrusel21_0${n}.png`), jpg = png.replace('.png', '.jpg');
    fs.writeFileSync(png, await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1080, height: 1350 } }));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', '2', jpg + '.partial.jpg']); fs.renameSync(jpg + '.partial.jpg', jpg); fs.unlinkSync(png);
    console.log('->', path.relative(ROOT, jpg));
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
