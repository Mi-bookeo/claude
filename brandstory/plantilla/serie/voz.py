# uso: voz.py ep  → une frases, transcribe por frase y genera data.js
import sys,re,json,subprocess,unicodedata,difflib,wave,numpy as np
from faster_whisper import WhisperModel
SR=24000;M=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4);V='../../voz/'
AF='silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,silenceremove=stop_periods=-1:stop_duration=0.36:stop_threshold=-42dB:stop_silence=0.3,loudnorm=I=-18:TP=-2,highpass=f=65,atempo=1.14'
N=dict(zip('uno dos tres cuatro cinco seis siete ocho nueve diez'.split(),'12345678910'));N['10']='10';N['diez']='10'
def n(w):
    w=re.sub(r'\W','',unicodedata.normalize('NFD',w.lower()));w=''.join(c for c in w if not unicodedata.combining(c));return N.get(w,w)
for ep in sys.argv[1:]:
    L=[l.split('|||')[0].strip() for l in open(V+ep+'.txt') if l.strip()]+['Y síguenos, para descubrir más historias de marcas.'];F=[f'{V}{ep}/{i}.wav' for i in range(len(L)-1)]+[V+'c1/11.wav']
    out=[];t=0;W=[];TS=[]
    for i,(l,f) in enumerate(zip(L,F)):
        r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',AF,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(float)
        a=r.copy();q=200;a[:q]*=np.linspace(0,1,q);a[-q:]*=np.linspace(1,0,q);d=len(a)/SR
        x16=np.interp(np.arange(0,d,1/16000),np.arange(len(a))/SR,a).astype(np.float32)/32768
        A=[(w.word.strip(),w.start,w.end) for s in M.transcribe(x16,language='es',word_timestamps=True,beam_size=5)[0] for w in s.words]
        D=l.split();T=[None]*len(D);u=[n(z[0]) for z in A];v=[n(z) for z in D];bad=[]
        for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,u,v,False).get_opcodes():
            if op=='equal':
                for k in range(i2-i1):T[j1+k]=[A[i1+k][1],A[i1+k][2]]
            elif j2>j1:
                s=A[i1][1] if i1<len(A) else A[-1][2]-.05;e=A[i2-1][2] if i2>i1 else s+.05;bad.append((' '.join(z[0] for z in A[i1:i2]),' '.join(D[j1:j2])))
                for k in range(j1,j2):T[k]=[s+(e-s)*(k-j1)/(j2-j1),s+(e-s)*(k-j1+1)/(j2-j1)]
            else:bad.append((' '.join(z[0] for z in A[i1:i2]),''))
        TS.append(round(max(0,t-.12),2) if i else 0);W+=[[w,i,round(t+b[0],2),round(t+b[1],2)] for w,b in zip(D,T)]
        print(ep,i,round(d,2),'| dif:',bad if bad else 'ok')
        g=.55 if i==len(L)-3 else .28;out+=[a]+([np.zeros(int(g*SR))] if i<len(L)-1 else []);t+=d+(g if i<len(L)-1 else 0)
    C=[];c=[]
    for k,x in enumerate(W):
        c.append(x);z=len(' '.join(y[0] for y in c));nx=W[k+1] if k+1<len(W) else None
        if nx is None or nx[1]!=x[1] or re.search(r'[.?,:]$',x[0]) and z>8 or re.search(r'[.?]$',x[0]) or z+len(nx[0])>25:C.append(c);c=[]
    a=np.concatenate(out);w=wave.open(ep+'/voz.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes(a.astype('<i2').tobytes());w.close()
    open(ep+'/data.js','w').write('window.EP='+json.dumps(dict(W=W,C=C,TS=TS,DUR=round(t+1.6,2)),ensure_ascii=False));print(ep,'TOTAL',round(t+1.6,1))
