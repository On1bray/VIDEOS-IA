"""Coloca la narración y exporta tiempos.js (letras y volumen por cuadro)."""
import json,subprocess,numpy as np
SR=48000;FPS=30;GAP=[1.15,.5,1.1,.42,.42,.42,.58];COLA=2.0
def load(p,af='highpass=f=80,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120,loudnorm=I=-16:TP=-2'):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-af',af,'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True,check=True).stdout,'<i2')/32768
t=0;V=[];C=[]
for i in range(7):
    y=load(f'voces/{i+1}.mp3');j=json.load(open(f'voces/{i+1}.json'));e=np.convolve(np.abs(y),np.ones(960)/960,'same');on=np.where(e>.012)[0];a,b=on[0]/SR,min(len(y)/SR,on[-1]/SR+.08)
    t+=GAP[i];s=y[int(a*SR):int(b*SR)].copy();s[-960:]*=np.linspace(1,0,960);C.append((t,s));V.append(dict(a=round(t,3),b=round(t+b-a,3),c=[[c,round(t+u-a,3),round(t+v-a,3)] for c,u,v in zip(j['c'],j['a'],j['b'])]));t+=b-a
NF=int(np.ceil((t+COLA)*FPS));END=NF/FPS;voz=np.zeros(int(END*SR))
for q,s in C: i=int(q*SR);voz[i:i+len(s)]+=s
if __name__=='__main__':
    R=[round(float(np.sqrt(np.mean(voz[int(i*SR/FPS):int((i+1)*SR/FPS)]**2))),3) for i in range(NF)]
    open('tiempos.js','w').write(f'export const V={json.dumps(V,ensure_ascii=False)},END={END},NF={NF},FPS={FPS},RMS={json.dumps(R)};');print(END,NF,[(v['a'],v['b']) for v in V])
