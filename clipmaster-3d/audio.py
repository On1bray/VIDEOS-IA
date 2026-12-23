"""Música electrónica original + efectos + narración -> mezcla.wav"""
import numpy as np,wave,json
from scipy.signal import butter,sosfilt
from tiempos import voz,V,END,SR
N=len(voz);r=np.random.default_rng(4);fx=np.zeros((N,2));mu=np.zeros((N,2));tt=lambda d:np.arange(int(d*SR))/SR
def W(i,s): x=''.join(c[0] for c in V[i]['c']).lower();return V[i]['c'][x.index(s)][1]
def add(b,s,t,g=1,pan=0):
    i=int(t*SR);s=s[:max(0,N-i)]
    if i>=0 and len(s): b[i:i+len(s),0]+=s*g*(1-max(0,pan));b[i:i+len(s),1]+=s*g*(1+min(0,pan))
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,a:sosfilt(butter(2,a,'low',fs=SR,output='sos'),x);nz=lambda d:r.normal(size=int(d*SR));hz=lambda m:440*2**((m-69)/12)
BPM=112;be=60/BPM;PR=[(45,[57,60,64,71]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,69])] # Am F C G
def saw(f,d,det): t=tt(d);return sum(2*((f*(1+q)*t+r.random())%1)-1 for q in det)/len(det)
bar=0;t=0.
while t<END:
    ro,ch=PR[bar%4];d=min(4*be,END-t);n=int(d*SR)
    pad=sum(saw(hz(m),4*be+.3,(-.004,0,.0045)) for m in ch);e=np.minimum(1,np.minimum(tt(4*be+.3)/.3,(4*be+.3-tt(4*be+.3))/.3));pad=lp(pad*e,700+900*min(1,t/20));add(mu,pad,t,.05,-.25);add(mu,np.roll(pad,700),t,.05,.25)
    on=t>1.0 and t<V[6]['b']
    if on:
        for k in range(16):
            q=t+k*be/4;m=[*ch,ch[0]+12,ch[2]+12][[0,2,1,3,4,2,5,3][k%8]]+12;x=tt(.35);s=(np.sin(2*np.pi*hz(m)*x)+.3*np.sin(4*np.pi*hz(m)*x))*np.exp(-x*13)*np.minimum(1,x/.004);p=.5*np.sin(k*.8+bar)
            add(mu,s,q,.055,p);add(mu,s,q+be*.75,.022,-p)
            if t>4.4 and k%2: add(mu,bp(nz(.05),7000,14000)*np.exp(-tt(.05)*85),q,.05,.3)
        for k in range(8):
            x=tt(be/2);add(mu,lp(saw(hz(ro-12),be/2,(0,.003)),260)*np.exp(-x*5)*np.minimum(1,x/.006),t+k*be/2,.30 if k%2 else .2)
        if t>4.4:
            for k in range(4): x=tt(.28);add(mu,np.sin(2*np.pi*np.cumsum(46+95*np.exp(-x*38))/SR)*np.exp(-x*11),t+k*be,.42)
            for k in(1,3): x=tt(.16);add(mu,bp(nz(.16),900,5000)*np.exp(-x*28),t+k*be,.10)
    t+=4*be;bar+=1
