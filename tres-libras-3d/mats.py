from geo import *
def mats():
    M={}; 
    M['pA']=mat('pA',attr=1,ro=.5,sub=.08,bump=.12,bs=260); M['pB']=mat('pB',attr=1,ro=.45,sub=.18,bump=.10,bs=260,coat=.06)
    M['hA']=mat('hA','#6d432c',ro=.45,sub=.10,bump=.12,bs=230,coat=.08); M['hB']=mat('hB','#d9a182',ro=.48,sub=.16,bump=.10,bs=230)
    M['parA']=mat('parA','#744630',ro=.5,sub=.08); M['parB']=mat('parB','#cf967a',ro=.45)
    M['peloA']=mat('peloA','#120c0b',ro=.62,bump=.9,bs=190,sheen=.25,bstretch=(1,1,.45)); M['peloB']=mat('peloB','#2a1710',ro=.5,bump=1,bs=150,sheen=.3,bstretch=(1,1,.16))
    M['blanco']=mat('blanco','#f4f1ec',ro=.12,coat=.8,sub=.05); M['iris']=mat('iris','#3a1d0e',ro=.1,coat=1); M['negro']=mat('negro','#050505',ro=.08,coat=1)
    M['diente']=mat('diente','#fbf6ea',ro=.2,coat=.5); M['lengua']=mat('lengua','#c4525a',ro=.35,sub=.2)
    M['gorA']=mat('gorA','#0b1a8c',ro=.85,bump=.35,bs=520,sheen=.08); M['gorB']=mat('gorB','#15128a',ro=.85,bump=.35,bs=520,sheen=.08); M['bordado']=mat('bordado','#f3f3f3',ro=.7,bump=.4,bs=400)
    M['lente']=mat('lente','#1c4f86',ro=.05,met=.75,coat=1); M['marco']=mat('marco','#0b0c12',ro=.25,coat=.6); M['marcoW']=mat('marcoW','#f4f4f4',ro=.2,coat=.7)
    M['hoodie']=mat('hoodie',attr=1,ro=.92,bump=.35,bs=420,sheen=.05); M['manga']=mat('manga','#08080b',ro=.92,bump=.35,bs=420,sheen=.05)
    M['tank']=mat('tank','#1560dc',ro=.68,bump=.25,bs=600,sheen=.25); M['short']=mat('short','#4fa2ec',ro=.75,bump=.3,bs=300,sheen=.2); M['malla']=mat('malla','#07070a',ro=.7,bump=.2,bs=500,sheen=.15); M['verde']=mat('verde','#27c93f',ro=.7)
    M['media']=mat('media','#f1f1f1',ro=.9,bump=.4,bs=300); M['zapB']=mat('zapB',attr=1,ro=.5,coat=.1); M['zapA']=mat('zapA','#101318',ro=.55,bump=.2,bs=200); M['cord']=mat('cord','#58c3e6',ro=.7); M['cordW']=mat('cordW','#f7e9ff',ro=.7); M['suela']=mat('suela','#eceaf0',ro=.6)
    M['silla']=mat('silla','#54555c',ro=.45,coat=.15); M['asiento']=mat('asiento','#3a3a40',ro=.8,bump=.3,bs=200)
    M['vidrioV']=mat('vidrioV','#1f8f3c',ro=.06,coat=1,trans=.55,ior=1.45); M['etiq']=mat('etiq','#eef2f4',ro=.5); M['rojo']=mat('rojo','#d1303a',ro=.5); M['tapaO']=mat('tapaO','#d8b45a',ro=.3,met=.8)
    M['ron']=mat('ron','#7a1a0c',ro=.08,coat=1,trans=.35); M['oro']=mat('oro','#e8c36a',ro=.22,met=1); M['plata']=mat('plata','#dfe3ea',ro=.16,met=1); M['papel']=mat('papel','#fafafa',ro=.8); M['pen']=mat('pen','#3a2bd0',ro=.25,coat=.8)
    M['pared']=mat('pared','#d9a23f',ro=.85,bump=.12,bs=30); M['pared2']=mat('pared2','#f3dcc0',ro=.85,bump=.1,bs=30); M['piso']=mat('piso','#b9b6b2',mad='#9b9896',ro=.55,bs=2.2,bump=.05); M['madera']=mat('madera','#a8661f',mad='#d08f3a',ro=.55,bs=9,bstretch=(3,3,.22),bump=.25); M['madera2']=mat('madera2','#7d6a4c',mad='#a8946c',ro=.65,bs=9,bstretch=(3,3,.2),bump=.35)
    M['repisa']=mat('repisa','#c98238',mad='#dd9c50',ro=.5,bs=10,bstretch=(.25,3,3)); M['hierro']=mat('hierro','#15151a',ro=.5); M['marmol']=mat('marmol','#e9e9ee',mad='#cdd2dd',ro=.2,bs=3,coat=.5); M['turq']=mat('turq','#1fb7a8',ro=.4,emi=.5)
    M['blancoP']=mat('blancoP','#f2f0ee',ro=.35,coat=.3); M['naranja']=mat('naranja','#f26a1b',ro=.45); M['azulG']=mat('azulG','#1d2bb8',ro=.55,bump=.4,bs=120,coat=.2); M['pelota']=mat('pelota','#efeae0',ro=.6); M['cabl']=mat('cabl','#101014',ro=.5); M['pantalla']=mat('pantalla','#1a0f0c',ro=.12,coat=1)
    M['lima']=mat('lima','#55ff00',ro=.4,coat=.3,emi=.35); M['negM']=mat('negM','#0a0a0c',ro=.6); M['yuca']=mat('yuca','#6b4226',ro=.8,bump=.8,bs=60); M['yucaB']=mat('yucaB','#f5eedd',ro=.6)
    return M
