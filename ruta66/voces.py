"""Graba las líneas que falten (ElevenLabs v3, voces dominicanas)."""
import json,base64,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
from guion import G,MURMULLO
ID=dict(moreno='KJLY4idZ8qLfELeUA2jA',chino='H3mVGBkLHuCx56HuvaJX',senora='NNLcf0MlUZirnZQqeMJ8',pasajero='CCXmXKZExbF90N5aaPWM',otro='1cbIUZoxnknSRNz8qJ6d',agente='6yJbRCDgjQDmHJ6NrRYG',cobrador='RkTY0BBMA1oYqRLj7BnR')
def curl(*a): return json.loads(subprocess.run(['curl','-s','-X','POST',*a],capture_output=True,text=True).stdout)
def one(j):
    f,q,t,d=j
    if os.path.exists(f'voces/{f}.mp3'): return
    t=t.replace('Fórmula 1','Fórmula Uno').replace('VIP','vi ai pi').replace('DIGESETT','Digesét')
    for _ in range(4):
        r=curl(f'https://api.elevenlabs.io/v1/text-to-speech/{ID[q]}/with-timestamps?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps({'text':f'[{d}] {t}','model_id':'eleven_v3','voice_settings':{'stability':.5}}))
        if 'audio_base64' in r: break
        import time; time.sleep(2)
    else: return print(f,json.dumps(r)[:200])
    open(f'voces/{f}.mp3','wb').write(base64.b64decode(r['audio_base64'])); a=r['alignment']; k=''.join(a['characters']).index(']')+2
    json.dump({'c':a['characters'][k:],'a':a['character_start_times_seconds'][k:],'b':a['character_end_times_seconds'][k:]},open(f'voces/{f}.json','w'),ensure_ascii=False)
J=[(f'{i:02d}-{q}',q,t,d) for i,(s,q,t,g,d,_) in enumerate(G)]+[(f'm{i}-{q}',q,t,'shouting, arguing') for i,(q,t) in enumerate(MURMULLO)]
with ThreadPoolExecutor(4) as p: list(p.map(one,J))
def chk(j):
    f=j[0]; b=json.load(open(f'voces/{f}.json')); x=curl('https://api.elevenlabs.io/v1/speech-to-text','-F','model_id=scribe_v1','-F','language_code=es','-F',f'file=@voces/{f}.mp3')
    ws=[w for w in x['words'] if w['type']=='word']
    return f"{f:13} {b['a'][0]:.2f}-{b['b'][-1]:.2f}  oído {ws[0]['start']:.2f}-{ws[-1]['end']:.2f} | {x['text']}"
with ThreadPoolExecutor(4) as p: [print(x) for x in p.map(chk,J)]
