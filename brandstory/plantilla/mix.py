# une frases -> voz.wav ; música y SFX sincronizados -> mezcla
import json,sys,numpy as np,wave
src=open('aud.py').read().split("CH=[(45")[0].split('\n',2)[2]
EP=json.loads(open('ep01/data.js').read()[10:]);TS=EP['TS']+[EP['DUR']]
base=open('../bs/audio.py').read().split("s=sys.argv[1]")[0].replace("D=16","D=%s"%EP['DUR']).replace("N=SR*D","N=int(SR*D)")
exec(base);body=src[src.index('def piano'):];exec(body)
M=B();X=B();w0=lambda i,q:next(x[2] for x in EP['W'] if x[1]==i and q in x[0].lower())
CH=[(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),(40,[56,59,64]),(45,[57,60,64]),(41,[57,60,65]),(38,[57,62,65]),(40,[56,59,64]),(41,[57,60,65]),(45,[57,60,64]),(41,[57,60,65]),(45,[57,60,64])]
bt=.4375
for i,(b,c) in enumerate(CH):
    t0=TS[i];d=TS[i+1]-t0;nb=max(1,int(round(d/bt)));sp=d/nb
    M.add(t0,strs([b]+c,min(d+.4,N/SR-t0),.8,800),.17);M.add(t0,piano(b,3.5,.8),.5)
    for k in range(nb*2):
        tt=t0+k*sp/2
        if i==7 and tt>w0(7,'bancarrota')-.1 or i==9 and tt>w0(9,'pasado')+.4:break
        M.add(tt,tick(3000 if k%2 else 2200),.08,.4);m=(c+[c[1]+12])[[0,2,1,3,2,1,0,2][k%8]]+12
        if k%2==0 or k%8 in(3,7):M.add(tt,pluck(m,.5,.13),.17,-.25)
        if k%4==0:M.add(tt,lp(kick(),200),.38)
X.add(0,hit(),.7);X.add(.05,shutter(),.5)
for t in TS[1:-1]:X.add(t,paper(.36),.8)
for k in range(10):X.add(TS[1]+.15+k*.06,lp(thud(),900),.2,(k%5-2)*.2)
X.add(w0(1,'9')+.3,pencil(.4),.7)
X.add(TS[2]+.8,pencil(1.7),.7);X.add(w0(2,'pesa'),pencil(.4),.6);X.add(w0(2,'cinta'),tick(1200),.4);X.add(w0(2,'fotos'),shutter(),.6)
X.add(w0(3,'amenaza')-.1,hit(),.5);X.add(w0(4,'nunca'),thud(),.9);X.add(w0(5,'no.'),hit(),.45);X.add(w0(5,'marca'),thud(),.5)
b=w0(6,'comprabas');e=w0(6,'digital')-.4
for j in range(9):X.add(b+j*(e-b)/9,lp(thud(),1100),.4,-.3)
X.add(w0(6,'digital')-.1,paper(.3),.6,.3);X.add(w0(7,'bancarrota')-.7,riser(.65),.12);X.add(w0(7,'bancarrota'),thud(),.9);X.add(w0(7,'bancarrota'),hit(),.8)
for k in range(12):X.add(w0(8,'filtro')-.1+k*.07,tick(1500+k*90),.2,(k%3-1)*.4)
X.add(TS[10]+.1,tick(1500),.4);X.add(w0(10,'comentarios')-.5,tick(1900),.5);X.add(TS[11]+.15,riser(.5),.08);X.add(w0(11,'síguenos')+.3,tick(900),.6);X.add(TS[11]+.1,hit(),.6)
end=EP['W'][-1][3]+.1;M.add(end,piano(57,2,.7),.4);M.add(end+.02,piano(64,2,.7),.3)
y=M.x[:N]*.6+X.x[:N]*.6
R=int(2*SR);ir=rng.standard_normal((R,2))*np.exp(-np.arange(R)/SR/.42)[:,None];ir=np.stack([lp(ir[:,c],3500) for c in(0,1)],1);Lf=2**22
w=np.stack([np.fft.irfft(np.fft.rfft(y[:,c],Lf)*np.fft.rfft(ir[:,c],Lf),Lf)[:N]for c in(0,1)],1)/np.sqrt((ir**2).sum(0));y=y+w*.22
y=np.tanh(y/np.percentile(abs(y),99.6)*.85)
k=int(.6*SR);y[-k:]*=np.linspace(1,0,k)[:,None]
w=wave.open('ep01/musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*.9*32767).astype('<i2').tobytes());w.close()
