# Manueller iPhone-Test · lokales Gedächtnis und Sicherung

**Nicht auf deiner normalen NERYX-Adresse ausführen.** Warte auf eine autorisierte, isolierte Testadresse mit sichtbarem Commit. Ein weiterer Tab oder ein anderer URL-Pfad reicht nicht als Isolation derselben Origin. Nur synthetische Daten, keine echten Sicherungen, keine Safari-Daten löschen und keine App mit echten Daten entfernen. Bisher nicht auf einem iPhone ausgeführt.

## 1. Safari und Homescreen-App getrennt starten

1. Testadresse in Safari öffnen. Commit, iOS-Version, „Safari“, Datum und Netzstatus notieren. Wenn dort schon persönliche Daten erscheinen, sofort abbrechen.
2. In den Chat eingeben:
   - `Merke dir: NERYX-Testnotiz-S – blaue Testkarte`
   - `Lerne: NERYX-Testtafel-S: Kennfarbe – Türkis`
   - `Erinnerungen`
   - `Fakt anzeigen: NERYX-Testtafel-S: Kennfarbe`
   - `Evidenz: NERYX-Testtafel-S: Kennfarbe`
3. Erwartet: Notiz und türkiser Fakt zu genau diesem Namen; wo die Evidenzanzeige den Fakt liefert, als Nutzerangabe (`user_claim`), nicht als extern verifiziert. Falls der Evidenztreffer fehlt, als Befund festhalten, nicht nachträglich als bestanden werten.
4. Safari schließen, erneut **dieselbe Testadresse** öffnen und die drei Leseabfragen wiederholen. Danach die schon eingerichtete Testseite einmal im Flugmodus neu öffnen und den Treffer erneut prüfen; kein Qwen/Recherche starten.
5. Über die Teilen-Funktion die Testseite „Zum Home-Bildschirm“ hinzufügen und dort öffnen. Dieselben Schritte mit Suffix `P`. Zuerst notieren, welche Einträge sichtbar sind; gemeinsame oder getrennte Speicherung nicht voraussetzen. Ergebnis getrennt von Safari erfassen; falls Ergebnisse sich vermischen, die Wiederherstellungsrunde auf einer zweiten isolierten Test-Origin durchführen.

## 2. Sicherung und Wiederherstellung im Testprofil

1. `Sicherung erstellen` eingeben, die ausgegebene ID notieren.
2. `Merke dir: NERYX-Testnotiz-NachSnapshot` eingeben; sichtbar prüfen.
3. `Sicherung wiederherstellen: HIER-DIE-ID` eingeben. Erwartet: Hinweis auf Sicherung des vorherigen Stands, die ursprünglichen Testeinträge sind da, `NachSnapshot` ist im aktiven Bestand nicht mehr da. App erneut öffnen und Ergebnis bestätigen.
4. `Export` nutzen, nur diese synthetische Datei in „Dateien“ speichern. Im anderen **isolierten Testkontext** den Dateipicker der App verwenden. Datei als JSON importieren; erwartetes Zusammenführen, nicht Überschreiben des kompletten Bestands. Für einen Konflikt vorher dieselbe Kennfarbe als „Violett“ lernen: Die importierte abweichende Angabe darf den vorhandenen Wert nicht still als neue verifizierte Wahrheit ersetzen. Beide Kontexte getrennt beobachten.
5. Vor Dateiauswahl abbrechen und anschließend Einträge erneut prüfen. Eine vorbereitete synthetische Datei `ungueltiger-test.json` mit Inhalt `{` importieren: ungültiges JSON, unveränderter Bestand nach Neustart. Eine nicht existierende Sicherungs-ID abfragen: „Sicherung nicht gefunden“, Bestand unverändert. Kein Browser-Rohspeicher und keine echte Datei manipulieren.

## 3. Abbruchgrenze ehrlich dokumentieren

