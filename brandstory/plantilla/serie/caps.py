# reparte los subtítulos: frases cortas equilibradas, corte preferente en comas, máx. 31 caracteres
import json,re,sys
for ep in sys.argv[1:]:
    E=json.loads(open(ep+'/data.js').read()[10:]);S=[[]]
    for k,x in enumerate(E['W']):
        if S[-1] and S[-1][-1][1]!=x[1]:S.append([])
        S[-1].append(x)
        if re.search(r'[.?»]$',x[0]) and len(x[0])>1 or re.search(r':$',x[0]):S.append([])
    C=[]
    for s in filter(None,S):
        n=len(s);b=[(0,None)]+[(1e9,None)]*n
        for j in range(1,n+1):
            for i in range(j):
                z=len(' '.join(y[0] for y in s[i:j]));
                if z>31 and j-i>1:continue
                c=b[i][0]+4+((z-21)/8)**2+(6 if j-i==1 and n>1 else 0)+(0 if j==n or s[j-1][0][-1]==',' else 1.5)+(9 if j<n and s[j-1][0]=='Gillis' else 0)+(2 if j<n and len(s[j-1][0])<=3 else 0)
                if c<b[j][0]:b[j]=(c,i)
        o=[];j=n
        while j:o.append(s[b[j][1]:j]);j=b[j][1]
        C+=o[::-1]
    E['C']=C;open(ep+'/data.js','w').write('window.EP='+json.dumps(E,ensure_ascii=False));print(' | '.join(' '.join(y[0] for y in c) for c in C))
