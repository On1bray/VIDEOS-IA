"""Mezcla final: voces + efectos + música original (todo sintetizado aquí) -> mezcla.wav"""
import json,wave,numpy as np
from scipy.signal import lfilter,butter,sosfilt
from concurrent.futures import ThreadPoolExecutor
from tiempos import L,END,N,SR,clips,voz,load,AF
from guion import MURMULLO
T=json.load(open('marcas.json')); r=np.random.default_rng(66)
A=lambda i:L[i]['a']; B=lambda i:L[i]['b']
tt=lambda d:np.arange(int(d*SR))/SR; nz=lambda d:r.normal(size=int(d*SR))
fx=np.zeros((N,2)); mus=np.zeros((N,2)); wal=np.zeros((N,2))
def add(b,s,t,g=1,pan=0):
    i=int(t*SR)
    if i<0: s=s[-i:]; i=0
    if i>=N: return
    s=s[:N-i]; b[i:i+len(s),0]+=s*g*(1-max(0,pan)); b[i:i+len(s),1]+=s*g*(1+min(0,pan))
def band(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def fade(x,a=.05,b=.05): a=int(a*SR);b=int(b*SR);x=x.copy();x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);return x
def bell(f,d=.7,k=6): t=tt(d); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*9))*np.exp(-t*k)
def drum(f,d,b=.5): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+b*np.exp(-t*45)))/SR)*np.exp(-t*7/d)+band(nz(d),800,5000)*np.exp(-t*90)*.35
def whoosh(t,d=.35,g=.12,p=0): x=tt(d); add(fx,band(nz(d),300,3500)*np.sin(np.pi*x/d)**2,t,g,p)
def motor(a,b,f0,f1,g,pan=0,lo=70,hi=1100):   # diésel viejo: dientes de sierra + traqueteo
    d=b-a; x=tt(d); f=np.interp(x,np.linspace(0,d,len(f0) if isinstance(f0,list) else 2),f0 if isinstance(f0,list) else [f0,f1]); f=f*(1+.03*np.sin(2*np.pi*3.1*x)); p=np.cumsum(f)/SR
    s=(2*(p%1)-1)+.6*(2*((p*.5)%1)-1)+.35*np.sign(np.sin(2*np.pi*p*2)); s=band(s,lo,hi)+band(nz(d),200,1800)*(.12+.12*np.sign(np.sin(2*np.pi*p*.5)))
    add(fx,fade(s,.08,.12),a,g,pan)
def horn(t,d=.3,k=0,g=.16,pan=0):             # bocina de dos tonos
    x=tt(d); s=sum(np.sign(np.sin(2*np.pi*f*x))*.5+np.sin(2*np.pi*f*x) for f in ((370,466),(311,392),(440,554))[k]); add(fx,fade(band(s,250,3200),.008,.03),t,g,pan)
def chirrido(t,d,g=.2,pan=0):                 # frenazo de caricatura
    x=tt(d); f=1500-420*x/d+60*np.sin(2*np.pi*23*x)+35*np.cumsum(nz(d))/SR**.5; p=2*np.pi*np.cumsum(f)/SR
    s=np.sin(p)+.5*np.sin(1.503*p)+.3*np.sign(np.sin(p*.5)); s=band(s,700,5000)*(.75+.25*np.sin(2*np.pi*31*x))+band(nz(d),900,5000)*.25; add(fx,fade(s,.02,.09),t,g,pan)