iOS-App vor Auslösen der Wiederherstellung bzw. vor Auswahl der Importdatei verlassen: **nur** Abbruch vor dem Schreibvorgang. Ein echtes Unterbrechen **während** `localStorage`-Schreibens oder ein Quota-Fehler ist per manuellem Timing nicht zuverlässig reproduzierbar. Dafür später in einer getrennten Testumgebung eine synthetische Vorzustands-/Schreibfehlerprobe vorbereiten und nach Neuöffnung wiederfinden, einschließlich Prüfen der bestehenden Sicherung. Bis dahin keine Crash-Atomizität behaupten.

[Quellcode](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L86-L97): Kernzustand und Sicherungen liegen lokal; Import ist Zusammenführung, Snapshot-Restore ersetzt Kernzustand nach separater Vorsicherung. `Lerne` schreibt Fakten und Dokument getrennt. Export aus dem Kern und Sicherungen sind nicht als Vollbackup aller getrennten Lernmodule belegt. Keine gemeinsame Safari/PWA-Datenhaltung, Synchronisation oder dauerhaften Erhalt nach Neuinstallation voraussetzen.

**Kurzprotokoll:** Commit · iOS · Modus (Safari/PWA) · Schritt · erwartet · tatsächlich · bestanden / fehlgeschlagen / nicht getestet. Nur synthetische Texte, keine personenbezogenen Daten oder vollständigen Export hochladen.

## Vorlage: tatsächlich getrennte, kostenfreie Testadresse (nicht eingerichtet)

