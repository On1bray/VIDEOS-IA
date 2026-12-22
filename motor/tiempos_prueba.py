#!/usr/bin/env python3
"""Tiempos estimados por sílabas, para previsualizar antes de tener la voz."""
import json,sys,re
ep=json.load(open(sys.argv[1]+'/episodio.json'));t=.15;out=[]
for s in ep['escenas']:
    ws=[]
    for w in s['texto'].split():
        d=.09+.135*max(1,len(re.findall('[aeiouáéíóú]+',w.lower())));ws.append([round(t,3),round(t+d,3)]);t+=d+.02
        if re.search(r'[.!?…:]["*]*$',w):t+=.38
        elif re.search(r',\*?$',w):t+=.16
    out.append(ws)
json.dump(dict(total=round(t+1,2),escenas=out),open(sys.argv[1]+'/tiempos_prueba.json','w'));print(t)
