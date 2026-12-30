import cv2,numpy as np
from multiprocessing import Pool
W={'nk_3310':(3,6),'nk_1100s':(4,5),'tx_bote':(4,3),'ap_ipodc':(2,6),'ap_front':(2,6),'nk_1110s':(2,6),'nk_botas':(1.5,14)}
Gc={'nk_1100':(.22,.09,.85,.90),'nk_3310b':(.23,.06,.70,.85)}
def save(n,im,m,s=1.2):
    k,l,st,_=cv2.connectedComponentsWithStats(m);keep=[j for j in range(1,k) if st[j,4]>.02*m.size];m=np.isin(l,keep).astype(np.uint8)
    A=np.clip((cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),s)-.3)/.45,0,1)
    o=np.dstack([im,(A*255).astype(np.uint8)]);y,x=np.where(A>.05);cv2.imwrite(f'im/{n}.png',o[y.min():y.max(),x.min():x.max()])
def run(n):
    im=cv2.imread(f'im/{n}.jpg');H,Wd=im.shape[:2]
    if n in W:
        z,t=W[n];im=cv2.resize(im,None,fx=z,fy=z,interpolation=cv2.INTER_LANCZOS4);H,Wd=im.shape[:2]
        f=im.copy();mk=np.zeros((H+2,Wd+2),np.uint8)
        for p in [(0,0),(Wd-1,0),(0,H-1),(Wd-1,H-1),(Wd//2,0),(Wd//2,H-1)]:cv2.floodFill(f,mk,p,(0,0,0),(t,)*3,(t,)*3,4|cv2.FLOODFILL_FIXED_RANGE|cv2.FLOODFILL_MASK_ONLY|(1<<8))
        m=(mk[1:-1,1:-1]==0).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));save(n,im,m,1.6)
    else:
        a,b,c,d=Gc[n];mk=np.zeros((H,Wd),np.uint8);mk[int(b*H):int(d*H),int(a*Wd):int(c*Wd)]=3
        x0,x1,y0,y1=[int(v) for v in((a+.08)*Wd,(c-.08)*Wd,(b+.06)*H,(d-.08)*H)];mk[y0:y1,x0:x1]=1
        cv2.grabCut(im,mk,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
        m=((mk==1)|(mk==3)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((15,15),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));save(n,im,m)
if __name__=='__main__':
    with Pool(3) as p:p.map(run,[*W,*Gc])
