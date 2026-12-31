import sys,random,math,urllib.parse,re
N=sys.argv[1];K='#3a2314'
u=lambda s:'url("data:image/svg+xml,'+urllib.parse.quote(s,safe="/:=' ,()#".replace('#',''))+'")'
def svg(w,h,b,par='none'):return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' preserveAspectRatio='{par}'>{b}</svg>"
def holz(w,h,n,hell,mittel,dunkel,seed=4):
  random.seed(seed);o='';bh=h/n
  for b in range(n):
    y=b*bh;o+=f"<rect y='{y}' width='{w}' height='{bh+1}' fill='{[mittel,hell][b%2]}'/><rect y='{y}' width='{w}' height='2.5' fill='#fff' opacity='.25'/>"
    for i in range(int(bh/7)):
      yy=y+6+i*7+random.uniform(-1.5,1.5);x=random.uniform(-40,60)
      while x<w:
        l=random.uniform(50,150);o+=f"<path d='M{x:.0f} {yy:.1f}q{l/4:.0f} {random.uniform(-2.5,2.5):.1f} {l/2:.0f} 0t{l/2:.0f} 0' fill='none' stroke='{dunkel}' stroke-width='1.5' stroke-linecap='round' opacity='.42'/>";x+=l+random.uniform(20,90)
    if b:o+=f"<rect y='{y-1}' width='{w}' height='2' fill='{K}' opacity='.6'/>"
  return svg(w,h,o)
# Fenster: helle Rosette in der Mitte, Strahlen ringsum
def fenster(a,b,c,form,rahmen,w=66,h=62):
  if form=='rund':p=f"M4 {h-4}V30A{w/2-4} 26 0 0 1 {w-4} 30V{h-4}Z"
  else:p=f"M4 {h-4}V30C5 17 20 8 {w/2} 3C{w-20} 8 {w-5} 17 {w-4} 30V{h-4}Z"
  cx,cy=w/2,h/2+3;o=f"<defs><clipPath id='c'><path d='{p}'/></clipPath></defs><g clip-path='url(#c)'><rect width='{w}' height='{h}' fill='{a}'/>"
  for i in range(10):
    t1,t2=math.radians(i*36-90-18),math.radians(i*36+18-90);R=70
    if i%2:o+=f"<path d='M{cx} {cy}L{cx+R*math.cos(t1):.1f} {cy+R*math.sin(t1):.1f} {cx+R*math.cos(t2):.1f} {cy+R*math.sin(t2):.1f}Z' fill='{b}'/>"
  for i in range(10):
    t=math.radians(i*36-90-18);o+=f"<path d='M{cx} {cy}L{cx+70*math.cos(t):.1f} {cy+70*math.sin(t):.1f}' stroke='{K}' stroke-width='1.8' opacity='.8'/>"
  o+=f"<circle cx='{cx}' cy='{cy}' r='22.5' fill='{c}' stroke='{K}' stroke-width='2'/><path d='M8 30Q10 16 22 11' stroke='#fff' stroke-width='3' stroke-linecap='round' fill='none' opacity='.6'/></g>"
  o+=f"<path d='{p}' fill='none' stroke='{K}' stroke-width='7'/><path d='{p}' fill='none' stroke='{rahmen}' stroke-width='3'/>"
  return svg(w,h,o)
