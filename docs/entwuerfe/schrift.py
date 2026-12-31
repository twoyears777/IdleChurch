import base64
def ff(N,n):return f"@font-face{{font-family:'{n}';src:url(/hudfonts/{n}.woff2) format('woff2')}}"
def css(N,zahl,text,gr,kl,farbe,schatten,ertrag,lab,labf,labs,qs,einf):
  o=ff(N,zahl)+(ff(N,text) if text!=zahl else '')
  return o+f"""html #kopf#kopf .waehrung .w-wert.w-wert.w-wert{{font-family:'{zahl}',var(--schrift-titel)!important;font-weight:400;color:{farbe};text-shadow:{schatten};-webkit-text-stroke:0!important;filter:none;letter-spacing:0}}
@media (min-width:376px){{html #kopf#kopf .waehrung.spenden .w-wert.w-wert.w-wert{{font-size:{gr}px!important;line-height:{gr}px!important}}html #kopf#kopf .waehrung:is(.segen,.prestige) .w-wert.w-wert.w-wert{{font-size:{kl}px!important}}}}
html #kopf#kopf .waehrung.bereit .w-wert.w-wert.w-wert{{color:#4a1f12;text-shadow:0 1px 0 #fff3b0}}
html #kopf#kopf .w-pro-sek.w-pro-sek{{color:{ertrag};font-family:var(--schrift);text-shadow:none;-webkit-text-stroke:0}}
html #leiste#leiste .leiste-knopf small.small,html #leiste#leiste .leiste-knopf small{{font-family:'{text}',var(--schrift-titel);font-size:{lab}px;line-height:14px;color:{labf};-webkit-text-stroke:0;text-shadow:{labs};letter-spacing:0}}
html .quests .quest .quest-titel.quest-titel{{font-family:'{text}',var(--schrift);font-size:{qs}px;line-height:12px;padding-bottom:3px!important;margin-top:-1px;letter-spacing:0;color:#4a1f12!important;filter:none;text-shadow:none}}
html .quests .quest .quest-stand.quest-stand{{font-family:var(--schrift);font-weight:900;font-size:11px;letter-spacing:-.2px}}
html .quests .quest .quest-balken.quest-balken{{margin-right:28px!important}}
html #leiste#leiste .gratis-abzeichen b{{font-family:'{text}',var(--schrift-titel);color:#4a1f12}}{einf}"""
def alle(N):
  h='0 1px 0 rgba(255,236,200,.65)'
  return (css(N,'cinzel','bree-serif',22,17,'#f8dc9c','0 2px 0 #1e0f05','#ffd27a',12,'#371a0a',h,12,"@media (max-width:375px){html #kopf#kopf .waehrung.spenden .w-wert.w-wert.w-wert{font-size:16.5px!important}html #kopf#kopf .waehrung:is(.segen,.prestige) .w-wert.w-wert.w-wert{font-size:13px!important}html #leiste#leiste .leiste-knopf small{font-size:11px}html .quests .quest .quest-titel.quest-titel{font-size:11px}}"),
   css(N,'berkshire-swash','berkshire-swash',24,19,'#4a1f12','none','#2c701c',11.6,'#4a1f12','none',11.7,"@media (max-width:375px){html .quests .quest .quest-titel.quest-titel{font-size:11.2px}html #leiste#leiste .leiste-knopf small{font-size:10.6px}}"),
   css(N,'almendra','almendra',25,20,'#fff1cc','0 2px 0 #0f2334','#ffd86b',12.4,'#371a0a',h,12.8,"@media (max-width:375px){html .quests .quest .quest-titel.quest-titel{font-size:11.8px}html #leiste#leiste .leiste-knopf small{font-size:11.4px}html #kopf#kopf .waehrung.prestige .w-wert.w-wert.w-wert{font-size:13px!important;padding-left:2px}}"))
