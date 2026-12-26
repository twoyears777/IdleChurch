# Probebild fürs neue Match-Spiel. Aufruf: python szene.py <Faktor, 1 = 1688x780> <Proben, z. B. 20> <ziel.png>. Danach anzeige.html drüberlegen (BILD durch den Pfad ersetzen, 844x390, Faktor 2).
import sys; from figuren import *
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
fels(.8,3.6,1.0,3); fels(-2.4,-4.3,.8,8); fels(7.0,-.4,.55,5)
def busch(x,y,s,k):
    g=Gruppe('busch'); r=random.Random(k)
    for i in range(9):
        a=2*math.pi*i/8; d=.52 if i<8 else 0
        g.dazu(kugel((d*math.cos(a),d*math.sin(a)*.8,.34+(.26 if i==8 else r.uniform(-.04,.08))),(.42,.38,.40),20),mat(r.choice(['#4f9a4a','#5eac52','#458c46']),.9),.032)
    for i in range(5):
        a=r.uniform(3.6,5.8); g.dazu(kugel((.62*math.cos(a),.72*math.sin(a),r.uniform(.4,.7)),.06,12),mat('#ffb23f',.5),.014)
    g.setzen(x,y,0,0,s)
for i,(x,y) in enumerate(((-2.9,2.9),(-3.9,3.25),(-3.3,3.75),(4.3,2.2),(5.1,2.6),(2.0,-4.3),(2.9,-4.7))): busch(x,y,.9,i)
T.palme().setzen(-8.1,2.0,0,20,1.05); T.palme().setzen(-7.2,3.7,0,200,.9)
T.zelt().setzen(6.9,3.4,0,-22,1.05)
brunnen().setzen(-7.3,-1.0,0,0,1.0)
fig=[]
def held(fn,pose,x,y,d,ich=False,s=1.24):
    fn(pose).setzen(x,y,.02,d,s)
    c='#25e0a0' if ich else '#ff4a3d'
    scheibe(x,y,0,.74,c,.30,.012); scheibe(x,y,.66,.80,c,.95,.016)
held(mose,'angriff',-1.6,-.6,72,True)
a=math.radians(72)
scheibe(-1.6,-.6,.95,4.4,'#ffffff',.20,.010,72-90-34,72-90+34)
wasserstoss(-1.6,-.6,72,2.5)
held(jakob,'stehen',3.7,-1.3,-65)
held(paulus,'angriff',5.6,.9,-62)
held(isaak,'angriff',-5.3,.95,48)
# fliegender Hering mit Schweif
g=Gruppe('flug'); hering(g,(2.4,.75,.95),(-1,-.25,0),1.5); 
for k,o in enumerate((.55,.95,1.3)): scheibe(2.4+o,.75+o*.25,0,.13-.03*k,'#ffffff',.6,.95)
# Krug im Bogen
g=Gruppe('krugflug'); krug(g,(-3.9,-.6,1.9),.8); scheibe(-2.9,-2.3,.60,.72,'#ff4a3d',.9); scheibe(-2.9,-2.3,0,.6,'#ff4a3d',.22)
# Umgekippt: Paulus schläft
s=paulus('schlaf'); s.setzen(-5.0,-1.75,.42,0,1.12); s.leer.rotation_euler=(math.radians(-82),0,math.radians(62))
for i,(x,y) in enumerate(((-4.2,-3.0),(-3.5,-.95),(-6.6,.35))): manna(i).setzen(x,y,0,0,1.25)
manna(5).setzen(1.0,-2.7,0,0,1.25)
manna(6).setzen(5.2,-3.1,2.4,0,1.35); scheibe(5.2,-3.1,0,.42,'#7a4a1a',.45); scheibe(5.2,-3.1,.5,.60,'#fff3c4',.95)
# Sandsturm am rechten und unteren Rand
def wolke(farbe,dx,n,z0):
    teile=[]
    for i in range(n):
        t=i/(n-1); y=-7.5+15*t
        teile.append(kugel((8.9+dx+.45*math.sin(t*17+dx*3)+q.uniform(-.25,.25),y,z0+q.uniform(-.1,.3)),q.uniform(.55,.95),18))
    kk=Gruppe('sturm'); kk.dazu(T.verschmelzen(teile,.09,5),mat(farbe,1),.045)
wolke('#d99a5f',0,22,.5); wolke('#c47d47',1.0,20,1.1)
for i in range(16):
    t=q.random(); x=8.0+q.uniform(-.9,.1); y=-5.5+11*t
    g=Gruppe('fetzen'); g.dazu(rohr([(x,y-.5,.8),(x-.10,y,1.0),(x+.05,y+.55,.9)],[.01,.05,.01]),mat('#e8b57c',1),0)
rendern(aus)