def boing(t,g=.2,f=170): x=tt(.6); add(fx,np.sin(2*np.pi*np.cumsum(f*(1+.5*np.sin(2*np.pi*11*x)*np.exp(-x*3)))/SR)*np.exp(-x*6),t,g)
def pop(t,g=.14,p=0): x=tt(.07); add(fx,np.sin(2*np.pi*(500+4000*x)*x)*np.exp(-x*50),t,g,p)
def golpe(t,g=.5): add(fx,drum(75,.4),t,g); add(fx,band(nz(.25),300,3000)*np.exp(-tt(.25)*22),t,g*.5)
def sirena(t,d,g=.07): x=tt(d); f=850+350*np.sin(2*np.pi*2.6*x); add(fx,fade(band(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR)),500,2600),.05,.15),t,g,.3)
# --- calle: rumor continuo, tráfico lejano, pájaros, bocinas lejanas ---
x=band(nz(END),90,700); lv=np.interp(np.arange(N)/SR,[0,T['cerca'],T['s3'],T['s4'],T['s5'],T['sus'],T['pat'],T['fin'],END],[1,.8,1,.5,1,.7,.45,1,.9]); m=min(len(x),N)
fx[:m,0]+=x[:m]*.045*lv[:m]; fx[:m,1]+=np.roll(x,2111)[:m]*.045*lv[:m]
for q in np.arange(1.5,END-2,5.3): horn(q+r.uniform(0,3),r.uniform(.08,.22),int(r.integers(3)),.018,r.uniform(-.9,.9))
def moto(t0,d,g=.13,f=(120,98)): x=tt(d); p=np.cumsum(np.interp(x,[0,d*.5,d],[f[0],f[0]*.95,f[1]]))/SR; s=band((2*(p%1)-1)+.6*np.sign(np.sin(2*np.pi*p*.5)),110,2200)*np.exp(-((x-d/2)/(d/3.6))**2); pa=np.linspace(-1,1,len(s)); add2(s,t0,g,pa)
def add2(s,t0,g,pa): i=int(t0*SR); s=s[:N-i]; pa=pa[:len(s)]; fx[i:i+len(s),0]+=s*g*(1-pa)*.8; fx[i:i+len(s),1]+=s*g*(1+pa)*.8
# --- escena 1 ---
moto(.2,2.6); motor(0,A(0)-.1,[70,92,84,88],0,.10); motor(A(0)-.1,T['mir'],[62,66,62,66],0,.055)
whoosh(.4,.3,.2); golpe(.5,.35); whoosh(.7,.3,.2); golpe(.82,.45); horn(1.9,.12,0,.10,-.3); horn(2.1,.28,0,.10,-.3); horn(2.6,.35,1,.10,.3)
for k in range(3): motor(T['mir']+k*.25,T['mir']+k*.25+.24,80,150,.13)
motor(T['acel'],T['s2']+.1,[80,190,150,230],0,.17,-.25); motor(T['acel']+.1,T['s2']+.1,[70,170,140,205],0,.15,.3); chirrido(T['acel'],.45,.13); whoosh(T['acel']+.3,.7,.2)
# --- escena 2 ---
pop(T['s2']+.25); motor(T['s2'],T['ven'],[95,120],0,.04)
boing(T['ven'],.28,210); golpe(T['ven'],.35); motor(T['ven'],T['fr'],[120,165,190],0,.075)
def frena(t,d,k=1): chirrido(t,d,.21*k,-.3); chirrido(t+.06,d,.17*k,.35); motor(t,t+d,190,60,.10); golpe(t+d,.5*k); boing(t+d+.03,.2*k); [add(fx,band(nz(.12),900,6000)*np.exp(-tt(.12)*30),t+d+.05+j*.09,.12*k,(-1)**j*.4) for j in range(4)]
frena(T['fr'],1.05); boing(T['fr']+1.75,.22,150); motor(T['fr']+1.05,T['s3'],[50,48,50],0,.045)
# --- escena 3 ---
motor(T['s3'],T['cb'],[60,180,150,200],0,.17,.3); chirrido(T['s3']+.1,.35,.12,.3); motor(T['s3']+.4,T['cb'],[60,150,170],0,.12,-.4)
for q in np.arange(T['s3']+1.2,T['cb']-.1,.39): horn(q,.2,0,.13,-.4)
motor(T['cb'],T['cm'],[150,165,150],0,.055); [horn(q,.13,0,.085) for q in np.arange(T['cb']+.05,T['cm']-.1,2*np.pi/17)]
motor(T['cm'],T['mo'],[140,155],0,.055); motor(T['mo'],T['mc'],[170,185],0,.11); moto(T['mo']-.1,3.6,.2,(82,78)); motor(T['mc'],T['s4'],[120,115],0,.045)
for k in (0,.09): add(fx,bell(1900,.2,20),T['mc']+1.27+k,.05)   # parpadeo
# --- escena 4 ---
motor(T['s4'],T['f4'],[120,125],0,.06); golpe(T['f4']+.1,.55); chirrido(T['f4']+.12,.95,.24); golpe(T['lur']+.5,.5); boing(T['lur']+.55,.24)
motor(T['lur']+.5,T['s5'],[50,52,50],0,.04)
from tiempos import np as _
with ThreadPoolExecutor(4) as p: W=list(p.map(lambda j:load(f'voces/m{j[0]}-{j[1][0]}.mp3',AF),enumerate(MURMULLO)))
for y,p_,o in zip(W,(-.7,.6,-.3,.15),(.0,.25,.5,.1)): add(wal,fade(y[int(.1*SR):int((T['s5']-T['pel']-o+.25)*SR)],.02,.3),T['pel']+o-.05,.42 if p_!=.15 else .6,p_)
mur=sum(np.roll(np.pad(y,(0,int(6*SR)))[:int(5*SR)],k*9000) for k,y in enumerate(W)); mur=band(mur,250,1300)
for a,b,g in ((T['s4'],T['f4'],.05),(T['lur'],T['mr'],.10),(T['cerca'],T['s3'],.03)): add(wal,fade(mur[:int((b-a)*SR)],.1,.1),a,g,.2)
# --- escena 5 ---
pop(T['s5']+.25); boing(T['v5'],.28,210); golpe(T['v5'],.35); horn(T['v5']+.55,.3,0,.12,-.3); horn(T['v5']+.6,.3,1,.12,.3)
motor(T['c5'],T['T5'],[150,230],0,.17,-.3); motor(T['c5'],T['T5'],[140,215],0,.15,.3); [horn(T['c5']+q,.12,int(q*10)%2,.10,.3*(-1)**int(q*10)) for q in (.15,.35,.6,.8)]
frena(T['T5'],1.05,1.05); sirena(T['T5']+.5,.55,.10); sirena(T['sus']+.25,.35,.05)
for q in (T['sus']+.45,): x=tt(.25); add(fx,np.sin(2*np.pi*np.cumsum(260-500*x)/SR)*np.exp(-x*12),q,.3)   # tragan saliva
for q in np.arange(T['sus']+.7,A(10)-.35,.3): add(fx,band(nz(.09),200,1500)*np.exp(-tt(.09)*45),q,.3)   # botas
motor(T['sus'],T['pat'],[46,45,46],0,.03)
add(fx,drum(55,1.4),T['ser']+.15,.5); add(fx,drum(55,1.6),B(13)-.05,.65); [add(fx,bell(f,1.2,3),B(13)+.0,.05) for f in (196,233,277)]
def grillo(q):
    for k in range(3): x=tt(.045); add(fx,np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.045)*(.6+.4*np.sin(2*np.pi*90*x)),q+k*.065,.11,.4)
