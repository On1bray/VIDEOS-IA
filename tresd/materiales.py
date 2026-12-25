import bpy
import numpy as np


def lineal(h):
    h = h.lstrip('#')
    return np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4)])


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


_cache = {}


def material(nombre, color='#888888', rugosidad=.5, sub_superficie=0, metalico=0, transmision=0,
             atributo_color=0, relieve=0, escala_relieve=60, capa=0, emision=0, brillo_tela=0,
             estirar_relieve=None, ior=1.45, color_alterno=None, alfa=1, cache=True):
    if cache and nombre in _cache:
        return _cache[nombre]
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nodos, enlaces = m.node_tree.nodes, m.node_tree.links
    bsdf = next(x for x in nodos if x.type == 'BSDF_PRINCIPLED')
    s = bsdf.inputs
    c = (*lineal(color), 1)
    s['Base Color'].default_value = c
    s['Roughness'].default_value = rugosidad
    s['Metallic'].default_value = metalico
    s['Transmission Weight'].default_value = transmision
    s['IOR'].default_value = ior
    s['Coat Weight'].default_value = capa
    s['Coat Roughness'].default_value = .12
    s['Sheen Weight'].default_value = brillo_tela
    s['Alpha'].default_value = alfa
    if sub_superficie:
        s['Subsurface Weight'].default_value = sub_superficie
        s['Subsurface Scale'].default_value = .02
        s['Subsurface Radius'].default_value = (1, .35, .2)
    if emision:
        s['Emission Color'].default_value = c
        s['Emission Strength'].default_value = emision
    if atributo_color:
        nodo = nodos.new('ShaderNodeVertexColor')
        nodo.layer_name = 'Col'
        enlaces.new(nodo.outputs[0], s['Base Color'])
    if relieve or color_alterno:
        coord = nodos.new('ShaderNodeTexCoord')
        mapa = nodos.new('ShaderNodeMapping')
        enlaces.new(coord.outputs['Object'], mapa.inputs[0])
        if estirar_relieve:
            mapa.inputs['Scale'].default_value = estirar_relieve
        ruido = nodos.new('ShaderNodeTexNoise')
        ruido.inputs['Scale'].default_value = escala_relieve
        ruido.inputs['Detail'].default_value = 3
        enlaces.new(mapa.outputs[0], ruido.inputs['Vector'])
        if relieve:
            bump = nodos.new('ShaderNodeBump')
            bump.inputs['Strength'].default_value = relieve
            bump.inputs['Distance'].default_value = .006
            enlaces.new(ruido.outputs[0], bump.inputs['Height'])
            enlaces.new(bump.outputs[0], s['Normal'])
        if color_alterno:
            rampa = nodos.new('ShaderNodeValToRGB')
            rampa.color_ramp.elements[0].position = .32
            rampa.color_ramp.elements[1].position = .68
            rampa.color_ramp.elements[0].color = c
            rampa.color_ramp.elements[1].color = (*lineal(color_alterno), 1)
            enlaces.new(ruido.outputs[0], rampa.inputs[0])
            enlaces.new(rampa.outputs[0], s['Base Color'])
    if cache:
        _cache[nombre] = m
    return m


