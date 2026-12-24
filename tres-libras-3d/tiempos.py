import json,subprocess,numpy as np,sys,unicodedata
d=json.load(open(sys.argv[1])); P=[]; fx={'¿Y@16.50':(19.45,19.62),'¿3@13.40':(15.05,15.24),'guandules@32.08':(32.08,32.62),'está@28.72':(28.72,29.1)}
for w in d['words']:
    if w['type']!='word': continue
    s=''.join(c for c in unicodedata.normalize('NFD',w['text'].lower()) if c.isascii() and c.isalnum()); s={'3':'tres','lb':'libra'}.get(s,s); a,b=w['start'],w['end']
    k=f"{w['text']}@{a:.2f}"
    for q,v in fx.items():
        if k.startswith(q.split('@')[0]) and k.endswith(q.split('@')[1]): a,b=v
    b=min(b,a+.11*len(s)+.12); P.append((s,round(a,3),round(max(b,a+.08),3),int(w['speaker_id'][-1])))
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-af','highpass=f=180,lowpass=f=3500','-ac','1','-ar','24000','-f','s16le','-'],capture_output=True).stdout,'<i2')/32768
NF=1548; r=np.array([np.sqrt(np.mean(y[i*800:i*800+800]**2)) for i in range(NF)]); r=np.minimum(1.3,r/np.percentile(r[:1500],92)); su=np.minimum(1,np.convolve(r,np.hanning(13)/np.hanning(13).sum(),'same'))
json.dump(dict(pal=P,rms=[round(float(x),3) for x in r],suave=[round(float(x),3) for x in su],nf=NF),open('tiempos.json','w'),ensure_ascii=False); print(P)
