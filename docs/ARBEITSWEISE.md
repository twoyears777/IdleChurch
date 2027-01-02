# Idle Church – Arbeitsweise (Claude Code)

Umgezogen aus dem claude.ai-Projekt „Idle Game“ am 01.12.2026. Ab jetzt ist das Repo die Quelle für alle Regeln; die Google Docs/Sheets bleiben wie bisher in Gebrauch (Lukas, 01.12.2026).

## Voraussetzung: Connectoren
Claude Code braucht Zugriff auf Google Drive/Docs/Sheets, Canva und Supabase (claude.ai-Connectoren, gleicher Account). Prüfen mit `/mcp`. Fehlt einer: Lukas Bescheid sagen und nichts „von Hand“ nachbauen.

## Links und IDs
Stand-Version des Spiels: nur in `CLAUDE.md` (Stand-Zeile). Repo: `twoyears777/IdleChurch`, Live über GitHub Pages aus `main`.

### Docs, Sheets, Ordner
| Was | Name | ID | Hinweis |
|---|---|---|---|
| Sheet | „Idle Church – Planung“ (bis 01.12.2026 „Neue Charaktere“) | `1Qe9nmkmnTBx7goLuDkmJPS84gxT4Pf8hWLMLnrXe6sI` | Ablauf: `docs/START-ABLAUF.md` |
| Drive-Ordner | „Idle Church – Release-Pläne“ | `1tpOmORuJmDfsZIDMwLzSmf9s9Fg67fU2` | ein Google Doc pro Version „Idle Church – Release-Plan X.Y.Z“ (Tabelle unten); vor dem Anlegen im Ordner suchen, ob es schon existiert |
| Sheet | „Idle Church – Balancing“ | `13aoH0O5pQE1WkWxegXWWUfYwdSRMbS49Qwb5-nOePXY` | Skill `werte-checken`, `docs/BALANCING.md` |
| Doc | „Idle Church – Design-Leitlinien“ (Ordner Assets) | `1TlK0WcVIJKHutDWIzLKwHRsZzlFN3ko87S6yNYHp2EU` | Ton, Humor, Kitsch-Verbote, Szenen-Regeln; Lukas bearbeitet es direkt |
| Sheet | „Idle Church – Karten (Sheet)“ (selber Ordner, ab 07.12.2026) | `16u8MHKBPYmW_GV17Jx8bi9OMzotbFlvlGU3O9YW1rFI` | siehe Abschnitt „Karten-Sheet“ |
| Doc | „Idle Church – Karten“ (Archiv bis 0.58.0, nicht mehr pflegen) | `1I_OAZRY7wuqRqUpk0ACJi5TIQY31cVzEEYYSfkVMIT4` | nur lesen |
| Doc | „twoyears Studio“ (Studio-Release-Log) | `1Nbq1cxtLI1tYiNHKZjJG455G9TZY9ozyf4l0KbQhseU` | alle Projekte, nach Tagen (ab 02.12.2026, vorher nach Kalenderwoche) |
| Drive-Ordner | „Idle Church – Assets“ | `1Lanx-PC8wYqzmXoyHfcGQ9_wqJJPwWfc` | Unterordner Spielwelt `1ThPU1DYAZGK9N-W_AERuNPZW6-JCrhXA`, Symbole `11cA9uHYXqMkTHFgaxF56rL2AFJf4hd9K`, Karten-Hintergründe `1GUj_pa053zKVRhkBO3BSxFX0vBz2PwfM` |
| Sheet | Assets-Übersicht (zu „Idle Church – Assets“) | `1jhZdWYing_hIr4wtD0_YYiffsagKNPTR9QBUS3aCNSo` | pro Grafik eine Zeile |

### Server und Canva
| Was | Name | ID | Hinweis |
|---|---|---|---|
| Supabase-Projekt | „manna“ (geteilt mit einer anderen App) | `atdfiktajxmhjqrhwgbb` | Tabellen `idlechurch_*` (RLS, nur über RPCs); SQL-Stände in `werkzeuge/sql/`, Admin-Befehle `werkzeuge/sql/admin.sql`; alte Tabelle `idlechurch_rangliste` (bis 0.20.0) ohne Funktionen, Entscheidung Lukas |
| Canva-Design | „Idle Church – Export 2 (ab 0.33.0)“ | `DAHckpSpCPI` | Export-Design bis 1.11 (63 Seiten, voll) (Ablauf unter „Canva-Assets“) |
| Canva-Design | „Idle Church – Export 3 (ab 1.12.0)“ | `DAHeSKBHgqs` | aktuelles Export-Design (ab 1.12.0, Jüngerschaftsschule Seiten 2–4) |
| Canva-Design | „Idle Church – Ministry-Gebäude (Export)“ (bis 0.32.0) | `DAHcOurUO84` | 102 Seiten, nicht mehr bearbeitbar |

