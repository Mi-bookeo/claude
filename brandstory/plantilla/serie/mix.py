# uso: mix.py ep → musica.wav con efectos colocados por palabra
import json,sys,numpy as np,wave
ep=sys.argv[1];src=open('../aud.py').read().split("CH=[(45")[0].split('\n',2)[2]
EP=json.loads(open(ep+'/data.js').read()[10:]);TS=EP['TS']+[EP['DUR']];DUR=EP['DUR']
exec(open('../../bs/audio.py').read().split("s=sys.argv[1]")[0].replace("D=16","D=%s"%DUR).replace("N=SR*D","N=int(SR*D)"));exec(src[src.index('def piano'):])
M=B();X=B();w0=lambda i,q:next(x[2] for x in EP['W'] if x[1]==i and q in x[0].lower())
Am=(45,[57,60,64]);F=(41,[57,60,65]);G_=(43,[55,59,62]);E_=(40,[56,59,64]);Dm=(38,[57,62,65]);C_=(48,[55,60,64])
CFG=dict(wd40=([Am,F,E_,C_,F,G_,Dm,Am,F,Am],.42),kleenex=([Am,Dm,E_,F,C_,G_,F,Dm,Am,F,Am],.46),ikea=([C_,Am,F,G_,C_,Dm,F,Am,F,Am],.40),netflix=([Am,F,C_,Dm,E_,Dm,F,G_,C_,Am,F,Am],.43),
blockbuster=([Am,C_,F,Dm,E_,F,Dm,E_,Am,F,C_,Am],.43),nutella=([C_,Am,F,G_,C_,E_,F,C_,Am,F,C_],.44),tupper=([Am,Dm,F,E_,C_,G_,C_,Dm,F,Am,C_,Am],.43),lidl=([C_,Am,E_,F,G_,C_,F,G_,Am,F,C_,Am],.40),lego=([Am,F,Dm,E_,Dm,C_,F,C_,Am,F,Am],.41),
nokia=([Am,C_,F,Dm,E_,Dm,F,E_,C_,F,Am],.42),tippex=([C_,Am,Dm,F,G_,C_,F,G_,Am,F,C_],.44),zara=([Am,F,C_,E_,Dm,G_,F,C_,Am,F,C_,Am],.40),redbull=([Am,Dm,F,C_,E_,F,G_,Dm,C_,Am,F,Am],.39),apple=([Am,F,Dm,E_,C_,Am,F,G_,Dm,E_,C_,Am],.42))
CH,bt=CFG[ep];L=len(TS)-2;assert len(CH)==L+1,(len(CH),L)
stop={'wd40':(2,'veces.'),'kleenex':(2,'qué'),'ikea':(1,'no'),'netflix':(5,'pierde'),'blockbuster':(7,'bancarrota'),'nutella':(5,'super'),'tupper':(7,'despiden'),'lidl':(2,'pero'),'lego':(4,'pierde'),'nokia':(5,'llamas'),'tippex':(1,'equivocas'),'zara':(3,'velocidad'),'redbull':(7,'salta'),'apple':(5,'adiós')}[ep]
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
def fx(*Q):
    for i,q,o,f,g in Q:A(w0(i,q)+o,f,g)
cl=lambda:lp(thud(),1100)
if ep=='blockbuster':
    fx((0,'quede',0,fall(600,160,.7),.2),(1,'videoclub',0,bell(76),.2),(2,'tarde',0,thud(),.8),(2,'800',0,bell(81),.25),(3,'50',0,paper(.4),.7),(3,'no.',0,thud(),1),(3,'no.',.02,hit(),.5),(4,'dinero',-.1,thud(),.8),(6,'servicio',-.2,pop(),.4),(6,'tarde',-.4,pencil(.5),.7),(7,'bancarrota',0,thud(),1),(7,'bancarrota',0,hit(),.8),(8,'una',.2,bell(79),.3),(8,'bend',-.1,pencil(.4),.6),(9,'pero',.3,hit(),.45))
    seq(TS[5]+.2,w0(5,'9.000')+.4,30,lambda j:tick(1200+j*30),.25);seq(TS[8]+.1,w0(8,'una'),12,lambda j:tick(1600-j*70),.25)
if ep=='nutella':
    fx((1,'caro.',0,thud(),.9),(2,'avellanas',0,marim(76),.4),(3,'avellanas',0,pop(),.4),(3,'azúcar',0,pop(),.4),(3,'cacao',0,pop(),.35),(3,'bloque',0,thud(),.7),(4,'supercrema',-.2,paper(.5),.7),(5,'super',.05,pencil(.4),.9),(5,'super',.2,hit(),.4),(6,'nut,',-.1,marim(72),.45),(6,'ella.',-.1,marim(79),.45),(6,'nutella',-.1,bell(84),.35),(7,'primer',0,bell(76),.25),(8,'inventó',-.2,hit(),.4))
    seq(w0(1,'escaso')-1.2,w0(1,'escaso')+.4,10,lambda j:tick(1500-j*70),.3);seq(w0(3,'rebanadas')-.5,w0(3,'rebanadas')+.3,4,lambda j:cl(),.5)
