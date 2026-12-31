import sys
N=sys.argv[1]
C=open(N+'/v3C.css').read()
from urllib.parse import quote
def u(w,h,b,par='none'):return 'url("data:image/svg+xml,'+quote(f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' viewBox='0 0 {w} {h}' preserveAspectRatio='{par}'>{b}</svg>",safe="/:=' ,.")+'")'
R='html:not([data-event]) #kopf#kopf#kopf#kopf'
W=R+' .waehrung.waehrung.waehrung'
scheibe=u(54,54,"<circle cx='27' cy='27' r='25' fill='#8b5a30' stroke='#3a2314' stroke-width='3'/><circle cx='27' cy='27' r='20' fill='#f0cf96'/><circle cx='27' cy='27' r='15' fill='none' stroke='#d9ae6c' stroke-width='1.5'/>")
def basis(H):
  return f""":root{{--kopf-hoehe:{H}px!important}}
{R}{{height:calc(var(--oben) + {H}px)!important;padding:calc(var(--oben) + 5px) 8px 17px!important;gap:7px!important}}
{W}{{height:auto;align-self:stretch;padding:0!important;gap:0!important;justify-content:center;flex-direction:column}}
{W} .w-text.w-text{{flex:none!important;width:auto;align-items:center!important;justify-content:center;text-align:center;gap:0!important;overflow:visible!important}}
{W} .w-wert.w-wert.w-wert{{font-family:'cinzel',var(--schrift-titel)!important;letter-spacing:0}}
{W}.spenden{{order:1;flex:1 1 0!important}}{W}.segen{{order:0!important;flex:0 0 68px!important}}{W}.prestige{{order:2!important;flex:0 0 68px!important}}
{W} .w-symbol.w-symbol{{width:auto!important;display:grid;place-items:center;flex:none!important}}
{W}.spenden .w-wert.w-wert.w-wert{{font-size:27px!important;line-height:28px!important}}
{W}.spenden .w-name.w-name{{font-size:12px!important;line-height:12px!important}}
{W}:is(.segen,.prestige) .w-wert.w-wert.w-wert{{font-size:15.5px!important;line-height:17px!important}}
{W}:is(.segen,.prestige) .w-symbol img{{width:24px!important;height:24px!important}}
{W}.rangliste{{position:fixed!important;left:6px;top:calc(var(--oben) + {H+82+60}px);width:54px;height:54px!important;flex:none!important;border:0!important;box-shadow:none!important;border-radius:50%;background:{scheibe} center/100% 100% no-repeat!important;filter:drop-shadow(0 3px 0 #3a2314)}}
{W}.rangliste .w-symbol img{{width:33px!important;height:33px!important}}
html:not([data-event]) :is(.pass-knopf.pass-knopf,.serie-knopf.serie-knopf){{top:calc(var(--oben) + {H+82}px)!important}}html:not([data-event]) .event-knopf.event-knopf.mit-pass{{top:calc(var(--oben) + {H+142}px)!important}}
html #leiste#leiste#leiste .leiste-knopf small{{font-size:11.4px}}
html:not([data-event]) .quests.quests.quests{{top:calc(var(--oben) + {H+6}px)!important}}
@font-face{{font-family:'cinzel';src:url(/hudfonts/cinzel.woff2) format('woff2')}}
@media (max-width:375px){{{W}:is(.segen,.prestige){{flex-basis:60px!important}}{W}.spenden .w-wert.w-wert.w-wert{{font-size:23px!important}}html #leiste#leiste#leiste .leiste-knopf small{{font-size:10.6px}}}}
"""
def bogen(w,h,f1,f2,dunkel='#17324a',gold='#e0b355',spitz=True):
  # Fensterfeld: Glas nur als schmaler Rand oben, Mitte ruhig
  p=f"M3 {h-3}V22Q3 3 {w/2} 3Q{w-3} 3 {w-3} 22V{h-3}Z"
  return u(w,h,f"<path d='{p}' fill='{f1}' stroke='{dunkel}' stroke-width='5'/><path d='{p}' fill='none' stroke='{gold}' stroke-width='2'/><path d='M8 {h-7}V24Q8 8 {w/2} 8Q{w-8} 8 {w-8} 24V{h-7}Z' fill='{f2}'/>")
G='#4a1f12'
# 1 Dreiteiliges Fenster: Mitte gross, Seiten klein, Symbol ueber der Zahl
def mitte(w=230,h=56):
  g=['#3b86b8','#35a08e','#d18a2c','#7655b3','#c4563f']
  s=''.join(f"<rect x='{5+i*(w-10)/11}' y='4' width='{(w-10)/11}' height='8' fill='{g[i%5]}' stroke='#17324a' stroke-width='1.5'/>" for i in range(11))
  return u(w,h,f"<rect x='2' y='2' width='{w-4}' height='{h-4}' rx='12' fill='#1f435f' stroke='#17324a' stroke-width='4'/>{s}<rect x='4' y='4' width='{w-8}' height='{h-8}' rx='10' fill='none' stroke='#e0b355' stroke-width='2'/>")