for q in (T['sil']+.6,T['sil']+1.15,T['sil']+1.7,T['pat']+.5,T['pat']+1.0): grillo(q)
motor(T['pat'],T['fin'],[78,80,78],0,.05); sirena(T['pat']-.05,.5,.045)
motor(T['fin']+.3,END,[70,120,130],0,.10,.4); sirena(T['fin']+.35,1.6,.06); moto(T['fin']-.2,2.2,.16,(95,80)); moto(T['fin']+1.4,3.2,.2,(100,140)); horn(T['fin']+1.0,.1,2,.09,-.3); horn(T['fin']+1.18,.1,2,.09,-.3)
# ---------- música original: merengue / pícaro ----------
PK={}
def pl(m):
    if m not in PK:
        f=440*2**((m-69)/12); n=int(SR/f); x=np.zeros(int(.9*SR)); x[:n]=r.uniform(-1,1,n); PK[m]=lfilter([1],np.r_[1,np.zeros(n-1),-.496,-.496],x)*np.exp(-tt(.9)*1.6)
    return PK[m]
def acor(m,d):  # acordeón
    x=tt(d); f=440*2**((m-69)/12); s=sum(np.sign(np.sin(2*np.pi*f*q*x))*.5+.5*(2*((f*q*x)%1)-1) for q in (1,1.006,.995)); return fade(band(s,300,4200),.012,.03)*(.9+.1*np.sin(2*np.pi*6*x))
