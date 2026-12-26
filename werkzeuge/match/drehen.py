# Probe: Mose aus 5 Blickrichtungen in echter Spielgröße (160x200), misst Dateigröße und Renderzeit
import sys,time; from figuren import *
leeren(); einstellen(160,200,24); welt('#ffe9c4',.75)
licht('SUN',(-4.5,-3.5,12),(0,0,0),3.0,'#fff0d0',.10); licht('SUN',(6,-9,7),(0,0,0),.6,'#dfe8ff',.4)
E=math.radians(52); kamera((0,-20*math.cos(E),20*math.sin(E)+.9),(0,0,.9),ortho=3.0)
g=mose('stehen'); t=time.time()
for i,d in enumerate((0,45,90,135,180)):
    g.setzen(0,0,0,d); rendern(f'{sys.argv[1]}/dreh{i}.png')
print('SEK je Bild',(time.time()-t)/5)
