import numpy as np,sys,wave
SR=44100;D=16;N=SR*D
rng=np.random.default_rng(3)
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(1,t/a)*np.exp(-t/d)
def f(m):return 440*2**((m-69)/12)
def lp(x,c):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/c)**4)**.5,len(x))
def hp(x,c):return x-lp(x,c)
def noise(n):return rng.standard_normal(n)
class B:
    def __init__(s):s.x=np.zeros((N+SR*4,2))
    def add(s,t,y,g=1,p=0):
        i=int(max(0,t)*SR);y=y[:len(s.x)-i];s.x[i:i+len(y),0]+=y*g*(1-max(0,p));s.x[i:i+len(y),1]+=y*g*(1+min(0,p))
def kick(d=.22):n=int(.4*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(48*t+ (150/30)*(1-np.exp(-30*t))))*np.exp(-t/d*1.6)*np.minimum(1,t/.001)
def clap():n=int(.25*SR);y=hp(noise(n),900);e=sum(np.where(np.arange(n)/SR>k,np.exp(-(np.arange(n)/SR-k)/.05),0)for k in(0,.011,.022));return lp(y,7000)*e*.3
def hat(d=.03):n=int(.12*SR);return hp(noise(n),7000)*env(n,.001,d)*.5
def saw(m,d,c,dec=.3):n=int(d*SR);t=np.arange(n)/SR;y=sum((2*((f(m)*k*t)%1)-1)for k in(1,1.006,.994))/3;return lp(y,c)*np.minimum(1,t/.004)*np.exp(-t/dec)*np.minimum(1,(d-t)/.01)
def pluck(m,d=.5,dec=.16):n=int(d*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)*t;return (np.sin(w)+.5*np.sin(2*w)*np.exp(-t/.06)+.3*np.sin(3*w)*np.exp(-t/.04))*env(n,.002,dec)
def marim(m,d=.7):n=int(d*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)*t;return (np.sin(w)*np.exp(-t/.22)+.35*np.sin(3.93*w)*np.exp(-t/.05)+.12*np.sin(9.2*w)*np.exp(-t/.02))*np.minimum(1,t/.002)
def bell(m,d=1.6):n=int(d*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)*t;return (np.sin(w)+.5*np.sin(2.76*w)*np.exp(-t/.3)+.25*np.sin(5.4*w)*np.exp(-t/.1))*np.exp(-t/.5)*np.minimum(1,t/.002)
def pop(u=700):n=int(.09*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(u*.5*t+u*.6*t*t/.09))*np.exp(-t/.025)
def whoosh(d=.45,up=1):
    n=int(d*SR);t=np.arange(n)/n;y=noise(n);a=lp(y,900);b=hp(lp(y,5000),900);k=t if up else 1-t;return (a*(1-k)*2.5+b*k)*np.sin(np.pi*t**1.6)**2*.5
