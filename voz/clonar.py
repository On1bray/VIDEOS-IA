#!/usr/bin/env python3
"""Clonador de voz local y gratuito: Chatterbox Multilingual (Resemble AI, licencia MIT, github.com/resemble-ai/chatterbox).
Genera la narración de un episodio frase por frase y saca el tiempo de cada palabra con faster-whisper.
La referencia debe ser TU voz o una voz con permiso de su dueño.

  clonar.py <carpeta episodio> --ref voz/mi_voz.wav --tmp /tmp/voz [--parte 0/2]   genera frases
  clonar.py <carpeta episodio> --tmp /tmp/voz --unir                               une y alinea -> voz.wav, tiempos.json
"""
import json, re, os, sys, argparse, difflib, unicodedata
import numpy as np
from scipy.io import wavfile
ING=re.compile(r'\b(waiting|yes|right|chef)\b.*\b(chef|table|is|away|yes)\b',re.I)
norm=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
def frases(ep):
    """junta escenas hasta el final de la frase, para que la entonación no se corte"""
    F=[];ab=[]
    for i,s in enumerate(ep['escenas']):
        for k,w in enumerate(s['texto'].split()):
            ab.append((i,k,w.replace('*','')))
            if re.search(r'[.!?]["»]?\*?$',w) and not w.endswith('...') and sum(len(x[2])+1 for x in ab)>12: F.append(ab);ab=[]
            elif w.replace('*','').rstrip('"').endswith('...') and k==len(s['texto'].split())-1 and i in (17,): F.append(ab);ab=[]
        if ab and sum(len(x[2])+1 for x in ab)>190: F.append(ab);ab=[]
    if ab:F.append(ab)
    return F
def recorta(x,sr):
    m=max(1,int(.02*sr)); e=np.array([np.sqrt((x[i:i+m]**2).mean()) for i in range(0,len(x)-m,m)]); k=np.where(e>max(.006,e.max()*.03))[0]
    return x if not len(k) else x[max(0,(k[0]-2)*m):min(len(x),(k[-1]+5)*m)]
a=argparse.ArgumentParser();a.add_argument('dir');a.add_argument('--ref');a.add_argument('--tmp',required=True);a.add_argument('--parte',default='0/1');a.add_argument('--unir',action='store_true');a.add_argument('--exag',type=float,default=.65);a.add_argument('--cfg',type=float,default=.4);a.add_argument('--velocidad',type=float,default=1.0);a.add_argument('--solo');a.add_argument('--pausa',type=float,default=.38);a.add_argument('--semilla',type=int,default=11);o=a.parse_args()
ep=json.load(open(o.dir+'/episodio.json'));F=frases(ep);os.makedirs(o.tmp,exist_ok=True)
if not o.unir:
    import torch; p,n=map(int,o.parte.split('/'));torch.set_num_threads(max(1,os.cpu_count()//n))
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m=ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    sel=[int(x) for x in o.solo.split(',')] if o.solo else range(p,len(F),n)
    for j in sel:
        s=f'{o.tmp}/{j:03d}.wav'
        if os.path.exists(s) and not o.solo: continue
        tx=' '.join(w for _,_,w in F[j]).replace('"','').strip(); tx=re.sub(r',$','.',tx); en=bool(ING.search(tx)); torch.manual_seed(o.semilla+j)
        w=m.generate(tx,language_id='en' if en else 'es',audio_prompt_path=o.ref,exaggeration=o.exag,cfg_weight=o.cfg,temperature=.7)
        wavfile.write(s,m.sr,(np.clip(w.squeeze().numpy(),-1,1)*32000).astype(np.int16)); print(j,round(w.shape[-1]/m.sr,1),tx,flush=True)
    sys.exit()
from faster_whisper import WhisperModel
import subprocess
W=WhisperModel('small',device='cpu',compute_type='int8');t=.12;au=[];T=[[None]*len(s['texto'].split()) for s in ep['escenas']];SR=24000;au.append(np.zeros(int(t*SR)));malas=[]
for j,f in enumerate(F):
    src=f'{o.tmp}/{j:03d}.wav'
    if o.velocidad!=1: subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af',f'atempo={o.velocidad}',f'{o.tmp}/v.wav'],check=True);src=f'{o.tmp}/v.wav'
    sr,x=wavfile.read(src);x=recorta(x/32768,sr);d=len(x)/sr;wavfile.write(f'{o.tmp}/r.wav',sr,(x*32767).astype(np.int16))
    tx=[w for _,_,w in f]; en=bool(ING.search(' '.join(tx)))
    def oye(guia):
        seg,_=W.transcribe(f'{o.tmp}/r.wav',language='en' if en else 'es',word_timestamps=True,initial_prompt=guia); H=[w for s in seg for w in s.words]
        return difflib.SequenceMatcher(None,norm(''.join(tx)),norm(''.join(w.word for w in H))).ratio(),H
    q,H=oye(' '.join(tx))
    if q<.93: q,H=max((q,H),oye(None),key=lambda z:z[0])       # con guía a veces se salta palabras: escucha otra vez sin ella
    A=[norm(w) for w in tx];B=[norm(w.word) for w in H];ts=[None]*len(A)
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        if op=='equal' or (op=='replace' and i2-i1==j2-j1):
            for q in range(i2-i1): ts[i1+q]=[H[j1+q].start,H[j1+q].end]
    if ts[-1] and ts[-1][1]+.35<d:                            # colas o ruidos inventados después de la última palabra
        d=ts[-1][1]+.14; x=x[:int(d*sr)].copy(); m=int(.05*sr); x[-m:]*=np.linspace(1,0,m)
    r=difflib.SequenceMatcher(None,''.join(A),''.join(B)).ratio()
    if r<.88: malas.append((j,round(r,2),' '.join(tx),'=>',''.join(w.word for w in H)))
    i=0                                                       # huecos: reparte según letras
    while i<len(ts):
        if ts[i]: i+=1;continue
        k=i
        while k<len(ts) and not ts[k]: k+=1
        a0=ts[i-1][1] if i else 0; b0=ts[k][0] if k<len(ts) else d; L=[len(A[q])+1 for q in range(i,k)];c=a0
        for q in range(i,k): e=c+max(.02,(b0-a0))*L[q-i]/sum(L);ts[q]=[c,e];c=e
        i=k
    for (s,k,_),(q,e) in zip(f,ts): T[s][k]=[round(t+q,3),round(t+max(e,q+.05),3)]
    pausa=.10 if tx[-1].endswith(',') else o.pausa; au+= [x,np.zeros(int(pausa*SR))]; t+=d+pausa
wavfile.write(o.dir+'/voz.wav',SR,(np.concatenate(au)*32767).astype(np.int16)); json.dump(dict(total=round(t+1.1,2),escenas=T),open(o.dir+'/tiempos.json','w'));print('duración',round(t,1));[print('REVISAR',m) for m in malas]
