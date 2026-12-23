"""Fuente única del episodio: genera episodio-01.md y valida tiempos. python3 episodio.py"""
import re
P={ # bloque visual fijo: se copia literal en cada prompt
'Yeuri':"Yeuri, hombre dominicano de 26 años, alto y muy delgado, piel morena, corte degradado con rizos cortos de puntas rubias, bigotico fino, saco fucsia dos tallas más grande con la etiqueta del precio colgando de la manga, camiseta blanca, cadena dorada gruesa, pantalón azul marino ajustado, zapatos blancos puntiagudos",
'Pirulo':"Pirulo, hombre dominicano de 22 años, bajito y redondo, piel morena, gorra amarilla hacia atrás, saco negro de seguridad que no le cierra, camiseta verde, bermuda beige, medias blancas con chancletas azules",
'Franklin':"Mister Franklin, hombre dominicano de 45 años, alto y barrigón, piel trigueña, pelo negro engominado con canas a los lados, bigote grueso, lentes oscuros, traje de lino blanco, camisa turquesa abierta, reloj dorado enorme en la muñeca izquierda, maletín marrón",
'Chelo':"Doña Chelo, mujer dominicana de 63 años, bajita y firme, piel morena, rolos rosados bajo un pañuelo morado, espejuelos con cadenita, vestido azul de flores, delantal amarillo, chancletas rojas",
}
EST="Ilustración 2D de serie animada de televisión, línea limpia, colores vivos, sombras planas suaves, expresiones exageradas, composición cinematográfica, vertical 9:16, 1080x1920, sin texto, sin logotipos, sin marcas de agua."
L={
'CALLE':"calle de barrio de Santo Domingo a las 4 de la tarde; colmado de pared verde menta con puerta azul al centro y reja abierta; dos yipetas blancas idénticas parqueadas al frente (A a la izquierda, B a la derecha); mata de mango a la izquierda, cables eléctricos arriba, dos sillas plásticas rojas y mesa de dominó a la derecha",
'CALLE1':"calle de barrio de Santo Domingo a las 3 de la tarde; colmado de pared verde menta con puerta azul al centro y reja abierta; una sola yipeta blanca (A) parqueada a la izquierda y el puesto derecho vacío; mata de mango a la izquierda, cables eléctricos arriba, dos sillas plásticas rojas y mesa de dominó a la derecha",
'OFI':"cuarto trasero del colmado convertido en oficina improvisada: paredes crema descascaradas, mesa plegable al centro cubierta con mantel, dos sillas plásticas blancas, sacos y racimos de plátanos tapados con una sábana de rayas a la izquierda, abanico de pie apagado a la derecha, cartulina con una gráfica en la pared del fondo, puerta azul al fondo a la derecha, bombillo colgando",
'NOCHE':"la misma calle de barrio al atardecer, cielo naranja y morado, bombillitos encendidos en el colmado verde menta de puerta azul; yipeta blanca A al centro con un canasto de empanadas en el bonete y un megáfono en el techo",
}
# n, seg, escena, lugar, personajes, posición, expresión, acción, cámara, [(quién, texto, interpretación)], sonido, transición, prompt
F=[
(3.5,1,'CALLE','Yeuri Chelo',"Yeuri tirado boca abajo sobre el bonete de la yipeta A; Doña Chelo de pie a la derecha, con un llavero en alto.","Yeuri: ojos desorbitados, boca enorme. Chelo: ceja levantada.","Yeuri abraza el bonete y patalea; un zapato se le sale y vuela.","Arranca en primerísimo plano de la cara de Yeuri y retrocede rápido hasta plano medio.",[('Yeuri',"¡Doña Chelo, no me haga eso, que tengo al inversionista adentro!","Desesperado, voz quebrada en «eso».")],"Golpe de cuerpo contra metal, chirrido de piel sobre pintura, perro ladrando lejos.","Corte seco.","Yeuri abrazado al bonete de la yipeta, pataleando con un zapato en el aire, la señora lo mira con un llavero en la mano, encuadre holandés, luz dorada"),
(3,1,'CALLE','Chelo Yeuri',"Chelo en primer plano a la derecha; Yeuri al fondo, aún en el bonete.","Chelo: burla fría, labios apretados. Yeuri: vergüenza.","Chelo ladea la cabeza y cuenta tres con los dedos.","Plano medio de Chelo, zoom rápido corto en «tres».",[('Chelo',"¿Inversionista? ¡Mi loco, si tú me debes tres empanadas!","Lenta en «inversionista», rápida y filosa después.")],"Tintineo de llaves; «uuuh» de vecinos fuera de cuadro.","Corte seco al cerrar la frase.","Doña Chelo mostrando tres dedos con cara de burla, el joven avergonzado al fondo sobre el vehículo"),
(3.5,1,'CALLE','Yeuri Chelo',"Los mismos lugares del fotograma 1.","Yeuri congelado con la boca abierta, un ojo medio cerrado.","La imagen se congela; solo el zapato sigue girando en el aire. Al final todo corre hacia atrás.","Fija; acercamiento lento a la cara congelada.",[('Narrador',"Ese es Yeuri. Hace una hora… era millonario.","Seco, con pausa de medio segundo antes de «era».")],"Rayón de disco, silencio, y rebobinado de casete.","Barrido de rebobinado hacia la izquierda.","Escena congelada, cara ridícula del joven a medio grito, zapato blanco flotando en el aire"),

(4.5,2,'CALLE1','Yeuri Pirulo',"Yeuri recostado en la puerta de la yipeta A; Pirulo enfrente, de espaldas, sosteniendo un celular.","Yeuri: labios fruncidos de modelo. Pirulo: lengua afuera, concentrado.","Yeuri cambia tres poses de brazos; se acomoda la cadena. La etiqueta de la manga se balancea.","Travelling lateral de izquierda a derecha, de los zapatos a la cara.",[('Narrador',"Yeuri Encarnación: veintiséis años, cero pesos… y una yipeta alquilada por teléfono.","Presentador de concurso; baja el tono en «cero pesos».")],"Dembow instrumental suave desde el colmado, motor pasando.","Corte al ritmo.","Yeuri posando como millonario junto a la yipeta blanca mientras su primo lo graba con un celular"),
(5.5,2,'CALLE1','Yeuri',"Yeuri centrado, mirando a cámara como si fuera el celular.","Sonrisa enorme, cejas subiendo y bajando.","Camina hacia cámara, abre los brazos; al decir «tampoco» se le cae la cadena de un lado y la endereza.","Cámara en mano, retrocede con él.",[('Yeuri',"¡Klk, mi gente! Aquí, saliendo de una reunión con Dubái. El dinero no duerme… ¡y yo tampoco!","Presumido, voz de anuncio; remata bajito y serio.")],"Clic de grabación; cadena hueca, suena a lata.","Corte seco.","Yeuri hablando directo a cámara con los brazos abiertos y sonrisa presumida, vista desde el celular"),
(3.5,2,'CALLE1','Pirulo Yeuri',"Pirulo en primer plano bajando el celular; Yeuri desenfocado detrás.","Pirulo: inocente y sincero.","Pirulo baja el celular despacio y se rasca la gorra.","Plano medio fijo.",[('Pirulo',"Primo, tú no duermes porque te quitaron la luz.","Sin malicia, como dato útil.")],"El dembow se corta de golpe; un grillo.","Corte.","Pirulo bajando el celular con cara inocente, su primo paralizado detrás"),
(2.5,2,'CALLE1','Yeuri Pirulo',"Yeuri entra desde el fondo y le tapa el celular a Pirulo.","Yeuri: pánico. Pirulo: confundido.","Yeuri salta y tapa la lente con toda la mano; manotean.","Temblor de cámara y zoom brusco.",[('Yeuri',"¡Corta, corta! ¡Que eso sale!","Susurro gritado.")],"Manotazo, celular rozando tela.","Negro por la mano sobre la lente.","Yeuri lanzándose a tapar la cámara con la mano abierta, cara de pánico, dedos en gran angular"),
(4,2,'CALLE1','Yeuri Pirulo',"Los dos pegados mirando el celular, que les ilumina la cara desde abajo.","Ojos como platos; en los de Yeuri brillan monedas.","Suben la cabeza a la vez, se miran y saltan abrazados.","Contrapicado desde el celular; gira un cuarto de vuelta.",[('Narrador',"Hasta que le escribió un pez gordo: Mister Franklin, de Nueva York.","Suspenso exagerado, saborea «pez gordo».")],"Notificación, caja registradora, burbujas de agua en «pez gordo».","Barrido vertical hacia la puerta azul.","Los dos primos asombrados mirando un celular que les ilumina la cara, contrapicado"),

(4,3,'OFI','Yeuri Pirulo',"Pirulo a la izquierda tapando sacos; Yeuri al fondo pegando la cartulina.","Prisa y sudor.","Animación acelerada: sábana, mantel, cartulina. Yeuri la pega al revés sin notarlo: la línea baja.","Plano general fijo, acción a doble velocidad.",[('Narrador',"En diez minutos montaron una oficina… en el cuarto de atrás del colmado.","Orgulloso; se desinfla en la segunda mitad.")],"Xilófono rápido, cinta adhesiva, racimo que cae.","La puerta azul se abre: corte.","Los dos primos montando a toda prisa una oficina falsa, uno tapa plátanos con una sábana, el otro pega una gráfica"),
(4.5,3,'OFI','Franklin Yeuri Pirulo',"Franklin en la puerta; Yeuri detrás de la mesa; Pirulo firme junto al abanico.","Franklin: mentón arriba. Yeuri: sonrisa tiesa.","Franklin entra a contraluz, choca la cabeza con el bombillo y disimula.","Inclinación de zapatos a cara, cámara lenta hasta el golpe.",[('Franklin',"Good afternoon. Time is money, papá. ¿Dónde está el ascensor?","Acento inglés de mentira; «papá» le sale dominicano.")],"Acorde de villano, «clinc» del bombillo.","Corte.","Mister Franklin entrando a contraluz por la puerta azul con su maletín, el bombillo le golpea la frente"),
(3.5,3,'OFI','Yeuri',"Yeuri detrás de la mesa, manos apoyadas.","Seguro por fuera; una gota de sudor.","Mira arriba, abajo, y abre los brazos. La mesa cojea.","Plano medio, acercamiento lento.",[('Yeuri',"En mantenimiento. Este edificio tiene… un solo piso, pero de lujo.","Improvisa en la pausa; remata triunfal.")],"Crujido de mesa, gotera.","Corte.","Yeuri detrás de una mesa plegable fingiendo ser empresario, gota de sudor en la frente"),
(5,3,'OFI','Franklin Yeuri',"Franklin a la izquierda señalando la cartulina; Yeuri a la derecha.","Franklin: sospecha. Yeuri: ofendido.","Franklin se baja los lentes. Yeuri gira la cartulina de un tirón: ahora la línea sube.","Paneo de Franklin a la gráfica y a Yeuri.",[('Franklin',"¿Y esa gráfica por qué va para abajo?","Curioso."),('Yeuri',"Es que… usted la está mirando pobre.","Con lástima, como un maestro.")],"Papel despegándose, «ding».","Corte.","Yeuri volteando una cartulina con una gráfica mientras Franklin mira por encima de sus lentes oscuros"),
(4,3,'OFI','Pirulo Yeuri Franklin',"Pirulo entra entre los dos con un vasito plástico; Yeuri a la derecha, Franklin sentado a la izquierda.","Pirulo: solemne. Yeuri: ojos asesinos.","Pirulo hace reverencia, entrega el café y deja la palma abierta esperando el pago.","Plano de tres; zoom rápido a la palma.",[('Pirulo',"Señor presidente, su café. Son veinticinco pesos.","Mayordomo elegante."),('Yeuri',"¡Pirulo!","Entre dientes, sin mover la sonrisa.")],"Violín fino que desafina.","Corte por acción.","Pirulo haciendo reverencia con un vasito plástico de café y la palma abierta para cobrar"),
(4,3,'OFI','Franklin',"Franklin sentado a la izquierda de la mesa, muñeca izquierda en primer plano.","Nervioso; se pasa un pañuelo.","Se estira la manga para tapar una mancha verde bajo el reloj. Una aguja se cae.","Primer plano de la muñeca; sube a sus ojos.",[('Narrador',"Raro: el reloj de oro le estaba pintando la muñeca de verde.","Chisme en voz baja.")],"Tic-tac que se atasca; resorte.","Corte.","Primer plano de un reloj dorado falso dejando mancha verde en la muñeca de Franklin, que suda"),

(4.5,4,'OFI','Franklin Yeuri',"Los dos sentados frente a frente, maletín sobre la mesa.","Franklin: poderoso, luego humilde.","Golpea el maletín, se inclina y baja la voz.","Plano sobre el hombro de Yeuri, acercamiento.",[('Franklin',"Mi fondo pone cinco millones. Pero primero… présteme quinientos para el parqueo.","Grande al principio; casi un susurro al final.")],"Redoble que muere en un «pof».","Corte.","Franklin inclinado sobre un maletín marrón hablando en secreto, visto por encima del hombro de Yeuri"),
(3.5,4,'OFI','Yeuri Franklin',"Mismo eje; contraplano hacia Yeuri.","Yeuri: traga saliva. Franklin: avergonzado.","Yeuri se atraganta con el café.","Plano y contraplano rápido.",[('Yeuri',"¿Quinientos mil?","Se le va un gallo."),('Franklin',"No, no. Quinientos pesos.","Bajito, mirando al piso.")],"Escupida de café; silencio de medio segundo.","Corte.","Yeuri atragantándose con un café, Franklin al frente mirando al piso avergonzado"),
(5,4,'OFI','Yeuri Franklin',"Yeuri se pone de pie; Franklin sigue sentado.","Yeuri: alivio falso, sonrisa nerviosa.","Carcajada forzada, se da palmadas en los bolsillos y los saca vacíos sin querer; vuela una polilla.","Acercamiento lento a los bolsillos.",[('Yeuri',"¡Qué casualidad! Yo le iba a pedir quinientos… para la gasolina del jet.","Risa falsa; acelera en «gasolina del jet».")],"Aleteo de polilla.","Corte a plano general.","Yeuri de pie con los bolsillos vacíos hacia afuera, risa nerviosa, una polilla volando"),
(3,4,'OFI','Yeuri Franklin Pirulo',"Los dos rivales de perfil, nariz con nariz sobre la mesa; Pirulo al centro, detrás, comiendo empanada.","Rivales: sospecha mutua. Pirulo: curiosidad genuina.","Silencio de un segundo. Pirulo mastica y pregunta.","Plano general simétrico, fijo.",[('Pirulo',"Primo… ¿el jet usa regular?","Con la boca llena.")],"Silencio, solo masticación.","La puerta se abre de golpe: corte.","Dos falsos millonarios cara a cara de perfil, composición simétrica, Pirulo en medio comiendo una empanada"),
(4.5,4,'OFI','Chelo Yeuri Franklin Pirulo',"Chelo en la puerta azul con un canasto en el brazo; los tres giran hacia ella.","Chelo: autoridad total. Los tres: niños regañados.","Patea la puerta; la sábana se cae y quedan a la vista los plátanos.","Zoom rápido a Chelo, contrapicado.",[('Chelo',"¿Quién parqueó dos yipetas blancas en la puerta de mi colmado?","Trueno; cada palabra pesa.")],"Portazo, güira en seco, plátanos rodando.","Corte.","Doña Chelo imponente en la puerta azul con un canasto de empanadas, tres hombres asustados, sábana cayendo y plátanos a la vista"),
(3.5,4,'OFI','Yeuri Franklin',"Los dos hombro con hombro frente a la mesa.","Orgullo simultáneo que se vuelve confusión.","Levantan la mano a la vez, se miran despacio y bajan la mano.","Plano medio de dos, fijo.",[('Yeuri y Franklin',"¡La mía! … ¿La mía?","Al unísono: primero orgullosos, luego se miran.")],"Doble «ding» y tuba descendente.","Corte a la calle.","Yeuri y Franklin con la mano levantada mirándose confundidos hombro con hombro"),
(6,4,'CALLE','Chelo Yeuri',"Chelo sale por la puerta azul entre las dos yipetas; Yeuri corre detrás. Franklin se queda adentro.","Chelo: calma peligrosa. Yeuri: se le cae la quijada.","Chelo aprieta un control: A y B prenden luces a la vez. Aprieta otra vez: las dos responden. Yeuri se lanza hacia el bonete.","Plano general frontal simétrico; acercamiento al control y vuelta atrás.",[('Chelo',"Qué raro… Porque las dos abren con mi llave.","Dulce, casi cantando. Espera los pitidos antes de hablar.")],"«Pi-pi» doble, dos veces; silencio; trompeta triste.","El salto de Yeuri conecta con la pose del fotograma 1.","Doña Chelo al centro con un control en la mano, dos yipetas blancas idénticas encendiendo las luces a la vez, simetría"),

(4,5,'CALLE','Yeuri Chelo Pirulo',"Igual que en el fotograma 2, visto desde atrás; Pirulo sentado en la silla roja.","Yeuri: derrotado. Pirulo: disfrutando.","El zapato del inicio por fin cae, sobre la cabeza de Yeuri.","Giro de 180° alrededor de la yipeta A.",[('Narrador',"Y aquí fue donde ustedes llegaron.","Cómplice, con sonrisa.")],"Silbido de caída y golpe de zapato.","Corte.","Yeuri sobre el bonete visto desde el otro lado, un zapato blanco le cae en la cabeza, Doña Chelo con mano en la cintura"),
(4,5,'CALLE','Franklin Yeuri Chelo',"Franklin asomado a la puerta azul; los demás en sus lugares.","Franklin: rendido, lentes torcidos.","Suelta el maletín, que se abre: solo trae una toalla y un pan. Se quita el bigote postizo.","Paneo rápido a la puerta; zoom al maletín.",[('Franklin',"¡Qué inversionista, mi loco! ¡Si yo vivo en Haina!","Sin acento inglés, voz de barrio.")],"Maletín al piso, bigote que se despega.","Corte.","Franklin en la puerta azul con lentes torcidos quitándose un bigote postizo, maletín abierto con una toalla y un pan"),
(7,5,'CALLE','Chelo Yeuri Franklin',"Chelo al centro; Yeuri y Franklin, uno a cada lado, encogiéndose.","Chelo: reina. Ellos: cada vez más pequeños.","Abre una libreta y señala: yipeta A, yipeta B, puerta, edificio. Ellos se encogen con cada señal.","Contrapicado que sube; un golpe de zoom por cada cosa señalada.",[('Chelo',"La yipeta tuya es mía. La tuya también. La oficina es mi cuarto de los plátanos. Y el edificio… también es mío.","Lista de compras; pausa larga antes de «también es mío».")],"Un golpe de tambora por cada frase.","Corte.","Doña Chelo gigante en contrapicado con una libreta señalando sus propiedades, dos hombres encogidos a sus lados"),
(5,5,'CALLE','Yeuri Chelo Franklin',"Yeuri de rodillas a la izquierda; Chelo al centro; Franklin a la derecha.","Yeuri: ojos de cachorro. Chelo: sonrisa que da miedo.","Yeuri le ofrece la cartulina arrugada. Chelo la dobla, la guarda y saca dos delantales amarillos.","Plano medio; zoom lento a la sonrisa.",[('Yeuri',"Doña… ¿y usted no quiere invertir?","Última esperanza, finito."),('Chelo',"Yo sí. En ustedes dos.","Suave y siniestra.")],"Campanita; delantales que se sacuden como látigo.","Un delantal cubre la pantalla.","Yeuri de rodillas ofreciendo una cartulina, Doña Chelo sonriendo con dos delantales amarillos en la mano"),

(5.5,6,'NOCHE','Yeuri Franklin',"Yeuri asomado por el techo con el megáfono; Franklin empuja la yipeta por detrás. Ambos con delantal amarillo sobre su ropa.","Yeuri: presumido otra vez. Franklin: agotado.","Yeuri saluda como famoso; la yipeta avanza despacio porque Franklin la empuja.","Travelling lateral acompañando la yipeta.",[('Yeuri',"¡Empanada internacional! ¡De pollo, de queso… y de Dubái!","La misma voz de anuncio del fotograma 5, por megáfono.")],"Acople de megáfono, vecinos riendo, aceite friendo.","Corte.","Yeuri con delantal vendiendo empanadas con megáfono desde el techo de la yipeta, Franklin empujándola por detrás"),
(3.5,6,'NOCHE','Pirulo',"Pirulo en el asiento trasero, ventana abajo, con los lentes de Franklin puestos.","Satisfacción absoluta.","Muerde una empanada, cuenta billetes y golpea la puerta por fuera.","Plano medio por la ventana, movimiento con el vehículo.",[('Pirulo',"Más duro, señor presidente, que eso no llega a Nueva York.","Jefe relajado, boca llena.")],"Mordida crujiente, billetes, dos palmadas en la puerta.","Corte.","Pirulo relajado en el asiento trasero con lentes oscuros, comiendo empanada y contando billetes"),
(6,6,'NOCHE','Chelo',"Chelo sentada en la silla roja frente al colmado, libreta en las piernas; la yipeta se aleja al fondo.","Paz total; guiño final.","Anota, moja el lápiz en la lengua, cierra la libreta y guiña a cámara. Se apaga el bombillo.","Acercamiento lento a la libreta y subida a su cara.",[('Narrador',"Porque el rico de mentira lo publica… y el rico de verdad te lo apunta en la libreta.","Moraleja con cariño; pausa larga en los puntos suspensivos.")],"Lápiz sobre papel, libreta que cierra, clic del bombillo, último acorde de bachata.","Fundido a negro de 12 cuadros.","Doña Chelo sentada frente al colmado al anochecer cerrando una libreta y guiñando un ojo, la yipeta alejándose al fondo"),
]
ESC={1:('Gancho',0,10),2:('Presentación',10,30),3:('El engaño',30,55),4:('Las complicaciones',55,85),5:('El giro',85,105),6:('Remate',105,120)}
NOM={'Yeuri':'Yeuri','Pirulo':'Pirulo','Franklin':'Mister Franklin','Chelo':'Doña Chelo','Narrador':'Narrador'}
nom=lambda q:NOM.get(q,q)
def n(x): return f"{x:g}".replace('.',',')
t=0; T=[]
for f in F: T.append((t,t+f[0])); t+=f[0]
assert t==120,t
for e,(_,a,b) in ESC.items():
    ix=[i for i,f in enumerate(F) if f[1]==e]; assert (T[ix[0]][0],T[ix[-1]][1])==(a,b),(e,T[ix[0]],T[ix[-1]])
