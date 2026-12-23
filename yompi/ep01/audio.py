"""Línea de tiempo + mezcla. Genera tiempos.js y mezcla.wav"""
import json,subprocess,wave,numpy as np
from scipy.signal import lfilter,butter,sosfilt
from guion import G
SR=48000; r=np.random.default_rng(8)
def load(p,af='anull'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
AF='highpass=f=85,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=90,loudnorm=I=-16:TP=-2'
L=[];clips=[];t=0
from concurrent.futures import ThreadPoolExecutor
def prep(i):
    s,q,x,g=G[i]; f=f'voces/{i:02d}-{q}'; y=load(f+'.mp3',AF); e=np.convolve(np.abs(y),np.ones(960)/960,'same'); on=np.where(e>.012)[0]
    return y,on[0]/SR,min(len(y)/SR,on[-1]/SR+.06),json.load(open(f+'.json'))
with ThreadPoolExecutor(4) as p: R=list(p.map(prep,range(len(G))))
for i,(s,q,x,g) in enumerate(G):
    y,a,b,j=R[i]; t+=g; y=y[int(a*SR):int(b*SR)].copy(); y[-480:]*=np.linspace(1,0,480)
    clips.append((t,y)); L.append(dict(i=i,s=s,q=q,a=round(t,3),b=round(t+b-a,3),c=[[c,round(t+u-a,3),round(t+v-a,3)] for c,u,v in zip(j['c'],j['a'],j['b'])])); t+=b-a
END=round(t+1.6,2); NF=int(END*24); END=NF/24; N=int(END*SR)
A=lambda i:L[i]['a']; B=lambda i:L[i]['b']
def w(i,s,k=0):
    x=''.join(c[0] for c in L[i]['c']).lower(); p=-1
    for _ in range(k+1): p=x.index(s.lower(),p+1)
    return L[i]['c'][p][1]
voz=np.zeros(N)
def addv(t0,y,g=1): i=int(t0*SR); y=y[:N-i]; voz[i:i+len(y)]+=y*g
for t0,y in clips: addv(t0,y)
risa=load('voces/risa.mp3',AF); on=np.where(np.abs(risa)>.03)[0][0]; risa=risa[on:]
def cut(y,d): y=y[:int(d*SR)].copy(); n=int(.12*SR); y[-n:]*=np.linspace(1,0,n); return y
LA=[]
for t0,d,g in ((B(13)+.12,1.35,.8),(B(39)+.12,1.35,.8),(B(42)+.1,.75,.5)): addv(t0,cut(risa,d),g); LA.append([round(t0,2),round(t0+d,2)])
LA.append([A(33),w(33,'Tú')-.1])
rms=[round(float(np.sqrt(np.mean(voz[int(i*SR/24):int((i+1)*SR/24)]**2))),3) for i in range(NF)]
open('tiempos.js','w').write(f'const L={json.dumps(L,ensure_ascii=False)},END={END},NF={NF},RMS={json.dumps(rms)},LAUGH={json.dumps(LA)};')
print('duración',END,'cuadros',NF)
# ---------- efectos ----------
fx=np.zeros((N,2)); mus=np.zeros((N,2)); tt=lambda d:np.arange(int(d*SR))/SR
def add(b,s,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=N: return
    s=s[:N-i]; b[i:i+len(s),0]+=s*g*(1-max(0,pan)); b[i:i+len(s),1]+=s*g*(1+min(0,pan))
def band(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
nz=lambda d:r.normal(size=int(d*SR))
def bell(f,d=.7,k=6): t=tt(d); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*9)+.2*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*18))*np.exp(-t*k)
def gift(t,g=.12): [add(fx,bell(f,.6,8),t+k*.07,g,.3*(-1)**k) for k,f in enumerate((1046,1318,1568,2093))]
def pop(t,g=.12): x=tt(.07); add(fx,np.sin(2*np.pi*(500+4000*x)*x)*np.exp(-x*50),t,g,.3)
def drum(f,d,b=.5): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+b*np.exp(-t*45)))/SR)*np.exp(-t*7/d)+band(nz(d),800,5000)*np.exp(-t*90)*.35
def step(t,g=.12,p=0): add(fx,band(nz(.09),200,1800)*np.exp(-tt(.09)*50),t,g,p)
def whoosh(t,d=.35,g=.12): x=tt(d); add(fx,band(nz(d),300,3000)*np.sin(np.pi*x/d)**2,t,g)
def amb(a,b,lo,hi,g):
    d=b-a; x=band(nz(d),lo,hi); n=int(.3*SR); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); add(fx,x,a,g); add(fx,np.roll(x,1111),a,g*.6,.8)
