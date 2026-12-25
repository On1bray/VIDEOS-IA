# Une "con puerta" (d0) y "sin puerta" (d1): el borde de la ventana sale y entra por abajo.
import sys,numpy as np
from PIL import Image
S=sys.argv[1]; H=1920;W=1080; R=np.arange(H)[:,None]; X=np.arange(W)[None]
im=lambda d,n:np.asarray(Image.open(f'{S}/{d}/{n:04d}.jpg').convert('RGB'),float)
ss=lambda x:(lambda x:x*x*(3-2*x))(min(1,max(0,x)))
def une(n,k,fa,inc):
    y=H*(.57+.50*k)+(X-W/2)*inc                      # linea del borde
    a,b=im('d0',n),im('d1',n); d=R-y+5*np.sin(X/37+n)*.6
    arr=a*(1-fa)+b*fa; o=np.where((d<0)[...,None],arr,a)
    for y0,y1,c in((-46,-40,(28,16,36)),(-40,-6,(92,86,102)),(-6,16,(28,16,36))): o[(d>=y0)&(d<y1)]=c
    Image.fromarray(o.clip(0,255).astype('uint8')).save(f'{S}/fin/{n:04d}.jpg',quality=95)
for n in range(1254,1268): une(n,ss((n-1254)/13),ss((n-1254)/6),.05) if n<1267 else Image.fromarray(im('d1',n).astype('uint8')).save(f'{S}/fin/{n:04d}.jpg',quality=95)
for n in range(1378,1432):
    if n<1416: Image.fromarray(im('d1',n).astype('uint8')).save(f'{S}/fin/{n:04d}.jpg',quality=95)
    elif n<1427: une(n,ss((1427-n)/11),ss((1427-n)/6),.05)
    else: Image.fromarray(im('d0',n).astype('uint8')).save(f'{S}/fin/{n:04d}.jpg',quality=95)