G={'ministries':('#3f97cf','#6fbbe6','#e4f4fc'),'charaktere':('#35a08e','#6cc7b7','#e2f6f1'),'shop':('#d9573f','#ee8a72','#fdeae4'),'erfolge':('#8265bd','#a98fd9','#efe8fb'),'einstellungen':('#d18a2c','#ebb45f','#fdf1da')}
scheibe=svg(60,60,"<path d='M30 2C40 1 50 6 55 16S60 38 53 48 38 59 28 58 8 54 4 43 1 22 8 12 20 3 30 2z' fill='#8a5429' stroke='#3a2314' stroke-width='3'/><path d='M30 7C39 6 47 10 51 18S55 37 49 45 37 54 28 53 12 49 9 41 7 23 13 15 22 8 30 7z' fill='#f3d9a8'/><g fill='none' stroke='#d9ad6d' stroke-width='1.6'><path d='M31 12c9-1 15 5 17 13s-2 17-10 21-18 2-23-5-3-17 2-22 9-7 14-7z'/></g>")
def fensterCss(form,rahmen):
  o=''
  for k,v in G.items():o+=f"#leiste#leiste [data-leiste={k}]>span:first-child{{background-image:{u(fenster(*v,form,rahmen))}}}"
  i=0
  o+=f"#leiste#leiste [data-leiste=info]>span:first-child,#leiste#leiste .leiste-knopf:not([data-leiste=ministries]):not([data-leiste=charaktere]):not([data-leiste=shop]):not([data-leiste=erfolge]):not([data-leiste=einstellungen])>span:first-child{{background-image:{u(fenster(*G['ministries'],form,rahmen))}}}"
  return o
