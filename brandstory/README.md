# BRANDSTORYS — «Every brand has a story»

Canal de Shorts/TikTok con historias reales de marcas. Primero en español; la versión inglesa se hace solo si el usuario la pide.

## Qué historia toca
`historias.json` tiene las 25 historias (5 categorías × 5) y su `estado`. **Una de cada categoría por turno (1→2→3→4→5→1…) y nunca repetir.** Al terminar un vídeo, cambiar su `estado` y subir el archivo.

Orden: Kodak (1.1) → siguiente: categoría 2, primera pendiente (WD-40).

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

## Imágenes
Smithsonian Open Access (CC0) y Open Images (CC BY: citar al autor en la descripción). No subir imágenes ni vídeos al repo (salvo el logo).

## Entrega por el chat
Vídeo, audio de la voz aparte, 3 títulos, descripción con créditos y hashtags, y fuentes.
