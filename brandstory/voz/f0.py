import sys,librosa,numpy as np
for f in sys.argv[1:]:
    y,sr=librosa.load(f,sr=16000);o=[]
    for s in (np.array_split(y,6) if len(y)>1e6*0+16000*25 else [y]):
        p,v,_=librosa.pyin(s[:16000*8],fmin=60,fmax=400,sr=sr,frame_length=1024);p=p[v];o.append((round(float(np.median(p))),round(float(np.std(12*np.log2(p/np.median(p)))),1)))
    print(f,o,flush=True)
