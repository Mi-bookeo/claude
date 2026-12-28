import sys,re
src=open('../bs/audio.py').read().split("s=sys.argv[1]")[0].replace("D=16","D=22.5").replace("N=SR*D","N=int(SR*D)")
exec(src)
s=sys.argv[1];M=B();X=B();TS=[0,3.5,7,10.5,13.75,16.5,19.25,22.5]
def piano(m,d=4,b=1.):
    n=int(d*SR);t=np.arange(n)/SR;y=0
    for k in range(1,9):
        fr=f(m)*k*(1+.0004*k*k);y=y+np.sin(2*np.pi*fr*t+k)*np.exp(-t*(.55+.42*k)*(m/60)**1.5)/k**(1.9-.35*b)
    ham=lp(noise(n),900)*np.exp(-t/.012)*.35
    return (y+ham)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.2)
def strs(ms,d,a=1.2,c=1100):
    n=int(d*SR);t=np.arange(n)/SR;y=0
    for m in ms:
        for k,dt in enumerate((-.12,.0,.11)):
            ph=2*np.pi*np.cumsum(f(m+dt)*(1+.0022*np.sin(2*np.pi*(4.8+.3*k)*t+k+m)))/SR;y=y+sum(np.sin(h*ph+k)/h for h in range(1,9))
    e=np.minimum(1,t/a)*np.minimum(1,(d-t)/min(1.2,d/3));return lp(y,c)*e/len(ms)/2
def sub(m,d,a=.3):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f(m)*t+.4*np.sin(2*np.pi*f(m)*t))*np.minimum(1,t/a)*np.minimum(1,(d-t)/.5)
def braam():
    n=int(3*SR);t=np.arange(n)/SR;y=0
    for m in(29,36,41):
        for dt in(-.1,0,.09):y=y+(2*((f(m+dt)*t)%1)-1)
    y=np.tanh(lp(y,520)*.7);return y*np.minimum(1,t/.05)*np.exp(-t/.95)
def hit():n=int(2.2*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(33*t+3.2*(1-np.exp(-14*t))))*np.exp(-t/.55)*1.3+lp(noise(n),500)*np.exp(-t/.10)*.8
def shutter():
    n=int(.22*SR);y=np.zeros(n);t=np.arange(n)/SR
    for q,g,c in((0,1,2600),(.055,.7,4200),(.11,.45,1800)):y+=np.where(t>=q,np.exp(-np.maximum(0,t-q)/.008),0)*lp(hp(noise(n),500),c)*g
    return y*1.3
def tick(c=2600):n=int(.05*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*c*t)*np.exp(-t/.004)+hp(noise(n),3000)*np.exp(-t/.003)*.4
def key():n=int(.07*SR);t=np.arange(n)/SR;return lp(hp(noise(n),700),3800)*np.exp(-t/.010)+np.sin(2*np.pi*210*t)*np.exp(-t/.015)*.5
def pencil(d):n=int(d*SR);t=np.arange(n)/SR;return hp(lp(noise(n),6500),1700)*(.55+.45*np.sin(2*np.pi*13*t))*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.08)*.35
def paper(d=.4):n=int(d*SR);t=np.arange(n)/n;return hp(lp(noise(n),5200),600)*np.sin(np.pi*t)**2*(.6+.4*vnoise(n))*.5
def vnoise(n):k=np.random.default_rng(1).random(40);return np.interp(np.linspace(0,39,n),np.arange(40),k)
def hum(d,l=60):n=int(d*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*l*t)*.6+np.sin(2*np.pi*2*l*t)*.35+np.sin(2*np.pi*3*l*t)*.2
CH=[(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),(45,[57,60,64]),(38,[57,62,65]),(40,[56,59,64]),(45,[57,60,64])]
if s=='d1':   # piano de fieltro, cuerdas cálidas y proyector
    n=N;t=np.arange(n)/SR;pr=lp(hp(noise(n),300),2600)*(.35+.65*(np.abs(np.sin(np.pi*24/2*t))**6))*.05+lp(noise(n),500)*.05;M.x[:n]+=pr[:,None]*1.5
    for i,(b,c) in enumerate(CH):
        t0=TS[i];d=TS[i+1]-t0;M.add(t0,strs([b,b+7]+c,d+.9,1.1,900),.30);M.add(t0,piano(b-0,4),.42);
        pat=[c[0]+12,c[2]+12,c[1]+12,c[2]+12,c[0]+24,c[1]+12];st=d/6
        for k,m in enumerate(pat):
            if i==5 and k>2:break
            M.add(t0+k*st,piano(m,3.2,.6),.26,(k%3-1)*.35)
    M.add(21.2,piano(69,2,.5),.25)
    for q in TS[1:6]:X.add(q-.06,shutter(),.5);X.add(q,paper(.35),.5)
    X.add(.02,shutter(),.6);
    for k in range(4):X.add(9.02+k*.17,tick(1900-k*150),.3)
    X.add(14.98,paper(.6),.7);X.add(15.6,thud(),.5)
    for q in(17.7,17.9,18.05):X.add(q,tick(700),.35)
    X.add(1.75,piano(45,3),.35)
