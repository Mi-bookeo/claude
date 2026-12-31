# BRANDSTORYS — «Every brand has a story»

Canal de Shorts/TikTok con historias reales de marcas. Primero en español; la versión inglesa se hace solo si el usuario la pide.

## Qué historia toca
`historias.json` tiene las 25 historias (5 categorías × 5) y su `estado`. **Una de cada categoría por turno (1→2→3→4→5→1…) y nunca repetir.** Al terminar un vídeo, cambiar su `estado` y subir el archivo.

Primera ronda hecha: Kodak (1.1), WD-40 (2.1), Kleenex (3.1), IKEA (4.1), Netflix (5.1). Segunda ronda hecha: Blockbuster (1.2), Nutella (2.2), Tupperware (3.2), Lidl (4.2), LEGO (5.2). Tercera ronda entregada: Nokia (1.3), Red Bull (2.4), Tipp-Ex (3.3), Zara (4.3), Apple (5.3). LEGO (2.3) se aplazó para no repetir marca tan seguido. Cuarta ronda, confirmada por el usuario: 16 BlackBerry (1.4), 17 Post-it (2.5), 18 Cola Cao (3.4), 19 Ryanair (4.4), 20 Nintendo Wii (5.4). Fotos pedidas: BlackBerry con teclado, bote de Cola Cao (actual y antiguo), Wii con mando. LEGO (2.3) va en la quinta ronda.

## Estilo oficial: «informe negro»
- 1080×1920, 24 fps, 55-67 s. Fondo casi negro (degradado #26221e→#080807), grano suave.
- Texto #f1e9da, ocre #c8952b / #f0b440, rojo #e0604a. Letra Newsreader (títulos) e IBM Plex Mono (datos).
- Año o titular arriba, un objeto o gráfico en el centro, subtítulo palabra a palabra debajo. Dejar libre el quinto inferior (botones de Shorts).
- Objetos recortados en blanco y negro sobre bloque ocre; fotos con marco de papel; cambio de escena con hoja que se desliza.

## Guion
- **Gancho en los 3 primeros segundos: una pregunta o un dato impactante.** Nada de «Hoy vamos a conocer…».
- Contexto → historia → giro → cierre con una frase que se recuerde → **pregunta para comentar** → logo.
- No inventar fechas, datos ni citas. Contrastar con al menos dos fuentes y respetar las `cautelas` de cada historia. Rotular recreaciones y dibujos.

## Final fijo (últimos 9 s)
1. **Pregunta para comentar** ligada al producto: «¿Alguna vez usaste un carrete de Kodak? Cuéntanoslo en los comentarios.» Con el producto y un globo «Yo sí…». Cambiarla en cada vídeo.
2. **Logo** (`marca/logo.png`, fondo transparente, amarillo #ffcb06) que se descubre de izquierda a derecha, botón «Suscríbete y síguenos» y voz: «Y síguenos, para descubrir más historias de marcas.»

## Voz
Siempre la misma: `voz/voz_referencia.wav` (voz sintética, no imita a nadie) clonada con Qwen3-TTS-12Hz-1.7B-Base, **frase a frase** (`voz/clon.py`). De un tirón la voz se deforma. Ritmo ×1.14. Números escritos en letra.
Hosts necesarios: huggingface.co y us.aws.cdn.hf.co, con `HF_HUB_DISABLE_XET=1`.

## Producción (`plantilla/`)
`clon.py` (voz) → `join.py` (une) → `asr.py` (tiempos) → `align.py` (subtítulos y escenas) → `mix.py` (música y efectos) → `ep01_kodak.html` + `render.js` (fotogramas) → `final.sh` (mezcla y vídeo). Las rutas son las de la sesión original: ajustarlas.

### Método actual: `plantilla/serie/` (desde el ep. 2)
Una carpeta de trabajo con `<ep>/scenes.js` y `<ep>.html` (copiar `wd40.html` y cambiar `NAME`). Guion en `voz/<ep>.txt`: `texto en pantalla ||| texto hablado`, una línea por escena, la última es la pregunta.
1. `todo.py <ep>:` genera la voz por frases; `f0.py` comprueba el tono (95-125 Hz).
2. `voz.py <ep>` une, transcribe y crea `data.js`; `caps.py <ep>` reparte los subtítulos.
3. `mix.py <ep>` hace música y efectos (añadir acordes y efectos del episodio).
4. `node render.js <ep> $(python3 ts.py <ep>)` hoja de control; `node render.js <ep>` completo; `node render.js <ep> cover` portada.
5. `bash final.sh <ep> salida.mp4`.

## Portada
Una por vídeo, 1080×1920, menos de 2 MB: `cov(línea fina, TITULAR AMARILLO en Anton, línea cursiva, color, dibujo)` en `inf.js`. Titular de 1-3 palabras, el producto enorme sobre un bloque de color y el logo abajo.

## Imágenes
**Antes de montar, decir al usuario qué fotos reales vendrían bien: se ofrece a enviarlas.** Preferir foto real a dibujo, sobre todo en el gancho y la portada. No enseñar en un vídeo otra marca que la narración no nombre (ni carteles ni logos). No usar anuncios de las marcas ni fotos de agencia; si no hay foto libre, dibujar.
Wikimedia Commons (dominio público o CC; pedir miniaturas de 960 px y esperar entre peticiones, limita mucho), Smithsonian Open Access (CC0) y Open Images (CC BY: citar al autor en la descripción). No subir imágenes ni vídeos al repo (salvo el logo).

## Entrega por el chat
Vídeo, audio de la voz aparte, portada y PDF (`pdf.py` + `pdf.js`) con título, descripción con créditos, comentario fijado, hashtags, etiquetas y fuentes. Si son varios, todo en un ZIP.

**Archivos para retomar en otra sesión:** `voz/voz_referencia.wav` (voz del canal), `voz/cierre_logo.wav` (frase final ya grabada; se reutiliza en todos), `plantilla/serie/prep2.sh` (alinea voz, subtítulos, música y hoja de revisión) y `ren.sh` (render y comprobación). Las rutas de los .sh apuntan a la carpeta temporal de la sesión: hay que ajustarlas.
