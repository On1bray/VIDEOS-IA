#!/usr/bin/env python3
"""Efectos y música originales por síntesis (sin costo ni derechos de terceros) + mezcla final.
uso: sonido.py <carpeta episodio> --voz voz.wav --salida mezcla.wav"""
import numpy as np, json, argparse, os, subprocess
from scipy.signal import butter, sosfilt, resample_poly
from scipy.io import wavfile
SR=48000; R=np.random.default_rng(4)
T=lambda d:np.arange(int(d*SR))/SR
def fil(x,f,t='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def tono(f0,f1,d,dec,forma=np.sin): t=T(d); f=f0*(f1/f0)**(t/d); return forma(2*np.pi*np.cumsum(f)/SR)*env(len(t),.003,dec)
ru=lambda d:R.standard_normal(int(d*SR))
def suma(*L):
    n=max(int(o*SR)+len(x) for o,x in L); y=np.zeros(n)
    for o,x in L: i=int(o*SR); y[i:i+len(x)]+=x
    return y
def barr(d,a,b): x=ru(d); t=np.linspace(0,1,len(x)); y=fil(x,[a,b],'band'); return y*np.sin(np.pi*t)**2
FX={
 'pop':lambda:tono(320,880,.12,.04)*.6,
 'barrido':lambda:barr(.32,500,5000)*.55,
 'sello':lambda:suma((0,tono(190,60,.2,.06)*.9),(0,fil(ru(.06),2500)*env(int(.06*SR),.001,.012)*.5)),
 'brillo':lambda:suma(*[(i*.05,tono(f,f,.6,.16)*.22) for i,f in enumerate([1318,1661,1976,2637])]),
 'desinfla':lambda:tono(620,150,.4,.2)*.35,
 'golpe':lambda:suma((0,tono(130,34,.8,.22)),(0,fil(ru(.3),900)*env(int(.3*SR),.001,.06)*.7)),
 'motor':lambda:fil(np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(60,130,int(.9*SR)))/SR)),420)*np.sin(np.pi*np.linspace(0,1,int(.9*SR)))*.35,
 'avion':lambda:barr(2.6,120,1500)*.7,
 'papel':lambda:sum(np.pad(barr(.1,2500,9000)*.5,(int(o*SR),int((.4-o)*SR))) [:int(.49*SR)] for o in (0,.12,.25)),
 'fiesta':lambda:suma((0,tono(200,70,.18,.05)),*[(.05+i*.012*R.random()*9,fil(ru(.03),4000,'high')*.13) for i in range(26)],*[(.1+i*.07,tono(f,f,.4,.12,lambda p:np.sign(np.sin(p))*.4)*.18) for i,f in enumerate([523,659,784,1047])]),
 'billetes':lambda:suma(*[(i*.055,fil(ru(.035),[1800,7000],'band')*env(int(.035*SR),.002,.012)*.4) for i in range(16)]),
 'platos':lambda:suma(*[(i*.075,(tono(2100+R.random()*900,2000,.2,.035)+tono(3700,3600,.2,.02)*.5)*.16) for i in range(14)]),
 'freno':lambda:suma((0,tono(900,90,.55,.5,lambda p:np.sin(p+2*np.sin(p*.5)))*.45),(0,barr(.5,700,4200)*.4)),
}
def musica(dur,bpm=98):
    b=60/bpm; n=int((dur+4)*SR); y=np.zeros(n)
    def pon(t,x,g=1.):
        i=int(t*SR)
        if i<n: x=x[:n-i]; y[i:i+len(x)]+=x*g
    bombo=tono(120,44,.28,.1); caja=fil(ru(.16),[900,5200],'band')*env(int(.16*SR),.001,.045)+tono(230,170,.16,.03)*.5; guira=fil(ru(.05),[5500,12000],'band')*env(int(.05*SR),.002,.014)
    pluck=lambda f:fil(sum(np.sin(2*np.pi*f*k*T(.5))/k for k in (1,2,3,4))*env(int(.5*SR),.002,.12),3400)
    N=lambda m:440*2**((m-69)/12)
    prog=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]  # Am F C G
    c=0;t=0.
    while t<dur+1:
        raiz,ac=prog[c%4]
        for k in range(4): pon(t+k*b,bombo,.5)
        for k in (.75,1.5,2.75,3.5): pon(t+k*b,caja,.2)          # patrón dembow
        for k in range(16): pon(t+k*b/4,guira,.075 if k%4 else .12)
        for k in (0,1.5,2,3.5): pon(t+k*b,fil(np.sign(np.sin(2*np.pi*N(raiz-12+12*(k==3.5))*T(.34)))*env(int(.34*SR),.004,.16),260),.42)
        orden=[0,1,2,1,2,1,0,2]
        for k in range(8): pon(t+k*b/2,pluck(N(ac[orden[k]]+12*(c//4%2))),.09)   # requinto
        t+=4*b;c+=1
    return y[:int(dur*SR)]
def main():
    a=argparse.ArgumentParser();a.add_argument('dir');a.add_argument('--voz');a.add_argument('--salida');a.add_argument('--tiempos',default='tiempos.json');a.add_argument('--musica',type=float,default=.17);a.add_argument('--fx',type=float,default=.30);o=a.parse_args()
    dur=json.load(open(f'{o.dir}/{o.tiempos}'))['total']; n=int(dur*SR); voz=np.zeros(n)
    if o.voz:
        sr,v=wavfile.read(o.voz); v=v.astype(float)/(32768 if v.dtype==np.int16 else 1); v=resample_poly(v,SR,sr) if sr!=SR else v; voz[:min(n,len(v))]=v[:n]; voz/=max(1e-6,np.sqrt((voz[np.abs(voz)>.02]**2).mean())); voz*=.13
    fx=np.zeros(n+SR*4); ult={}
    for t,k in json.load(open(f'{o.dir}/sonidos.json')):
        if k not in FX or t-ult.get(k,-9)<.12: continue
        ult[k]=t; x=FX[k](); x=x/max(1e-6,np.abs(x).max()); i=max(0,int(t*SR)); g={'golpe':1.2,'barrido':.45,'motor':.5,'avion':.5,'brillo':.6,'pop':.6}.get(k,.8); x=x[:max(0,n+SR*4-i)]; fx[i:i+len(x)]+=x*g
    m=musica(dur); m/=np.abs(m).max(); nivel=np.sqrt(np.maximum(0,fil(np.abs(voz),4))); duck=1-.5*np.clip(nivel/.25,0,1)      # la música baja cuando habla la voz
    for t,k in json.load(open(f'{o.dir}/sonidos.json')):                 # y se corta en el freno
        if k=='freno': i=int(t*SR); duck[i:i+int(2.2*SR)]*=.0
    f=np.ones(n); f[-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); y=voz+fx[:n]*o.fx+m*o.musica*duck*f
    wavfile.write(o.salida+'.tmp.wav',SR,(np.tanh(y)*32000).astype(np.int16)); subprocess.run(['ffmpeg','-v','error','-y','-i',o.salida+'.tmp.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000','-ac','2',o.salida],check=True); os.remove(o.salida+'.tmp.wav'); print('mezcla',dur)
if __name__=='__main__': main()