sc=[0]+[(A(k)-G[k][3]) for k in (7,16,26,35)]+[A(43)-.2,END]
amb(0,sc[1],100,500,.05); amb(sc[1],sc[2],90,700,.07); [amb(sc[k],sc[k+1],150,1600,.045) for k in (2,3,4,5)]
# ventilador viejo
for q in np.arange(w(0,'vivía'),sc[1],.42): add(fx,band(nz(.2),250,900)*np.sin(np.pi*tt(.2)/.2)**2,q,.05,-.4)
# murmullo de colmado, vasos y fichas de dominó
for q in np.arange(sc[1],sc[2],1.7): add(fx,band(nz(.03),1500,6000)*np.exp(-tt(.03)*120),q+r.uniform(0,1),.12,-.6)
for q in np.arange(sc[1],sc[2],2.9): add(fx,bell(r.uniform(2300,3100),.25,22),q+r.uniform(0,2),.04,.5)
# pájaros en la mañana; motor que pasa
for q in (.5,.9,1.05,2.2,2.35): x=tt(.11); add(fx,np.sin(2*np.pi*np.cumsum(3300+900*np.sin(2*np.pi*18*x))/SR)*np.sin(np.pi*x/.11),q,.05,.5)
def motor(t0,d,g=.10):
    x=tt(d); f=np.interp(x,[0,d*.5,d],[92,84,70]); p=np.cumsum(f)/SR; e=np.exp(-((x-d/2)/(d/5))**2); s=band((2*(p%1)-1)+.5*(2*((p*1.5)%1)-1),90,1400)*e; pan=np.linspace(-1,1,len(s)); i=int(t0*SR); s=s[:N-i]; pan=pan[:len(s)]; fx[i:i+len(s),0]+=s*g*(1-pan)/2*1.6; fx[i:i+len(s),1]+=s*g*(1+pan)/2*1.6
motor(sc[2]+3,3.2); motor(A(20),3); motor(A(36),3)
# ronquidos
for q in np.arange(w(0,'vivía')+.6,w(0,'¡pero')-.8,2.3): x=tt(.8); add(fx,band(nz(.8),120,700)*(.6+.4*np.sign(np.sin(2*np.pi*27*x)))*np.sin(np.pi*x/.8)**2,q,.13,-.2)
pop(A(1)-1.75,.2); [add(fx,bell(f,.5,9),A(1)-1.0+k*.12,.14) for k,f in enumerate((880,1318))]; whoosh(A(1)-1.4)
for i in (1,2,16,17,34):
    x=''.join(c[0] for c in L[i]['c']).lower(); k=0
    while x.find('rosa',k)>=0: k=x.find('rosa',k); gift(L[i]['c'][k][2]+.1); k+=4
    for q in np.arange(L[i]['a'],L[i]['b'],.55): pop(q+r.uniform(0,.3),.05)
x=tt(.5); add(fx,band(nz(.5),200,900)*np.exp(-x*9)+.6*np.sin(2*np.pi*(300+500*x)*x)*np.exp(-x*8)*.3,A(3)-.5,.35,.5)  # puerta
for q in np.arange(sc[1]+.2,A(7)+4.2,.36): step(q,.10)
gift(w(7,'Tikitiki'),.10); add(fx,drum(120,.3),w(13,'primero')+.02,.6,.3); add(fx,drum(100,.35),A(13)+.05,.5,.3)
add(fx,bell(1500,.3,14),A(11)-.25,.08)
add(fx,drum(300,.12),A(16)-.75,.25,.3); [add(fx,bell(f,.5,9),A(16)-.5+k*.12,.14) for k,f in enumerate((880,1318))]
for q in np.arange(A(22)-1.1,A(22)+1.0,.33): step(q,.11,.5)
for q in np.arange(B(25)+.1,B(25)+1.6,.33): step(q,.11,-.2)
nt=A(26)-1.75; [add(fx,bell(f,.9,5),nt+k*.13,.24) for k,f in enumerate((1318,1760))]; add(fx,band(nz(.3),80,220)*np.sign(np.sin(2*np.pi*55*tt(.3))),nt,.4)
for q in np.arange(A(26),B(26),.5): step(q+.42,.22)
[gift(A(26)+k*.35,.08) for k in range(3)]
for q in (B(30)+.35,B(30)+.8,B(30)+1.25): # grillo
    for k in range(3): x=tt(.045); add(fx,np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.045)*(.6+.4*np.sin(2*np.pi*90*x)),q+k*.065,.10,.4)
