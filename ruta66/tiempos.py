"""Línea de tiempo a partir de las voces -> tiempos.js y (para audio.py) la pista de voz."""
import json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from guion import G,MURMULLO
SR=48000;FPS=30;COLA=4.6
AF='highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=90,loudnorm=I=-15:TP=-1.5'
def load(p,af='anull'): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
def prep(i):
    f=f'voces/{i:02d}-{G[i][1]}'; y=load(f+'.mp3',AF); e=np.convolve(np.abs(y),np.ones(960)/960,'same'); on=np.where(e>.014)[0]
    return y,on[0]/SR,min(len(y)/SR,on[-1]/SR+.08),json.load(open(f+'.json'))
with ThreadPoolExecutor(4) as p: R=list(p.map(prep,range(len(G))))
L=[];clips=[];t=0
for i,(s,q,x,g,*_) in enumerate(G):
    y,a,b,j=R[i]; t+=g; y=y[int(a*SR):int(b*SR)].copy(); y[-720:]*=np.linspace(1,0,720)
    clips.append((t,y)); L.append(dict(i=i,s=s,q=q,a=round(t,3),b=round(t+b-a,3),c=[[c,round(t+u-a,3),round(t+v-a,3)] for c,u,v in zip(j['c'],j['a'],j['b'])])); t+=b-a
NF=int((t+COLA)*FPS); END=NF/FPS; N=int(END*SR)
voz=np.zeros(N)
for (t0,y),l in zip(clips,L): i=int(t0*SR); y=y[:N-i]; voz[i:i+len(y)]+=y
rms=[round(float(np.sqrt(np.mean(voz[int(i*SR/FPS):int((i+1)*SR/FPS)]**2))),3) for i in range(NF)]
if __name__=='__main__':
    open('tiempos.js','w').write(f'const L={json.dumps(L,ensure_ascii=False)},END={END},NF={NF},RMS={json.dumps(rms)},LAUGH=[];')
    print('duración',END,'cuadros',NF); print(' '.join(f"{l['i']}:{l['a']:.1f}-{l['b']:.1f}" for l in L))