### Release-Pläne (Google Docs im Ordner „Release-Pläne“)
| Version | Doc-ID |
|---|---|
| 0.82.0 | `19f49FMpmZz53x49j6qu80dG5Muzv_LlsHk5mm8MIlY8` |
| 0.83.0 | `1sAEarGMzd66PQUuzCRJF9ZDW_ULQHnTPF_sskotuHB0` |
| 0.84.0 | `1ph2zuSh2M7mggNJnaG4I8EW0ecogI-1I_0bUDzoblcc` |
| 0.85.0 | `1Sd2FK9N0ZxB_-YpvqEpXBjz78tw726lKdPS9qJxoZNI` |
| 0.86.0 | `18JicPiMvp7DsmPYd_U5ichEBybUSKU-xePQB8HETr_Q` |
| 0.87.0 | `1AENA0TbTSwOVdcFg0uMYPlHU2vpK6qDAB7dhH9Ja-Uc` |
| 0.88.0 | `1n3nio0aOrM3R2iH3joUkMb54GX8UJ62AUXbkTqvTUKc` |
| 0.89.0 | `15AQVtxhJhCkaC2brLzlFfITypNdzAN4dmodxeYuO2bw` |
| 0.90.0 | `1MZCh7RayQaBef5TpAheNIzWdBkAIg1S6W_p23Rjn8Ug` |
| 0.91.0 | `1KrQ8wmZHqLuYxSPlb7opVsyZuOBCRfTnqIs9gn-yWl4` |
| 0.92.0 | `1qCkSNlNXwrd7qQ9TWXWIq9oMO7GEra2wkSC5r2tU2Mk` |
| 0.93.0 | `16ZYP8hLVANr-gFGE9spsBxMJ3eCGaO32LOCmZC0zD1s` |
| 1.0.0 | `102an8NXRRshImFY1Z8sdokreJRKTuvdJpEl8W1CWRco` (Doc-Titel noch „0.99.0“) |
| 1.1.0 | `1u9k8nq1OzRo6dIvmFZ1BC8OX5jwuubccWblGR9i8aho` |
| 1.2.0 | `1Tl7e1Qn6ZRUTU1np64I-FlbK6jklO48oSEH-QsD4xKo` |
| 1.9.0 | `1fJ7UODLE8n7WaPsdVWcuybq3VYVIL7fRIo3-fG1IL4w` |
| 1.10.0 | `1LkmTtUBYE3wAxflE8dn0LszX9rrXVxRlHhXBnQ95e0U` |
| 1.11.0 | `11xilx_7OUSg_VxvsoixkgI5M4tbwAw7WTe3t52ls_18` |
| 1.12.0 | `1b3PBw3oB_9DMrrGsGGQ1BS35I3ppC5FwLH0q9-OSB1o` |
| 1.13.0 | `19OAfrEyNA8G_aie8j5Vp7_l4_UDQmNvyiKOUqrcP0Ow` |
| 1.14.0 | `1tzGel40ZXamvALDOwHCCaCFjhhGavgJub15ULUIVILg` |
| 1.15.0 | `1ko5n9gxjYYs_MBo8UqclN5dbv39gCgNVH76CIlSYlVM` |
| 1.16.0 | `1Rl0MJj6FP7CBrAa37zoMxi2AuDSjJ750icMKG4qswGg` |
| 1.17.0 | `17hqRUjygrlAvH6tMV-qcbitIGRs2cIRHw73kkCGQdpQ` |
| 0.95.1 | `10F8JPH6L7iEI3FBy2zR8T8nMG6zBH2Y8AXQ9SGK_B04` |
| 0.81.0 | `110ANtE2c--VrEmt4-fTNyW49RMH9zuucubh6Z-J25fE` |
| 0.80.0 | `10xkQhy1kVhnBFbTIaqkjh4uQl0SQA1DZBuyH47-hHj0` |
| 0.79.0 | `11RjWuT_XsR7EAvUR1Ikseq7ADG3Gr38fdX6nlPLqHuU` |
| 0.78.0 | `1wmQkpO3DsyZ42b4hk67xGTBGdGC27HXNUBul8LvmksQ` |
| 0.77.1 | `14_E3YI2rSFUcHYkAXfw94bUy8AE-ueLE6-ULYBZ_gp8` |
| 0.77.0 | `1vBgUzJKbh8vDSfGXNwtTLd_EasfuycqmoS3G5d09zLo` |
| 0.76.0 | `1E3ds0e5aKsclhttmNJup_H7sktkfaSW27NTBjIwrFO8` |
| 0.75.0 | `1daFXlE45Og3luLUbiadIqynQOtaI3VoTC3hVmJ0PEZk` |
| 0.74.0 | `10anUEI1QzFjHueJViHubt1QaRQ_3t19QvTXKQ_4hb50` |
| 0.73.0 | `1fedHEVeobJwJCiQKyBSeWS_VK6Je2-MHUg3GenCPiiU` |
| 0.72.0 | `1ukk3YJocZQcGpr7T_eTQl9eY5IM-yGFZAS8-ijiuYXY` |
| 0.71.0 | `1t9upg-va1_W49g6okhMdoMIp49SM8Y6yHnzCoOFuNeE` |
| 0.70.0 | `1nZFXCeqxQL6d72xeHbHNYERyDT9soHNWdsNYS5Bz7eo` |
| 0.69.0 | `1tq4gDW-YFMHEX83Io6zy4F8zeS12JCammCuvSYxBCJc` |
| 0.68.0 | `1lc_qjxsE9VuIHDflSkgo8G7GwGsHcS5kn_CnGSQSuLU` |
| 0.67.0 | `1Bwhcr45AGC8dpAurLjgnINOgmODzcysgf0i9fLoP50M` |
| 0.63.0 | `1f2u2cZqUgiLVqT61z7jK2eu-muu-AA-A2Ac8xb1elcY` |
| 0.62.0 | `1lahlNC7G0-ukCrGelyHaG23DtSmj2NdsHqtKO4C1_hc` |
| 0.57.0 | `1myrMK1qIJHTnaAaXXeXV1VmF9Chf_jnu_6jh5DMyjKg` |
| 0.56.0 | `1RL7GkPwf1ct7ojMIBBNhvDFIMpbPcSizVvghF1G75h0` |
| 0.55.0 | `1UXvA1y2ziSG5JNhdbSJNdsXAIJM1fYj7GS8uxas1JZI` |
| 0.54.0 | `1mi-AToTNxNbISVFeGe-4EfzcFiMqh-sFYFwo2iy3LcU` |
| 0.53.0 | `1CUgyBT5IAFQIOXnHdqJsg9ii7jP4D1CdCzp_AEvKYss` |
| 0.52.0 | `1P0_SsZ7huUP-ulFUAR3v16c2KpyxHB_dMIbZp32XsI8` |
| 0.51.0 | `1QMFZeau6giFxluFvjplAXtYJopbEphhqUNFwCdvvRAU` |
| 0.50.0 | `13XQLSXaQuLUzmlt67Lz2rqZuu2elqW2599YHuINNhhU` |
| 0.49.0 | `19LRC3mR5KGTESIqAZwofimUkSnNK1O9BIWU0xHVEOsU` |
| 0.48.0 | `1hlPRFX7az9TFBctOrxpI_69JeqVGkcO1dxrnhq6vdUw` |
| 0.47.0 | `1qiDilmWvUU8DHTW2tFOFMLqHgy-X_HAE5GWBzpoYiI8` |
| 0.41.0 | `1cuXKic0gVlrhWv05768x4T8Nu8CSpzeelQ5tllHPvzA` |
| 0.40.3 | `1k2wp0tvEqEJngxAHGbUK6Iy4F3kC8bclDB0oqWr4vT4` |
| 0.40.0 | `1UlOvhLW8JLc71mihYijt7jl1ddsdf0I8AmDxypyLjcM` |
| 0.39.0 | `1AR5GoA46JIarRmdPV6QEH_Si5-t82mjixeJTaE1TuRk` |
| 0.38.0 | `1dFCRgVaKJiFt3Zq8C46sOd7YKLfndhs2SQp7E2xGrSA` |
| 0.37.0 | `1D-nIJSZ-ErEB_e5IwS4ddnlVFCn0AGmGkUg5bY1__Xs` |
| 0.36.1 | `1uwKEVY5qs92_pHIgkfzM1LfAwo7dxxLKhZDn3yt1MsM` |
| 0.36.0 | `1BpLSfayRf_7d_sqpPhVoMtsgQEzCfQrGmcZNE1jifB4` |
| 0.35.2 | `1to8e1VaXEMExXZjvt0JAutKCPW0OfLB9KCJGogU3l68` |
| 0.35.0 | `1pFI7x1_fjeixPGlvP0Wy50mflMcpeHRIqLExsfGPnZQ` |
| 0.34.0 | `1p4CltP_VEzYDO-aRHgNsnEjViLtX-qfq9av5_bT06q4` |
| 0.33.0 | `1NhMwH1EnGcVSUdqGatqQ71qmGPj1UN9NFR10JMKSmmE` |
| 0.32.0 | `1ZcP2PNjRiG_mbBpRzr9Mcpv0WLvcuOfjsfGKPCq09Z0` |
| 0.31.0 | `1--9zbdJc5t_7vc9PFv4LYVrctr-wDCYnmnU_ulXSj8M` |
| 0.30.0 | `123ZDNRyZDSiHKEk8BcUDDDGdNut2v1PnjoWf3PaPz6Y` |
| 0.29.0 | `1SOzlk9XfQy9BP93pzppxwB68DnK6JMKWD7zB0uIy6Bg` |
| 0.28.0 | `1ozRiUPPswYFGDHdA4MAbaphUCMiw4Sc1a4fr1Mv65vI` |
| 0.27.0 | `1CBhx33aEtWO-bifAXOxGNu27BVj_bRILueN6QEkW2do` |
| 0.26.0 | `1KQ99ook1Mqss-TY_10769CSr6Q65UNn2RUOaMzulLYk` |
| 0.25.0 | `1K4o636gFxUV2JMegI7iC87RCy5-8VOv9Kem9GXpsbaU` |
| 0.24.1 | `1NTrTMN3vnCUmAZ0T3vzpyck0S9GbkbjFHxXzWCffyUE` |
| 0.24.0 | `1jqw8Eyo0c_SewktM9NsjQM8bCt5xWVoroWtf0Kl9r60` |
| 0.23.1 | `1OqUBmSPW3jDENFA1k5-lFFyUk9uyQJtnvDxyHacSrjA` |
| 0.23.0 | `1qylSh7oXfnQZVJcD-Q9XXYhMvNu5aPeNfNSq1y8T-Os` |
| 0.22.0 | `14lDlDF2TbrqD6lMlkTCIc8xhFK2YckfrKVZ5mAP_rS0` |
| 0.21.0 | `1mdCLtRFyPRjrJLdHa2yD3wbtdGNe0fAYnrz4QBj1iyE` |
| 0.20.0 | `15BMLtzuoARh0TDz2maWp_KazAwYWATziLSdTo5MSFIA` |
| 0.19.4 | `1oaJDBfhgPoZBHcyKZ-nbmJ8JXUZ9Q1BpSKRO69XbZqg` |
| 0.19.3 | `1k5I_ZFi0tBEkIQDAsSsjYzZMe1AG6zqie7z36XZ8XdU` |
| 0.19.2 | `1dyCEvdN2Ze09wN5VZz8gRvHM2KBA7WolgBxz_VY3-VA` |
| 0.19.1 | `1IBZ1myYnsvjTyxXbXgYPaW70VnElxkN8dOdRFIp8zE4` |
| 0.19.0 | `1PQkRrB_h4-2KAW0EIva3fwdEjpjD4PBNK5FyQEqsrnY` |
| 1.18.0 | `17W7IkpNpfbDW9go44_pZyXkxrth9H81BzSg90UXct3g` |
| 1.19.0 | `1IWzojK34pOtXNmsp_7MY7bAyLAswZ7g9Ckfin-JIcI4` |
| 1.20.0 | `1amV9QM704N-0wGUCTOdbAvn_00y04DZFF3UKcZOgvOc` |
| 1.21.0 | `1JTnLB9jOp1IlSeFiE_8WEBf89GOdbBZVOFjthwNxG1o` |
| 1.22.0 | `1ekxQ8QVjv285fe3qAASGcF4AxLGy_jlY47IVqFLSq2g` |
| 1.23.0 | `17bZdjLtONN-v4xj3xYEPjOLFDMwU2h119jI8rMSlg-s` |
| 1.25.0 | `1D7VRIfU9IAM1015aL7mtXyaSFXaYforw-6IlYkjlKXI` |
| 1.26.0 | `1xUGkIFr6_iv-4ImQXkTrW7dgKcZfiJOstd8PjgJJPvk` |
| 1.27.0 | `1GEC0WDeHHLuQ7Axgcgs21Q3G6x5Um8abv8xC0USYpmw` |
| 1.28.0 | `1zAj0pZ7YFpvxdXx3Nt4p89OTrVekzd8s9TulJD4hg7E` |
| 1.29.0 | `16No5JFnYfONuUD6rO9mOVJ6Q6kaVsQzgxQoOvZiENBA` |
| 1.30.0 | `1Y6RocDrGzTCLLONBkHp_d2vVVVTJlggss0PQL3c_2XQ` |
| 1.31.0 | `1T5kspkIWumq0nETkodbJgoUlF7XXeGFwXqESy0qT974` |
| 1.32.0 | `1DDBScpMEX_lDmLzH4Fytq_t3i-BLlssz4kgxZB44kC8` |
| 1.33.0 | `1bcmkLWQnZTisiSMbfVPlqVSHpyLmdkUFCiD2dPB_7f4` |
| 1.34.0 | `1jdooGb5I7QPsfhU400fG7DF1W3UyckpYKkltd0vVaBE` |
| 1.35.0 | `1G3vP2CRIAhj13rtubwTc33u_ioJDhq3HFT4gjQNN1LA` |
| 1.36.0 | `1HhnOnA0-3gT0Jk8hs9x1GzhskIaBdBs9fLdOXmOofLA` |
| 1.37.0 | `1bv0wyhvK8CcTRSpiNXVOd9TKjWMwAQLcIEGJ4ksOvTo` |
| 1.38.0 | `1VctKgciXbBUW1waIaNB0F3Uz350tKVivj1-mPec0izk` |
| 1.39.0 | `1S7XdsrKJhcELmP1Z0-HI8CA7094_U7TqlzvO2krwuMo` |
| 1.40.0 | `1d6mTdzQNrL0JFKZ-jSaSASIo0WY85XL61o53Fekb6Ks` |
| 1.41.0 | `10ecFwLX5lyIci-V6_-oFNHFUecpHVkRG91GqQfugdr8` |
| 1.42.0 | `1P996127WaYPNwb1dspSYy2RX5t8XxS19op-5K8nTK1k` |
| 1.43.0 | `1uiKVVI1C1Wb0B0MpH6c6AejMHwklK3xTQYPE0huBJYU` |
| 1.44.0 | `11b3RYy7ipAwt_7axwjmLbaKScgO4CF0r3vHHVa2VbpA` |
| 1.45.0 | `1ZcjZaRNc1rRu81UuygCfKErD5aXSF5X-glNuvIxSLCA` |
| 1.46.0 | `1scTV6ezQ4p1UBKBnROmjLQvjsekGVLqkzbh79RJJuCs` |
| 1.47.0 | `1b01i_QG4YRZkCH_iPoVz1G5nlbr0d4YwPqYO6fQGYyg` |
| 1.24.0 | `1hrX7Q0qcrFw-xzcUPx44BlonqzDBYTqAtUYzP263VeE` |

