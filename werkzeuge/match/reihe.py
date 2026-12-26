# Die vier Figuren nebeneinander. Aufruf: python reihe.py vorn|oben <Faktor> <ziel.png>
import sys; from figuren import *
art=sys.argv[1]; f=float(sys.argv[2]) if len(sys.argv)>2 else 1
leeren(); einstellen(int(1500*f),int(700*f),24)
welt('#fff1d8',.75); licht('AREA',(-4,-6,8),(0,0,.8),900,'#fff0d2',3); licht('AREA',(5,-3,4),(0,0,.8),220,'#cfe0ff',3); licht('AREA',(1,5,5),(0,0,1),380,'#ffd08a',2)
e=math.radians(18 if art=='vorn' else 52)
kamera((0,-20*math.cos(e),20*math.sin(e)+.85),(0,0,.85),ortho=5.6)
p='stehen' if art=='vorn' else 'angriff'
for i,h in enumerate((mose,paulus,jakob,isaak)): h(p).setzen(-1.95+1.3*i,0,0,(18,8,-8,-18)[i] if p=='stehen' else 25)
rendern(sys.argv[3])
