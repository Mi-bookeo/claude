import json,sys,re,unicodedata,difflib,wave
L=["¿Cómo se arruina la empresa que inventó la cámara digital?",
"Años setenta. 9 de cada 10 carretes que se venden en Estados Unidos son de Kodak.",
"Pero en 1975, un joven ingeniero de la casa, Steven Sasson, construye un aparato extraño. Pesa más de 3 kilos y medio, graba en una cinta de casete, y hace fotos sin carrete.",
"Es el futuro. Y también una amenaza para el negocio que paga las facturas.",
"Kodak patenta el invento. Pero aquel prototipo nunca llega a las tiendas.",
"¿Y se quedó mirando? No. Kodak también se pasó a lo digital. En 2005 fue la marca que más cámaras digitales vendió en Estados Unidos.",
"El problema era otro. El carrete lo comprabas una y otra vez. La cámara digital, una sola.",
"El 19 de enero de 2012, Kodak se declara en bancarrota.",
"Y ahora, mira tu móvil. El filtro de color de casi todas las cámaras digitales también nació en Kodak.",
"Kodak vio venir el futuro. Pero vivía demasiado bien del pasado.",
"¿Alguna vez usaste un carrete de Kodak? Cuéntanoslo en los comentarios.",
"Y síguenos, para descubrir más historias de marcas."]
N={'nueve':'9','diez':'10','tres':'3','70':'setenta'}
def n(w):
    w=re.sub(r'\W','',unicodedata.normalize('NFD',w.lower()));return N.get(w,w)
f=sys.argv[1];A=json.load(open(f+'.json'));D=[(w,i) for i,l in enumerate(L) for w in l.split()]
a=[n(x[0]) for x in A];b=[n(w) for w,_ in D];T=[None]*len(D)
for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,False).get_opcodes():
    if t=='equal':
        for k in range(i2-i1):T[j1+k]=[A[i1+k][1],A[i1+k][2]]
    elif j2>j1:
        s=A[i1][1] if i1<len(A) else A[-1][2];e=A[max(i2-1,0)][2] if i2>i1 else s+.05;print('DIFF',[x[0] for x in A[i1:i2]],'->',[D[k][0] for k in range(j1,j2)],s,e)
        for k in range(j1,j2):T[k]=[s+(e-s)*(k-j1)/(j2-j1),s+(e-s)*(k-j1+1)/(j2-j1)]
w=wave.open(f);dur=w.getnframes()/w.getframerate()
W=[[d[0],d[1],round(t[0],2),round(t[1],2)] for d,t in zip(D,T)]
# fragmentos de subtítulo
C=[];c=[]
for k,x in enumerate(W):
    c.append(x);l=len(' '.join(y[0] for y in c));nx=W[k+1] if k+1<len(W) else None
    if nx is None or nx[1]!=x[1] or re.search(r'[.?,]$',x[0]) and l>8 or re.search(r'[.?]$',x[0]) or l+len(nx[0])>25:C.append(c);c=[]
TS=[0]+[round(next(x[2] for x in W if x[1]==i)-.18,2) for i in range(1,len(L))]
open('ep01/data.js','w').write('window.EP='+json.dumps(dict(W=W,C=C,TS=TS,DUR=round(dur+1.6,2)),ensure_ascii=False))
print(dur,TS);print(' / '.join(' '.join(y[0] for y in c) for c in C))
