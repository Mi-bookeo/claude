import json,sys
for ep in sys.argv[1:]:
    L=[l.split('|||') for l in open(f'../../voz/{ep}.txt') if l.strip()]+[['Y síguenos, para descubrir más historias de marcas.']];t=0;W=[];TS=[]
    for i,l in enumerate(L):
        TS.append(max(0,round(t-.12,2)) if i else 0);A=l[0].split();sp=l[-1].split();d=sum(len(x) for x in sp)*.068+len(sp)*.03;u=d/sum(len(a)+1 for a in A)
        for a in A:W.append([a,i,round(t,2),round(t+u*len(a),2)]);t+=u*(len(a)+1)
        t+=.28
    json.dump;open(ep+'/data.js','w').write('window.EP='+json.dumps(dict(W=W,C=[],TS=TS,DUR=round(t+1.3,2)),ensure_ascii=False));print(ep,round(t+1.3,1))
