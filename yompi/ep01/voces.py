"""Graba cada línea a velocidad natural (speed=1). Solo graba las que falten."""
import json,base64,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
from guion import G
ID=dict(narrador='C7TJ9fNeIj8CCScs0jdK',yompi='NNFvgBXiJrWlirnm7xdX',maikel='M2kKqApYXGJGBf6TR37c',carmen='NNLcf0MlUZirnZQqeMJ8',vecino='6yJbRCDgjQDmHJ6NrRYG')
S=dict(narrador=(.38,.45),yompi=(.28,.7),maikel=(.35,.5),carmen=(.32,.6),vecino=(.4,.4))
def post(v,b): return json.loads(subprocess.run(["curl","-s","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","-d",json.dumps(b)],capture_output=True,text=True).stdout)
def one(i):
    _,q,t,_=G[i]; f=f"voces/{i:02d}-{q}"
    if os.path.exists(f+'.mp3'): return
    t=t.replace('JAJAJA','Ja, ja, ja, ja').replace('MI GENTE','Mi gente').replace('LLEGÓ EL MOMENTO','Llegó el momento').replace('CINCO PESOS','Cinco pesos') # solo grafía: las mayúsculas pueden deletrearse
    st,sy=S[q]; r=post(ID[q],{"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":st,"similarity_boost":.8,"style":sy,"speed":1.0}})
    if "audio_base64" not in r: return print(i,json.dumps(r)[:200])
    open(f+'.mp3','wb').write(base64.b64decode(r["audio_base64"])); a=r["alignment"]
    json.dump({"c":a["characters"],"a":a["character_start_times_seconds"],"b":a["character_end_times_seconds"]},open(f+'.json','w'),ensure_ascii=False)
def risa():
    if os.path.exists('voces/risa.mp3'): return
    r=post(ID['maikel'],{"text":"[laughs hard] Ja ja ja ja ja! [wheezing laugh] Ja ja ja!","model_id":"eleven_v3"})
    if "audio_base64" in r: open('voces/risa.mp3','wb').write(base64.b64decode(r["audio_base64"]))
    else: print('risa',json.dumps(r)[:200])
with ThreadPoolExecutor(3) as p: list(p.map(one,range(len(G)))); p.submit(risa)
tot=0
for i,(s,q,t,g) in enumerate(G):
    d=json.load(open(f"voces/{i:02d}-{q}.json"))['b'][-1]; tot+=d+g; print(i,s,q,round(d,2),end=' | ')
print('\nTOTAL',round(tot,1),'letras',sum(len(g[2]) for g in G))
