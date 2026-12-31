import math
def bau(u,svg,K):
  # Ranke: geschwungener Stiel mit Blättern und Beeren, 74x40
  def ranke(st,bl,be,w=2):
    o=f"<g fill='none' stroke='{st}' stroke-width='{w}' stroke-linecap='round'><path d='M4 33C18 36 22 10 38 14s8 20-1 17-3-11 3-9'/><path d='M36 14C48 5 58 8 66 19s-2 17-8 12 0-10 4-7'/><path d='M14 28C10 18 16 9 25 9s7 9 1 9'/></g><g fill='{bl}'><path d='M27 17q-3-9 5-12 3 8-5 12z'/><path d='M47 9q1-7 9-6-1 7-9 6z'/><path d='M8 32q-6-5-3-11 7 4 3 11z'/><path d='M50 33q-6 5-12 2 5-6 12-2z'/></g><g fill='{be}'><circle cx='39' cy='24' r='2.4'/><circle cx='61' cy='26' r='2.4'/><circle cx='24' cy='14' r='2.2'/><circle cx='68' cy='12' r='2.2'/></g>"
    return u(svg(74,40,o,'xMaxYMid meet'))
  def ecke(c):
    e="<path d='M3 13V7Q3 3 7 3h6M7 12q-1-5 5-5' fill='none' stroke='%s' stroke-width='1.8' stroke-linecap='round'/>"%c
    return [u(svg(16,16,f"<g transform='{t}'>{e}</g>")) for t in ('','translate(16 0) scale(-1 1)','translate(0 16) scale(1 -1)','translate(16 16) scale(-1 -1)')]
  E=ecke('#c08a45');eb=lambda E:','.join(f"{x} {p} / 14px 14px no-repeat" for x,p in zip(E,('left 2px top 2px','right 2px top 2px','left 2px bottom 2px','right 2px bottom 2px')))
  allg="html #kopf .waehrung.waehrung{overflow:visible}html #kopf .waehrung>*{position:relative}"
  sch="@media (max-width:375px){html #kopf .waehrung.spenden.spenden{background-size:%s}}"
  A=allg+f"""html #kopf .waehrung.waehrung:not(.bereit){{background:{eb(E)},linear-gradient(#54321c,#43260f)!important}}
html #kopf .waehrung.spenden.spenden{{background:{ranke('#a87432','#8c5d28','#e0b355')} right 9px center/auto 25px no-repeat,{eb(E)},linear-gradient(#54321c,#43260f)!important}}
html #kopf .waehrung.prestige.bereit{{background:{eb(ecke('#a8701a'))},linear-gradient(#ffe07a 0 50%,#ffc52e)!important}}"""
  # B: Buchmalerei
  def initial(f1,f2):
    b=f"<rect x='1.5' y='1.5' width='37' height='37' rx='4' fill='{f1}' stroke='#c8952f' stroke-width='3'/><g fill='none' stroke='{f2}' stroke-width='1.5' stroke-linecap='round'>"
    for a in (0,90,180,270):b+=f"<g transform='rotate({a} 20 20)'><path d='M6 15V9q0-3 3-3h6M10 14q-2-5 4-5M20 5v4'/></g>"
    return u(svg(40,40,b+"</g>",'xMidYMid meet'))
  def feld(f1,f2):return f"{initial(f1,f2)} left 1px center/auto 38px no-repeat,linear-gradient(#fff5dc,#f5e0b6)"
  B=allg+f"""html #kopf .waehrung.waehrung{{padding-left:4px;gap:8px}}html #kopf .waehrung.spenden.spenden{{padding-left:4px;gap:9px;background:{ranke('#4c8a52','#3c77b0','#cf4a35',1.8)} right 6px bottom 4px/auto 19px no-repeat,{feld('#2f6da3','#f0c868')}!important}}
html #kopf .waehrung.spenden .w-symbol img{{width:32px!important;height:32px!important}}
html #kopf .waehrung.segen:not(.x){{background:{feld('#b8442f','#f5cf78')}!important}}
html #kopf .waehrung.segen .w-symbol,html #kopf .waehrung.prestige .w-symbol{{width:32px;display:grid;place-items:center}}
html #kopf .waehrung.prestige{{background:{feld('#6d4fa8','#f0c868')}!important}}
html #kopf .waehrung.prestige.bereit{{background:{initial('#6d4fa8','#f0c868')} left 1px center/auto 38px no-repeat,linear-gradient(#ffe07a 0 50%,#ffc52e)!important}}
html #kopf .waehrung.rangliste.rangliste{{padding:0;flex:0 0 44px;justify-content:center;background:{initial('#3f8a58','#f0c868')} center/auto 38px no-repeat,#fff5dc!important}}"""
  # C: Glas – Rosette links, bunte Scheiben rechts
  def rosette(a,b,c,w=46,h=42):
    o=f"<rect width='{w}' height='{h}' fill='{a}'/>";cx,cy=w/2-1,h/2
    for i in range(12):
      t1,t2=[math.radians(i*30+x) for x in(-15,15)];P=[f"{cx+40*math.cos(t):.1f} {cy+40*math.sin(t):.1f}" for t in(t1,t2)]
      if i%2:o+=f"<path d='M{cx} {cy}L{P[0]} {P[1]}Z' fill='{b}'/>"
      o+=f"<path d='M{cx} {cy}L{P[0]}' stroke='#17324a' stroke-width='1.5'/>"
    return u(svg(w,h,o+f"<circle cx='{cx}' cy='{cy}' r='16.5' fill='{c}' stroke='#17324a' stroke-width='2'/><path d='M{w-1} 0v{h}' stroke='#17324a' stroke-width='2.5'/>",'xMinYMid slice'))
  sch=u(svg(40,42,"<path d='M12 0H40V16L22 20z' fill='#3b86b8'/><path d='M22 20L40 16V42H26z' fill='#d18a2c'/><path d='M12 0L22 20 26 42H14L4 24z' fill='#35a08e'/><path d='M32 18V42' stroke='#17324a' stroke-width='1.6'/><path d='M12 0L22 20 40 16M22 20L26 42M12 0L4 24 14 42M4 24L22 20' stroke='#17324a' stroke-width='2' fill='none'/><path d='M27 5l7-1' stroke='#fff' stroke-width='2.5' opacity='.5' stroke-linecap='round'/>",'xMaxYMid slice'))
  def gl(r):return f"{r} left center/46px 100% no-repeat,linear-gradient(#24506f,#1b3e58)"
  C=allg+f"""html #kopf#kopf .waehrung.waehrung{{padding-left:4px;gap:9px;border-radius:12px;background-clip:padding-box!important}}
html #kopf#kopf .waehrung .w-symbol{{width:36px;display:grid;place-items:center}}
html #kopf#kopf .waehrung.spenden.spenden{{background:{rosette('#c97f22','#f0bd58','#fff3d0')} left center/46px 100% no-repeat,{sch} right center/13px 100% no-repeat,linear-gradient(#24506f,#1b3e58)!important}}
html #kopf#kopf .waehrung.spenden .w-symbol img{{width:31px!important;height:31px!important}}
html #kopf#kopf .waehrung.segen{{background:{gl(rosette('#2f86bd','#7cc4ea','#eaf7fd'))}!important}}html #kopf#kopf .waehrung.prestige{{background:{gl(rosette('#7655b3','#a98fd9','#f1eafc'))}!important}}
html #kopf#kopf .waehrung.prestige.bereit{{background:{rosette('#7655b3','#a98fd9','#f1eafc')} left center/46px 100% no-repeat,linear-gradient(#ffe07a 0 50%,#ffc52e)!important}}
html #kopf#kopf .waehrung.segen img,html #kopf#kopf .waehrung.prestige img{{width:23px!important;height:23px!important}}
html #kopf#kopf .waehrung.rangliste.rangliste{{padding:0;flex:0 0 46px;justify-content:center;background:{rosette('#35a08e','#7fd1c2','#e2f6f1')} center/100% 100% no-repeat!important}}"""
  s="@media (max-width:375px){html #kopf#kopf .waehrung.waehrung.waehrung{gap:5px;padding:0 5px 0 3px}html #kopf#kopf .waehrung.spenden.spenden{background-size:0 0%s}html #kopf#kopf .waehrung.spenden .w-wert.w-wert{font-size:18px!important}html #kopf#kopf .waehrung.segen .w-wert.w-wert,html #kopf#kopf .waehrung.prestige .w-wert.w-wert{font-size:14.5px!important}html #kopf#kopf .waehrung.rangliste.rangliste{flex-basis:38px;padding:0}%s}"
  A+=(s%('!important',"")).replace('background-size:0 0!important','background-size:0 0,14px 14px,14px 14px,14px 14px,14px 14px,auto!important')
  kl="html #kopf#kopf .waehrung .w-symbol{width:28px}html #kopf#kopf .waehrung.spenden .w-symbol img{width:26px!important;height:26px!important}"
  B+=(s%('!important',kl)).replace('background-size:0 0!important','background-size:0 0,auto 34px,auto!important')
  C+=(s%('!important',kl)).replace('background-size:0 0!important','background-size:36px 100%,0 0,auto!important').replace('@media (max-width:375px){','@media (max-width:375px){html #kopf#kopf .waehrung:is(.segen,.prestige,.bereit){background-size:36px 100%,auto!important}')
  return A,B,C
