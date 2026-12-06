-- Idle Church 0.54.0 (Sicherheits-Update, Wunsch Lukas 06.12.2026): Passwort-Hash stärker.
-- Bisher: extensions.gen_salt('bf') = bcrypt mit Standardkosten 6 (alle Hashes begannen mit $2a$06$).
-- Jetzt: Kosten 10 für neue Konten; ein alter Hash wird nach dem nächsten erfolgreichen Login neu gerechnet.
-- Eingespielt am 06.12.2026 als Migration idlechurch_0540_passwort_hash_kosten und mit einem Testkonto geprüft
-- (Registrieren, Login richtig/falsch, Login mit altem Hash → neuer Hash; Testkonto danach gelöscht).
-- Die Funktionen werden an Ort und Stelle angepasst (genau die drei Stellen), damit kein anderer Teil abweicht.
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.idlechurch_registrieren(text,text)'::regprocedure);
  n := replace(d, $x$extensions.gen_salt('bf')$x$, $x$extensions.gen_salt('bf', 10)$x$);
  if n = d then raise exception 'registrieren: Stelle nicht gefunden'; end if;
  execute n;
  d := pg_get_functiondef('public.idlechurch_anmelden(text,text)'::regprocedure);
  n := replace(d, $x$extensions.gen_salt('bf')$x$, $x$extensions.gen_salt('bf', 10)$x$);
  if n = d then raise exception 'anmelden: Stelle 1 nicht gefunden'; end if;
  d := n;
  n := replace(d, $x$set fehlversuche = 0, sperren = 0, gesperrt_bis = null where id = k.id;$x$,
    $x$set fehlversuche = 0, sperren = 0, gesperrt_bis = null,
    passwort_hash = case when k.passwort_hash like '$2a$06$%' then extensions.crypt(p_passwort, extensions.gen_salt('bf', 10)) else passwort_hash end -- ab 0.54.0
    where id = k.id;$x$);
  if n = d then raise exception 'anmelden: Stelle 2 nicht gefunden'; end if;
  execute n;
end $do$;
