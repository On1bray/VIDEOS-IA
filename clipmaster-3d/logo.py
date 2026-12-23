"""Pasa el logotipo oficial a alta resolución: mismo contorno, sin redibujar letras."""
from PIL import Image,ImageFilter,ImageDraw; import numpy as np
K=10; im=Image.open('logo.png').convert('RGBA'); a=im.getchannel('A')
w=a.crop((112,0,539,120)); W=w.resize((w.width*K,w.height*K),Image.BICUBIC).filter(ImageFilter.GaussianBlur(K*.32)); x=np.asarray(W).astype(float)/255
x=np.clip((x-.5)*K*.55+.5,0,1); o=np.zeros(x.shape+(4,),np.uint8); o[...,:3]=255; o[:,(446-112)*K:,:3]=(167,139,250); o[...,3]=(x*255).astype(np.uint8); t=Image.fromarray(o); t.save('logo-texto.png')
# icono: geometría medida sobre el original
def rr(sz,box,r,fill,ang=0,c=None):
    l=Image.new('L',sz,0); ImageDraw.Draw(l).rounded_rectangle(box,r,fill=fill); return l.rotate(ang,Image.BICUBIC,center=c) if ang else l
src=np.asarray(im).astype(float); wh=(src[...,:3].min(2)>250)&(src[...,3]>250); wh[:,108:]=0; ys,xs=np.where(wh); fx0,fx1,fy0,fy1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; print('tarjeta',fx0,fx1,fy0,fy1)
S=20; N=96*S; g=np.linspace(0,1,N)[:,None,None]; top,bot=np.array([124,86,243.]),np.array([90,50,213.]); base=np.broadcast_to(top*(1-g)+bot*g,(N,N,3)).copy()
def put(m,c,al=1): 
    q=np.asarray(m).astype(float)[...,None]/255*al; base[:]=base*(1-q)+np.array(c)*q
def ic(p,best=[None]):
    global base
    bx0,by0,bw,bh,ang,pl,pr_,pt,pb,al,rad=p; base=np.broadcast_to(top*(1-g)+bot*g,(N,N,3)).copy()
    f=lambda v,o:(v-o)*S
    c=(f(bx0+bw/2,8),f(by0+bh/2,12)); put(rr((N,N),[f(bx0,8),f(by0,12),f(bx0+bw,8),f(by0+bh,12)],6.5*S,255,ang,c),(255,255,255),al)
    put(rr((N,N),[f(fx0-.3,8),f(fy0-.3,12),f(fx1+.3,8),f(fy1+.3,12)],7*S,255),(255,255,255))
    l=Image.new('L',(N,N),0); d=ImageDraw.Draw(l); r=1.2*S; P=[(f(pl,8)+r,f(pt,12)+r*1.4),(f(pl,8)+r,f(pb,12)-r*1.4),(f(pr_,8)-r*1.6,f((pt+pb)/2,12))]; d.polygon(P,fill=255); d.line(P+[P[0],P[1]],fill=255,width=int(2*r),joint='curve'); [d.ellipse([x-r,y-r,x+r,y+r],fill=255) for x,y in P]
    put(l,(95,55,220)); A=np.asarray(rr((N,N),[0,0,N-1,N-1],22*S,255)); return Image.fromarray(np.dstack([np.clip(base,0,255),A]).astype(np.uint8))
sub=src[12:108,8:104]
def err(p): q=np.asarray(ic(p).resize((96,96),Image.BOX)).astype(float); return np.abs(q[14:82,14:82,:3]-sub[14:82,14:82,:3]).mean()
if __name__=='__main__':
    S0=S; S=4; N=96*S; g=np.linspace(0,1,N)[:,None,None]
    p=[29,36,31,55,8,56.5,75.5,48,72,.45,22]; e=err(p); st=[2,2,2,2,3,1,1,1,1,.05,0]
    for it in range(9):
        for i in range(10):
            for s in(1,-1):
                q=p[:]; q[i]+=s*st[i]; f=err(q)
                if f<e: p,e=q,f
        st=[s*.65 for s in st]
    print('error medio (0-255)',round(e,2),[round(v,2) for v in p]); S=S0; N=96*S; g=np.linspace(0,1,N)[:,None,None]; I=ic(p); I.save('logo-icono.png')
    c=Image.new('RGB',(1600,420),(18,10,36)); a=im.crop((0,0,539,120)).resize((539*3//2,180),Image.BICUBIC); c.paste(a,(10,10),a); b=I.resize((144,144)); c.paste(b,(22,228),b); q=t.resize((t.width*180//1200,180)); c.paste(q,(10+168,210),q); z=im.crop((8,12,104,108)).resize((400,400),Image.BICUBIC); c.paste(z,(830,10),z); b=I.resize((360,360)); c.paste(b,(1236,20),b); c.save('/tmp/claude-0/s/539140567280/scratchpad/c/logocmp.png')
