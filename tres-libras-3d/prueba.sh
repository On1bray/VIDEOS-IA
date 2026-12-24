# prueba.sh cuadros ancho muestras [borde]
S=/tmp/claude-0/s/539140567280/scratchpad/v3; cd /home/user/VIDEOS-IA/tres-libras-3d; rm -rf $S/p; BORDE=$4 timeout 280 $S/bl/bin/python escena.py $S/p $2 $3 $1 2>&1 | grep -E "CUADRO|Error|line" 
cd $S/p && ffmpeg -v error -y -pattern_type glob -i '*.jpg' -vf "scale=${5:-iw}:-1,tile=${6:-4x1}" -frames:v 1 ../p.png