def look(p,k):
    """bloque fijo con los cambios que exige la historia en el fotograma k"""
    b=P[p]
    def sw(a,c):
        nonlocal b; assert a in b,(p,a); b=b.replace(a,c)
    if p=='Yeuri':
        if k in (1,2,3,22,23,24,25): sw('zapatos blancos puntiagudos','un solo zapato blanco puntiagudo en el pie izquierdo y media gris en el derecho')
        if k==26: b+=', delantal amarillo encima del saco'
    if p=='Franklin':
        if k==23: sw('bigote grueso','bigote grueso postizo a medio despegar')
        if k>23: sw('bigote grueso','sin bigote')
        if k in (24,25,26): sw(', maletín marrón','')
        if k==26: b+=', delantal amarillo encima del traje'
    if p=='Pirulo' and k==27: b+=', lentes oscuros puestos'
    return b
tot=0
for i,f in enumerate(F):
    w=sum(len(re.findall(r"\w+",d[1])) for d in f[8]); tot+=w; r=w/f[0]
    if r>3.35: print('RÁPIDO',i+1,w,f[0],round(r,2))
    for p in f[3].split(): assert p in P
print('palabras',tot,'ritmo',round(tot/120,2),'fotogramas',len(F))
o=[]; A=o.append
A("""# CUENTOS DE ESTAFADORES · Episodio 1

## 1. Título

**«El millonario por teléfono»**

## 2. Sinopsis

Yeuri, que no tiene ni para la luz, alquila una yipeta por teléfono para aparentar que es un magnate. Un supuesto inversionista de Nueva York cae en su oficina improvisada… pero también viene a pedir prestado. Los dos falsos ricos están a punto de engañarse mutuamente cuando aparece la única persona con dinero de verdad: la doña de las empanadas.

*Ficción y humor. El episodio no enseña ningún método de engaño: todos los trucos fallan.*

## 3. Ficha de personajes

| | Yeuri Encarnación | Pirulo | Mister Franklin | Doña Chelo |
|---|---|---|---|---|
| **Edad** | 26 | 22 | 45 | 63 |
| **Rol** | Protagonista, falso magnate | Primo y «jefe de seguridad» | Falso inversionista; se llama Franklin Pichardo | Dueña del colmado… y de todo lo demás |
| **Personalidad** | Presumido, rápido inventando, miedoso | Noble, hambriento, incapaz de mentir | Solemne, frágil cuando lo descubren | Tranquila, observadora, temible |
| **Quiere** | Que lo crean rico | Comer | Quinientos pesos | Que le paguen |
| **Contradicción** | Habla de millones y debe tres empanadas | Parece distraído y es el único que dice la verdad | Dice venir de Nueva York y vive en Haina | Parece la más humilde y es la más rica |
| **Habla** | Voz de anuncio; se acelera al mentir | Lento, literal, con la boca llena | Inglés de mentira que se le cae | Frases cortas; baja la voz cuando amenaza |
| **Gesto** | Se endereza la cadena | Se rasca la gorra | Se estira la manga del reloj | Moja el lápiz en la lengua |

**Narrador:** no aparece. Dominicano, 40 años, irónico, como quien cuenta un chisme en la galería.

## 4. Diseño visual

Lámina: `personajes.png`. Estos bloques son fijos y van **literales** en cada prompt, salvo los cambios indicados abajo, que ya vienen aplicados:
""")
for k,v in P.items(): A(f"- **{nom(k)}:** {v}.")
A("""
**Únicos cambios permitidos, justificados por la historia:** Yeuri pierde el zapato derecho en los fotogramas 1–3 y 22–25; Franklin se quita el bigote postizo en el 23 y sigue sin él, y deja el maletín en el suelo; Yeuri y Franklin llevan delantal amarillo sobre su ropa en el 26; Pirulo usa los lentes de Franklin en el 27.

**Paleta:** fucsia (Yeuri), amarillo y verde (Pirulo), blanco y turquesa (Franklin), azul y morado (Chelo), verde menta (colmado).

**Estilo base de todos los prompts:** """+EST+"\n\n## 5. Guion completo del narrador\n")
A("| Tiempo | Texto | Interpretación |\n|---|---|---|")
for i,f in enumerate(F):
    for q,x,d in f[8]:
        if q=='Narrador': A(f"| {n(T[i][0])}–{n(T[i][1])} s | {x} | {d} |")