if ep=='tupper':
    fx((0,'apellido',-.4,hit(),.4),(1,'convierte',0,riser(.7),.09),(1,'plástico',0,bell(79),.25),(2,'tapa',.4,cl(),.8),(2,'latas',.4,tick(700),.7),(3,'vende',.1,thud(),1),(4,'wise',-.2,bell(76),.25),(5,'retira',0,cl(),.6),(6,'primera',0,bell(81),.25),(7,'despiden',0,thud(),1),(7,'despiden',0,hit(),.8),(8,'marca',-.2,pop(),.5),(8,'palabra',0,pencil(.4),.8),(9,'ella',-.1,marim(76),.4))
    seq(TS[3]+.2,TS[3]+1,6,lambda j:cl(),.35)
if ep=='lidl':
    fx((0,'propósito',-.4,hit(),.4),(1,'500',-.1,marim(72),.4),(2,'truco',-.2,hit(),.4),(3,'2.600',-.1,bell(79),.3),(5,'90',-.3,riser(.6),.08),(5,'90',.4,thud(),.6),(5,'milbona',-.3,pop(),.4),(6,'reponer',.4,cl(),.9),(7,'variedad',-.3,thud(),.6),(7,'trabajo',-.3,thud(),.7),(7,'coste',-.3,thud(),.9),(7,'coste',-.3,hit(),.5),(9,'poco',-.2,bell(76),.25))
    seq(w0(3,'decenas')-.3,w0(3,'decenas')+1,22,lambda j:tick(1100+j*30),.22);seq(w0(4,'mucho')-.2,w0(4,'mucho')+.6,10,lambda j:cl(),.25);seq(w0(6,'botes'),w0(6,'botes')+1.8,5,lambda j:tick(900),.6)
if ep=='lego':
    clk=lambda j:tick(1000+j*90)
    fx((0,'hundirse',-.3,fall(500,140,.8),.2),(1,'videojuegos',-.3,pop(700),.45),(2,'parques',0,thud(),.7),(2,'ropa',0,thud(),.7),(2,'videojuegos',0,thud(),.7),(4,'pierde',.3,fall(700,140,.9),.2),(4,'260',-.1,thud(),1),(4,'260',-.1,hit(),.7),(5,'volver',-.1,bell(76),.25),(6,'parques',-.2,thud(),.9),(6,'construir',-.3,bell(79),.25),(7,'adelanta',0,riser(.5),.09),(7,'mayor',-.1,bell(84),.35),(8,'menos',.5,cl(),.9))
    seq(TS[3]+.2,TS[3]+1.2,12,clk,.35);p=w0(3,'12.000');seq(p-.8,p+.3,16,clk,.35);p=w0(4,'pierde');seq(p+.5,p+1.1,6,lambda j:cl(),.7);seq(TS[7]+.4,TS[7]+1.1,4,lambda j:cl(),.6);p=w0(8,'menos');seq(p-.4,p+.4,5,lambda j:paper(.15),.5)
if ep=='nokia':
    seq(.1,.9,10,lambda j:marim(72+j),.18);fx((0,'cómo',0,fall(500,150,.7),.18),(1,'papel',-.25,paper(.4),.7),(1,'botas',-.25,thud(),.6),(1,'teléfonos',-.2,marim(79),.4),(2,'250',0,thud(),.9),(2,'vendido',-.2,bell(79),.25),(3,'iphone',-.2,bell(84),.25),(3,'nokia',0,thud(),.8),(4,'reglas',-.2,hit(),.45),(4,'aplicaciones',0,pop(700),.45),(5,'plataforma',0,riser(.7),.1),(5,'salta',0,hit(),.5),(6,'microsoft',-.3,pop(),.4),(6,'tarde',0,thud(),1),(7,'5.440',0,thud(),1),(7,'5.440',0,hit(),.6),(8,'redes',-.2,marim(76),.4),(8,'redes',.3,marim(83),.3))
if ep=='tippex':
    seq(TS[1]+.2,w0(1,'equivocas')-.1,int((w0(1,'equivocas')-TS[1])/.13),lambda j:key(),.55);fx((0,'diccionario',-.3,hit(),.35),(1,'equivocas',0,thud(),1),(1,'repetir',0,paper(.5),.8),(2,'tapar',0,pencil(.9),.6),(3,'liquid',-.3,bell(76),.25),(3,'47',0,thud(),.9),(3,'47',.05,bell(81),.3),(4,'tipp',-.3,hit(),.45),(5,'papelito',-.2,paper(.4),.7),(5,'ponías',.2,tick(700),.7),(5,'repetías',.3,key(),1),(5,'letra',.15,paper(.3),.6),(5,'letra',.88,key(),1),(6,'pincel',-.1,pencil(.7),.7),(6,'soplar',-.2,paper(.6),.5),(7,'típex',-.1,pencil(.4),.7),(7,'marca',-.2,pencil(.4),.6),(8,'nombre',-.3,hit(),.4))
    p=w0(8,'tecla');seq(p,p+.5,8,lambda j:key(),.7)