Doppeltes leeres Doc „Release-Plan 0.11.0“ (`1hUvEfTmMYA4tKAHnY79Co-zB8U-zSX3IgCuzsPkQ8ug`) nicht benutzen.

## Ablauf pro Update
1. Plan im Chat, auf Go warten. Dabei Karten-Sheet lesen (Spalten „Ändern“, Übersicht „Weitere Wünsche“): Änderungen von Lukas kommen mit in den Plan.
2. Zweig `vX.Y.Z` von `main`.
3. Bauen, `npm test` grün; im iPhone-Format prüfen (390 px, zusätzlich 440 px für Lukas' iPhone 17 Pro Max), nur bei sichtbaren Änderungen; dann vor dem Release auch `npm run geraete` (Android 360/384 px + iPhone, alle Menüs: Ersatzschrift, Überlauf, Leiste). Balancing: `npm run sim` / `npm run sim:prestige`; ab 1.8.0 bei geänderten Zahlen vor dem Release `npm run balancing:check` (Zielbänder, Stand je Version in `docs/balancing-stand/`, ROT nur mit Lukas' Wissen; `docs/BALANCING.md`). Neue Dateien: `npm run dateien`.
4. `version.json` hochzählen.
5. Release-Plan-Doc pflegen (Aufbau unten).
6. Bei „live“/„veröffentlichen“/„release“: Release-Plan-Doc und Karten-Sheet frisch lesen; Neues seit dem Plan → nachfragen. Prüfen, ob alles aus dem Plan gebaut ist; fehlt etwas, fragen (bauen / ohne live / warten). `git fetch origin main`, Fast-Forward prüfen (ggf. `main` in den Zweig mergen, nie rebase/force), `git push origin vX.Y.Z:main`. Live-Uhrzeit = GitHub-Pages-Deployment (`gh api repos/twoyears777/IdleChurch/deployments`, UTC → deutsche Zeit).
6a. **Standardtext „Wir haben IdleChurch weiter verbessert!“ ohne Nachfrage; nur ein abweichender Text (größere Updates) wird Lukas vorher wörtlich gezeigt, sein Okay abwarten (Regel 14 in CLAUDE.md).** Neuigkeiten in den Einstellungen (`js/inhalte/texte/neuigkeiten.js` → `neuigkeiten.versionen`): bei jedem Release oben einen Eintrag mit `zeit: 'TT.MM.JJ, HH:MM'` (Live-Zeit; Wunsch Lukas ab 0.44.0). Das große Fenster `neuigkeitenMeldung` nur nach Freigabe (Regel 13). **Hotfixes (X.Y.Z mit Z > 0, reine Fehlerbehebungen) bekommen keinen Eintrag** (Wunsch Lukas 08.12.2026: Spieler sollen nicht sehen, dass noch gefixt wird).
7. Release-Plan: Status „LIVE seit TT.MM.JJJJ, HH:MM“, Abschnitt „X.Y.Z Veröffentlicht“ ausfüllen.
8. Studio-Log eintragen (Format unten), dabei die Arbeitszeit mitpflegen (Tages-Zählzeile + Wochentabelle).
9. Karten-Sheet aktualisieren (Abschnitt „Karten-Sheet“).
   Balancing-Sheet „Wert im Spiel“ aus `main` aktualisieren (Skill `werte-checken`, Teil C; ab 0.22.0).