for q in np.arange(A(35)-.9,A(35)+.1,.3): step(q,.14,.2)
add(fx,band(nz(.12),600,5000)*np.exp(-tt(.12)*45),w(37,'tres'),.35); add(fx,drum(140,.25),A(39)+.05,.4)
for q in np.arange(A(43)+.5,END-.8,.4): step(q,.07)
# ---------- música original ----------
def pluck(f,d=.9,b=.5):
    n=int(SR/f); x=np.zeros(int(d*SR)); x[:n]=r.uniform(-1,1,n); y=lfilter([1],np.r_[1,np.zeros(n-1),-.496,-.496],x); return y*np.exp(-tt(d)*1.6)
PK={}
def pl(m):
    if m not in PK: PK[m]=pluck(440*2**((m-69)/12))
    return PK[m]
gu=lambda d,k: band(nz(d),3500,11000)*np.minimum(tt(d)/.006,1)*np.exp(-tt(d)*k)
def bass(m,d): t=tt(d); f=440*2**((m-69)/12); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t))*np.exp(-t*3.5)*np.minimum(1,(d-t)/.02)
def play(a,b,bpm,prog,style,g=1):
    e=60/bpm/2; n=int((b-a)/e)
    for i in range(n):
        q=a+i*e; root,mi=prog[(i//8)%len(prog)]; ch=[root+12,root+12+(3 if mi else 4),root+19,root+24]; k=i%8
        if style=='bachata':
            add(mus,pl(ch[[0,2,1,2,3,2,1,2][k]]),q,.20*g,.25); add(mus,gu(.05,60),q,.07*g,-.3)
            if k in(0,3,4): add(mus,bass(root-12,.4),q,.34*g)
            if k==6: add(mus,drum(330,.12),q,.22*g,-.3)
            if k in(2,5): add(mus,drum(230,.12),q,.12*g,-.3)
        if style=='merengue':
            add(mus,gu(.06,45 if k%2 else 26),q,.13*g,.35); 
            if k%2==0: add(mus,bass(root-12+(7 if k in(2,6) else 0),.24),q,.36*g)
            if k in(0,4): add(mus,drum(92,.22),q,.42*g,-.15)
            if k in(3,6,7): add(mus,drum(210,.11),q,.26*g,-.35)
            if k in(1,2,4,7): add(mus,pl(ch[(i*3)%4]+12)[:int(.3*SR)]*np.linspace(1,0,int(.3*SR)),q,.15*g,.1)
        if style=='picaro':
            if k in(0,3,6): add(mus,bass(root-12,.18),q,.36*g); add(mus,drum(95,.16),q,.26*g)
            if k in(2,5,7): add(mus,pl(ch[(i*5)%3])[:int(.16*SR)]*np.linspace(1,0,int(.16*SR)),q,.24*g,.3)
            add(mus,gu(.03,110),q,.07*g,-.3)
C1=[(57,1),(53,0),(48,0),(55,0)]; C2=[(48,0),(55,0),(55,0),(48,0)]; C3=[(50,1),(50,1),(57,1),(50,1)]
play(0,w(0,'¡pero'),112,C1,'bachata'); play(w(0,'¡pero'),A(3)-.6,136,C2,'merengue'); play(A(3)-.3,sc[1]-.2,112,C3,'picaro')
play(sc[1],A(9)-.5,138,C2,'merengue'); play(A(9),A(12)-.8,116,C3,'picaro'); play(A(12),sc[2]-.2,116,C3,'picaro')
play(sc[2],A(18)-.5,142,[(53,0),(48,0),(48,0),(53,0)],'merengue'); play(A(18),sc[3]-.2,118,C3,'picaro')
play(sc[3],nt-.1,112,C1,'bachata',.8); play(A(26),B(30)-.2,146,C2,'merengue'); play(A(32),A(33)-.3,146,C2,'merengue'); play(A(33),sc[4]-.1,138,C2,'merengue')
play(sc[4]+.6,A(41)-.8,114,C3,'picaro'); play(A(41)-.4,A(42)-.3,76,[(57,1),(50,1)],'bachata',.9)
play(A(43)-.4,B(44)-.1,112,C1,'bachata'); [add(mus,pl(m),B(44)+.02+k*.03,.32,.2) for k,m in enumerate((57,64,69,72,76))]; add(mus,bass(45,1.0),B(44)+.02,.4)
ma=np.convolve(np.abs(voz),np.ones(4800)/4800,'same'); duck=1/(1+ma*16)
mix=np.stack([voz,voz],1)+fx*.85+mus*(.50*duck)[:,None]
mix=np.tanh(mix); n=int(.5*SR); mix[-n:]*=np.linspace(1,0,n)[:,None]; mix*=.89/np.abs(mix).max()
with wave.open('mezcla.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