def peel(d=.4):n=int(d*SR);t=np.arange(n)/SR;g=np.interp(t,np.arange(0,d+.02,.012),rng.random(len(np.arange(0,d+.02,.012)))**2);return hp(noise(n),1800)*g*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)*.6
def thud():n=int(.6*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(42*t+4*(1-np.exp(-25*t))))*np.exp(-t/.16)*1.3+lp(noise(n),1500)*np.exp(-t/.04)*.8
def fall(a=900,b=180,d=.5):n=int(d*SR);t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(a*(b/a)**(t/d))/SR;return np.sin(ph)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)*.5
def riser(d=1):n=int(d*SR);t=np.arange(n)/n;return hp(noise(n),3000)*t**3*.35+fall(200,1200,d)*t**2*.35
def rocket():n=int(1.1*SR);t=np.arange(n)/n;return lp(noise(n),700)*np.sin(np.pi*t**.7)*1.6
s=sys.argv[1];M=B();X=B();beat=.5
# acordes por compás: La menor alegre -> final en mayor
CH=[[57,60,64],[53,57,60],[60,64,67],[55,59,62],[57,60,64],[53,57,60],[60,64,67],[60,64,67]]
RT=[45,41,48,43,45,41,48,48]
for bar in range(8):
    t0=bar*2;last=bar==7;ch=CH[bar];drop=bar==4 # en FRACASO la música se corta
    for q in range(16):
        t=t0+q*.125
        if t>=14.02:break
        if drop and q>=8:break
        if s=='a':
            sw=.03 if q%2 else 0
            if q in(0,7,10):M.add(t,kick(),.8)
            if q in(4,12):M.add(t,clap(),.9)
            if q%2==0 or q==15:M.add(t+sw,hat(.05 if q%4==2 else .02),.3,.3)
            if q in(0,3,6,10,14):M.add(t+sw,saw(RT[bar]-12+(12 if q in(6,14)else 0),.2,500,.15),1.0)
            if q in(2,5,8,11,13):
                for m in ch:M.add(t+sw,pluck(m+12,.3,.07),.16,-.3)
            if q in(0,3,4,9,12,14):M.add(t+sw,pluck([ch[2],ch[0]+12,ch[2]+0,ch[1]+12,ch[2]+12,ch[0]+12][(0,3,4,9,12,14).index(q)]+12,.4,.12),.2,.35)
        if s=='b':
            if q in(0,8):M.add(t,kick(),.6)
            if q in(4,12):M.add(t,clap(),.35);M.add(t,pop(420),.25)
            if q%2:M.add(t,hat(.012),.22,.4)
            if q%4==0:M.add(t,marim(RT[bar]+(0 if q%8==0 else 7)),.7)
            pt=[0,2,1,2,0,2,1,0];M.add(t,marim(ch[pt[q%8]]+(24 if q%5==0 else 12)),.26 if q%2 else .36,-.3 if q%2 else .3)
            if q in(0,6,12):M.add(t,bell(ch[(q//6+1)%3]+24,.9),.12,.2)
        if s=='c':
            if q%4==0:M.add(t,kick(),1.0)
            if q in(4,12):M.add(t,clap(),.9)
            M.add(t,hat(.05 if q%4==2 else .015),.4 if q%4==2 else .2,.25)
            if q%4:M.add(t,saw(RT[bar]-12,.12,700,.12),1.0)
            if q in(0,3,6,8,11,14):
                for k,m in enumerate(ch):M.add(t,saw(m+12,.16,2600,.09),.24,(k-1)*.6)
            if bar in(1,3,5,6):M.add(t,pluck(ch[q%3]+24+(12 if q%8==7 else 0),.2,.05),.13,(-1)**q*.6)
# final
for m in(36,48,60,64,67,72,76):
    M.add(14,{'a':pluck(m,2,.7),'b':bell(m,2),'c':saw(m,1.9,2200,.7)}[s],.3 if m<60 else .22)
M.add(14,kick(),1)
# efectos sincronizados con la imagen
for i in range(1,7):X.add(i*2-.3,whoosh(),.55)
if s=='a':
    for i in range(1,7):X.add(i*2-.22,peel(.24),.6)
P={'a':[.02,.08,.14,.2,.45,.5,.55,.6,.65,.7,2.05,2.1,2.15,2.2,2.55,2.8,4.05,4.35,4.4,4.45,4.5,6.1,6.6,8.05,8.1,8.15,8.2,8.4,12.25,12.5,12.75,12.85,12.95,13.3],
'b':[.03,.1,.7,.8,.9,2.1,2.3,2.4,2.5,2.75,4.1,4.2,4.3,4.75,4.85,4.95,6.1,6.5,6.75,8.1,8.4,8.5,10.05,12.35,12.45,12.8,12.9,13,13.5],
'c':[.03,.3,2.3,2.55,4.02,4.15,4.21,4.27,4.33,6.05,6.2,6.6,8.02,8.25,8.33,8.41,8.49,10,12.45,12.75,13.25]}[s]
for k,t in enumerate(P):X.add(t,pop(480+(k*137)%420),.42,((k*.37)%1-.5))
for k in range(9):X.add(10.35+k*.055,pop(500*2**(k/12*1.5)),.4,(k%3-1)*.4)
X.add(10.95,bell(84),.35)
X.add({'a':1.3,'b':.95,'c':.85}[s],fall(900,200,.55),.4)
X.add(2.75,rocket(),.55)
X.add({'a':4.8,'b':4.8,'c':4.75}[s],peel(.5),.9);X.add(5.0,fall(700,120,.5),.35)
if s=='b':
    for k in range(5):X.add(5.25+k*.09,thud(),.28)
for k in range(4):X.add(6.5+k*.3,fall(1300-k*120,500,.25),.22,(k-1.5)*.3)
X.add(9.0 if s=='c' else 9.08,thud(),1.0)
for k,m in enumerate((58,57,56,55)):X.add(9.2+k*.17,saw(m,.16 if k<3 else .35,900,.25),.6)
X.add(11.0,riser(1.0),.6);X.add(12.0,thud(),.6)
X.add(14.05 if s!='b' else 14.25,bell(79),.35);X.add(14.2 if s!='b' else 14.4,bell(84),.35)
y=M.x[:N]*.55+X.x[:N]*.6
# reverb corta
ir=rng.standard_normal((int(.6*SR),2))*np.exp(-np.arange(int(.6*SR))/SR/.13)[:,None]
L=2**20;w=np.stack([np.fft.irfft(np.fft.rfft(y[:,c],L)*np.fft.rfft(ir[:,c],L),L)[:N]for c in(0,1)],1)
y=y+w*(.12/np.sqrt((ir**2).sum(0)))*3*.5
y=np.tanh(y*1.5/np.percentile(abs(y),99.7)*.8);y[-int(.35*SR):]*=np.linspace(1,0,int(.35*SR))[:,None]
w=wave.open(f'{s}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*.93*32767).astype('<i2').tobytes());w.close()