10. Sheet: Gebautes in Tab „Erledigt“ verschieben (siehe START-ABLAUF).
11. Repo-Doku nachziehen: `CLAUDE.md` (nur Stand-Zeile), `docs/ARCHITEKTUR.md` (neue Dateien/Funktionen kurz), `docs/SPIELKONZEPT.md`, `assets/LIES-MICH.md`, `assets/STIL.md`. `docs/NAECHSTES-UPDATE.md` auf die nächste Version umstellen und deren Release-Plan-Doc gleich anlegen.
12. ~~Feedback checken~~ – gestrichen (Wunsch Lukas 11.12.2026: Feedback steht im Admin-Panel). Skill `feedback-checken` nur noch, wenn Lukas „Feedback checken“ schreibt.

Ab 0.16.0 (Lukas): gesammelt wird bis zum Schluss, gebaut alles auf einmal direkt vor dem Release; Wünsche, die beim Bauen dazukommen, gleich mitbauen. Wünsche ohne Go wandern in die nächste Version.

## Release-Plan-Doc: Aufbau (wie bei Manna und Church-Sim)
- Fette Zeile „IDLE CHURCH · RELEASE-PLAN“, darunter Überschrift 1 „Version X.Y.Z“.
- Status-Zeile, Teile mit „ · “: vorher „NOCH NICHT LIVE · Gebaut: X.Y.Z-n auf Zweig vX.Y.Z (Commit …) · Live in der App: … · Stand: TT.MM.JJJJ, HH:MM“; live „LIVE seit TT.MM.JJJJ, HH:MM · Live in der App: X.Y.Z-n · Link · Stand: …“, darunter „Alle Wünsche dieser Version sind gebaut und live.“
- Ein Abschnitt pro Wunsch: Überschrift 1 „X.Y.Z Titel“, 1–2 Sätze (was, von wem), fette Zeile **UMSETZUNG** mit Stichpunkten, Absatz mit fettem **GEPRÜFT** + drei Leerzeichen, ggf. **OFFEN**. Neue Wünsche = eigener Abschnitt; Nachträge als Stichpunkt.
- Vorletzter Abschnitt „X.Y.Z Veröffentlicht“, zuletzt „Später (nicht in X.Y.Z)“ (nie Fertiges darunter).
- Achtung: `replaceAllText` übernimmt die Formatierung des ersten Zeichens – bei GEPRÜFT/OFFEN danach Fett im Rest entfernen.

