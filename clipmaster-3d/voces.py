"""Narración (español latino, velocidad natural). Solo graba lo que falte."""
import json,base64,subprocess,os
V='dQ0C8BEdKF2odmELvNee'
T=["¡Hola! Convierte tus videos en clips con inteligencia artificial.",
"Primero, pega el enlace de tu video o simplemente sube tu archivo.",
"Después, nuestra inteligencia artificial transcribe el audio y analiza cada palabra para identificar los mejores momentos.",
"La inteligencia artificial detecta los momentos más interesantes y selecciona fragmentos que pueden funcionar por sí solos.",
"Cada momento se convierte en un clip vertical, con encuadre inteligente, títulos y subtítulos automáticos.",
"Por último, revisa y personaliza tus clips en nuestro editor. Cuando estén listos, expórtalos y publícalos.",
"ClipMaster I. A. Tu contenido. Tus mejores momentos. Automáticamente."]
for i,t in enumerate(T):
    f=f'voces/{i+1}'
    if not os.path.exists(f+'.mp3'):
        r=json.loads(subprocess.run(["curl","-s","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","-d",json.dumps({"text":t,"model_id":"eleven_multilingual_v2","seed":7,"previous_text":T[i-1] if i else None,"voice_settings":{"stability":.45,"similarity_boost":.8,"style":.25,"speed":1.0}})],capture_output=True,text=True).stdout)
        if 'audio_base64' not in r: print(i,str(r)[:300]); continue
        open(f+'.mp3','wb').write(base64.b64decode(r['audio_base64'])); a=r['alignment']; json.dump(dict(c=a['characters'],a=a['character_start_times_seconds'],b=a['character_end_times_seconds']),open(f+'.json','w'),ensure_ascii=False)
    print(i+1,json.load(open(f+'.json'))['b'][-1])
