import bpy,sys,math,time
from mathutils import Vector,Matrix,Euler
a=sys.argv;modo,RX,RY,SA=a[1],int(a[2]),int(a[3]),int(a[4]);us=[float(x) for x in a[5].split(',')];out=a[6]
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.samples=SA;C.use_denoising=True;C.max_bounces=6;C.glossy_bounces=3;C.transmission_bounces=4;C.diffuse_bounces=2;C.caustics_reflective=C.caustics_refractive=False;C.use_adaptive_sampling=True;C.adaptive_threshold=.03
S.render.use_persistent_data=True;S.render.resolution_x=RX;S.render.resolution_y=RY;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG'
def lin(h): 
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in v]+[1]
def mat(n,cor,rug=.4,met=0,em=0,tex=None,trans=0,coat=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree;P=N.nodes.get('Principled BSDF') or next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED')
    P.inputs['Base Color'].default_value=lin(cor);P.inputs['Roughness'].default_value=rug;P.inputs['Metallic'].default_value=met;P.inputs['Transmission Weight'].default_value=trans;P.inputs['Coat Weight'].default_value=coat
    if tex:
        T=N.nodes.new('ShaderNodeTexImage');T.image=bpy.data.images.load('/tmp/cena/'+tex);T.extension='EXTEND';N.links.new(T.outputs['Color'],P.inputs['Base Color']);N.links.new(T.outputs['Color'],P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=em
    return m
def obj(n,me,pai=None):
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.parent=pai;return o
def vazio(n,pai=None): return obj(n,None,pai)
def placa(n,w,h,esp,raio,mfr,mla,pai):
    # retângulo de cantos redondos com espessura; frente recebe a imagem
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';sp=cu.splines.new('POLY');pts=[]
    for cx,cy,a0 in((w/2-raio,h/2-raio,0),(-w/2+raio,h/2-raio,90),(-w/2+raio,-h/2+raio,180),(w/2-raio,-h/2+raio,270)):
        for k in range(9): t=math.radians(a0+k*90/8);pts.append((cx+raio*math.cos(t),cy+raio*math.sin(t)))
    sp.points.add(len(pts)-1)
    for p,(x,y) in zip(sp.points,pts): p.co=(x,y,0,1)
    sp.use_cyclic_u=True;bv=min(esp*.35,.012);cu.extrude=esp/2-bv;cu.bevel_depth=bv;cu.bevel_resolution=3;cu.offset=-bv
    t=bpy.data.objects.new('t',cu);S.collection.objects.link(t);me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(t)
    me.materials.clear();me.materials.append(mla);me.materials.append(mfr);uv=me.uv_layers.new(name='u') if not me.uv_layers else me.uv_layers[0]
    for f in me.polygons:
        f.material_index=1 if f.normal.z>.95 else 0
        for l in f.loop_indices: c=me.vertices[me.loops[l].vertex_index].co;uv.data[l].uv=(c.x/w+.5,c.y/h+.5)
    return obj(n,me,pai)
metal=mat('metal','#8d9bb0',.28,1);escuro=mat('esc','#0b0f16',.35,0,coat=.4);tecla=mat('tec','#10151d',.5);vid=mat('vid','#bcd3f0',.06,0,trans=.0);borda=mat('bor','#dfe8f4',.18,.0,coat=.6);ambar=mat('amb','#fbab18',.25,0,coat=.6)
# ---- computador
W=3.0;H=W*900/1440;note=vazio('note')
b=placa('base',3.24,2.2,.085,.11,metal,metal,note);b.location=(0,-.06,.045)
poc=placa('poco',2.86,1.06,.012,.04,escuro,escuro,note);poc.location=(0,.34,.087)
import bmesh
for r in range(6):
    n=14 if r<5 else 0;x=-1.39
    ls=[1]*14 if r<5 else [1,1,1,1,5.1,1,1,1,1,1]
    tot=sum(ls);u=2.78/tot
    for L in ls:
        k=placa('k',u*L-.022,.145,.03,.02,tecla,tecla,note);k.location=(x+u*L/2,.34+.43-r*.172,.1);x+=u*L
t=placa('pad',1.15,.66,.006,.05,metal,metal,note);t.location=(0,-.62,.0895)
dob=vazio('dob',note);dob.location=(0,1.0,.1);dob.rotation_euler=(math.radians(90-14),0,0)
tp=placa('tampa',3.24,H+.24,.05,.11,escuro,metal,dob);tp.location=(0,(H+.24)/2,-.03)
tl=vazio('tl',dob);tl.location=(0,(H+.24)/2,0)
guia=mat('guia','#0c1a30',.3,0,em=1,tex='guia.png');final=mat('fin','#ffffff',.3,0,em=.95,tex='tela.png')
tg=placa('tg',W,H,.006,.03,guia,escuro,tl);tg.location.z=0
# ---- peças
def P(n,x,y,w,h,esp=.045,raio=.03):
    k=W/1440;o=placa(n,w*k,h*k,esp,raio,mat('m'+n,'#ffffff',.42,0,em=.66,tex=n+'.png',coat=.12),ambar if n=='bot' else borda,tl)
    o['cx'],o['cy']=(x+w/2-720)*k,(450-y-h/2)*k;return o
#            peça                         sai: dx  dy  dz  rot(x,y,z)  início fim   z final
pecas=[(P('foto',640,92,800,808),            (.42,.10,1.00),(0,0,0),.0,.42,.004),
       (P('nav',0,0,1440,92),                (.0,.42,1.55),(0,0,0),.07,.50,.008),
       (P('tit',0,112,620,360),              (-.25,.16,1.75),(0,0,0),.15,.58,.008),
       (P('txt',0,490,620,130),              (-.25,-.04,1.45),(0,0,0),.23,.65,.008),
       (P('bot',64,660,300,80,.07,.025),     (-.1,-.16,2.15),(0,0,0),.32,.75,.02),
       (P('card',860,540,520,290,.05,.04),   (.24,-.05,2.3),(0,0,0),.42,.86,.03)]
# fundo liso atrás das peças de texto, aparece quando elas encaixam
fx=placa('fx',W*640/1440,W*808/1440,.004,.01,mat('mf','#f4f6f8',.3,0,em=0),escuro,tl);fx.location=((320-720)*W/1440,(450-496)*W/1440,.004)
m=fx.data.materials[1].node_tree.nodes;pr=next(x for x in m if x.type=='BSDF_PRINCIPLED');pr.inputs['Emission Color'].default_value=lin('#f4f6f8');pr.inputs['Emission Strength'].default_value=.62
# ---- celular
cel=vazio('cel');cw=.66;ch=cw*844/390
placa('cc',cw+.05,ch+.05,.07,.1,escuro,metal,cel);c2=placa('cs',cw,ch,.006,.08,mat('mcel','#ffffff',.25,0,em=.7,tex='cel.png',coat=.5),escuro,cel);c2.location.z=.036
# ---- chão, mundo e luzes
bpy.ops.mesh.primitive_plane_add(size=60);ch_=bpy.context.object;mc=mat('chao','#060f20',.34,0);ch_.data.materials.append(mc)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=lin('#07142a');bg.inputs[1].default_value=1

N=mc.node_tree;P0=next(x for x in N.nodes if x.type=='BSDF_PRINCIPLED');O=next(x for x in N.nodes if x.type=='OUTPUT_MATERIAL');CD=N.nodes.new('ShaderNodeCameraData');MR=N.nodes.new('ShaderNodeMapRange');EM=N.nodes.new('ShaderNodeEmission');MX=N.nodes.new('ShaderNodeMixShader')
MR.inputs['From Min'].default_value=8.2 if modo!='cel' else 10.5;MR.inputs['From Max'].default_value=14 if modo!='cel' else 17;EM.inputs[0].default_value=lin('#07142a')
N.links.new(CD.outputs['View Distance'],MR.inputs['Value']);N.links.new(MR.outputs['Result'],MX.inputs[0]);N.links.new(P0.outputs[0],MX.inputs[1]);N.links.new(EM.outputs[0],MX.inputs[2]);N.links.new(MX.outputs[0],O.inputs[0])
L=[]
def luz(pos,alvo,tx,ty,f,cor):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=tx;l.size_y=ty;l.energy=f;l.color=lin(cor)[:3];o=obj('l',l);o.location=pos;o.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;L.append(o);return o
luz((-5,-4,6),(0,0,.8),5,2.5,420,'#dbe9ff');luz((5.5,3.5,3.2),(0,0,1),1.6,5,210,'#3b8fe0');luz((-4.5,4,2.2),(0,0,1),1.2,4,130,'#3b8fe0');luz((3.5,-5,1.5),(.5,-1,.6),.6,3,70,'#ffc766')
lk=bpy.data.collections.new('lk')
for o in S.objects:
    if o.type=='MESH' and o is not ch_: lk.objects.link(o)
for o in(L[1],L[2]): o.light_linking.receiver_collection=lk
cam=bpy.data.cameras.new('c');co=obj('cam',cam);S.camera=co;cam.dof.use_dof=True;cam.dof.aperture_fstop=5.6
def ease(t): t=min(1,max(0,t));return t*t*t*(t*(6*t-15)+10)
def mix(a,b,t): return Vector(a).lerp(Vector(b),t)
def poe(u):
    for o,d,r,i,f,zf in pecas:
        e=1-ease((u-i)/(f-i));o.location=(o['cx']+d[0]*e,o['cy']+d[1]*e,zf+.006+d[2]*e);o.scale.z=.12+.88*min(1,e*6) if o.name[:4]!='card' and o.name[:3]!='bot' else .45+.55*min(1,e*6)
    fx.hide_render=u<.64
    q=ease(u/.95)
    if modo!='cel':
        p=mix((-4.6,-9.0,3.3),(-.6,-9.9,2.1),q);al=mix((.42,-.6,.98),(.45,0,.84),q);cam.lens=44+3*q;cam.shift_x=-.195
        cel.location=mix((2.1,-1.5,.95),(1.98,-.85,.80),q);cel.rotation_euler=Euler((math.radians(80),0,math.radians(-38+22*q)))
    else:
        p=mix((-4.4,-11.5,3.6),(-.4,-12.6,2.3),q);al=mix((.45,-.6,1.05),(.3,0,.9),q);cam.lens=50;cam.shift_y=-.2
        cel.location=mix((1.6,-2.2,.9),(1.35,-1.5,.80),q);cel.rotation_euler=Euler((math.radians(80),0,math.radians(-38+22*q)))
    co.location=p;co.rotation_euler=(al-p).to_track_quat('-Z','Y').to_euler();cam.dof.focus_distance=(Vector((0,.2-.9*(1-q),.9))-p).length

if modo in('busca','perto','bate','sist'):
    cam.dof.aperture_fstop=4
    def cam_(p,al,l,f): cam.lens=l;cam.shift_x=cam.shift_y=0;co.location=p;co.rotation_euler=(Vector(al)-Vector(p)).to_track_quat('-Z','Y').to_euler();cam.dof.focus_distance=(Vector(f)-Vector(p)).length
    def so(n,w,h,loc,rot,esp=.05,raio=.06,bo=None):
        o=placa('z'+n,w,h,esp,raio,mat('z'+n,'#ffffff',.42,0,em=.7,tex=n+'.png',coat=.1),bo or borda,None);o.location=loc;o.rotation_euler=Euler([math.radians(r) for r in rot]);return o
    if modo=='perto':
        poe(.16);cel.location.z=-9;cam_((3.0,-5.6,1.25),(.12,-.7,1.05),50,(.2,-1.2,1.1))
    else:
        for o in S.objects:
            if o.type=='MESH' and o is not ch_: o.hide_render=True
        if modo=='busca':
            for o in(cel,)+tuple(cel.children): o.hide_render=False
            cel.scale=(1.75,)*3;cel.location=(.95,.25,1.36);cel.rotation_euler=Euler((math.radians(85),0,math.radians(-20)))
            so('bu',2.5,2.5*170/1100,(-.55,-.9,1.95),(86,0,-12),.07,.19);so('re',1.5,1.5*210/760,(-.7,-.78,1.28),(86,0,-12),.05,.07)
            cam_((1.1,-8.6,1.9),(-.02,-.3,1.3),64,(-.5,-.8,1.5))
        elif modo=='bate':
            for o in(cel,)+tuple(cel.children): o.hide_render=False
            m=c2.data.materials[1].node_tree.nodes;next(x for x in m if x.type=='TEX_IMAGE').image=bpy.data.images.load('/tmp/cena/tc.png');cel.scale=(1.5,1.5,1.5);cel.location=(-.55,.1,1.22);cel.rotation_euler=Euler((math.radians(86),0,math.radians(22)))
            k=.0021
            for n,h,l,r in(('b1',150,(.62,-.35,1.98),(86,0,14)),('b2',150,(1.0,-.75,1.5),(86,0,14)),('b3',150,(.66,-1.05,1.03),(86,0,14)),('b4',110,(1.02,-1.4,.58),(86,0,14))): so(n,520*k,h*k,l,r,.05,.07,ambar if n=='b4' else None)
            cam_((-1.1,-8.2,1.9),(.3,-.3,1.16),78,(.5,-.8,1.2))
        else:
            k=.0021
            so('q3',900*k,600*k,(.95,.95,1.42),(84,0,-16),.05,.05);so('q2',900*k,600*k,(.25,.1,1.18),(84,0,-16),.05,.05);so('q1',900*k,600*k,(-.5,-.8,.92),(84,0,-16),.05,.05)
            cam_((1.6,-8.4,2.5),(.2,-.1,1.06),74,(-.4,-.9,1))
    S.render.filepath=out+'.png';bpy.ops.render.render(write_still=True);print('OK',modo);sys.exit()
for u in us:
    poe(u);S.render.filepath=f'{out}{round(u*1000):04d}.png';t=time.time();bpy.ops.render.render(write_still=True);print('OK',u,round(time.time()-t,1),flush=True)
