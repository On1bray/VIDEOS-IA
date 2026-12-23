"""Genera voz.mp3 y palabras.json (tiempos por palabra). Uso: python3 voz.py VOICE_ID"""
import sys,json,base64,subprocess
T="Todos se rieron de mi idea... Hasta que esa noche, sonó mi celular. ¡No puede ser! ¡Mi primera venta!"
b=json.dumps({"text":T,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":.35,"similarity_boost":.8,"style":.45,"speed":1.05}})
r=json.loads(subprocess.run(["curl","-s","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{sys.argv[1]}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","-d",b],capture_output=True,text=True).stdout)
if "audio_base64" not in r: sys.exit(json.dumps(r)[:400])
open("voz.mp3","wb").write(base64.b64decode(r["audio_base64"]))
a=r["alignment"];W=[];c=None
for ch,s,e in zip(a["characters"],a["character_start_times_seconds"],a["character_end_times_seconds"]):
    if ch==" ": c=None; continue
    if c is None: c={"t":"","a":s,"b":e}; W.append(c)
    c["t"]+=ch; c["b"]=e
json.dump(W,open("palabras.json","w"),ensure_ascii=False,indent=0); print([(w["t"],round(w["a"],2),round(w["b"],2)) for w in W])
