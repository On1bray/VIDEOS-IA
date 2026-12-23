"""Mezcla de la escena 1: mezcla.wav + tiempos.js (letras en tiempo de escena, para la boca)."""
import json,subprocess,wave,numpy as np
SR=48000; D=10.0; N=int(SR*D); r=np.random.default_rng(4)
def load(p,af='anull'):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,'<i2')/32768
# clip: inicio en escena, tono, tempo final, recortes de silencio [(a,b)], fin útil
C={'1-yeuri':(.28,1.0,1.0,[],2.9),'2-chelo':(3.6,.95,1.13,[(1.02,1.24)],3.55),'3-narrador':(6.72,1.0,1.15,[(1.08,1.60)],3.9)}
voz=np.zeros(N); T={}
for k,(t0,pit,tmp,cuts,end) in C.items():
    x=load(f'voces/{k}.mp3'); j=json.load(open(f'voces/{k}.json')); keep=[];p=0
    for a,b in cuts+[(end,None)]: keep.append(x[int(p*SR):int(a*SR)]); p=b
    for s in keep: n=240; s[:n]=s[:n]*np.linspace(0,1,n); s[-n:]=s[-n:]*np.linspace(1,0,n)
    y=np.concatenate(keep); w=f'/tmp/claude-0/s/539140567280/scratchpad/{k}.wav'
    with wave.open(w,'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((y*32767).astype('<i2').tobytes())
    y=load(w,f'asetrate={int(SR*pit)},aresample={SR},atempo={tmp/pit:.4f},highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-2')
    i=int(t0*SR); y=y[:N-i]; voz[i:i+len(y)]+=y
    def m(t):
        for a,b in cuts: t=t-(b-a) if t>=b else min(t,a)
        return t0+t/tmp
    T[k[2:]]=[[c,round(m(a),3),round(m(b),3)] for c,a,b in zip(j['c'],j['a'],j['b'])]
    print(k,round(t0,2),round(t0+len(y)/SR,2))
e=[round(float(np.sqrt(np.mean(voz[int(i*SR/24):int((i+1)*SR/24)]**2))),4) for i in range(240)]
open('tiempos.js','w').write('const TT='+json.dumps(T,ensure_ascii=False)+';const RMS='+json.dumps(e)+';')
fx=np.zeros((N,2)); mus=np.zeros((N,2)); tt=lambda d:np.arange(int(d*SR))/SR
def add(b,s,t,g=1,pan=0):
    i=int(t*SR); s=s[:max(0,N-i)]; b[i:i+len(s),0]+=s*g*(1-max(0,pan)); b[i:i+len(s),1]+=s*g*(1+min(0,pan))
def band(x,lo,hi):
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*np.exp(-(lo/np.maximum(q,1))**4-(q/hi)**4),len(x))
nz=lambda d:r.normal(size=int(d*SR))
def drum(f,d,b=.5): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+b*np.exp(-t*45)))/SR)*np.exp(-t*7/d)+band(nz(d),800,5000)*np.exp(-t*90)*.35
def guira(d,s): t=tt(d); return band(nz(d),3500,11000)*np.minimum(t/.008,1)*np.exp(-t*s)
def squeak(d,a,b): t=tt(d); f=np.linspace(a,b,len(t))+60*np.sin(2*np.pi*31*t); p=2*np.pi*np.cumsum(f)/SR; return (np.sin(p)+.5*np.sin(2*p)+.25*np.sin(3*p))*np.sin(np.pi*t/d)**.7*(.7+.3*np.sin(2*np.pi*70*t))
def jing(): 
    t=tt(.35); return sum(np.sin(2*np.pi*f*t+f)*np.exp(-t*k) for f,k in ((3130,22),(4270,28),(5480,20),(6890,35),(7710,30)))/5