eins=basis(80)+f"""{W}:not(.rangliste){{border:0!important;box-shadow:none!important;border-radius:0}}
{W}.spenden{{background:#1f435f!important;border-radius:70px 70px 7px 7px/24px 24px 7px 7px!important;box-shadow:inset 0 0 0 2.5px #17324a,inset 0 0 0 4.5px #e0b355,0 3px 0 #0f2334!important}}
{W}.segen{{background:{bogen(68,58,'#2f86bd','#1f435f')} center/100% 100% no-repeat!important}}
{W}.prestige{{background:{bogen(68,58,'#7655b3','#1f435f')} center/100% 100% no-repeat!important}}
{W}.prestige.bereit{{background:{bogen(68,58,'#fff0a8','#ffce45')} center/100% 100% no-repeat!important}}
{W}.spenden .w-symbol.w-symbol{{position:absolute;left:50%;bottom:-23px;transform:translateX(-50%);z-index:3}}
{W}.spenden .w-symbol img{{width:26px!important;height:26px!important;filter:drop-shadow(0 2px 0 #3a2314)}}{W}.spenden{{position:relative;overflow:visible!important}}
{W}:is(.segen,.prestige) .w-symbol{{margin-top:4px}}{W}.spenden .w-text{{margin-top:-3px}}
"""
# 2 Ein Balken: keine Kaesten mehr, Zahlen direkt ins Holz geschnitzt
zwei=basis(74)+f"""{R}{{gap:0!important}}
{W}:not(.rangliste):not(.bereit){{background:none!important;border:0!important;box-shadow:none!important;border-radius:0}}
{W} .w-wert.w-wert.w-wert{{color:{G};text-shadow:0 1.5px 0 #ffe9bd}}{W} .w-pro-sek.w-pro-sek{{color:#24591a!important;text-shadow:0 1px 0 #ffe9bd}}
{W}.spenden .w-symbol{{display:none!important}}
{W}.spenden .w-text{{display:grid!important;grid-template-columns:auto;justify-items:center}}
{W}.spenden .w-wert.w-wert.w-wert{{font-size:30px!important;line-height:30px!important}}
{W}.spenden{{border-left:2px solid #8f5a2e66!important;border-right:2px solid #8f5a2e66!important}}
{W}.prestige.bereit{{background:linear-gradient(#ffe07a 0 50%,#ffc52e)!important;border:2.5px solid #3a2314!important;border-radius:12px;margin-left:5px;box-shadow:0 3px 0 #3a2314!important}}
"""
# 3 Rosetten: Symbol als rundes Fenster, Zahl als kleines Band darunter
def rose(c,h,glut=False):
  import math
  o=f"<circle cx='30' cy='30' r='27' fill='{h}' stroke='#17324a' stroke-width='4'/>"
  for i in range(8):
    a=math.pi*i/4+.39;x,y=30+27*math.cos(a),30+27*math.sin(a);b=a+math.pi/4;x2,y2=30+27*math.cos(b),30+27*math.sin(b)
    o+=f"<path d='M30 30L{x:.1f} {y:.1f}A27 27 0 0 1 {x2:.1f} {y2:.1f}Z' fill='{c if i%2 else h}' stroke='#17324a' stroke-width='2'/>"
  return u(60,60,o+f"<circle cx='30' cy='30' r='27' fill='none' stroke='#e0b355' stroke-width='2'/><circle cx='30' cy='30' r='18' fill='{'#fff3b0' if glut else '#f4f9fb'}' stroke='#17324a' stroke-width='2.5'/>",'xMidYMid meet')
drei=basis(80)+f"""{W}:not(.rangliste){{border:0!important;box-shadow:none!important;position:relative;overflow:visible!important}}
{W}.spenden{{background:#fbeccb!important;border-radius:14px!important;box-shadow:inset 0 0 0 2.5px #3a2314,inset 0 -5px 0 2px #e3c184,0 3px 0 #3a2314!important}}
{W}.spenden .w-wert.w-wert.w-wert{{color:{G}!important;text-shadow:none}}{W}.spenden .w-pro-sek.w-pro-sek{{color:#2c701c!important}}{W}.spenden .w-text{{margin-top:-4px}}
{W}.spenden .w-symbol{{display:none!important}}
{W}.segen{{background:{rose('#2f86bd','#7cc4ea')} center top/54px 54px no-repeat!important}}{W}.prestige{{background:{rose('#7655b3','#a98fd9')} center top/54px 54px no-repeat!important}}
{W}.prestige.bereit{{background:{rose('#f0a92c','#ffd95e',1)} center top/54px 54px no-repeat!important}}
{W}:is(.segen,.prestige){{justify-content:flex-start}}{W}:is(.segen,.prestige) .w-symbol{{height:44px}}
{W}:is(.segen,.prestige) .w-text{{position:absolute!important;left:50%;bottom:-5px;transform:translateX(-50%);background:#fbeccb;border:2px solid #3a2314;border-radius:9px;padding:0 7px 1px;min-width:36px}}
{W}:is(.segen,.prestige) .w-wert.w-wert.w-wert{{font-size:13.5px!important;line-height:16px!important;color:{G}!important;text-shadow:none!important}}
"""
for k,v in zip('123',(eins,zwei,drei)):
  v+=f"html:not([data-event]) #kopf#kopf#kopf#kopf .w-wert{{filter:none}}"
  open(f'{N}/v4{k}.css','w').write(C+v)
