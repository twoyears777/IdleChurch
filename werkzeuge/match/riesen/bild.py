# Probebild fürs neue Match-Spiel. Aufruf: python szene.py <Faktor, 1 = 1688x780> <Proben, z. B. 20> <ziel.png>. Danach anzeige.html drüberlegen (BILD durch den Pfad ersetzen, 844x390, Faktor 2).
import sys; sys.path.insert(0,__file__.rsplit('/',2)[0]); from figuren import *
f=float(sys.argv[1]); proben=int(sys.argv[2]); aus=sys.argv[3]
B,H,WEIT,E=1688,780,18.0,math.radians(52)
leeren(); einstellen(int(B*f),int(H*f),proben)
welt('#ffe9c4',.62)
licht('SUN',(-4.5,-3.5,12),(0,0,0),3.1,'#fff0d0',.10)
licht('SUN',(6,-9,7),(0,0,0),.55,'#dfe8ff',.4)
kamera((0,-40*math.cos(E),40*math.sin(E)),(0,0,0),ortho=WEIT)
# Sand
m=bpy.data.materials.new('sand'); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=1
tc=n.new('ShaderNodeNewGeometry'); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.22; no.inputs['Detail'].default_value=1.5
r=n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='LINEAR'; e=r.color_ramp.elements
e[0].position,e[0].color=.43,lin('#e9bd78'); e[1].position,e[1].color=.455,lin('#f0c98a'); x=e.new(.57); x.color=lin('#f0c98a'); x=e.new(.595); x.color=lin('#f6d79f')
l.new(tc.outputs['Position'],no.inputs['Vector']); l.new(no.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(m)
q=random.Random(7)
for i in range(16):   # Sandrippel und Kiesel
    x,y=q.uniform(-10,10),q.uniform(-7,7); w=q.uniform(.5,1.0)
    g=Gruppe('r')
    if i%2: g.dazu(rohr([(x-w,y,0),(x-w*.3,y+.09,0),(x+w*.3,y-.03,0),(x+w,y+.06,0)],[.01,.045,.045,.01]),mat('#dfae68',1),0)
    else:
        for k in range(3): g.dazu(kugel((x+q.uniform(-.35,.35),y+q.uniform(-.3,.3),.03),(q.uniform(.07,.14),q.uniform(.06,.1),.06),14),mat('#c9955a',1),.015)
def fels(x,y,s,saat):
    g=Gruppe('fels')
    T.block(g,(0,.1,-.02),.95,.72,1.35,saat,'#c9834c',.62,.034); T.block(g,(.95,-.2,-.02),.62,.52,.85,saat+4,'#d8945a',.66,.034); T.block(g,(-.90,-.25,-.02),.55,.5,.62,saat+9,'#e2a368',.66,.034)
    g.setzen(x,y,0,q.uniform(-12,12),s)
def busch(x,y,s,k):
    g=Gruppe('busch'); r=random.Random(k)
    for i in range(9):
        a=2*math.pi*i/8; d=.52 if i<8 else 0
        g.dazu(kugel((d*math.cos(a),d*math.sin(a)*.8,.34+(.26 if i==8 else r.uniform(-.04,.08))),(.42,.38,.40),20),mat(r.choice(['#4f9a4a','#5eac52','#458c46']),.9),.032)
    for i in range(5):
        a=r.uniform(3.6,5.8); g.dazu(kugel((.62*math.cos(a),.72*math.sin(a),r.uniform(.4,.7)),.06,12),mat('#ffb23f',.5),.014)
    g.setzen(x,y,0,0,s)

fels(-7.3,3.2,.95,3); fels(6.6,-3.6,.8,8)
for i,(x,y) in enumerate(((7.2,3.6),(6.3,4.1),(-7.6,-3.9),(-6.7,-4.3))): busch(x,y,.95,i)
T.palme().setzen(-3.9,3.9,0,200,.95); T.palme().setzen(8.0,.9,0,20,1.0)
def held(fn,pose,x,y,d,ich=False,s=1.24):
    fn(pose).setzen(x,y,.02,d,s); r=s/1.24
    if ich: scheibe(x,y,.70*r,.84*r,'#25e0a0',.95,.016); scheibe(x,y,0,.76*r,'#25e0a0',.30,.012)
    else: scheibe(x,y,0,.78*r,'#6b3a18',.28,.012)
held(mose,'angriff',1.9,-1.9,-34,False,3.35)
held(paulus,'angriff',-5.0,-2.3,62,True,1.15)
held(jakob,'stehen',5.9,-1.6,-80,False,1.0)
held(isaak,'stehen',-5.6,1.5,20,False,1.95)
g=Gruppe('flug'); hering(g,(-2.6,-1.9,1.3),(1,.28,.10),1.5)
for k,o in enumerate((.55,.95,1.35)): scheibe(-2.6-o,-1.9-o*.28,0,.13-.03*k,'#ffffff',.55,.95)
# Brote platzen aus dem Riesen heraus
for i,(x,y,h) in enumerate(((-.9,-2.6,1.5),(-1.5,-1.0,2.3),(-.2,-3.3,.9),(-2.0,-3.1,.5),(-1.1,-.1,3.2),(-3.1,-.6,1.4),(.6,-4.0,.0),(-2.9,-3.7,.0),(-.7,-4.4,.0),(-3.7,.4,.0),(-2.0,.9,2.4),(3.6,-4.2,.0))):
    manna(i).setzen(x,y,h,i*47,1.5); scheibe(x,y,0,.32,'#7a4a1a',.35)
rendern(aus)