base=f"""
:root{{--kopf-hoehe:68px!important;--leiste-hoehe:80px!important;--quest-hoehe:68px!important;--k:{K}}}
html #kopf#kopf{{gap:6px!important;height:calc(var(--oben) + 68px);padding:calc(var(--oben) + 5px) 8px 17px!important}}
html #kopf .waehrung.waehrung{{height:45px;border:2.5px solid var(--k)}}
html #kopf .waehrung.segen{{order:1}}html #kopf .waehrung.prestige{{order:2}}html #kopf .waehrung.rangliste{{order:3}}
html #kopf .waehrung.spenden .w-symbol img{{width:36px!important;height:36px!important;display:block}}
html #kopf .waehrung.spenden .w-text.w-text{{flex-direction:column!important;align-items:flex-start!important;gap:0!important;justify-content:center}}
html #kopf .waehrung.spenden .w-wert.w-wert{{font-size:26px!important;line-height:25px!important}}
html #kopf .waehrung.spenden .w-name.w-name{{font-size:12px!important;line-height:12px;font-weight:900}}
html #kopf .waehrung.prestige.bereit{{background:linear-gradient(#ffe07a 0 50%,#ffc52e)!important;box-shadow:inset 0 2px 0 #fff3b0,0 3px 0 var(--k)!important}}
.quests.quests{{gap:7px;left:8px;right:8px;top:calc(var(--oben) + 74px)!important}}
html .quests .quest.quest.quest{{background:linear-gradient(#fff5dc,#f5dfb4);border:2.5px solid var(--k);box-shadow:0 3px 0 var(--k);height:66px;padding:7px 5px 4px 6px;overflow:visible}}
html .quests .quest.quest.quest.fertig{{background:linear-gradient(#ffe07a 0 50%,#ffc52e)}}
.quests .quest .quest-titel.quest-titel{{color:#3f2616!important;-webkit-text-stroke:0;font-size:11.8px;line-height:12.2px;letter-spacing:-.1px;padding:0}}
.quests .quest .quest-symbol.quest-symbol{{width:24px;height:24px;border:0;background:#ecd09b}}
.quests .quest .quest-balken.quest-balken{{background:#cfae7a;margin-right:30px!important;height:18px}}
.quests .quest .quest-balken i{{background:#72d42e!important}}
.quests .quest.fertig .quest-balken i{{background:#fff6cf!important}}
.quests .quest .quest-stand.quest-stand{{font-size:12px;color:#3f2616;-webkit-text-stroke:0;padding:0;text-align:center}}
.quests .quest .quest-truhe.quest-truhe{{width:31px;height:31px;right:2px;bottom:1px}}
.pass-knopf.pass-knopf,.serie-knopf.serie-knopf,.event-knopf.event-knopf{{width:54px;height:54px;padding:9px;background:{u(scheibe)} center/100% 100% no-repeat;filter:drop-shadow(0 3px 0 var(--k));top:calc(var(--oben) + 150px)!important}}
.event-knopf.event-knopf{{top:calc(var(--oben) + 212px)!important}}
.pass-knopf .pass-bild,.serie-knopf .serie-knopf-bild,.event-knopf .event-bild{{filter:none!important}}
html #leiste#leiste{{padding:6px 5px calc(var(--unten) + 4px)!important;gap:2px;height:calc(var(--unten) + 80px);align-items:flex-end}}
html #leiste#leiste .leiste-knopf.leiste-knopf{{background:none!important;border:0;box-shadow:none;height:70px;flex:1 1 0;max-width:none;justify-content:flex-end;transform:none;border-radius:0}}
#leiste#leiste .leiste-knopf>span:first-child{{width:60px;height:56px;display:grid;place-items:center;padding-top:5px;background:center/100% 100% no-repeat;filter:saturate(.88) brightness(.96)}}
#leiste#leiste .leiste-knopf.hinweis>span:first-child{{filter:saturate(1.12) brightness(1.04) drop-shadow(0 0 3px #fff3b0) drop-shadow(0 0 7px #ffd34a)}}
#leiste#leiste .leiste-knopf>span:first-child img{{width:34px!important;height:34px!important;display:block}}
#leiste#leiste .leiste-knopf small{{position:relative!important;z-index:2;width:auto!important;height:auto!important;clip:auto!important;overflow:visible!important;font:400 11.5px/13px var(--schrift-titel);margin-top:1px;color:#fff7ea;-webkit-text-stroke:3px var(--k);paint-order:stroke fill}}
#leiste#leiste .leiste-knopf.hinweis::after{{top:-1px;right:7px;width:14px;height:14px;border-width:2px}}
#leiste#leiste .gratis-abzeichen.gratis-abzeichen{{top:-15px;padding:0 8px;background:linear-gradient(#ffe07a 0 50%,#ffc52e);animation:none;transform:translateX(-50%) rotate(-5deg)}}
#leiste .gratis-abzeichen::before{{display:none!important}}#leiste .gratis-abzeichen b{{color:#3f2616;-webkit-text-stroke:0;font-size:11.5px;line-height:15px}}
#leiste#leiste [data-leiste=shop].hinweis::after{{display:none}}
.tempo-knopf.tempo-knopf{{bottom:calc(var(--unten) + 100px)!important}}
"""
schmal="""@media (max-width:375px){html #kopf#kopf{gap:4px!important;padding-left:6px!important;padding-right:6px!important}html #kopf .waehrung.waehrung.waehrung{padding:0 6px 0 3px;gap:3px}html #kopf .waehrung.spenden .w-symbol img{width:28px!important;height:28px!important}html #kopf .waehrung.spenden .w-wert.w-wert{font-size:19px!important;line-height:20px!important}html #kopf .waehrung.spenden .w-name.w-name{font-size:11px!important}html #kopf .waehrung.segen .w-wert.w-wert,html #kopf .waehrung.prestige .w-wert.w-wert{font-size:16px!important}.quests.quests{gap:5px;left:6px;right:6px}.quests .quest .quest-titel.quest-titel{font-size:11px;letter-spacing:-.25px}.quests .quest .quest-symbol.quest-symbol{width:20px;height:20px}.quests .quest .quest-symbol img{width:18px!important;height:18px!important}.quests .quest .quest-truhe.quest-truhe{width:26px;height:26px}.quests .quest .quest-balken.quest-balken{margin-right:24px!important}.quests .quest .quest-stand.quest-stand{font-size:10.5px}.pass-knopf.pass-knopf,.serie-knopf.serie-knopf,.event-knopf.event-knopf{width:48px;height:48px}#leiste#leiste .leiste-knopf small{font-size:10.5px}#leiste#leiste .leiste-knopf>span:first-child{width:56px}}"""
def pins(farben):
  o=".quests .quest.quest::before{content:'';position:absolute;left:50%;top:-8px;width:12px;height:12px;margin-left:-6px;border-radius:50%;border:2.5px solid var(--k)}"
  for i,(a,b) in enumerate(farben):o+=f".quests .quest:nth-child({i+1})::before{{background:radial-gradient(circle at 35% 30%,{a} 0 18%,{b} 22%)}}"
  return o+".quest:nth-child(1){rotate:-1.1deg}.quest:nth-child(2){rotate:.7deg}.quest:nth-child(3){rotate:-.6deg}.quests .quest.quest{border-radius:5px 9px 6px 11px/9px 5px 11px 6px}"