**Empfehlung:** Für persönliche, nicht kommerzielle Nutzung eine eigene statische HTTPS-Test-Preview in einem **separaten** Vercel-Hobby-Projekt, eigener generierter Hostname, kein Alias auf die bestehende Produktionsadresse und keine Verknüpfung, die Deployments auf Produktionszweige weiterleitet. Der [Hobby-Tarif](https://vercel.com/docs/plans/hobby) ist kostenlos im Rahmen seiner Grenzen; die [aktuelle Schutzdokumentation](https://vercel.com/docs/deployment-protection#all-deployments) führt geschützte Deployments mit Vercel Authentication für alle Tarife auf. Empfehlung ist **All Deployments + Authentication**, keine Freigabelinks, keine Ausnahmen, keine neuen Geheimnisse, kein bezahlter Passwortschutz. Kontozugang, konkrete Grenzwerte und Startbarkeit der authentifizierten Homescreen-PWA auf dem Gerät wurden nicht geprüft. Wenn ein zweiter iPhone-Kontext nicht authentifiziert starten kann, stoppen statt Zugriffsschutz abzuschalten.

- Technischer Isolationstest vor Benutzung: Hostname muss tatsächlich verschieden sein, keine Weiterleitung auf normale NERYX-Origin. Shell, Service Worker und alle lokalen Dateien bleiben auf Test-Origin. Keine Cross-Origin-Einbindung der normalen App. Ein Unterpfad derselben Domain oder ein zweiter Tab genügt nicht. Web Storage wird je Origin getrennt, der Worker ist zusätzlich an seinen Bereich gebunden. [Origin- und Speichergrenzen](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy) · [Service-Worker-Kontext](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API).
- Ein normaler LAN-HTTP-Server am Rechner ist **nicht** das sichere Loopback des iPhones und trägt einen verlässlichen Service-Worker-Test nicht. Lokales HTTPS mit bereits vertrauenswürdigem Zertifikat wäre eine Alternative bei bestehender Umgebung; kein neues Root-Zertifikat, keine Freigabe eines Rechnertunnels. Eine andere Pages-Adresse mit nur anderem Pfad wäre ebenfalls nicht isoliert.
- Nach Freigabe zuerst eine einzige statische Test-Preview vom exakten freigegebenen Quellstand vorbereiten. Nur synthetische Eingaben, keine echten Exporte, kein Backend/Upload, keine Modell- oder Recherchefunktion verwenden. Anbieter erhält auslieferungsbedingte Metadaten; das ist keine Zusage „gar kein externer Dienst bei Bereitstellung“. Erst im Testprofil nach erfolgreichem Setup offline prüfen. Keine echten Speicherzustände löschen. Nach vorgesehenem Testende nur eindeutig dieser Preview zugeordnete Ressourcen entfernen.

**Separater Entscheid (nicht erteilt):** „Einmalig ein isoliertes, zugriffsgeschütztes Hobby-Testdeployment für mich mit synthetischen Testdaten vorbereiten, ohne meine normale NERYX-Adresse, Repo-Schutzregeln, Deployments oder gespeicherten Daten zu ändern.“ Vor jeder Ausführung Kostenfreiheit, Identität, Zugriff und Ziel erneut bestätigen. Falls ein Schritt nur mit Kosten, erweiterten Rechten oder einer öffentlichen URL möglich ist: stoppen. Keine Umgebung wurde angelegt. Diese Erlaubnis wäre kein Freibrief für Veröffentlichung oder Produktivänderung.

## Statische Speicherabdeckung am Hauptstand

| Speicherbereich / Herkunft | Export und Wiederherstellung |
| --- | --- |
| [Kernzustand `meinLernBot.v1`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L8-L35): Fakten, Erinnerungen, Dokumente, Aufgaben, Konflikte, Snapshots, Einstellungen und Theme u. a. | [Kern-Export/Restore](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L86-L97) umfasst jeweils das Kernobjekt. Der JSON-Import **führt ausgewählte Arrays/Agentenstatistik zusammen** und ist kein exakter Roundtrip für Einstellungen oder Design. Zusätzlich Vorsicherungs-/Restore-Vertrag separat prüfen, kein globaler Databruchtest. |
| [Sicherungsfamilie `meinLernBot.v1.sicherung.*`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L24-L35): vor Migration, beschädigter Zustand, vor ID-Reparatur, vor Änderung/Restore/Import, vor Gedächtnis-/Aufgabenupdate und vor Konflikt. | Einzeln exportierbar und auswählbar, nicht gesammelt im normalen Export. Snapshots im Kernzustand und separate Sicherungs-Keys nicht verwechseln. |
| `meinLernBot.feedback.v1` ([Feedback](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/feedback-ki.js)), `neryx.genesis.benchmark.v2` ([GENESIS 2](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/modules/genesis-2.js)). | Separate Keys, nicht im Kern-Export/Snapshot erfasst; kein Gesamt-Restore. |
| `neryx.learning.{strategies,auto,evaluation,context,meanings,wordfeatures,personaltest,topics}.v1` der Module Lernlabor, Auto-Lernen, Evaluation, Kontext, Bedeutungen, Wörter, persönlicher Lerntest und Themen. [Lernzentrale](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/modules/learning-hub.js) liest mehrere Quellen zusammen. | Lesende Aggregation ist keine Sicherung. Jede dieser acht Modulablagen liegt außerhalb von Kern-Export/-Snapshot/-Restore. Änderungen an Herkunft, Pause oder Konflikt in einer Ablage nicht auf andere hochrechnen. |
| [Optionale eigenständige Modell-UI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/evolution/neryx/app.js): `neryx.chat.v1` (bis zu 50 letzte Verlaufseinträge im Komponentenpfad); Laufzeit-Modellzustand und Fremdbibliothek. | Weder Chat-Key noch etwaige Modell-Caches gehören zum Kern-Backup. Modell nicht Teil des Tests. Der gepinnte App-eigene Quellgraph zeigt keine direkten IndexedDB-/`sessionStorage`-Aufrufe in den untersuchten Pfaden; Bibliotheks- oder Browser-Nutzung dadurch nicht ausgeschlossen. |
| [Service-Worker-Cache](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/sw.js), aktuell `neryx-offline-v4`: App-Dateien. Flüchtig: offene Bestätigungen, Kontext, Engine und ausstehende Requests. | Cache/Service-Worker gehören nicht zu Nutzerexport oder Restore; flüchtige Zustände sind nicht als dauerhaft gesichert belegt. |

Der **erste** physische Test bleibt deshalb bei Kernnotizen, Fakten, Konflikten, Kern-Export und Snapshot. Separater Lernspeicherabgleich kann später mit einzelnen synthetischen Einträgen folgen, ohne Vollbackup zu behaupten. Keine neue Datenbank oder Synchronisation vorgeschlagen.