A("\n## 6. Diálogos completos\n\nEn orden, incluido el narrador.\n")
le=0
for i,f in enumerate(F):
    if f[1]!=le: le=f[1]; A(f"\n**Escena {le} — {ESC[le][0]}**\n")
    for q,x,d in f[8]: A(f"- **{nom(q).upper()}** *({d.rstrip('.')})*: {x}")
A("\n## 7. Escenas con tiempos\n\n| Escena | Tiempo | Fotogramas | Lugar | Qué ocurre |\n|---|---|---|---|---|")
Q={1:"Yeuri abraza una yipeta mientras Doña Chelo lo desenmascara. Se congela y rebobina.",2:"Una hora antes: Yeuri presume en redes y un «pez gordo» le escribe.",3:"Montan una oficina falsa y reciben a Mister Franklin.",4:"Los dos se piden prestado. Llega Chelo: las dos yipetas abren con su llave.",5:"Franklin confiesa y Chelo resulta ser dueña de todo. Decide «invertir» en ellos.",6:"Los falsos ricos venden empanadas y Chelo lo apunta en la libreta."}
G={1:'Calle del colmado, 4 p. m.',2:'Calle del colmado, 3 p. m.',3:'Cuarto trasero',4:'Cuarto trasero y calle',5:'Calle del colmado',6:'Calle, atardecer'}
for e,(m,a,b) in ESC.items():
    ix=[i+1 for i,f in enumerate(F) if f[1]==e]; A(f"| {e}. {m} | {a}–{b} s | {ix[0]}–{ix[-1]} | {G[e]} | {Q[e]} |")