P=[('#ff9b86','#d9442f'),('#a9dcf5','#3d8fc2'),('#d3b9f5','#8265bd')]
# A Holz verfeinert
H=u(holz(420,80,2,'#c48a52','#b97d46','#8f5a2e'));HO=u(holz(420,68,1,'#c48a52','#c08349','#8f5a2e',7))
A=base+f"""html #kopf#kopf{{background:{HO} center/100% 100%!important}}html #leiste#leiste{{background:{H} center/100% 100%!important}}
html #kopf .waehrung.waehrung{{background:#4b2c18;box-shadow:inset 0 3px 0 #2e190c,0 2px 0 #e2ad74}}"""+pins(P)+fensterCss('rund','#e9b25e')+schmal
# B Fachwerk: Schieferdach + Putzwand
def dach(w=420,h=68):
  F=['#4d87ab','#5b97bb','#437a9d','#6aa5c7'];random.seed(3);o=f"<rect width='{w}' height='{h}' fill='#3a6c8c'/>"
  for r in range(5,-1,-1):
    y=r*14-8
    for i in range(-1,16):
      x=i*28+(14 if r%2 else 0);o+=f"<path d='M{x} {y}h28v11q0 9-14 10-14-1-14-10z' fill='{random.choice(F)}' stroke='#234a63' stroke-width='1.8'/><path d='M{x+5} {y+13}q3 4 7 5' stroke='#fff' stroke-width='1.6' fill='none' opacity='.35'/>"
  return svg(w,h,o)
def wand(w=420,h=80):
  B='#a5673a';o=f"<rect width='{w}' height='{h}' fill='#f6e6c6'/><rect y='{h-22}' width='{w}' height='22' fill='#ecd6ab'/>"
  random.seed(5)
  for i in range(26):o+=f"<path d='M{random.randint(0,w)} {random.randint(12,h)}h{random.randint(5,13)}' stroke='#dcc08c' stroke-width='2' stroke-linecap='round'/>"
  for i in range(6):
    x=i*(w-12)/5;o+=f"<rect x='{x}' y='4' width='12' height='{h}' fill='{B}' stroke='{K}' stroke-width='2'/><path d='M{x+4} 16v{h-30}M{x+8} 26v{h-50}' stroke='#7d4a26' stroke-width='1.3'/>"
  o+=f"<rect x='-3' y='-3' width='{w+6}' height='12' fill='#b87a48' stroke='{K}' stroke-width='2'/>"
  return svg(w,h,o)