def paleta(config=None):
    cfg = {
        'piel': '#a8683f', 'piel_clara': '#d9a182', 'pelo': '#2a1710', 'ropa': '#1560dc',
        'ropa_oscura': '#08080b', 'blanco': '#f4f1ec', 'negro': '#050505', 'iris': '#3a1d0e',
        'diente': '#fbf6ea', 'lengua': '#c4525a', 'gorra': '#15128a', 'lente': '#1c4f86',
        'marco': '#0b0c12', 'calzado': '#101318', 'suela': '#eceaf0', 'silla': '#54555c',
        'asiento': '#3a3a40', 'vidrio': '#1f8f3c', 'etiqueta': '#eef2f4', 'rojo': '#d1303a',
        'oro': '#e8c36a', 'plata': '#dfe3ea', 'pared': '#d9a23f', 'pared_clara': '#f3dcc0',
        'piso': '#b9b6b2', 'piso_alterno': '#9b9896', 'madera': '#a8661f',
        'madera_alterna': '#d08f3a', 'hierro': '#15151a', 'marmol': '#e9e9ee',
        'marmol_alterno': '#cdd2dd', 'acento': '#1fb7a8', 'papel': '#fafafa',
    }
    if config:
        cfg.update(config)
    m = {}
    m['piel'] = material('piel', atributo_color=1, rugosidad=.5, sub_superficie=.08, relieve=.12, escala_relieve=260)
    m['piel_clara'] = material('piel_clara', atributo_color=1, rugosidad=.45, sub_superficie=.18, relieve=.10, escala_relieve=260, capa=.06)
    m['piel_solida'] = material('piel_solida', cfg['piel'], rugosidad=.45, sub_superficie=.10, relieve=.12, escala_relieve=230, capa=.08)
    m['piel_clara_solida'] = material('piel_clara_solida', cfg['piel_clara'], rugosidad=.48, sub_superficie=.16, relieve=.10, escala_relieve=230)
    m['pelo'] = material('pelo', cfg['pelo'], rugosidad=.55, relieve=.9, escala_relieve=170, brillo_tela=.28, estirar_relieve=(1, 1, .3))
    m['blanco'] = material('blanco', cfg['blanco'], rugosidad=.12, capa=.8, sub_superficie=.05)
    m['iris'] = material('iris', cfg['iris'], rugosidad=.1, capa=1)
    m['negro'] = material('negro', cfg['negro'], rugosidad=.08, capa=1)
    m['diente'] = material('diente', cfg['diente'], rugosidad=.2, capa=.5)
    m['lengua'] = material('lengua', cfg['lengua'], rugosidad=.35, sub_superficie=.2)
    m['gorra'] = material('gorra', cfg['gorra'], rugosidad=.85, relieve=.35, escala_relieve=520, brillo_tela=.08)
    m['bordado'] = material('bordado', '#f3f3f3', rugosidad=.7, relieve=.4, escala_relieve=400)
    m['lente'] = material('lente', cfg['lente'], rugosidad=.05, metalico=.75, capa=1)
    m['marco'] = material('marco', cfg['marco'], rugosidad=.25, capa=.6)
    m['marco_claro'] = material('marco_claro', '#f4f4f4', rugosidad=.2, capa=.7)
    m['ropa'] = material('ropa', cfg['ropa'], rugosidad=.72, relieve=.3, escala_relieve=420, brillo_tela=.08)
    m['ropa_atributo'] = material('ropa_atributo', atributo_color=1, rugosidad=.92, relieve=.35, escala_relieve=420, brillo_tela=.05)
    m['ropa_oscura'] = material('ropa_oscura', cfg['ropa_oscura'], rugosidad=.92, relieve=.35, escala_relieve=420, brillo_tela=.05)
    m['calzado'] = material('calzado', cfg['calzado'], rugosidad=.55, relieve=.2, escala_relieve=200)
    m['calzado_atributo'] = material('calzado_atributo', atributo_color=1, rugosidad=.5, capa=.1)
    m['suela'] = material('suela', cfg['suela'], rugosidad=.6)
    m['silla'] = material('silla', cfg['silla'], rugosidad=.45, capa=.15)
    m['asiento'] = material('asiento', cfg['asiento'], rugosidad=.8, relieve=.3, escala_relieve=200)
    m['vidrio'] = material('vidrio', cfg['vidrio'], rugosidad=.06, capa=1, transmision=.55, ior=1.45)
    m['etiqueta'] = material('etiqueta', cfg['etiqueta'], rugosidad=.5)
    m['rojo'] = material('rojo', cfg['rojo'], rugosidad=.5)
    m['oro'] = material('oro', cfg['oro'], rugosidad=.22, metalico=1)
    m['plata'] = material('plata', cfg['plata'], rugosidad=.16, metalico=1)
    m['pared'] = material('pared', cfg['pared'], rugosidad=.85, relieve=.12, escala_relieve=30)
    m['pared_clara'] = material('pared_clara', cfg['pared_clara'], rugosidad=.85, relieve=.1, escala_relieve=30)
    m['piso'] = material('piso', cfg['piso'], color_alterno=cfg['piso_alterno'], rugosidad=.55, escala_relieve=2.2, relieve=.05)
    m['madera'] = material('madera', cfg['madera'], color_alterno=cfg['madera_alterna'], rugosidad=.55, escala_relieve=9, estirar_relieve=(3, 3, .22), relieve=.25)
    m['hierro'] = material('hierro', cfg['hierro'], rugosidad=.5)
    m['marmol'] = material('marmol', cfg['marmol'], color_alterno=cfg['marmol_alterno'], rugosidad=.2, escala_relieve=3, capa=.5)
    m['acento'] = material('acento', cfg['acento'], rugosidad=.4, emision=.5)
    m['papel'] = material('papel', cfg['papel'], rugosidad=.8)
    m['pantalla'] = material('pantalla', '#1a0f0c', rugosidad=.12, capa=1)
    return m
