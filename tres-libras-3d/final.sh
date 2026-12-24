S=/tmp/claude-0/s/539140567280/scratchpad/v3; cd /home/user/VIDEOS-IA/tres-libras-3d; [ -f $S/placa/0620.jpg ] || $S/bl/bin/python escena.py $S/placa 1080 48 620 > $S/placa.log 2>&1
for k in 0 1 2 3; do HILOS=1 BORDE=.0,1.0,.36,.76 $S/bl/bin/python escena.py $S/fin 1080 4 $k-1548/4 > $S/fin$k.log 2>&1 & done; wait; echo FIN; ls $S/fin | wc -l
