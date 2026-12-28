# uso: mix.py ep → musica.wav con efectos colocados por palabra
import json,sys,numpy as np,wave
ep=sys.argv[1];src=open('../aud.py').read().split("CH=[(45")[0].split('\n',2)[2]
EP=json.loads(open(ep+'/data.js').read()[10:]);TS=EP['TS']+[EP['DUR']];DUR=EP['DUR']
exec(open('../../bs/audio.py').read().split("s=sys.argv[1]")[0].replace("D=16","D=%s"%DUR).replace("N=SR*D","N=int(SR*D)"));exec(src[src.index('def piano'):])
M=B();X=B();w0=lambda i,q:next(x[2] for x in EP['W'] if x[1]==i and q in x[0].lower())
Am=(45,[57,60,64]);F=(41,[57,60,65]);G_=(43,[55,59,62]);E_=(40,[56,59,64]);Dm=(38,[57,62,65]);C_=(48,[55,60,64])
CFG=dict(wd40=([Am,F,E_,C_,F,G_,Dm,Am,F,Am],.42),kleenex=([Am,Dm,E_,F,C_,G_,F,Dm,Am,F,Am],.46),ikea=([C_,Am,F,G_,C_,Dm,F,Am,F,Am],.40),netflix=([Am,F,C_,Dm,E_,Dm,F,G_,C_,Am,F,Am],.43))
CH,bt=CFG[ep];L=len(TS)-2;assert len(CH)==L+1,(len(CH),L)
stop={'wd40':(2,'veces.'),'kleenex':(2,'qué'),'ikea':(1,'no'),'netflix':(5,'pierde')}[ep]
for i,(b,c) in enumerate(CH):
    t0=TS[i];d=TS[i+1]-t0;nb=max(1,int(round(d/bt)));sp=d/nb
    M.add(t0,strs([b]+c,min(d+.4,N/SR-t0),.8,800),.17);M.add(t0,piano(b,3.5,.8),.5)
    for k in range(nb*2):
        tt=t0+k*sp/2
        if i==stop[0] and tt>w0(*stop)-.1 or i==L-2 and tt>TS[i+1]-1:break
        M.add(tt,tick(3000 if k%2 else 2200),.08,.4);m=(c+[c[1]+12])[[0,2,1,3,2,1,0,2][k%8]]+12
        if k%2==0 or k%8 in(3,7):M.add(tt,pluck(m,.5,.13),.17,-.25)
        if k%4==0:M.add(tt,lp(kick(),200),.38)
A=X.add;A(0,hit(),.7);A(.05,thud(),.5)
for t in TS[1:-1]:A(t,paper(.36),.8)
def spray(d=.7):n=int(d*SR);t=np.arange(n)/SR;return hp(noise(n),4200)*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.12)*.22
def seq(a,b,n,fn,g):
    for j in range(n):A(a+j*(b-a)/max(1,n),fn(j),g,(j%3-1)*.3)
if ep=='wd40':
    A(w0(0,'misil')-.4,pencil(.9),.7);A(TS[1]+.5,pencil(1.2),.6);A(w0(1,'óxido'),hit(),.35)
    e=w0(2,'veces.')+.2;seq(TS[2]+.2,e,39,lambda j:key(),.55);A(TS[3]+.05,bell(76),.35);A(w0(3,'wd,'),tick(1200),.4);A(w0(3,'40,'),tick(1500),.4)
    A(TS[4]+.4,spray(.9),.8);c=w0(4,'llevárselo')-.2;seq(c+.1,c+1.4,6,lambda j:pop(500+j*70),.35);A(w0(5,'1958'),lp(thud(),900),.5);A(w0(5,'producto.')-.4,pencil(.35),.7);A(w0(5,'producto.')-.1,spray(.4),.6)
    A(w0(6,'nunca')+.1,thud(),.9);c=w0(6,'caja')-.6;seq(c,c+1.6,14,lambda j:tick(900+j*20),.35);A(c+1.7,thud(),.8);A(w0(7,'acabó'),spray(.6),.7)