## Studio-Log „twoyears Studio“
- Gliederung nach Tagen, neueste oben (Wunsch Lukas, ab 02.12.2026; keine Kalenderwochen-Überschriften mehr). Tag-Überschrift = Überschrift 1, fett: „Wochentag  ·  TT.MM.JJJJ“ (z. B. „Mittwoch  ·  02.12.2026“), darunter graue Zählzeile „N Releases  ·  Idle Church n  ·  Manna n  ·  Church-Sim n“ (nur Projekte mit Releases an dem Tag).
- Ein Tag beginnt um 5:00 Uhr: Releases zwischen 0:00 und 4:59 gehören zum Vortag (die Uhrzeitzeile unter dem Eintrag zeigt trotzdem das echte Datum). Tage ohne Release bekommen keine Überschrift; fehlt der Tag, Überschrift + Zählzeile oben anlegen. Zuklappen der älteren Tage macht Lukas selbst (kann die Docs-Schnittstelle nicht).
- Unter dem Tag eine Überschrift 3: „Idle Church X.Y.Z  ·  Titel  ·  N Änderungen  ·  Größe“. Nur „Idle Church X.Y.Z“ verlinkt auf den Release-Plan (Inter 600 12 pt); „  ·  Titel“ Inter 600 12 pt #21242b; Rest Inter 400 10,5 pt grau #6b7380. N = Abschnitte ohne „Veröffentlicht“/„Später“; 1–2 kleines, 3–5 mittleres, ab 6 großes Update.
- Darunter graue Zeile „Wt TT.MM.JJJJ · HH:MM Uhr“ (Inter 400, 9,5 pt), neueste oben. Titel: 1–2 Wörter, professionell, frei gewählt.
- Geplante Versionen stehen mit „· GEPLANT“; beim Release nur das entfernen und Zeit setzen. Zählzeile des Tages, Projekt-Tabelle oben und „Stand:“ aktualisieren.
- **Arbeitszeit (geschätzt)** (Wunsch Lukas über die Manna-Sitzung, 02.12.2026) bei jedem Release mitpflegen: (1) Zählzeile des Tages um „ca. X h Arbeit“ ergänzen (z. B. „24 Releases  ·  …  ·  ca. 13,7 h Arbeit“; Tag von 5 bis 5 Uhr). (2) Wochentabelle unter der Projekttabelle (eine Zeile pro Kalenderwoche: Woche | Arbeitszeit | Manna | Church-Sim | Idle Church | Sandwich | Releases, darunter „Summe“): in der Wochenzeile „Idle Church“, „Arbeitszeit“ und „Releases“ nachziehen, dann „Summe“ neu rechnen. Idle-Church-Zeit = Lukas' Zeit aus den Prompts der Sitzung: Aktivitäten mit unter 30 Minuten Abstand = ein Block, je Block 15 Minuten Vorlauf und 5 Minuten Nachlauf; parallele Arbeit an mehreren Projekten zählt in „Arbeitszeit“ nur einmal. Genaue Regel: Erklärzeile ganz unten im Doc.
- Achtung: Text am Anfang einer Überschrift wird zu Normaltext → danach Überschrift 3 setzen; Länge beim Einfügen in UTF-16 zählen. Nie über die Grenze Link/Titel/grauer Teil hinweg ersetzen.

