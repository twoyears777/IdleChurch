-- Idle Church 1.27.0 – Name „DESERT“ (Lukas 27.12.2026) in der Beschreibung des Schalters im Admin-Panel. Die Stufe (Tester/an/aus) bleibt, wie sie ist.
update public.idlechurch_schalter
   set beschreibung = replace(beschreibung, 'Wüstenrunde', 'DESERT'), notiz = replace(notiz, 'Match-Spiel in der Wüste', 'Match-Spiel DESERT')
 where name = 'match';