A("\n## 8. Fotogramas y prompts\n\n**Escenarios fijos**\n")
LN={'CALLE1':'Calle A (3 p. m., una yipeta)','CALLE':'Calle B (4 p. m., dos yipetas)','OFI':'Oficina','NOCHE':'Calle C (atardecer)'}
for k in LN: A(f"- **{LN[k]}:** {L[k]}.")
le=0
for i,f in enumerate(F):
    s,e,l,ps,pos,ex,ac,cam,dia,so,tr,pr=f; ps=ps.split(); a,b=T[i]
    if e!=le: le=e; A(f"\n### Escena {e} — {ESC[e][0]} ({ESC[e][1]}–{ESC[e][2]} s)")
    A(f"\n#### Fotograma {i+1} · {n(a)}–{n(b)} s · {n(s)} s ({int(s*24)} cuadros)\n")
    na=[d for d in dia if d[0]=='Narrador']; di=[d for d in dia if d[0]!='Narrador']
    A(f"- **Personajes:** {', '.join(map(nom,ps))}\n- **Escenario:** {LN[l]}\n- **Posición:** {pos}\n- **Expresión:** {ex}\n- **Acción:** {ac}\n- **Cámara:** {cam}")
    A("- **Diálogo:** "+(' / '.join(f"{nom(q).upper()}: «{x}»" for q,x,_ in di) or "ninguno")); A("- **Narración:** "+(' '.join(f"«{x}»" for _,x,_ in na) or "ninguna"))
    A(f"- **Sonido:** {so}\n- **Transición:** {tr}\n\n```text\n{pr}. Personajes: {'; '.join(look(p,i+1) for p in ps)}. Escenario: {L[l]}. {EST}\n```")
