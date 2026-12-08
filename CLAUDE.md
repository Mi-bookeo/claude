# Notas del proyecto (vídeos de Escaparate Tudela)

## Logos
- Si en pantalla ya aparece escrito «Escaparate Tudela» (cabecera, tarjeta final, etc.), el logo que va al lado
  NO debe llevar letras: usar solo `logo.png` (el icono del móvil con toldo y etiqueta %, sin texto).
- `logo_blanco.png` (letras blancas, fondos rojos) y `logo_rojo.png` (letras rojas, fondos claros) solo cuando el
  logo va solo, sin el nombre escrito al lado.

## Final de TODOS los vídeos (regla fija desde el vídeo 15)
En la parte final de cada vídeo, siempre dos cosas, en este orden (en voz, en subtítulos y en textos en pantalla):
1. **Enlace en la descripción**, según a quién va dirigido el vídeo:
   - Para clientes / público: «Tienes el enlace al canal de WhatsApp en la descripción».
   - Para negocios: «Tienes el enlace al formulario en la descripción».
2. **Después, la alternativa por comentario**: «O, si lo prefieres, comenta CANAL para el canal de WhatsApp»
   (clientes) o «O, si lo prefieres, comenta ALTA para el formulario de alta» (negocios).

## «Comenta …» en grande (regla fija desde el vídeo 16, solo versión Instagram)
**TODOS los vídeos de Instagram llevan SIEMPRE este momento** (aprobado por el usuario en el vídeo 16; referencia:
escena 9 de la rama `video-16-sara-peluqueria-hueco`, función `S[9]` de `src/scenes.js`). En ese momento en pantalla
va SOLO la palabra de comentar en grande, nada más.
En el momento en que la voz dice «comenta ALTA» / «comenta CANAL», todos los textos de arriba (pregunta, franja del
formulario o del canal, web…) DESAPARECEN y en pantalla queda solo la palabra de comentar en grande: «Comenta» y debajo
la palabra clave («ALTA» / «CANAL») aún más grande (franja roja con letras amarillas). Se mantiene hasta el corte a la
tarjeta final. Los demás textos del cierre (incluida la web) tienen que aparecer ANTES de ese momento. En la versión
TikTok no hay «comenta», así que este momento no existe.

## Dos archivos por vídeo: Instagram y TikTok (regla fija desde el vídeo 15)
El usuario da el audio COMPLETO (el de Instagram, con las frases de «comenta»). Se entregan SIEMPRE dos archivos
con el mismo vídeo; el usuario ya no recorta nada:
- **Vídeo Instagram**: completo (enlace en la descripción + «o comenta CANAL / ALTA»).
- **Vídeo TikTok**: el mismo vídeo SIN la parte de «comenta», quitada en la voz, en los subtítulos y en los textos en
  pantalla (sin franja «Comenta CANAL», «Formulario en la descripción» sin «· Comenta ALTA»). Se genera aparte (no se
  recorta el de Instagram): se corta la frase al final de su tramo, se acorta el plano y se adelantan los siguientes;
  la tarjeta final con el logo sigue al final. Se vuelve a renderizar solo la escena que cambia.
  Herramienta: `audio/variante_tiktok.py` (crea `config.tiktok.json`; los pasos están en su cabecera).
- **Peso**: entregar versiones ligeras para redes (libx264 crf 23, preset slow, tune animation; ≈13 MB por minuto),
  porque TikTok e Instagram vuelven a comprimir. La de máxima calidad (crf 18) solo si la pide.

## Subtítulos en modo karaoke (regla fija desde el vídeo 17)
**TODOS los vídeos a partir de ahora llevan los subtítulos quemados en modo KARAOKE** (aprobado por el usuario en el
vídeo 17): cada palabra empieza en BLANCO y se rellena de AMARILLO (#F2C12E, el de la marca) de izquierda a derecha
mientras la voz la dice (`\kf` de libass: SecondaryColour blanco = aún no dicho, PrimaryColour amarillo = ya dicho).
Resto del estilo igual: Baloo 2 ExtraBold (Fontsize 112 ≈ 72 px), contorno negro de 4 px y sombra, máx. 2 líneas de
28 caracteres, franja y=1450..1750, PlayRes 1080x1920. El tiempo con voz de cada bloque se reparte entre sus palabras
por letras. Referencia: `audio/v17_subtitulos.py` (función `karaoke()`) de la rama `video-17-proxima-apertura`.
Vale para Instagram y TikTok. El `.srt` sigue siendo texto normal.

## Silencios recortados: reel seguido y dinámico (regla fija desde el vídeo 23)
**En TODOS los vídeos con voz se recortan los silencios**: ninguna escena se queda con silencio al final. Al colocar las
voces, cada escena dura lo que su voz + ~0,3 s (la voz entra a ~0,1 s del corte), tanto si hay que acortarla como si
hay que alargarla, y las animaciones de esa escena se adelantan para que todo pase antes del corte. Solo el hook sin
voz y la tarjeta final (que lleva el fundido de la música) pueden durar algo más. Más seguido = más dinámico.
Referencia: `audio/v23_colocar_voces.py` (`setv()`, `TAIL`, `LEAD`) de la rama `video-23-compra-a-ciegas`.

## Personajes
- **Todos los personajes se dibujan DE FRENTE**, mirando a cámara (nada de perfil ni 3/4), con cuello visible.
- Marta (la de la coleta y zapatos rojos): **siempre de frente** desde el vídeo 25 (lo pidió el usuario): `src/marta_frente.js`
  (`placeMartaF()`, suelo y=204; dos piernas, cara a cámara, coleta castaña con pinza roja, vestido azul sin mangas,
  zapatos rojos). No usar las versiones antiguas de perfil (`placeMarta()` de lib.js, `marta11()` de v11.js).
- Amiga (gorro verde con pompón, plumífero mostaza) y vecina (moño castaño rojizo, abrigo largo verde azulado), vídeo 25:
  `src/amiga_vecina25.js` (`placeAmiga()`, `placeVecina()`, de frente, suelo y=204).
- María: `src/maria.js` (diadema negra y rizos; referencia en la rama `video-11-marta-cuatro-motivos`).
- Mari Carmen: `src/maricarmen.js` (de frente y con cuello desde el vídeo 15; mismos rizos castaños, gafas rojas,
  delantal rojo, pantalón azul marino). Sustituye a la versión de perfil del vídeo 06; misma interfaz `placeMC()`.
- Sara (peluquera, vídeo 16): `src/sara.js` (`placeSara()`, suelo y=208, de frente; pelo rapado a un lado con mechón
  morado, aros dorados, camiseta blanca, delantal negro con tijeras y peine). En el mismo archivo, la clienta
  (`placeClienta()`, melena ondulada, chaqueta verde, bolso) y el sillón de peluquería.
