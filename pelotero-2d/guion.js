// Coreografia: tomas con camara fija y poses clave sostenidas (como en la animacion de referencia)
const po=(o)=>({a:[-13,-5],f:[13,7],ma:'suelta',mf:'suelta',fd:0,ca:0,t:0,c:0,h:0,pa:0,pf:0,la:0,lf:0,r:1,leg:'',obj:'',al:0,ce:0,...o});
const POSE={
quieto:po({}),
jarra:po({a:[-46,42],ma:'puno'}),
cruza:po({fd:1,f:[36,-82],mf:'puno',a:[16,84],ma:'puno'}),
bola:po({a:[14,132],ma:'puno'}),
bolaExp:po({a:[14,132],ma:'puno',f:[42,118],mf:'palma',c:3,al:3}),
bolaSen:po({a:[14,132],ma:'puno',f:[20,99],mf:'punta',c:4}),
bolaDuda:po({a:[14,132],ma:'puno',f:[58,140],mf:'palma',c:-5,al:7,ce:.4}),
expl1:po({f:[40,116],mf:'palma',c:3,al:3}),
expl2:po({a:[22,104],ma:'palma',f:[34,92],mf:'palma',c:-3,al:4}),
expl3:po({a:[18,136],ma:'palma',c:4,al:2}),
abre:po({a:[-34,-82],ma:'palma',f:[36,86],mf:'palma',c:-4,al:8,ce:.4}),
senala:po({f:[22,97],mf:'punta',c:4}),
senalaA:po({f:[76,86],mf:'punta',a:[-46,42],ma:'puno',c:5,ce:-.4}),
senalaArr:po({f:[112,172],mf:'punta',c:-3,al:5}),
senalaAb:po({f:[42,22],mf:'punta',t:9,c:10}),
senalaAb2:po({f:[62,34],mf:'punta',t:12,c:9}),
pecho:po({a:[30,122],ma:'palma',c:-3,al:3}),
pecho2:po({a:[30,122],ma:'palma',f:[40,120],mf:'palma',c:3,al:7,ce:.6}),
sien:po({f:[104,-146],mf:'punta',fd:2,c:4,al:6}),
cinco:po({f:[64,158],mf:'palma',c:-2,al:4}),
dos:po({f:[60,150],mf:'punta',c:3,al:4}),
cabeza:po({a:[-122,-214],ma:'palma',f:[122,214],mf:'palma',c:-3,al:12,ce:.8}),
barbilla:po({a:[20,152],ma:'puno',ca:0,c:5,al:3}),
no:po({f:[56,152],mf:'palma',c:-6,ce:-.6}),
noIzq:po({f:[50,166],mf:'palma',c:5,ce:-.6}),
ven:po({f:[74,128],mf:'palma',c:-3,al:4}),
ven2:po({f:[58,196],mf:'palma',c:3,al:4}),
nariz:po({f:[125,-105],mf:'puno',fd:2,a:[-40,-70],ma:'palma',c:-8,t:-5,al:6,ce:.9}),
huele:po({t:15,c:7,f:[58,84],mf:'palma',al:4,ce:-.5}),
toca:po({t:5,f:[80,92],mf:'palma',c:3}),
toca2:po({t:7,f:[88,82],mf:'palma',c:4}),
sudor:po({a:[34,104],ma:'suelta',f:[52,96],mf:'palma',c:8,al:3,ce:.8}),
secreto:po({f:[82,-168],mf:'palma',fd:0,t:8,c:6,al:3}),
frota:po({a:[30,150],ma:'palma',f:[40,60],mf:'palma',c:-4,al:7,ce:.5}),
frota2:po({a:[34,70],ma:'palma',f:[60,170],mf:'palma',c:4,al:7,ce:.5}),
aplaude:po({a:[44,98],ma:'palma',f:[36,100],mf:'palma',fd:1,c:-2,al:5}),
animo:po({a:[-140,-172],ma:'puno',f:[140,172],mf:'puno',c:-4,al:9}),
animo2:po({a:[-70,-160],ma:'puno',f:[70,160],mf:'puno',c:4,al:7}),
brazoL:po({f:[96,84],mf:'suelta',c:2}),
agach:po({h:128,t:20,c:-14,a:[34,56],ma:'palma',f:[40,58],mf:'palma',pa:-66,pf:70,r:2,al:2,ce:-.5}),
agachB:po({h:176,t:36,c:-26,a:[38,30],ma:'palma',f:[46,26],mf:'palma',pa:-82,pf:80,r:2,al:4,ce:-.5}),
tira:po({h:26,t:-10,c:6,a:[-60,-20],ma:'puno',f:[60,80],pa:-30,pf:34}),
tira2:po({h:40,t:17,c:-10,a:[96,70],ma:'palma',f:[-10,20],pa:-40,pf:60}),
cansado:po({h:46,t:34,c:-22,a:[10,36],ma:'suelta',f:[16,38],mf:'suelta',pa:-30,pf:26,r:2,al:8,ce:.9}),
empuja:po({h:52,t:33,c:-20,a:[92,84],ma:'palma',f:[98,88],mf:'palma',pa:-190,pf:-44,ce:-.8}),
empuja2:po({h:76,t:40,c:-27,a:[82,62],ma:'palma',f:[88,64],mf:'palma',pa:-190,pf:-44,ce:-.8}),
demo:po({t:14,c:-6,a:[90,84],ma:'palma',f:[96,88],mf:'palma'}),
cadera:po({a:[-46,42],ma:'puno',f:[48,-44],mf:'puno',c:-2}),
bolaDa:po({a:[66,86],ma:'puno',c:3,al:3}),
bolaDa2:po({a:[58,104],ma:'puno',f:[30,96],mf:'palma',c:-3,al:5}),
anota:po({a:[24,96],ma:'puno',f:[26,-70],mf:'puno',fd:1,c:9}),
mano:po({f:[70,150],mf:'palma',c:-3,al:4,ce:-.3}),
busca:po({t:44,c:-18,h:50,a:[34,6],ma:'palma',f:[46,10],mf:'palma',pa:-30,pf:40}),
lleva:po({t:20,c:-4,a:[-14,-5],f:[44,26],mf:'puno',obj:'gl'}),
pone:po({t:52,c:-22,h:70,a:[30,4],ma:'suelta',f:[52,16],mf:'puno',obj:'gl',pa:-40,pf:60}),
suelta:po({t:52,c:-22,h:70,a:[30,4],ma:'suelta',f:[50,14],mf:'palma',pa:-40,pf:60}),
busca2:po({t:50,c:-12,h:58,a:[52,20],ma:'palma',f:[28,0],mf:'palma',pa:-30,pf:40}),
suelta2:po({t:48,c:-18,h:64,a:[30,4],ma:'suelta',f:[60,24],mf:'palma',pa:-40,pf:60}),
aplau2:po({a:[22,96],ma:'palma',f:[44,122],mf:'palma',c:2}),
sacude2:po({a:[34,96],ma:'palma',f:[20,-40],mf:'palma',fd:1,c:-3,al:3}),
barriga2:po({t:10,f:[52,84],mf:'punta',c:7}),
piso:po({t:20,c:8,f:[44,24],mf:'punta',a:[-13,-5]}),
piso2:po({t:25,c:6,f:[58,40],mf:'punta',a:[-13,-5]}),
piso3:po({t:20,c:4,f:[46,58],mf:'palma',a:[30,50],ma:'palma'}),
pieF:po({t:16,c:12,h:18,f:[30,54],mf:'suelta',a:[16,40],pf:140,lf:24,pa:0}),
pieA:po({t:12,c:12,h:10,f:[24,44],mf:'suelta',a:[20,50],pf:-30,lf:0,pa:10}),
trote:po({t:24,c:-6,h:44,a:[-10,86],ma:'puno',f:[34,96],mf:'puno',leg:'drill',ce:-.5}),
corre:po({h:52,t:33,c:-20,a:[92,84],ma:'palma',f:[98,88],mf:'palma',pa:-190,pf:-60,ce:-.8,leg:'push'}),
hombro:po({t:4,f:[88,90],mf:'palma',c:3}),
hombroP:po({t:4,f:[88,90],mf:'palma',a:[26,108],ma:'punta',c:4,ce:-.3,fd:0}),
hombroN:po({t:3,f:[88,90],mf:'palma',a:[52,160],ma:'puno',ca:0,c:-6,al:6,ce:.9}),
dedo:po({f:[34,150],mf:'punta',c:-2,al:3}),
entra:po({t:10,f:[80,104],mf:'palma',a:[-30,-60],ma:'palma',c:-5,al:6,ce:-.4}),
panza:po({f:[46,-92],mf:'suelta',fd:1,c:4}),
abraza:po({t:6,f:[92,96],mf:'suelta',a:[-13,20],c:6}),
abraza2:po({t:9,f:[92,96],mf:'suelta',a:[34,128],ma:'palma',c:9,al:3}),
pecho3:po({a:[40,134],ma:'palma',f:[26,-60],mf:'palma',fd:1,c:-2,al:6,ce:.5}),
barriga:po({t:8,f:[62,94],mf:'punta',c:10}),
espAbr:po({f:[70,84],mf:'suelta'}),
espAbrI:po({a:[-72,-88],ma:'palma'}),
aplau:po({a:[36,112],ma:'palma',f:[30,108],mf:'palma',c:-3}),
sacude:po({a:[24,70],ma:'palma',f:[30,-54],mf:'palma',fd:1,c:3,al:3}),
oreja:po({f:[104,-150],mf:'palma',fd:2,a:[-13,-5],c:-6,al:8}),
baila:po({a:[40,120],ma:'puno',f:[60,150],mf:'puno',c:6,al:5}),
baila2:po({a:[20,100],ma:'puno',f:[44,120],mf:'puno',c:-6,al:5}),
hombroL:po({f:[84,86],mf:'suelta',a:[-46,42],ma:'puno',c:2})};
// Pocas tomas, camara siempre fija y todos a la vista. Las acciones siguen los tiempos del video original.
// [desde,hasta,lugar,[cx,ancho,yBase],{quien:{t:[[cuadro,x,y]...],e:[[cuadro,pose,mira,espalda]...]}},opciones]
const SALA=[595,760,1291],PATIO=[200,760,1330],PATIO2=[190,420,1015],ENTRENO=[475,585,850],COLUMNA=[473,422,560],COLUMNA2=[420,300,445],FRENTE=[480,467,640];
const TOMAS=[
// 1. la sala: presentan al pelotero
[1,264,'A',SALA,{
 N:{t:[[1,312,1003]],e:[[1,'cruza',1],[166,'sien'],[200,'cruza']]},
 P:{t:[[1,500,915]],e:[[1,'quieto',1],[60,'jarra'],[126,'pecho'],[164,'cinco'],[190,'jarra'],[234,'dos']]},
 S:{t:[[1,695,1030]],e:[[1,'bola',-1],[88,'bolaSen'],[124,'bola'],[188,'bolaExp'],[222,'bola']]},
 L:{t:[[1,880,970]],e:[[1,'senalaA',-1],[52,'expl1'],[76,'senalaA'],[100,'jarra']]}},{r:'N'}],
// 2. el patio: la negociacion
[265,514,'B',PATIO,{
 P:{t:[[265,-75,1190]],e:[[265,'dos',1],[290,'jarra'],[341,'dos'],[372,'jarra'],[442,'pecho'],[476,'jarra']]},
 L:{t:[[265,95,990]],e:[[265,'jarra',1]]},
 S:{t:[[265,290,1066]],e:[[265,'bola',-1],[394,'bolaExp'],[440,'bola'],[458,'bolaDa'],[500,'bola']]},
 N:{t:[[265,478,1115]],e:[[265,'cruza',-1],[296,'sien'],[340,'cruza'],[352,'expl1'],[380,'cruza']]}},{r:'L',si:'P'}],
[515,640,'B',PATIO2,{
 L:{t:[[515,95,990]],e:[[515,'jarra',1],[519,'expl1'],[545,'abre'],[576,'jarra']]},
 S:{t:[[515,290,1066]],e:[[515,'bola',-1],[577,'bolaDuda'],[610,'bolaSen'],[638,'bola']]}}],
[641,688,'B',PATIO,{
 P:{t:[[641,-75,1190]],e:[[641,'jarra',1]]},
 L:{t:[[641,95,990]],e:[[641,'expl1',-1],[680,'jarra']]},
 S:{t:[[641,290,1066]],e:[[641,'bola',-1]]},
 N:{t:[[641,478,1115]],e:[[641,'cruza',-1]]}}],
// 3. la sala: minimo cinco
[689,790,'A',SALA,{
 N:{t:[[689,312,1003]],e:[[689,'cruza',1]]},
 P:{t:[[689,500,915]],e:[[689,'jarra',1],[694,'cinco'],[730,'jarra']]},
 S:{t:[[689,695,1030]],e:[[689,'bola',-1],[731,'bolaExp'],[760,'bolaDuda']]},
 L:{t:[[689,880,970]],e:[[689,'jarra',-1]]}}],
// 4. el patio: el de negro opina y el de la gorra decide probarlo
[791,938,'B',PATIO,{
 P:{t:[[791,-75,1190]],e:[[791,'jarra',1]]},
 L:{t:[[791,95,990]],e:[[791,'jarra',1],[912,'expl1']]},
 S:{t:[[791,290,1066]],e:[[791,'bolaDuda',-1],[824,'bola',1],[894,'no'],[912,'bola',-1],[934,'bolaExp']]},
 N:{t:[[791,478,1115]],e:[[791,'cruza',-1],[825,'expl1'],[852,'abre'],[880,'cruza']]}}],
// 5. la sala: busca el guante y lo pone en el piso
[939,1134,'A',[515,760,1291],{
 P:{t:[[939,430,860],[972,235,800]],e:[[939,'quieto',-1],[974,'jarra',1]]},
 S:{t:[[939,640,960],[985,365,800],[1036,365,800],[1052,440,838]],e:[[939,'ven',-1],[960,'quieto'],[986,'busca',1],[1034,'lleva'],[1049,'pone'],[1062,'suelta'],[1092,'quieto'],[1112,'jarra']]},
 N:{t:[[939,785,1095]],e:[[939,'cruza',-1],[1057,'expl1'],[1088,'sien'],[1121,'cruza']]}},{gl:[1065,570,872]}],
// 6. el patio: pone el guante en la esquina y llama al pelotero
[1135,1230,'C',[400,700,1230],{
 P:{t:[[1135,172,1080],[1200,172,1080],[1230,150,900]],e:[[1135,'quieto',1,1]]},
 S:{t:[[1135,482,585]],e:[[1135,'pone',-1],[1147,'suelta'],[1164,'jarra'],[1173,'ven'],[1200,'piso']]},
 L:{t:[[1135,645,385]],e:[[1135,'cadera',-1]]}},{gl:[1149,340,620]}],
// 7. el entrenamiento, todo de corrido
[1231,1870,'C',ENTRENO,{
 P:{t:[[1231,240,625],[1306,240,625],[1322,330,575],[1346,575,575],[1444,575,575],[1460,425,585],[1842,425,585],[1870,385,455]],
  e:[[1231,'jarra',1],[1304,'quieto'],[1350,'jarra',-1],[1380,'barbilla'],[1442,'quieto'],[1461,'trote'],[1685,'cansado'],[1722,'jarra',1],[1806,'dedo'],[1834,'pecho'],[1843,'quieto',-1,1]]},
 S:{t:[[1231,470,640],[1441,470,640],[1464,695,650],[1842,695,650],[1870,560,500]],
  e:[[1231,'piso',-1],[1262,'piso3'],[1300,'ven'],[1324,'piso'],[1362,'pieF'],[1376,'pieA'],[1390,'pieF'],[1404,'pieA'],[1418,'pieF'],[1432,'quieto'],[1441,'quieto',1],[1465,'expl1',-1],[1500,'aplau'],[1545,'ven'],[1590,'aplau'],[1640,'expl1'],[1674,'mano'],[1700,'aplau'],[1728,'aplau'],[1762,'senala'],[1790,'ven'],[1812,'jarra'],[1836,'senala'],[1850,'ven']]},
 N:{t:[[1231,860,405],[1372,860,405],[1398,712,400],[1450,712,400],[1474,540,400]],e:[[1231,'quieto',-1],[1410,'cruza'],[1520,'animo'],[1570,'cruza'],[1630,'animo'],[1680,'cruza'],[1714,'cabeza'],[1785,'cruza']]},
 L:{t:[[1231,618,392]],e:[[1231,'jarra',-1],[1540,'aplau'],[1600,'jarra'],[1790,'cadera']]}},{gl:[1,340,620],sud:[1464,1760],r:[['N',1500,1780],['L',1500,1780]]}],
// 8. la columna: como se empuja, y el problema
[1871,2125,'C',COLUMNA,{
 P:{t:[[1871,505,388],[1930,505,388],[1950,386,352],[2078,386,352],[2090,360,354]],e:[[1871,'jarra',-1],[1928,'quieto'],[1951,'corre'],[2078,'sacude',1],[2100,'jarra']]},
 S:{t:[[1871,386,354],[1926,386,354],[1932,410,376],[1954,505,376],[2090,505,376],[2100,485,358]],e:[[1871,'expl1',-1],[1888,'corre'],[1922,'quieto',1],[1955,'jarra',-1],[1998,'aplau'],[2030,'jarra'],[2100,'senala']]},
 L:{t:[[1871,636,402],[1970,636,402],[1990,770,410]],e:[[1871,'cadera',-1],[1970,'quieto',1]]},
 N:{t:[[1871,800,400],[1992,800,400],[2012,562,394]],e:[[1871,'quieto',-1],[2013,'animo'],[2048,'expl1'],[2092,'cruza']]}},{sud:[1950,2100]}],
[2126,2279,'C',COLUMNA2,{
 P:{t:[[2126,360,354]],e:[[2126,'expl1',1],[2164,'quieto'],[2214,'sudor'],[2262,'quieto']]},
 S:{t:[[2126,485,358]],e:[[2126,'barbilla',-1],[2150,'nariz'],[2178,'expl1'],[2199,'hombro'],[2230,'hombroP']]}},{o:2186}],
[2280,2600,'C',COLUMNA,{
 P:{t:[[2280,360,354]],e:[[2280,'quieto',1],[2320,'dedo'],[2376,'quieto'],[2418,'expl1'],[2458,'jarra'],[2504,'cinco'],[2530,'jarra'],[2580,'quieto']]},
 S:{t:[[2280,485,358]],e:[[2280,'hombroP',-1],[2350,'nariz'],[2396,'jarra'],[2430,'nariz'],[2462,'jarra'],[2530,'huele'],[2560,'expl1'],[2592,'jarra']]},
 L:{t:[[2280,730,412],[2296,638,404],[2545,638,404],[2562,436,396]],e:[[2280,'quieto',-1],[2297,'no'],[2322,'jarra'],[2342,'cabeza',1,1],[2376,'no',-1,0],[2394,'jarra'],[2467,'expl1'],[2500,'jarra'],[2530,'senala'],[2545,'quieto'],[2563,'abraza']]},
 N:{t:[[2280,562,394]],e:[[2280,'cabeza',-1],[2316,'nariz'],[2378,'cruza'],[2392,'expl1'],[2420,'cruza'],[2504,'cabeza']]}},{o:2280,ofin:2470}],
// 9. se lo lleva abrazado
[2601,2831,'C',FRENTE,{
 S:{t:[[2601,650,376]],e:[[2601,'jarra',-1],[2814,'abre']]},
 P:{t:[[2601,385,420],[2652,425,540],[2788,425,540],[2831,470,425]],e:[[2601,'panza',1],[2655,'jarra'],[2667,'pecho3'],[2692,'frota'],[2718,'abre'],[2742,'quieto'],[2769,'frota'],[2788,'quieto',1,1]]},
 L:{t:[[2601,475,412],[2652,545,532],[2788,545,532],[2831,580,430]],e:[[2601,'abraza',-1],[2742,'barriga'],[2770,'hombro'],[2788,'espAbrI',1,1]]}},{gl:[1,340,620],r:[['L',2690,2740]]}],
// 10. final en la sala
[2832,2860,'A',SALA,{
 N:{t:[[2832,312,1003]],e:[[2832,'cabeza',1]]},
 P:{t:[[2832,500,915]],e:[[2832,'jarra',1]]},
 S:{t:[[2832,695,1030]],e:[[2832,'abre',-1]]},
 L:{t:[[2832,880,970]],e:[[2832,'cabeza',-1]]}},{r:'NL'}]];
