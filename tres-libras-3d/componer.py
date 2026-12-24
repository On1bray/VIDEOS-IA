import sys,os,numpy as np
from PIL import Image
from multiprocessing import Pool
S='/tmp/claude-0/s/539140567280/scratchpad/v3/'
P=np.asarray(Image.open(S+'placa/0620.jpg').convert('RGB')).astype(np.float32)
y=np.arange(1920); a=np.clip((y-466)/24,0,1)*np.clip((1224-y)/24,0,1); a=a[:,None,None].astype(np.float32)
r=lambda v,p,q:np.clip((v-p)/(q-p),0,1)
xx=np.arange(1080); b=(r(y,1175,1195)*r(-y,-1320,-1300))[:,None]*(r(xx,166,186)*r(-xx,-806,-786))[None]; b=b[...,None].astype(np.float32)
def f(n):
    im=np.asarray(Image.open(S+'fin/%04d.jpg'%n).convert('RGB')).astype(np.float32)
    if im[:440].mean()<5: 
        im=P*(1-a)+im*a
        if n<100:
            q=np.asarray(Image.open(S+'franja/%04d.jpg'%n).convert('RGB')).astype(np.float32); im=im*(1-b)+q*b
    x=im/255; g=(x@np.array([.2126,.7152,.0722],np.float32))[...,None]
    x=g+(x-g)*1.14; x=np.clip(.45+(x-.45)*1.05,0,1)
    x=x*min(1,max(0,(1547-n)/14))
    Image.fromarray((x*255+.5).astype(np.uint8)).save(sys.argv[1]+'/%04d.jpg'%n,quality=96,subsampling=0)
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True)
    if len(sys.argv)>2: F=[int(q) for q in sys.argv[2:]]
    else: F=[n for n in range(1548) if not os.path.exists(sys.argv[1]+'/%04d.jpg'%n)]
    with Pool(4) as p: p.map(f,F,8)
