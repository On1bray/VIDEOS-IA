# Bocas por hablante (volumen dentro de cada palabra) y altura de las lagartijas medida en el gorro del video original
import json,wave,numpy as np
W='../';w=wave.open(W+'a.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float);r=w.getframerate();N=4037
e=np.array([np.sqrt((a[int((i-.5)*r/30):int((i+1.2)*r/30)]**2).mean()+1) if i else 1 for i in range(N+2)]);e[np.isnan(e)]=1
b={'T':np.zeros(N+2),'H':np.zeros(N+2)}
for q in json.load(open(W+'stt.json'))['words']:
    if q['type']!='word':continue
    i,j=round(q['start']*30),max(round(q['end']*30),round(q['start']*30)+2);k='H' if q['speaker_id'][-1]=='1' else 'T'
    i=max(1,i-1);j=min(N,j+1);s=e[i:j+1];b[k][i:j+1]=np.maximum(b[k][i:j+1],np.clip(s/max(np.percentile(s,92),500),.12,1))
G=json.load(open(W+'gorro.json'));u={'T':np.full(N+2,np.nan),'H':np.full(N+2,np.nan)}
for k,y0,h in [('104T',492,75),('104H',428,88),('199T',430,70),('199H',604,56),('476T',494,70),('476H',436,52),('700H',600,52),('1420T',402,84),('1420H',544,60),('1612T',422,118),('1612H',427,50),('1589H',414,46)]:
    for n,(X,Y) in G[k.replace('T','N')].items():u[k[-1]][int(n)]=np.clip((y0-Y)/h,.04,1)
for s,A in [('T',[(199,475,0),(1589,1611,.9),(1649,1679,.9)]),('H',[(460,475,.3),(691,699,.3)])]:
    for i,j,v in A:
        if v:u[s][i:j+1]=np.where(np.isnan(u[s][i:j+1]),v,u[s][i:j+1])
from scipy.ndimage import gaussian_filter1d as g,median_filter as m
for s in u:
    v=u[s];ok=~np.isnan(v);v=np.interp(np.arange(N+2),np.where(ok)[0],v[ok]);u[s]=g(m(v,5),1.6)
json.dump({'b':{k:[round(float(z),2) for z in v] for k,v in b.items()},'u':{k:[round(float(z),3) for z in v] for k,v in u.items()}},open('datos.json','w'))