gu=lambda d,k: band(nz(d),3500,11000)*np.minimum(tt(d)/.006,1)*np.exp(-tt(d)*k)
def bass(m,d): t=tt(d); f=440*2**((m-69)/12); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*3.5)*np.minimum(1,(d-t)/.02)
RIF=[0,2,1,2,3,2,1,0, 1,2,3,2,1,2,0,1]
def play(a,b,bpm,prog,st,g=1):
    e=60/bpm/2
    for i in range(int((b-a)/e)):
        q=a+i*e; root,mi=prog[(i//8)%len(prog)]; ch=[root+12,root+12+(3 if mi else 4),root+19,root+24]; k=i%8
        if st=='mer':
            add(mus,gu(.06,45 if k%2 else 26),q,.14*g,.35); add(mus,gu(.035,80),q+e/2,.07*g,.35)
            if k%2==0: add(mus,bass(root-12+(7 if k in(2,6) else 0),.22),q,.40*g)
            if k in(0,4): add(mus,drum(92,.22),q,.46*g,-.15)
            if k in(3,6,7): add(mus,drum(210,.11),q,.28*g,-.35)
            if k==7: add(mus,drum(260,.09),q+e/2,.22*g,-.35)
            if k!=5: add(mus,acor(ch[RIF[i%16]]+12,e*.85),q,.075*g,.15)
        else:
            if k in(0,3,6): add(mus,bass(root-12,.18),q,.38*g); add(mus,drum(95,.16),q,.26*g)
            if k in(2,5,7): add(mus,pl(ch[(i*5)%3])[:int(.16*SR)]*np.linspace(1,0,int(.16*SR)),q,.26*g,.3)
            add(mus,gu(.03,110),q,.08*g,-.3)
M1=[(48,0),(55,0),(55,0),(48,0)]; M2=[(57,1),(52,0),(52,0),(57,1)]; P=[(50,1),(50,1),(57,1),(50,1)]
play(.1,T['mir'],150,M1,'mer'); play(T['acel'],T['ven'],160,M1,'mer'); play(T['ven']+.3,T['fr'],132,P,'pic'); play(T['cerca']+.1,T['s3']-.1,118,P,'pic',.8)
play(T['s3'],T['mo'],160,M2,'mer'); play(T['mo'],T['mc'],160,M2,'mer',.8); play(T['mc']+.1,T['s4'],92,P,'pic',.8); play(T['s4']+.1,T['f4'],132,P,'pic',.8)
play(T['ot'],T['pel'],124,P,'pic',.8); play(T['pel'],T['s5'],168,M2,'mer',.75); play(T['s5']+.1,T['v5'],132,P,'pic'); play(T['v5'],T['T5'],172,M1,'mer')
play(T['ch5']-.0,T['ser'],116,P,'pic',.7); play(A(14)-.2,B(14),100,P,'pic',.6); play(T['fin'],END-.55,150,M1,'mer'); [add(mus,pl(m),END-.5+k*.02,.4,.2) for k,m in enumerate((60,64,67,72))]; golpe(T['fin']+2.32,.35)
def env(y,w=.09): n=int(w*SR); return np.convolve(np.abs(y),np.ones(n)/n,'same')
e=env(voz); dm=1/(1+e*17); df=1/(1+e*6)
mix=np.stack([voz,voz],1)*1.15+wal+fx*df[:,None]*1.0+mus*dm[:,None]*.70
mix=np.tanh(mix*1.05); n=int(.35*SR); mix[-n:]*=np.linspace(1,0,n)[:,None]; mix*=.84/np.abs(mix).max()
with wave.open('mezcla.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
v=env(voz,.3); on=v>.05; q=lambda b:20*np.log10(np.sqrt((b[on]**2).mean())+1e-9)
print('voz sobre música',round(q(voz*1.15)-q(mus[:,0]*dm*.70),1),'dB | voz sobre efectos',round(q(voz*1.15)-q(fx[:,0]*df),1),'dB')
