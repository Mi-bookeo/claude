import html,base64,io,subprocess
from PIL import Image
e=html.escape
B='#HistoriaDeMarcas #Marcas #Curiosidades #Shorts'
D=[
('kodak','01','Kodak','Gigantes que cayeron','01_kodak.mp4','Inventó la cámara digital… y se arruinó',['Kodak vio el futuro en 1975','El invento que Kodak nunca puso a la venta'],
"""¿Cómo se arruina la empresa que inventó la cámara digital?

En 1975, un ingeniero de Kodak construyó una cámara que hacía fotos sin carrete. La empresa la patentó, pero aquel prototipo nunca llegó a las tiendas. En 2012 se declaró en bancarrota.

La historia de Kodak en un minuto.

Fotos: Smithsonian Open Access (CC0) · Cámara Kodak: Mark Taylor Cunningham, CC BY 2.0 · Móvil: David Goehring, CC BY 2.0 (imágenes modificadas) · Prototipo de 1975: © de su autor, con fin informativo""",
'📷 ¿Alguna vez usaste un carrete de Kodak? Cuéntanos qué salía en tus fotos: ¿vacaciones, cumpleaños o el dedo delante del objetivo? 👇','#Kodak #Fotografia '+B,
'kodak, historia de kodak, cámara digital, primera cámara digital, steven sasson, carrete de fotos, fotografía analógica, bancarrota kodak, empresas que quebraron, historia de marcas, historias de empresas, curiosidades de marcas, brandstorys'),
('wd40','02','WD-40','Errores que valieron millones','02_wd40.mp4','El WD-40 nació para un misil nuclear',['39 fallos y un acierto: por qué se llama WD-40','La fórmula del WD-40 nunca se patentó'],
"""¿Qué tiene que ver el bote azul y amarillo de tu casa con un misil nuclear?

En 1953, una pequeña empresa de San Diego buscaba un líquido contra el óxido. Falló 39 veces. El intento número 40 funcionó, y de ahí viene su nombre.

La historia del WD-40 en un minuto.

Fotos: Mike Mozart y ocean yamaha, CC BY 2.0 (imágenes modificadas) · Misil Atlas, 1958: U.S. Air Force, dominio público. La caja fuerte es un dibujo.""",
'🔧 ¿Cuál es el uso más raro que le has dado al WD-40? Los más originales, aquí abajo 👇','#WD40 #Inventos '+B,
'wd-40, wd40, qué significa wd-40, historia del wd-40, misil atlas, rocket chemical company, inventos curiosos, fórmula secreta, san diego, aflojatodo, historia de marcas, curiosidades de marcas, brandstorys'),
('kleenex','03','Kleenex','Marcas que cambiaron el lenguaje','03_kleenex.mp4','El Kleenex no se creó para los mocos',['De las máscaras de gas a tu bolsillo: la historia del Kleenex','Los clientes que cambiaron el Kleenex'],
"""¿Sabías que el Kleenex no se creó para sonarse?

Su papel viene de un sustituto del algodón de la Primera Guerra Mundial. Después se vendió para quitarse la crema de la cara. Hasta que los clientes le encontraron otro uso.

La historia del Kleenex en un minuto. Kleenex® es una marca registrada.

Fotos: Smithsonian Open Access (CC0) · Cajas de Kleenex: markjhandel, CC BY 2.0 (imágenes modificadas). Anuncio antiguo de Kleenex: © International Cellucotton Products, con fin informativo. Las cajas y el anuncio del periódico son dibujos.""",
'🤧 ¿Y tú cómo lo llamas: pañuelo, clínex o de otra forma? Dinos también de dónde eres 👇','#Kleenex #Palabras '+B,
'kleenex, clínex, clinex, historia del kleenex, origen del kleenex, pañuelos de papel, kimberly clark, primera guerra mundial, máscara de gas, marcas que son palabras, historia de marcas, curiosidades de marcas, brandstorys'),
('ikea','04','IKEA','Trucos de marketing geniales','04_ikea.mp4','Por qué te gusta montar muebles de IKEA',['El efecto IKEA: pagas más por trabajar tú','La mesa que no cabía en el coche y cambió IKEA'],
"""¿Por qué montas tú los muebles de IKEA, y encima te gusta?

Todo empezó en 1956 con una mesa que no cabía en un coche. Años después, unos investigadores le pusieron nombre a lo que sientes al terminar: el efecto IKEA.

La historia del mueble en caja plana en un minuto.

Fotos: Micheal Foley, Consumerist Dot Com y Rod Herrea, CC BY 2.0 (imágenes modificadas). La llave, la mesa, el coche y los camiones son dibujos.
Estudio: Norton, Mochon y Ariely, «The IKEA effect», 2012.""",
'🔩 ¿Qué mueble de IKEA te hizo sudar más? Y sé sincero: ¿te sobró algún tornillo? 👇','#IKEA #Marketing '+B,
'ikea, efecto ikea, historia de ikea, muebles ikea, montar muebles, gillis lundgren, caja plana, psicología del consumidor, trucos de marketing, marketing, historia de marcas, curiosidades de marcas, brandstorys'),
('netflix','05','Netflix','Decisiones que cambiaron una empresa','05_netflix.mp4','Netflix mató su propio negocio (y se salvó)',['Netflix perdió 800.000 clientes por esta decisión','Del sobre rojo al streaming: la apuesta de Netflix'],
"""¿Por qué Netflix se cargó el negocio que le daba de comer?

Empezó en 1998 enviando DVD por correo. En 2007 lanzó el streaming con solo 1.000 títulos, y en 2011 casi le sale mal: perdió 800.000 clientes en tres meses.

La historia de Netflix en un minuto.

Fotos: Smithsonian Open Access (CC0) · Joe, Brian Cantoni, MoneyBlogNewz, Phillip Pessar y Nicholas Eckhart, CC BY 2.0 (imágenes modificadas)""",
'📼 ¿Llegaste a alquilar películas en un videoclub? Cuéntanos cuál fue la última que recuerdas 👇','#Netflix #Streaming '+B,
'netflix, historia de netflix, dvd por correo, sobre rojo netflix, blockbuster, videoclub, streaming, historia del streaming, bitelchús, decisiones empresariales, estrategia empresarial, historia de marcas, brandstorys')]
F={'kodak':['spectrum.ieee.org/first-digital-camera-history','snopes.com · Eastman Kodak invented first digital camera','nbcnews.com/id/wbna11258928','thedailyrecord.com · 19-01-2012'],
'wd40':['wd40.com/history','en.wikipedia.org/wiki/WD-40','encyclopedia.com · WD-40 Company','slashgear.com · wavy.com'],
'kleenex':['kleenex.com · historia de la marca','rae.es/dpd/clínex','rae.es/dhle/clínex','gracesguide.co.uk · PBS Wisconsin'],
'ikea':['ikeamuseum.com','ikea.com · heritage','guinnessworldrecords.com','Harvard DASH · The IKEA effect'],
'netflix':['techspot.com','npr.org','thewrap.com','axios.com · enero de 2026']}
def img(p,w):
    a=Image.open(p).convert('RGB');a.thumbnail((w,w*2));b=io.BytesIO();a.save(b,'JPEG',quality=88);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
