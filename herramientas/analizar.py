#!/usr/bin/env python3
"""Desarma un video de referencia: duración, cortes, ritmo y hojas de fotogramas (1 por segundo)."""
import subprocess as s,sys,re,os,json,argparse
a=argparse.ArgumentParser();a.add_argument('video');a.add_argument('--salida',required=True);o=a.parse_args();os.makedirs(o.salida,exist_ok=True)
d=float(s.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o.video]))
r=s.run(['ffmpeg','-i',o.video,'-vf',"select='gt(scene,0.25)',showinfo",'-f','null','-'],capture_output=True,text=True).stderr
c=[float(x) for x in re.findall(r'pts_time:([\d.]+)',r)]
s.run(['ffmpeg','-v','error','-y','-i',o.video,'-vf','fps=1,scale=200:-1,tile=8x5',o.salida+'/hoja%d.jpg'],check=True)
s.run(['ffmpeg','-v','error','-y','-i',o.video,'-vn','-ac','1','-ar','24000',o.salida+'/audio.wav'],check=True)
json.dump(dict(duracion=d,cortes=c,segundos_por_plano=round(d/(len(c)+1),2)),open(o.salida+'/analisis.json','w'),indent=1);print(open(o.salida+'/analisis.json').read())