if s=='d2':   # pulso sobrio, pizzicato, lápiz y máquina de escribir
    bt=.4375
    for i,(b,c) in enumerate(CH):
        t0=TS[i];d=TS[i+1]-t0;nb=int(round(d/bt));st=d/nb
        M.add(t0,strs([b]+c,d+.4,.8,800),.16);M.add(t0,piano(b,3.5,.8),.5)
        for k in range(nb*2):
            if i==5 and k>8:break
            tt=t0+k*st/2;M.add(tt,tick(3000 if k%2 else 2200),.10,.4)
            m=(c+[c[1]+12])[[0,2,1,3,2,1,0,2][k%8]]+12
            if k%2==0 or k%8 in(3,7):M.add(tt,pluck(m,.5,.13),.17,-.25);
            if k%4==0:M.add(tt,lp(kick(),200),.38)
    for i in range(1,7):X.add(TS[i],paper(.42),.95)
    X.add(.75,pencil(.75),.8);X.add(2.12,pencil(.4),.9)
    def ty(a,m,g=.4):
        for k in range(m):X.add(a+k*.5/m*1.6,key(),g*(.7+.5*rng.random()),.2)
    ty(3.5+1.6,14);ty(9.05,16);ty(17.5,5);ty(18.1,5);ty(20.65,14)
    X.add(8.95,pencil(.45),.8)
    for k in range(10):X.add(10.65+k*.07,lp(thud(),900),.22,(k%5-2)*.2)
    X.add(12.1,pencil(.4),.9);X.add(15.1,pencil(.32),1.2);X.add(15.3,pencil(.32),1.2)
    X.add(17.0,riser(.6),.12);X.add(17.8,pencil(.45),.9);X.add(17.75,thud(),.5)
if s=='d3':   # sub, golpes graves y latido
    M.add(0,strs([33,40,45],22.3,2.5,420),.5);M.add(0,sub(33,22.4,2),.16)
    for i,(b,c) in enumerate(CH):
        t0=TS[i];d=TS[i+1]-t0;X.add(t0,hit(),.8)
        if i in(0,2,5):M.add(t0,braam(),.42)
        M.add(t0+.1,strs([c[0]+12,c[2]+12],d+.5,1.6,1500),.13);M.add(t0+.1,piano(c[2]+12,4,.4),.22,.3);M.add(t0+d*.5,piano(c[1]+12,3,.4),.17,-.3)
        if i<6:X.add(TS[i+1]-1.1,riser(1.1),.16)
    for k in range(20):
        q=.875*k+3.5
        if q<18.5:M.add(q,lp(kick(),130),.42);M.add(q+.24,lp(kick(),130),.26)
    X.add(1.8,hit(),.5)
    for k in range(8):X.add(8.05+k*.11,tick(1500-k*110),.28,(k%2-.5))
    X.add(12.0,thud(),.45)
    n=int(1.2*SR);X.add(14.9,fall(420,50,1.3),.35)
    X.add(16.5,hum(1.15,50),.10);X.add(17.72,hum(.12,50),.12);X.add(17.9,hum(.2,50),.1)
    for q in(17.66,17.87,18.0):X.add(q,tick(900),.5);X.add(q,lp(noise(int(.05*SR)),3000),.12)
    X.add(20.35,hit(),.7);M.add(20.35,braam(),.28)
y=M.x[:N]*.6+X.x[:N]*.6
R=int(2.0*SR);ir=rng.standard_normal((R,2))*np.exp(-np.arange(R)/SR/.42)[:,None];ir=np.stack([lp(ir[:,c],3500) for c in(0,1)],1)
Lf=2**21;w=np.stack([np.fft.irfft(np.fft.rfft(y[:,c],Lf)*np.fft.rfft(ir[:,c],Lf),Lf)[:N]for c in(0,1)],1)/np.sqrt((ir**2).sum(0));y=y+w*{'d1':.5,'d2':.22,'d3':.6}[s]
y=np.tanh(y/np.percentile(abs(y),99.6)*.85);k=int(.5*SR);y[-k:]*=np.linspace(1,0,k)[:,None]
w=wave.open(f'{s}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*.93*32767).astype('<i2').tobytes());w.close()