def wh(t,d=.9,g=.16,a=250,b=4200):
    x=tt(d);y=nz(d);o=np.zeros_like(y);m=16
    for i in range(m): s=slice(i*len(y)//m,(i+1)*len(y)//m);c=a*(b/a)**np.sin(np.pi*(i+.5)/m);o[s]=bp(y,c*.7,c*1.4)[s]
    y=o*np.sin(np.pi*x/d)**2;L=np.linspace(1,.3,len(y));i=int(t*SR);y=y[:N-i];L=L[:len(y)];fx[i:i+len(y),0]+=y*g*L;fx[i:i+len(y),1]+=y*g*(1.3-L)
def bl(f,t,g=.09,k=9,pan=0): x=tt(.6);add(fx,(np.sin(2*np.pi*f*x)+.35*np.sin(2*np.pi*f*2.01*x)*np.exp(-x*12))*np.exp(-x*k)*np.minimum(1,x/.003),t,g,pan)
def ck(t,g=.16): x=tt(.03);add(fx,bp(nz(.03),1500,7000)*np.exp(-x*190),t,g)
def im(t,g=.3): x=tt(1.3);add(fx,np.sin(2*np.pi*np.cumsum(38+60*np.exp(-x*14))/SR)*np.exp(-x*3.6),t,g)
def rise(a,b,g=.05): x=tt(b-a);add(fx,np.sin(2*np.pi*np.cumsum(220*2**(x/(b-a)*2))/SR)*(x/(b-a))**1.5*np.minimum(1,(b-a-x)/.04),a,g)
BR=[v['a']-(.32 if k==5 else .22) for k,v in enumerate(V[1:])]
for b in BR: wh(b-.5,1.0,.2)
wh(.1,1.3,.2,400,7000);rise(.4,1.45,.05);im(1.45,.28);[bl(f,1.42+i*.06,.07,6,(-1)**i*.4) for i,f in enumerate((880,1318,1760))]
for i,s in enumerate(('convierte','en clips','inteligencia')): bl(659*(1,1.122,1.335)[i],W(0,s),.05)
tE,tS,tA=W(1,'pega'),W(1,'simplemente'),W(1,'sube')+.05;[ck(tE+q,.09) for q in np.arange(0,.95,.055)];ck(tE+1.24,.25);bl(988,tE+1.26,.06);wh(tS-.3,.6,.07);ck(tA,.25);bl(784,tA+.1,.07);rise(tA+.25,tA+1,.03);[bl(f,tA+1+i*.07,.07) for i,f in enumerate((1046,1568))]
a,b=W(2,'transcribe')-.55,W(2,'analiza');wh(a,b-a,.06,500,3000);[bl(700+i*70,a+.55+i*(b-a)/11,.045,16,-.6+i*.12) for i in range(10)];c=W(2,'identificar');[bl(1400+60*i,b+.4+i*(c-b)/11,.025,20,-.6+i*.12) for i in range(10)];d=W(2,'mejores');[bl(f,d-.2+i*.17,.08,6) for i,f in enumerate((988,1318))];im(d-.1,.16)
a,b=W(3,'detecta')-.35,W(3,'selecciona')-.1;wh(a,b-a,.07,400,2500);[bl(f,a+(x+8.6)/17.2*(b-a),.09,7) for f,x in((784,-4.26),(988,0),(1175,4.26))];wh(b,.8,.14);im(b+.5,.22);[bl(880*(1,1.122,1.335)[i],W(3,'pueden')+.1+i*.16,.05) for i in range(3)]
a,b=W(4,'clip vertical')-.1,W(4,'encuadre');bl(1318,a-.6,.05,14);bl(1318,a-.45,.05,14);wh(a,.7,.08);wh(b-.2,.8,.14);[bl(784+i*110,b+.4+i*.14,.05) for i in range(4)];[bl(1046+i*90,W(4,'títulos')+i*.1,.035,14) for i in range(4)];[bl(1318+i*90,W(4,'subtítulos')+i*.08,.035,14) for i in range(4)]
ck(W(5,'revisa')+.05,.22);q=W(5,'personaliza');ck(q-.1,.22);[ck(q+.1+i*.1,.1) for i in range(4)];wh(q+.8,W(5,'editor')-q-1,.04,300,900);e=W(5,'editor')-.1;[ck(e+i*.09,.1) for i in range(5)];x=W(5,'expórtalos');ck(x-.03,.3);bl(880,x,.08);wh(x+.1,.9,.17);[bl(1046*(1,1.122,1.26,1.498)[i],W(5,'publícalos')-.1+i*.1,.07) for i in range(4)]
im(BR[5]+.09,.3);wh(BR[5]+.04,1.1,.12,500,6000);f=V[6]['b']+.15;wh(f-.2,1.3,.12,500,8000);[bl(q,f+.3+i*.05,.07,3,(-1)**i*.5) for i,q in enumerate((880,1318,1760,2637))];im(f+.35,.3)
def rev(x,mx):
    h=r.normal(size=(int(1.6*SR),2))*np.exp(-tt(1.6)*4)[:,None];n=len(x)+len(h);return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],n)*np.fft.rfft(lp(h[:,c],5000),n),n)[:len(x)] for c in(0,1)],1)/60*mx+x
en=np.convolve(np.abs(voz),np.ones(4800)/4800,'same');du=1/(1+en*13)
m=rev(mu,.5)*(.62*du)[:,None]+rev(fx,.7)*(.8*(1/(1+en*4)))[:,None]+np.stack([voz,voz],1)*1.05;m=np.tanh(m*.75);k=int(1.2*SR);m[-k:]*=(np.linspace(1,0,k)**1.3)[:,None];m*=.84/np.abs(m).max()
with wave.open('mezcla.wav','wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((m*32767).astype('<i2').tobytes())