if ep=='zara':
    p=w0(2,'reordenan');fx((0,'zorba',-.35,hit(),.4),(1,'1975',0,bell(76),.2),(2,'bar',-.1,thud(),.7),(3,'velocidad',-.6,riser(.6),.1),(3,'velocidad',-.1,bell(81),.3),(4,'zara',-.1,bell(76),.2),(5,'tiendas',-.2,pop(),.4),(5,'diseñadores',-.2,pop(700),.4),(5,'piden',-.2,pencil(.5),.6),(5,'nueva',-.3,pencil(.5),.6),(5,'dos',0,marim(76),.4),(5,'dos',.3,marim(81),.4),(8,'cerró',0,fall(500,150,.8),.18),(8,'51',-.1,thud(),1),(9,'escucha',-.3,bell(79),.25))
    seq(p,p+.9,5,lambda j:cl(),.6);p=w0(4,'meses');seq(p,p+.8,9,lambda j:tick(1300-j*50),.35)
    for q in('españa','portugal','marruecos','turquía'):A(w0(6,q)-.1,pop(600),.4)
    a=w0(7,'gusta')+.2;b=w0(7,'mañana')+.3;seq(a,b,4,lambda j:paper(.2),.7)
if ep=='redbull':
    fx((0,'tailandia',-.05,thud(),1),(1,'krating',-.3,bell(76),.25),(2,'viaje',-.6,riser(1),.08),(2,'dientes',-.2,pop(),.4),(2,'jet',-.1,bell(79),.25),(3,'gas',0,spray(.4),.5),(3,'lata,',0,tick(700),.7),(3,'nombre',0,bell(79),.25),(4,'lata',-.2,hit(),.4),(5,'coches',-.2,thud(),.6),(6,'espectáculos',-.2,riser(.6),.09),(6,'cacharros',-.2,paper(.4),.7),(7,'2004',0,riser(.6),.09),(7,'salta',0,fall(900,120,1.8),.2),(8,'14',.4,thud(),.9),(9,'adrenalina',-.4,hit(),.5))
    p=w0(8,'14');seq(p-.9,p+.6,30,lambda j:tick(1200+j*25),.25)
if ep=='apple':
    p=w0(6,'2008');n=w0(6,'500')
    fx((0,'palabra',-.3,hit(),.4),(1,'ipod',-.4,bell(76),.25),(2,'móviles',-.1,pop(),.4),(2,'música',-.1,marim(76),.35),(2,'música',.15,marim(79),.35),(2,'música',.4,marim(83),.3),(3,'fabrica',-.2,riser(.5),.09),(3,'hundir',0,thud(),.8),(4,'iphone',-.2,bell(84),.3),(5,'adiós',.1,pencil(.6),1),(5,'desde',0,hit(),.5),(7,'operadoras',-.1,thud(),.6),(7,'programadores',-.1,thud(),.7),(7,'fábricas',-.1,thud(),.8),(8,'2022',0,lp(thud(),900),.6),(8,'mitad',-.1,bell(79),.3),(9,'apple',-.6,fall(420,110,1.1),.22),(9,'apple',0,hit(),.4))
    seq(p,max(p+.6,n+.3),30,lambda j:tick(1100+j*30),.25)
A(w0(L-1,'comentarios')-.6,pop(),.5);A(TS[L]+.15,riser(.5),.08);A(w0(L,'síguenos')+.3,tick(900),.6);A(TS[L]+.1,hit(),.6)
end=EP['W'][-1][3]+.1;M.add(end,piano(57,2,.7),.4);M.add(end+.02,piano(64,2,.7),.3)
y=M.x[:N]*.6+X.x[:N]*.6
R=int(2*SR);ir=rng.standard_normal((R,2))*np.exp(-np.arange(R)/SR/.42)[:,None];ir=np.stack([lp(ir[:,c],3500) for c in(0,1)],1);Lf=2**22
w=np.stack([np.fft.irfft(np.fft.rfft(y[:,c],Lf)*np.fft.rfft(ir[:,c],Lf),Lf)[:N]for c in(0,1)],1)/np.sqrt((ir**2).sum(0));y=y+w*.22
y=np.tanh(y/np.percentile(abs(y),99.6)*.85);k=int(.6*SR);y[-k:]*=np.linspace(1,0,k)[:,None]
w=wave.open(ep+'/musica.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*.9*32767).astype('<i2').tobytes());w.close();print(ep,'musica ok')
