import html,base64,io,subprocess
from PIL import Image
e=html.escape
from textos_6_10 import D,F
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
h=f"""<meta charset=utf-8><title>BRANDSTORYS · Textos para publicar · Vídeos 6 a 10</title><style>{''.join(ff)}
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font:15px/1.42 NW,serif;color:#1d1a17}}section{{width:210mm;height:297mm;padding:13mm 14mm;page-break-after:always;overflow:hidden}}section:last-child{{page-break-after:auto}}
header{{display:flex;gap:14px;align-items:center;border-bottom:2px solid #1d1a17;padding-bottom:10px;margin-bottom:16px}}header b{{font:400 54px/1 AN;color:#c8952b}}h1{{font:400 36px/1 NW}}header p{{color:#6b6258;margin-top:5px}}.m{{font-family:MO,monospace;font-size:12px}}
.g{{display:grid;grid-template-columns:200px 1fr;gap:24px}}aside img{{width:200px;display:block;border-radius:6px}}aside p{{margin:6px 0 18px;font-size:10.5px;color:#6b6258}}h2,h3{{font:600 12px/1 MO,monospace;color:#93681a;margin:0 0 6px}}aside li{{font-size:12px;line-height:1.35;margin-bottom:5px;color:#4a433b;overflow-wrap:anywhere}}ul{{padding-left:14px}}
.t{{font-size:25px;line-height:1.15}}.a{{color:#6b6258;font-size:13px;margin:5px 0 16px}}.d{{white-space:pre-line;background:#f5efe3;border-radius:6px;padding:10px 13px;margin-bottom:15px}}.s{{font-size:13.5px}}
.c{{background:#141210;color:#f1e9da;display:flex;flex-direction:column}}.c .l{{width:330px;margin:14mm 0 12mm}}.c h1{{font-size:50px;margin-bottom:10px}}.c>p{{font-size:18px;color:#cfc5b4}}.r{{display:flex;gap:12px;margin:12mm 0}}.r img{{width:calc((100% - 48px)/5);border-radius:6px}}.c h2{{color:#ffcb06}}.c ol{{padding-left:20px}}.c li{{margin-bottom:7px;font-size:16px}}</style>
<section class=c><img class=l src="{logo}"><h1>Textos para publicar</h1><p>Vídeos 6 a 10: Blockbuster, Nutella, Tupperware, Lidl y LEGO</p><div class=r>{''.join(f'<img src="{img(d[0]+"/portada.jpg",360)}">' for d in D)}</div><h2>Cómo publicar cada Short</h2><ol><li>Sube el vídeo y pega el título y la descripción. Los hashtags ya van al final de la descripción.<li>No borres la línea de «Fotos»: la licencia CC BY obliga a citar a los autores.<li>Pega las etiquetas en YouTube Studio: Detalles, Mostrar más, Etiquetas.<li>Pon la portada desde YouTube Studio, si tu cuenta lo permite. En TikTok se elige al publicar.<li>Publica el comentario con tu cuenta y pulsa «Fijar».</ol></section>{pg}"""
open('textos2.html','w').write(h)