B=base+f"""html #kopf#kopf{{background:{u(dach())} center bottom/100% 68px repeat-y!important}}html #leiste#leiste{{background:{u(wand())} center/100% 100%!important}}
html #kopf .waehrung.waehrung{{background:linear-gradient(#fff5dc,#f3dcae);box-shadow:0 3px 0 var(--k),inset 0 2px 0 #fff}}
html #kopf .waehrung .w-wert.w-wert{{color:#3f2616;-webkit-text-stroke:0;text-shadow:none;filter:none}}html #kopf .w-pro-sek.w-pro-sek{{color:#2c701c}}
#leiste#leiste .leiste-knopf small{{color:#4a2e1c;-webkit-text-stroke:3px #fbeed3}}
.quests .quest.quest{{border-radius:7px}}.quests .quest.quest::before,.quests .quest.quest::after{{content:'';position:absolute;top:-13px;width:5px;height:13px;background:repeating-linear-gradient(#e3b04b 0 3px,#8a5c1c 3px 5px);border:1.5px solid var(--k)}}.quests .quest.quest::before{{left:14px}}.quests .quest.quest::after{{right:14px}}
html .quests .quest.quest.quest{{box-shadow:0 3px 0 var(--k),inset 0 0 0 3px #c98a4e}}html .quests .quest.quest.quest{{padding:8px 7px 6px 8px}}.quests .quest .quest-truhe.quest-truhe{{right:4px;bottom:4px}}"""+fensterCss('rund','#a5673a')+schmal
# C Glasfront: durchgehende Fensterfront, oben Glasfries
def fries(w=420,h=68):
  random.seed(11);F=['#2d6f9e','#3b86b8','#27608b','#4b9ac9','#2f7f8f','#4a5fa5'];o='';xs=[0]
  while xs[-1]<w:xs.append(xs[-1]+random.randint(24,40))
  m=[random.randint(20,46) for _ in xs]
  for i in range(len(xs)-1):
    a,b=xs[i],xs[i+1];d=5 if i%2 else -5
    o+=f"<path d='M{a} 0H{b}V{m[i+1]}L{a} {m[i]}Z' fill='{random.choice(F)}'/><path d='M{a} {m[i]}L{b} {m[i+1]}V{h}H{a}Z' fill='{random.choice(F)}'/><path d='M{a} {m[i]}L{b} {m[i+1]}M{b} 0V{h}' stroke='#17324a' stroke-width='2.2' fill='none'/><path d='M{a+5} 5l7 0' stroke='#fff' stroke-width='2.5' opacity='.35' stroke-linecap='round'/>"
  return svg(w,h,o)
HC=u(holz(420,74,1,'#dcae72','#d8a96c','#a97440',9))
C=base+f"""html #kopf#kopf{{background:{HC} center/100% 100%!important}}html #leiste#leiste{{background:{HC} center/100% 100%!important;padding:3px 0 calc(var(--unten) + 4px)!important;gap:0}}
html #kopf .waehrung.waehrung{{background:#17324af2;border-color:#17324a;box-shadow:inset 0 0 0 1.5px #e0b355,0 3px 0 #0f2334;border-radius:14px}}
html #kopf .w-pro-sek.w-pro-sek{{color:#ffd86b}}
html #leiste#leiste .leiste-knopf.leiste-knopf{{height:73px}}#leiste#leiste .leiste-knopf>span:first-child{{width:min(calc(100% - 2px),80px);height:60px;padding-top:6px}}
#leiste#leiste .leiste-knopf>span:first-child img{{width:36px!important;height:36px!important}}
#leiste#leiste .leiste-knopf.hinweis::after{{right:12px}}
.quests.quests{{gap:0;background:none}}html .quests .quest.quest.quest.fertig{{animation:none}}html .quests .quest.quest.quest{{border-left-width:0;border-right-width:0;border-radius:0}}
html .quests .quest.quest.quest:first-child{{border-left-width:2.5px;border-radius:12px 0 0 12px}}html .quests .quest.quest.quest:last-child{{border-right-width:2.5px;border-radius:0 12px 12px 0}}
.quests .quest+.quest::before{{content:'';position:absolute;left:-1px;top:7px;bottom:7px;width:2px;background:#c9a466}}"""+fensterCss('spitz','#e0b355')+schmal
sys.path.insert(0,N);from zier import bau
from schrift import alle
Y=alle(N)
eng='@media (max-width:375px){html #kopf#kopf .waehrung.waehrung:not(.rangliste){padding:0 6px 0 3px;gap:6px}html #kopf#kopf .waehrung:not(.rangliste) .w-symbol{flex:none;width:31px}html #kopf#kopf .waehrung.spenden .w-wert.w-wert.w-wert{font-size:18px!important}html #kopf#kopf .waehrung:is(.segen,.prestige) .w-wert.w-wert.w-wert{font-size:14.5px!important}html #kopf#kopf .waehrung .w-text{flex:none}}'
Z=bau(u,svg,K)
for n,c in zip('ABC',(A+Z[0]+Y[0],B+Z[1]+Y[1]+eng,C+Z[2]+Y[2]+eng+'@media (max-width:375px){html .quests.quests{gap:0}}')):open(f'{N}/v3{n}.css','w').write(c);print(n,len(c))