if ep=='kleenex':
    A(TS[0]+.3,paper(.5),.7);A(w0(1,'filtros')-.9,riser(.6),.1);A(w0(1,'filtros'),pencil(.6),.7);A(w0(1,'gas'),hit(),.5)
    seq(TS[2]+.15,TS[2]+1.5,15,lambda j:lp(thud(),900),.28);A(w0(3,'belleza'),bell(81),.2);A(w0(3,'crema'),tick(1300),.4)
    s=w0(4,'6');seq(s,s+.54,6,lambda j:marim(69+j*2),.35);A(w0(5,'cambian')+.9,pencil(.7),.8);A(w0(5,'eslogan'),lp(thud(),900),.6);A(w0(6,'diccionario'),pencil(.45),.7);A(w0(7,'marca'),thud(),.8)
    A(w0(8,'dijeron'),bell(76),.2)
if ep=='ikea':
    def cr():return lp(hp(noise(int(.09*SR)),900),4000)*env(int(.09*SR),.004,.03)
    seq(.2,1.4,8,lambda j:cr(),.4);A(TS[1]+.4,pencil(1),.6);A(w0(1,'no'),thud(),1);A(w0(1,'no')+.03,hit(),.6)
    q=w0(2,'quita')-.1;seq(q,q+.8,4,lambda j:lp(thud(),1300),.45);A(w0(3,'aire'),paper(.5),.6);A(w0(3,'caja'),thud(),.6);seq(TS[4]+.5,TS[4]+1.7,16,lambda j:lp(thud(),1200),.22)
    A(w0(5,'pero'),hit(),.4);A(w0(6,'63')-.3,riser(.4),.09);A(w0(6,'63'),bell(79),.3);A(w0(6,'63'),thud(),.5);A(w0(7,'encima'),marim(72),.4)
    seq(TS[8]+.3,TS[8]+1.3,7,lambda j:cr(),.35)
if ep=='netflix':
    A(w0(0,'negocio')-.4,thud(),.6);A(w0(1,'bitelchús'),pop(),.4);A(w0(1,'sobre.')-.7,paper(.6),.8);A(w0(1,'sobre.')+.35,lp(thud(),1000),.7)
    A(w0(3,'streaming'),bell(76),.25);A(w0(3,'1.000'),tick(1500),.6);A(w0(3,'70.000')-.3,riser(.7),.08);A(w0(3,'70.000')+.4,thud(),.6);A(TS[4]+.75,thud(),1);A(TS[4]+.75,hit(),.5)
    A(TS[5]+.5,pencil(1.6),.6);A(w0(5,'pierde'),fall(700,140,.8),.25);A(w0(5,'800.000'),thud(),.9);A(w0(5,'800.000'),hit(),.7)
    A(w0(7,'último'),paper(.4),.6);m=w0(7,'5.000');seq(m-.2,m+.6,10,lambda j:tick(1400+j*90),.25);s=TS[8]+.1;seq(s,w0(8,'325')+.7,18,lambda j:tick(1200+j*60),.3);A(w0(8,'325'),bell(81),.3);A(w0(9,'antes'),hit(),.5)
A(w0(L-1,'comentarios')-.6,pop(),.5);A(TS[L]+.15,riser(.5),.08);A(w0(L,'síguenos')+.3,tick(900),.6);A(TS[L]+.1,hit(),.6)
end=EP['W'][-1][3]+.1;M.add(end,piano(57,2,.7),.4);M.add(end+.02,piano(64,2,.7),.3)
y=M.x[:N]*.6+X.x[:N]*.6
R=int(2*SR);ir=rng.standard_normal((R,2))*np.exp(-np.arange(R)/SR/.42)[:,None];ir=np.stack([lp(ir[:,c],3500) for c in(0,1)],1);Lf=2**22
w=np.stack([np.fft.irfft(np.fft.rfft(y[:,c],Lf)*np.fft.rfft(ir[:,c],Lf),Lf)[:N]for c in(0,1)],1)/np.sqrt((ir**2).sum(0));y=y+w*.22
y=np.tanh(y/np.percentile(abs(y),99.6)*.85);k=int(.6*SR);y[-k:]*=np.linspace(1,0,k)[:,None]
w=wave.open(ep+'/musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*.9*32767).astype('<i2').tobytes());w.close();print(ep,'musica ok')