## Karten-Sheet
Ab 0.59.0 (Wunsch Lukas, 07.12.2026) ersetzt das Sheet das alte Karten-Doc. Tabs: Übersicht (Stand, Bilder, Anleitung, „Weitere Wünsche“), Charaktere, Ministries, Fähigkeiten, Level & Kosten, Seltenheiten, Änderungen.
- Werte nie von Hand: `npm run karten-liste -- --json` (`werkzeuge/karten-liste.mjs`) holt alles aus dem Spiel (dieselben Zeilen wie auf der Karte). Bei jedem Release die Spalten aus dem Skript tabweise neu schreiben (Zeilenzahl/Filterbereich anpassen, neue Karten unten).
- Handspalten (hell hinterlegt) nie überschreiben: „Bild-Stand“, „Gebäude-Stand“ (vorläufig/fertig; fertig = Lukas' eigenes Bild), „Ändern“. Bei neuen Karten „vorläufig“ eintragen.
- Lukas' Einträge in „Ändern“ und „Weitere Wünsche“ in den Plan nehmen; nach dem Einbau die Zelle leeren.
- Übersicht: Stand- und Bilder-Zeile nachziehen. Tab „Änderungen“: eine Zeile pro Release mit Kartenänderung (Datum, Version, Was).

## Canva-Assets (Claude Code)
- Vor jeder Generierung fragen, ob weitere Assets dazukommen; alles in einer Generierung bündeln; Gebäude/Figuren max. 2 pro Bild (Canva-Bild ca. 1776 × 896). Keine Probe-Generierungen. Lieber kein Symbol als ein unnötiges; vorhandene Bilder/CSS prüfen.
- Kostenlos ohne Rückfrage: Stilreferenz per `upload-asset-from-url` (raw.githubusercontent-URL aus `main`), Seiten im Export-Design anlegen, exportieren.
- Ablauf: auf weißem Grund generieren → im aktuellen Export-Design (ID in der Tabelle oben; bei ca. 60 Seiten per `copy-design` einer Seite ein neues anlegen, das alte mit 102 Seiten ist nicht mehr bearbeitbar) Seite anlegen (z. B. 2400 × 1350 für 16:9), Bild füllend einsetzen, als PNG exportieren → Export-URL lokal mit `curl` laden → in Python freistellen (scipy `ndimage.label` zum Trennen, Weiß vom Rand her entfernen, Maske 2 px schrumpfen) → Zielmaße (Gebäude 540 × 520 unten bündig, Karten-Hintergründe 720 × 576, Spielwelt-Figuren 320 × 400 (ab 0.40.3; aus Canva in 960 × 1200 schneiden, dann verkleinern) Kopf bei 8 px) → WebP. Bogen vor dem Schneiden prüfen (Canva lässt bei großen Bögen Motive weg).
- Danach ins Drive „Idle Church – Assets“ (passender Unterordner) + Übersicht-Sheet.

## Notfall: Funktion sofort abschalten (ab 0.79.0)
Lukas schreibt z. B. „Nachtvögel aus“ → per Supabase `execute_sql` (Projekt `atdfiktajxmhjqrhwgbb`):
`update public.idlechurch_schalter set stufe = 'aus', geaendert = now() where name = 'nachtvoegel';` (wieder an: `'an'`; nur Lukas/Tester: `'tester'` – neue Funktion erst live auf dem eigenen Konto prüfen, dann `'an'`).
Namen: `nachtvoegel`, `daemmerungsvoegel`, `partyvoegel`, `neuigkeiten`, `passbonus` (ab 0.80.0), `tagnacht` (Tag-Nacht-Rhythmus der Welt, ab 0.80.0), je Event `event:<id>` (`select * from public.idlechurch_schalter`).
Wirkt ohne Deployment beim nächsten Abruf (spätestens nach 1 Min. bzw. beim Öffnen der App). Neue Funktionen bekommen einen Schalter (`js/inhalte/schalter.js` + Zeile in der Tabelle). **Liste aller Schalter:** `js/inhalte/schalter.js` (Voreinstellungen) bzw. live `select * from public.idlechurch_schalter`.

Ab 0.81.0 geht das auch selbst im **Admin-Panel** (`…/IdleChurch/admin/` → Schalter). Neue Funktionen tauchen dort oben als „Neu – nur Tester“ auf; Lukas gibt sie frei. Ab 0.95.0 lässt sich „für alle an“ auch **planen** (Knopf „Planen …“, Datum/Uhrzeit, optional Meldung; wirkt spätestens ca. 1 Min. nach der Uhrzeit). Beim Anlegen eines neuen Schalters im SQL immer `beschreibung` (was er macht, was bei „aus“ passiert) mitgeben.
Notbremse Panel (z. B. Passwort verraten): `update public.idlechurch_schalter set stufe = 'aus' where name = 'admin';` und `delete from public.idlechurch_admin_sitzungen;` – danach Passwort im Spiel ändern, wieder `'an'`.

## Sonstiges
- Update-Benachrichtigung für alle Spieler bei jedem Release (gebaut 0.19.3) vor dem Live-Gang prüfen.
- Ziel später: iOS-App (App Store), nicht Steam.
