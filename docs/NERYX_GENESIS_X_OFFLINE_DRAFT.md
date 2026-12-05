# Produkt-Draft · erster GENESIS-X-Aufruf offline

**Stand:** Entwurf am Hauptcommit `8521b8f3a2cd466e236f827446e18e111face056`, nicht implementiert, kein PR aktiviert, keine Veröffentlichung. Scope ist der ausdrückliche GENESIS-X-Aufruf im normalen Chat, nachdem die PWA einmal erfolgreich online eingerichtet wurde.

## Abhängigkeitsabschluss

[`app.js`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L152-L187) lädt in dieser Reihenfolge acht Skripte. Der Client startet einen Worker; dessen [`importScripts`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/modules/genesis-x-ambiguity-worker.js#L1-L4) ergänzt zwei lokale Module.

| Pfad | Git-Blob-Bytes |
| --- | ---: |
| `modules/genesis-x-ambiguity-client.js` | 2.237 |
| `modules/neryx-genesis-x-research-bridge.js` | 2.944 |
| `eval/neryx-genesis-x-routed-research.js` | 2.358 |
| `eval/neryx-genesis-x-61-decision-gate.js` | 3.013 |
| `eval/neryx-genesis-x-62-qwen-intent.js` | 4.902 |
| `eval/neryx-genesis-x-63-natural-intent.js` | 1.715 |
| `eval/neryx-genesis-x-64-quality-gate.js` | 1.992 |
| `eval/neryx-genesis-x-chat-bridge.js` | 3.351 |
| `modules/genesis-x-ambiguity-worker.js` | 1.800 |
| `modules/genesis-x-tools.js` | 2.930 |
| `modules/genesis-x-ambiguity-gate.js` | 3.282 |
| **Zusätzlich zur App-Shell** | **30.524** |

Statische Basisabhängigkeiten wie Orchestrator und Fachrechner bleiben in der normalen App-Shell. Das eigenständige `modules/genesis-x.js` ist **nicht** Teil dieses nachgeladenen Aufrufs. Die normale [Chat-Brücke](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/eval/neryx-genesis-x-chat-bridge.js#L56-L63) setzt `useQwen:false`. Die optionale separate Modell-/Laborkette (dynamischer Prototyp-Client, iFrame, WebLLM/WebGPU, Gewichte oder konfigurierter Modellserver) ist kein Bestandteil dieses Vertrags. Für den geprüften model-freien Graph wurde keine weitere Ladeabhängigkeit gefunden; ein Browser-Netztrace ist die spätere Gegenprobe. 30.524 ist Rohgröße, nicht Speicherpeak, Netztransfer oder Ressourcennachweis.

## Kleiner Cache-Vertrag

- Die bestehende Service-Worker-Mechanik beibehalten, nicht einen neuen Cache-Dienst einführen. Feste versionsgebundene Datei-Zuordnung für Shell und bewusste Zusatzliste; nur lokale HTTPS-URLs im App-Bereich, keine Defer-/Preload-Ausführung zusätzlicher Skripte. Keine Verzeichniscrawls, Testseiten oder externen Downloads. Abhängigkeiten über eindeutige Version/Identität binden; Antworten vollständig lesen, erwartete Identität prüfen und Redirects, Fehler, unerwartete Typen oder unvollständige Dateien ablehnen. Eine Headerprüfung allein ist kein Nachweis identischer Dateien.
- Neue Generation getrennt schreiben. Bereit-Markierung mit exakter Versions-/Inventaridentität erst nach sämtlichen erfolgreichen Schreiboperationen; bei Fehler/Abbruch darf die Aktivierung nicht abgeschlossen werden. Den vorherigen vollständigen Cache nicht überschreiben oder vorzeitig löschen. Store und Worker-Lebenszyklus sind **keine globale Transaktion**: Vollständigkeit vor Aktivierung erneut prüfen, ältere offene Clients versionstreu bedienen, alte Generation erst nach sicherem Ende ihrer Nutzung freigeben. Ein physisch verlorener ganzer Cache ist davon nicht abgedeckt.
- Eine Seite und ihr Worker müssen dieselbe Release-Generation sehen. Kein unkontrolliertes Mischen aus einem netzfrischen Shell-/Script-Stand und einer alten Worker-Generation, insbesondere solange ein Update unvollständig ist. Auto-Aktivierung nur wenn belegbar kompatibel; andernfalls alte Generation bis zum geeigneten Wechsel weiter bedienen. Kompatible Konfiguration lieber aus bestehendem Schritt ableiten als eine neue parallele Installationsarchitektur bauen.
- GENESIS startet weiterhin nur auf ausdrücklichen Auftrag. Keine Änderung an der Modell-Opt-in-Grenze, keine neue Speicherung oder Veröffentlichung. Forschungsstatus bleibt `reviewOnly:true,publishable:false`. Fehlt verlässlich bereitgestelltes Material, Status „offline nicht verfügbar“, nicht eine bestätigte Regel. Nicht garantierbar: erster Aufruf ohne jede vorherige Installation, Cache-Eviction, OS-Quoten oder Private-Browsing-Speicher nach Schließen.

## Abnahme vor Implementierung festgelegt

| Test | Erfolgskriterium und Widerlegung |
| --- | --- |
| **Kaltstart in WebKit und Chromium** | Neue Browserprofile, alte Cache-Generation ausgeschlossen; einmal online installieren, kontrollierenden Worker abwarten, **GENESIS X vorher nie aufrufen**. Ursprungserver tatsächlich beenden, offline neu öffnen, dann erstmals ausdrücklichen Auftrag geben. Separat aufrufbar für eindeutige, mehrdeutige und unbestätigte/ungültige Fälle. Status/Worker tatsächlich beobachten, nicht nur UI sichtbar; warmer Cache macht die Probe ungültig. |
| Inert und begrenzt | Normalen Chat vor GENESIS normal bedienen: keine Ausführung des Forschungsworkers/Modells durch bloßes Caching. Beim ausdrücklichen Auftrag nur lokale erwartete Dateien und Worker; keine Herkunft außerhalb des Scopes, keine Modell-Lade-/Ausführungsmarker, keine automatische Speicherung oder veröffentlichte Antwort. Netztrace über alle Origins im gesamten Lauf. |
| Update vollständig | Alte Version in einem Client offen lassen, vollständige neue Version mit eindeutigem Versionsmarker bereitstellen. Auflösung ohne Versionsmischung; neuer Client benutzt vollständig passende Shell/Worker/Imports, alte Ausführung bleibt konsistent bis zum kontrollierten Wechsel. |
| Update unvollständig | Alternativ eine Datei fehlt, falsche Version, Antwort während Transfer abgebrochen, oder Schreibfehler nach mehreren erfolgreichen Staging-Schritten. Kein Bereit-Wechsel, alte Version nach Netztrennung weiterhin mit ersten GENESIS-Aufrufen nutzbar. Separat Neustart nach unvollständigem Staging und erfolgreicher erneuter Installation prüfen. Keine echten Speicherquoten einer Nutzerinstallation provozieren. |
| Fehlender oder geräumter Cache | Ohne jemals abgeschlossene Installation bzw. im kontrollierten sauberen Browser ohne den Cache schlägt GENESIS erwartungsgemäß kontrolliert fehl, keine Modellnachladung und kein irreführendes Prüfergebnis. |
| Physisches iPhone | Safari und Homescreen-PWA getrennt. Exaktes Build sichtbar, erlaubte getrennte Testadresse, keine echten Daten. Saubere Installation und erster expliziter Aufruf offline; Erfolg/Funktionsgrenze und Sperrstatus notieren. Browserautomatisierung ersetzt diese Geräteabnahme nicht. |

Späterer Implementierungsstopppunkt: erst ausdrücklich freigegebener eigener Produkt-Draft an aktueller gepinnter Basis, keine Arbeit auf #97, #103 oder main. Oben ist ein statischer Befund und ein Prüftestentwurf, **kein** ausgeführter Offline-Kaltstart oder erprobter Rollback.