# ambiente
amb=band(nz(D),120,900)*.5+band(nz(D),2500,6000)*.08; amb*=1+.3*np.sin(2*np.pi*.17*np.arange(N)/SR); g=np.ones(N); g[int(6.5*SR):]=0
fx[:,0]+=amb*.05*g; fx[:,1]+=np.roll(amb,900)*.05*g
# golpe contra el bonete, chirridos de patadas, llaves
t=tt(.7); add(fx,drum(62,.5,1.2)*1.1,.02,.9); add(fx,sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in ((183,7),(291,9),(437,12),(702,16)))*.22,.02)
for q,(a,b) in zip((.55,.95,1.4,1.85,2.3,2.75),((900,1300),(1250,850),(950,1450),(1300,900),(900,1500),(1200,800))): add(fx,squeak(.16,a,b),q,.075,-.3)
t=tt(.5); add(fx,band(nz(.5),500,4000)*np.sin(np.pi*t/.5)**2,1.3,.22,.2)   # zapato sale volando
for q in (.7,1.6,2.6,3.55,3.75,6.2): add(fx,jing(),q,.10,.45)
s3=''.join(c for c,_,_ in T['chelo']).index('tres'); tr=T['chelo'][s3][1]
for i in range(3):
    t=tt(.09); add(fx,np.sin(2*np.pi*(620+190*i)*t*(1+t*2))*np.exp(-t*45),tr-.20+.10*i,.30,-.2)  # dedos 1-2-3
add(fx,drum(90,.35),tr+.02,.55)
# rayón de disco
t=tt(.32); f=220+1500*np.abs(np.sin(2*np.pi*3.2*t))**1.5*np.exp(-t*2); p=np.cumsum(f)/SR
add(fx,(band(2*(p%1)-1+.6*nz(.32),300,6500))*np.minimum(1,(.32-t)/.05)*np.minimum(1,t/.004),6.42,.42)
for q in np.arange(6.95,9.65,.42): t=tt(.3); add(fx,band(nz(.3),350,1800)*np.sin(np.pi*t/.3)**2,q,.045,.3)   # zapato girando
# música: tensión con tambora y güira hasta el rayón
bpm=126; b=60/bpm/2
for i in range(int(6.46/b)):
    q=i*b; add(mus,guira(.07,45 if i%2 else 28),q,.16 if i%2 else .24,.35)
    if i%8 in (0,3,6): add(mus,drum(78,.32),q,.55,-.1)
    if i%8 in (5,7): add(mus,drum(170,.16),q,.30,-.25)
    if i%2==0:
        t=tt(b*1.6); f=[73.4,73.4,77.8,73.4][(i//8)%4]*(2 if i%16==14 else 1); add(mus,(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t))*np.exp(-t*6),q,.34)
    if i%4==2:
        for f in (293.7,349.2,415.3): t=tt(.12); add(mus,(2*((f*t)%1)-1)*np.exp(-t*38),q,.05,.1)
mus[int(6.46*SR):]=0
v=np.convolve(np.abs(voz),np.ones(2400)/2400,'same'); duck=1/(1+np.convolve(v,np.ones(4800)/4800,'same')*22)
mix=np.stack([voz,voz],1)+fx*.9+mus*(.30*duck+.02)[:,None]
# rebobinado: el propio audio de la escena, al revés y acelerado
i0=int(9.72*SR); src=mix[:int(3.4*SR)][::-1]; n=N-i0; ix=np.linspace(0,len(src)-1,n).astype(int); rw=src[ix]*np.linspace(.35,.8,n)[:,None]; t=np.arange(n)/SR
mix[i0:]+=rw+(np.sin(2*np.pi*np.cumsum(500+5200*t/t[-1])/SR)*.05)[:,None]
mix=np.tanh(mix*1.05); mix[-240:]*=np.linspace(1,0,240)[:,None]; mix*=.89/np.abs(mix).max()
with wave.open('mezcla.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((mix*32767).astype('<i2').tobytes())
