import sys
N=sys.argv[1];c=open(N+'/v51.css').read();W='html:not([data-event]) #kopf#kopf#kopf#kopf .waehrung.waehrung.waehrung.waehrung'
Q='html .quests.quests .quest.quest.quest.quest'
def ra(g,s='#17324a'):return f"inset 0 0 0 2.5px {s},inset 0 0 0 4.5px {g}"
GELB='linear-gradient(#ffe588,#ffcb3d)'
c+=f"""
/* Runde 6: ein Rahmen fuer alles (dunkelblau aussen, Gold innen), gleiche Hoehe, Muenze im Feld */
{W}:is(.segen,.prestige){{background:#1f435f!important;border-radius:34px 34px 7px 7px/28px 28px 7px 7px!important;box-shadow:{ra('#e0b355')},0 3px 0 #0f2334!important;animation:none!important;transform:none!important}}
{W}.prestige.bereit{{background:{GELB}!important;box-shadow:{ra('#c98a1e')},0 3px 0 #0f2334,0 0 10px 2px #ffe07a!important}}
{W}.spenden .w-symbol.w-symbol{{left:auto;right:13px;bottom:auto;top:50%;transform:translateY(-46%)}}
{W}.spenden .w-symbol img{{width:36px!important;height:36px!important;filter:drop-shadow(0 2px 0 #0f2334)}}
{W}.spenden .w-text{{margin-right:26px}}
/* Aufgaben: drei gleiche Tafeln mit demselben Rahmen, Titel mittig, darunter Leiste mit Symbol links und Truhe rechts */
html .quests.quests.quests{{gap:7px!important;left:8px;right:8px}}
{Q}{{display:block;height:70px;padding:0!important;border:0!important;border-radius:44px 44px 7px 7px/15px 15px 7px 7px!important;background:linear-gradient(#fff7e2,#f7e3b9)!important;box-shadow:{ra('#d9a441')},0 3px 0 #0f2334!important;animation:none;transform:none;rotate:none}}
{Q}.fertig{{background:{GELB}!important;box-shadow:{ra('#c98a1e')},0 3px 0 #0f2334,0 0 10px 2px #ffe07a!important;animation:none!important}}
{Q}::before,{Q}::after{{display:none!important}}
{Q} .quest-titel{{position:absolute;left:7px;right:7px;top:7px;height:27px;display:flex!important;align-items:center;justify-content:center;text-align:center;margin:0!important;padding:0!important;font-size:12.6px;line-height:13px;white-space:normal;text-wrap:balance;overflow:visible}}
{Q} .quest-unten{{position:absolute;left:8px;right:8px;bottom:9px;height:20px;display:block}}
{Q} .quest-balken{{position:absolute;left:11px;right:12px;top:1px;height:18px;margin:0!important;border:2px solid #17324a;border-radius:9px;background:#d9bd8c}}
{Q}.fertig .quest-balken{{background:#fff8dc}}
{Q} .quest-stand{{font-size:11.5px;line-height:14px;color:#3b1a0c;letter-spacing:-.1px}}
{Q} .quest-symbol{{position:absolute;left:-1px;top:-3px;width:26px;height:26px;z-index:2;border:2px solid #17324a!important;background:#fff7e2!important;border-radius:50%}}
{Q} .quest-symbol img{{width:20px!important;height:20px!important}}
{Q} .quest-truhe{{right:6px;bottom:6px;width:30px;height:30px;z-index:2}}
@media (max-width:375px){{html .quests.quests.quests{{gap:5px!important;left:6px;right:6px}}{Q} .quest-titel{{font-size:11.4px;left:9px;right:9px}}{Q}.fertig .quest-stand{{font-size:10px}}{Q} .quest-symbol{{width:24px;height:24px}}{W}.spenden .w-symbol img{{width:30px!important;height:30px!important}}{W}.spenden .w-symbol.w-symbol{{right:10px}}}}
html[data-event] #kopf#kopf#kopf#kopf .waehrung.waehrung.waehrung.waehrung{{background:#1f435f!important;border:0!important;border-radius:12px!important;box-shadow:{ra('#e0b355')},0 3px 0 #0f2334!important}}
html[data-event] #kopf#kopf#kopf#kopf .waehrung .w-wert.w-wert.w-wert{{font-family:'cinzel',var(--schrift-titel)!important;font-size:22px!important}}
"""
open(N+'/v61.css','w').write(c)
