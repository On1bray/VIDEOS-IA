"""Graba las 3 líneas de la escena 1 con tiempos por letra (voces/*.mp3, voces/*.json)."""
import json,base64,subprocess,sys
V={'1-yeuri':('NNFvgBXiJrWlirnm7xdX',"¡Doña Chelo, no me haga eso, que tengo al inversionista adentro!",.25,.75,1.12),
'2-chelo':('NNLcf0MlUZirnZQqeMJ8',"¿Inversionista? ¡Mi loco, si tú me debes tres empanadas!",.3,.65,1.1),
'3-narrador':('C7TJ9fNeIj8CCScs0jdK',"Ese es Yeuri. Hace una hora... era millonario.",.4,.4,1.0)}
for k,(v,t,st,sy,sp) in V.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]: continue
    b=json.dumps({"text":t,"model_id":"eleven_multilingual_v2","voice_settings":{"stability":st,"similarity_boost":.8,"style":sy,"speed":sp}})
    r=json.loads(subprocess.run(["curl","-s","-X","POST",f"https://api.elevenlabs.io/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128","-H","Content-Type: application/json","-d",b],capture_output=True,text=True).stdout)
    if "audio_base64" not in r: print(k,json.dumps(r)[:300]); continue
    open(f"voces/{k}.mp3","wb").write(base64.b64decode(r["audio_base64"]))
    a=r["alignment"]; json.dump({"c":a["characters"],"a":a["character_start_times_seconds"],"b":a["character_end_times_seconds"]},open(f"voces/{k}.json","w"),ensure_ascii=False)
    print(k,round(a["character_start_times_seconds"][0],2),round(a["character_end_times_seconds"][-1],2),[(c,round(s,2)) for c,s in zip(a["characters"],a["character_start_times_seconds"]) if c in " "][:14])