N='../../node_modules/@fontsource'
import glob,re
ff=re.findall(r'@font-face\{[^}]*\}',open('wd40.html').read())
logo='data:image/png;base64,'+base64.b64encode(open('/home/user/claude/brandstory/marca/logo.png','rb').read()).decode()
pg=''
for k,n,m,c,f,t,alt,de,co,ha,ta in D:
    assert len(t)<=100 and len(ta)<=500 and len(ha.split())<=15,(k,len(ta))
    pg+=f"""<section><header><b>{n}</b><div><h1>{e(m)}</h1><p>{e(c)} · <span class=m>{f}</span></p></div></header><div class=g><aside><img src="{img(k+'/portada.jpg',620)}"><p class=m>portada_{f[:-4]}.jpg</p><h3>Fuentes</h3><ul>{''.join('<li>'+e(x) for x in F[k])}</ul></aside><main><h2>Título</h2><p class=t>{e(t)}</p><p class=a>Otras opciones: {' / '.join(e(x) for x in alt)}</p><h2>Descripción</h2><p class=d>{e(de)}

{e(ha)}</p><h2>Comentario fijado</h2><p class=d>{e(co)}</p><h2>Hashtags</h2><p class=d>{e(ha)}</p><h2>Etiquetas</h2><p class="d s">{e(ta)}</p></main></div></section>"""
h=f"""<meta charset=utf-8><title>BRANDSTORYS · Textos para publicar · Vídeos 1 a 5</title><style>{''.join(ff)}
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font:15px/1.42 NW,serif;color:#1d1a17}}section{{width:210mm;height:297mm;padding:13mm 14mm;page-break-after:always;overflow:hidden}}section:last-child{{page-break-after:auto}}
header{{display:flex;gap:14px;align-items:center;border-bottom:2px solid #1d1a17;padding-bottom:10px;margin-bottom:16px}}header b{{font:400 54px/1 AN;color:#c8952b}}h1{{font:400 36px/1 NW}}header p{{color:#6b6258;margin-top:5px}}.m{{font-family:MO,monospace;font-size:12px}}
.g{{display:grid;grid-template-columns:200px 1fr;gap:24px}}aside img{{width:200px;display:block;border-radius:6px}}aside p{{margin:6px 0 18px;font-size:10.5px;color:#6b6258}}h2,h3{{font:600 12px/1 MO,monospace;color:#93681a;margin:0 0 6px}}aside li{{font-size:12px;line-height:1.35;margin-bottom:5px;color:#4a433b;overflow-wrap:anywhere}}ul{{padding-left:14px}}
.t{{font-size:25px;line-height:1.15}}.a{{color:#6b6258;font-size:13px;margin:5px 0 16px}}.d{{white-space:pre-line;background:#f5efe3;border-radius:6px;padding:10px 13px;margin-bottom:15px}}.s{{font-size:13.5px}}
.c{{background:#141210;color:#f1e9da;display:flex;flex-direction:column}}.c .l{{width:330px;margin:14mm 0 12mm}}.c h1{{font-size:50px;margin-bottom:10px}}.c>p{{font-size:18px;color:#cfc5b4}}.r{{display:flex;gap:12px;margin:12mm 0}}.r img{{width:calc((100% - 48px)/5);border-radius:6px}}.c h2{{color:#ffcb06}}.c ol{{padding-left:20px}}.c li{{margin-bottom:7px;font-size:16px}}</style>
<section class=c><img class=l src="{logo}"><h1>Textos para publicar</h1><p>Vídeos 1 a 5: Kodak, WD-40, Kleenex, IKEA y Netflix</p><div class=r>{''.join(f'<img src="{img(d[0]+"/portada.jpg",360)}">' for d in D)}</div><h2>Cómo publicar cada Short</h2><ol><li>Sube el vídeo y pega el título y la descripción. Los hashtags ya van al final de la descripción.<li>No borres la línea de «Fotos»: la licencia CC BY obliga a citar a los autores.<li>Pega las etiquetas en YouTube Studio: Detalles, Mostrar más, Etiquetas.<li>Pon la portada desde YouTube Studio, si tu cuenta lo permite. En TikTok se elige al publicar.<li>Publica el comentario con tu cuenta y pulsa «Fijar».</ol></section>{pg}"""
open('textos.html','w').write(h)
open('pdf.js','w').write("const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+__dirname+'/textos.html');await p.evaluate(()=>document.fonts.ready);console.log(await p.evaluate(()=>[...document.querySelectorAll('section')].map(s=>s.scrollHeight-s.clientHeight)));await p.pdf({path:'BRANDSTORYS_textos.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()")