A("""
## 9. Indicaciones de animación

- **24 FPS.** Personajes animados «a doses» (12 dibujos por segundo); cámara, vehículos y golpes de humor «a unos».
- **Nada queda quieto:** respiración continua, parpadeo cada 2–4 s, pelo y tela con retardo de 2–3 cuadros. Única excepción: el congelado del fotograma 3.
- **Actuación:** anticipación de 3–4 cuadros antes de cada gesto grande y rebote al terminar.
- **Quien escucha también actúa:** cada réplica lleva la reacción del otro personaje.
- **Boca:** 8 posiciones (cerrada M/B/P, A, E/I, O, U, F/V, L/D/N, reposo). La boca se adelanta 1–2 cuadros al sonido.
- **Continuidad en la calle:** yipeta A siempre a la izquierda y B a la derecha; mesa de dominó y sillas rojas a la derecha.
- **Continuidad en la oficina:** Franklin a la izquierda y Yeuri a la derecha desde el fotograma 12; no se cruza el eje.
- **Gráfica:** baja del 9 al 12; sube después de que Yeuri la voltea; arrugada en el 25.
- **Sábana:** cubre los plátanos del 9 al 18 y se cae en el 19.
- **Chiste del zapato:** vuela en el 1, flota en el 3 y cae en el 22. Debe ser el mismo zapato y la misma dirección de giro.

## 10. Dirección de voces y efectos

| Voz | Timbre | Ritmo | Clave |
|---|---|---|---|
| Narrador | Medio-grave, sonriente | Pausado | Nunca se ríe de su propio chiste |
| Yeuri | Juvenil, brillante | Rápido | Cuanto más miente, más seguro suena |
| Pirulo | Agudo y redondo | Lento | Todo lo dice en serio |
| Mister Franklin | Grave, inflado | Solemne; barrio puro desde el 23 | La caída del acento es el chiste |
| Doña Chelo | Contralto, rasposa | Corto y pesado | Nunca grita, salvo en el 19 |

- Grabar cada personaje por separado, en seco y sin música, con dos tomas por línea.
- **Pausas obligatorias:** 0,5 s antes de «era millonario» (3); 0,5 s tras «¿Quinientos mil?» (16); 1 s de silencio antes de «¿el jet usa regular?» (18); 0,7 s antes de «también es mío» (24).
- Los efectos de cada fotograma están en la sección 8. Deben caer en el cuadro exacto de la acción y nunca sobre una palabra.

## 11. Música y ambiente

Toda la música es instrumental y original.

| Tiempo | Música | Ambiente |
|---|---|---|
| 0–10 s | Percusión tensa; corte total en el rayón de disco | Calle, perro, vecinos |
| 10–30 s | Dembow ligero, 112 ppm; se corta en el fotograma 6 | Colmado, motores |
| 30–55 s | Pizzicato de «espías» con güira | Cuarto cerrado, gotera |
| 55–75,5 s | El pizzicato se adelgaza hasta el silencio | Bombillo zumbando |
| 75,5–85 s | Tuba y trompeta triste | Calle |
| 85–105 s | Tambora por golpes, luego cuerda suave | Vecinos murmurando |
| 105–120 s | Merengue típico; termina en acorde de bachata | Noche, grillos, fritura |

**Mezcla:** voces a −14 LUFS integrados, música 16–18 dB por debajo cuando alguien habla, efectos 6–10 dB por debajo, pico máximo −1 dBTP.

## 12. Edición y exportación

1. Montar primero todas las voces según la sección 8 y ajustar la imagen a ellas.
2. Animatic con los 28 fotogramas; aprobar el ritmo antes de animar.
3. Animar por escena, no por fotograma suelto, para conservar la continuidad.
4. Respetar cortes y transiciones indicados; no añadir fundidos.
5. Mantener caras y acción dentro del 80 % central: las apps tapan la parte baja y el borde derecho.
6. Subtítulos opcionales, en capa aparte, para no meter texto en la ilustración.
7. **Exportar:** MP4, H.264 High, 1080 × 1920, 24 FPS constantes, 16–20 Mbps, BT.709, AAC 48 kHz estéreo a 320 kbps, 120 s (2.880 cuadros).
8. **Revisión final:** mismo vestuario en todo el episodio, labios sincronizados, voces claras en el altavoz del celular y ninguna marca de agua.
""")
open('episodio-01.md','w').write('\n'.join(o)); print(len('\n'.join(o)))
