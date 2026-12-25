# Boca por cuadro: volumen de la banda de la voz, solo dentro de las palabras de cada hablante.
import json,sys,wave,numpy as np
from scipy.signal import butter,sosfiltfilt
d=sys.argv[1]; w=wave.open(d+'/a16.wav'); a=np.frombuffer(w.readframes(-1),np.int16).astype(float); sr=16000
v=sosfiltfilt(butter(4,[250,3600],'band',fs=sr,output='sos'),a)
W=[q for q in json.load(open(d+'/stt.json'))['words'] if q['type']=='word']
N=2379; out={k:[0]*(N+1) for k in 'DVRT'}; ids=dict(speaker_0='D',speaker_1='V',speaker_2='R',speaker_3='T')
e=np.array([np.sqrt((v[max(0,int((n/30-.022)*sr)):int((n/30+.022)*sr)]**2).mean()) if n/30<len(a)/sr-.03 else 0 for n in range(N+1)])
for k,i in ids.items():
    ws=[q for q in W if q['speaker_id']==k]; ref=np.percentile([e[n] for q in ws for n in range(int(q['start']*30),int(q['end']*30)+1)],88)
    for q in ws:
        for n in range(int(q['start']*30),min(N,int(q['end']*30)+1)): out[i][n]=round(float(np.clip((e[n]/ref-.13)*1.1,0,1)),2)
json.dump(out,open('datos.json','w'),separators=(',',':'))
print({i:sum(x>.1 for x in q) for i,q in out.items()})
