# NERYX – Entwicklungschronik

**Stand: 15. Dezember 2026.** NERYX ist die Weiterentwicklung von Mein LernBot: eine lokal arbeitende iPhone-Web-App mit modularer Wissens-, Lern- und Problemlösungslogik. Diese Chronik ergänzt die ursprüngliche README und technischen Berichte; sie ersetzt weder die Git-Historie noch historische Testprotokolle.

## Leseschlüssel
- **GitHub:** unmittelbar aus Repository-Dateien oder Commit-Metadaten belegt. Ein Commit-Titel allein belegt keinen erfolgreichen Test.
- **Projektbericht:** aus Entwicklungs- und Abnahmeberichten rekonstruiert; historische Testläufe wurden für diese Chronik nicht sämtlich wiederholt.
- **Gerätetest:** vom Betreiber am iPhone beobachtet.
- Entwicklungsstand, lokaler Test, Bereitstellung und Geräteabnahme sind unterschiedliche Zustände. Testzahlen unterschiedlicher Suiten werden nicht addiert. Bekannte Fehler bleiben Fehler; historische Sollwerte bleiben erhalten.

## November 2026 – vom LernBot zu NERYX

### 9.–16. November: LernBot 6.0
- Projektberichte dokumentieren LernBot 6.0 bereits am 9.11. Der exakte ursprüngliche Projektstart ist nicht rekonstruiert.
- Ziel: ohne PC und ohne kostenpflichtige KI-API eine installierbare, lernfähige App entwickeln. Lokaler Wissensspeicher, Erinnerungen, Fakten, Fragen/Antworten, Verknüpfungen, Aufgaben, Sicherung und Wiederherstellung.
- GitHub: [Aufgaben-KI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/be12032b) am 14.11., [LernBot-Hauptfunktionalität](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/0b3debb3) am 15.11., [Phase 6.0](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/99619526) am 16.11.
- Frühere Entwicklungsphasen bleiben im Ordner evolution/ und in Git nachvollziehbar. Sie sind nicht automatisch Teil der laufenden App.

### 17.–19. November: NERYX und modulare Integration
- GitHub: [NERYX-README](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/f82b3664) vom 17.11.
- Am 18.11. wurden laut [Architektur-Bestandsaufnahme](NERYX_ARCHITEKTUR.md) 802 Dateien erfasst; am 19.11. laut [Integrationsprüfung](NERYX_INTEGRATION_AUDIT.md) 887 Einträge einschließlich Verzeichnissen. Das ist keine Anzahl eigenständiger Fähigkeiten.
- Aufbau von Antwort-KI, Gedächtnis, Konfliktprüfung, Lernkoordination, Bedeutungsbrücken, Kontextlernen, Lernlabor, Zahlenstrategien, Rasterplanung, Systemzentrale und gemeinsamem Orchestrator.
- GENESIS 1–3: Gegenproben, Wiederauffindbarkeit gespeicherter Fakten, simulierte Widersprüche, Vorschläge für Umformulierungen. Kein autonomes Modelltraining oder automatische Codeänderung.
- Fähigkeitstest: 36 erzeugte Aufgaben in drei bekannten Domänen (lineare Regeln, Rasterwege, Rechenschritte). Offen einsehbarer Test, kein IQ- oder AGI-Nachweis.
- Sprachlernen und persönliche Lerntests: explizite Rückmeldung und getrennte Testbeispiele. Bekannte Trainingsphrasen können Ergebnisse verbessern, ohne allgemeines Sprachverständnis zu beweisen. Lernkontrolle meldete synthetisch 0/4 vor und 3/4 nach Training.
- WebLLM/Qwen als austauschbarer Versuch, nicht als eigentlicher NERYX-Kern. Kleine Modelle und WebGPU bringen Speicher- und Ladegrenzen auf iOS mit sich.
- **Fehlschlag:** Qwen gab bei der Fachfrage zu Hypothese und Messung unpassende Beispiele aus. Eine bloße Vollständigkeitsprüfung reichte nicht. Antwort-Review wurde um fachliche Minimalmerkmale, einen begrenzten Ergänzungsversuch und Enthaltung erweitert.
- **Fehlschlag:** Dokumentensuche gab themenfremde Treffer durch einzelne Wortübereinstimmungen zurück. Ein konservativer Relevanzfilter verbesserte die Abgrenzung, kann aber Paraphrasen verpassen.
- **L1-Baseline:** 14/21, sieben Fehlschläge (sechs Suchgrenzen, eine nicht erkannte Schrittanforderung). Historische Sollwerte bleiben erhalten. Frozen-Suite war zunächst ausdrücklich inaktiv; keine unabhängige allgemeine Intelligenzmessung.
- Evidenzvertrag: Altangaben als Nutzerbehauptung, nicht als unabhängig verifizierte Wahrheit behandeln. Widersprüche sichtbar halten.

### 20.–29. November: Evidenzprüfung, GENESIS X, Codeanalyse und Sicherheitsgrenzen
- GitHub: konservative Quellstatus-, Satzbeleg- und Widerspruchsauswertung ([5df7bae3](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/5df7bae3), [79aa0404](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/79aa0404), [11f513f9](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/11f513f9)); S2-Integration [c0827b03](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/c0827b03).
- **Fehlschlag:** Wandanzahl pro Raum wurde als Beleg gleicher Wandabmessungen fehlinterpretiert. Korrektur: gleiche Abmessungen müssen ausdrücklich gegeben sein ([b06dbec7](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/b06dbec7), [ffe8b94b](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/ffe8b94b)).
- Weitere Korrekturen: WebGPU-Ausfall, Lernfeedback- und Tokenisierungs-Testannahmen, unvollständige Modellantworten und Vorrang überprüfbarer Rechnungen vor Modelltext. Siehe Commits vom 21.11.
- GENESIS X: isolierter Forschungs-/Strategievergleich, später begrenzte Statusanbindung an den Hauptchat ([859b6425](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/859b6425), [dd338b6d](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/dd338b6d)). Kein allgemeines autonomes Programmieren.
- Read-only Codeanalyse: AST, Scope, Abhängigkeiten, Datenfluss, Kontrollfluss und Korrelation. Historische Qualitätsbaseline und erweiterte verschachtelte IIFE-Abdeckung (Commits vom 22.11., u. a. [80a43dd7](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/80a43dd7)).
- Phase-7-Wissensläufe und Quellenabgleiche: Forschungsberichte getrennt vom Hauptzweig; automatisierte Extraktion ist kein Wahrheitsnachweis.
- Vercel-Veröffentlichungen wurden bewusst manuell kontrolliert, um Kontingente zu erhalten ([28383199](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/28383199)).
- Sicherheitsarbeiten an Review- und CI-Vertrauensgrenzen: Prüfung am vertrauenswürdigen Basiscommit, Pfad-/Statusvalidierung und keine automatische Freigabe durch einen Reviewer ([8521b8f3](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/8521b8f3), 29.11.). Externe Reviewer sind Hilfen, keine Ersatzfreigabe.

## Dezember 2026 – Forschung, Abnahme und nutzbare Privatapp

### Anfang Dezember: CodeBrain und Prüfstände
- Projektberichte: NEXUS übernimmt fortlaufende Entwicklung; ChatGPT übernimmt unabhängige Prüfung und eigene Patches. CodeBrain/GENESIS X bleiben auf überprüfbare, begrenzte Aufgaben und sichere Freigaben ausgerichtet.
- Historische Prüfsummen- und Revisionsbefunde, fehlende Git-Objekte, Zuständigkeits- und Revisionsbindung wurden getrennt bearbeitet. Eine neu berechnete Prüfsumme allein macht unvollständige Belege nicht gültig.
- Projektberichte vom 6.12.: Aufgabenvertrag 16 Fälle und 8 Zusatzproben bestanden; 744/745 Node-Tests, ein bereits beim Parent vorhandener Capture-Hash-Fehler. Ein anderer Integrationslauf meldete 19/19 Browserfälle und 474/475 Node-Tests. Diese Läufe haben unterschiedliche Gegenstände.
- Private Alpha: ursprüngliche Abnahme 10/12, darunter alle vier Schutzfälle. Zwei fachliche Fälle benötigen getrennte Beleg- und Regelfreigaben (Mengenabgleich bzw. Nachprüfung); keine nachträgliche Umdeutung in 12/12.
- **Fehlschlag:** geschützte Vercel-Bereitstellung konnte trotz sichtbarem Projekt/Schutz nicht mit dem verfügbaren Uploadzugang durchgeführt werden. Keine erfolgreiche Veröffentlichung behauptet.
- Historische Entwicklungskandidaten bis v0.7.9 und weitere Forschungsstände sind nicht gleichbedeutend mit einer entsprechend vollständigen installierten App.

### 12.–14. Dezember: Sprachforschung und reduziertes MVP
- Projektberichte: getrennte Forschungsarbeit an NALL (Zielhandlung, Aufforderung, Zitat, Verneinung) und NCL (belegte Mehrwortvarianten). Wiederverwendung vorhandener Open-Source-Bausteine statt unnötiger Neuentwicklung.
- **Negativer Blindtest-Befund:** bei 64 neuen Aufgaben mit vorgegebenem Zielverb erreichte feste Reichweitenlogik 33/64; nur 1/16 echter Aufforderungen erkannt. Das gelernte Grammatikmodell erreichte 43/64, erzeugte aber 12 falsche Aufforderungszuordnungen unter 48 anderen Fällen. Daraus keine Aktivierungsfreigabe.
- Berichte nennen u. a. 1.454/1.456 (fehlende historische Git-Objekte), 1.586/1.586 und 1.683 bestandene Node-Tests in unterschiedlichen Forschungsständen. Die Anzahl ist kein Nachweis für die Qualität des App-Chats.
- Eine echte öffentliche Quellenabfrage wurde als unbestätigte Referenz erfasst; ein unabhängiger Live-Abruf scheiterte. Keine automatische Übernahme als gesicherter Fakt.
- Public-MVP bewusst begrenzt: exakte Grundrechenarten, Brüche, Dezimalzahlen, gleich große rechteckige Wandflächen, ausgewählte importierte geografische/Wissensdaten sowie verständliche Enthaltung. Keine privaten Daten oder Modell-/Admin-Funktionen.
- Vorschau und indexierbarer Produktionsentwurf nutzen 22 identische Kerndateien; Vorschau bleibt noindex. Noindex ist ausdrücklich kein Zugriffsschutz.
- Projektberichte: unabhängige lokale Rekonstruktion 22 Kerndateien und 27 Public-Dateien, Wandflächen/Build 24/24. Unabhängiger Chromium-/WebKit-Lauf blieb durch Ausführungsumgebung bzw. fehlende Browserdateien blockiert; lokale WebKit-Läufe anderswo ersetzen ihn nicht.
- **Fehlschläge:** fünf bekannte Komponentenfehler (u. a. alte Antwort-/Konflikterwartungen, statische Aufruf-/Archividentitäten); ein sporadischer Timerfehler in einer zu engen 20-ms-Testfolge. Korrigierte Timerprobe 12/12, ohne die Produktfrist zu ändern. Keine rückwirkende Änderung historischer Rohquoten.

### Release-Sicherung und ihre Grenzen
- Projektberichte: Release Guard zuerst 28/28 lokal neu geprüft; danach erweiterte Paketidentität (34/34). Nur der Kernhash hätte eine CSS-Manipulation nicht verhindert.
- Hosting-Paketprüfer: 27 App-Dateien plus zwei Hosting-Dateien; neue Prüfungen 18/18. Ein standardmäßiger CORS-Header des Hostinganbieters widersprach dem vorgesehenen Headervertrag. Entfernung dokumentiert, tatsächliches Plattformverhalten zunächst offen.
- Getrenntes Produktionsprofil: 58/58 Guard-/Pakettests, 54 lokale positive HTTPS-Antworten und 14 negative Routen. HTTPS-Erfasser ergänzt rohe Antwortdaten, Weiterleitungs-/Kompressions- und TLS-Prüfungen; 14/14 neue Tests und 130 reguläre lokale Abfragen berichtet.
- Integrierter Stand: NEXUS 77/77, unabhängige Rekonstruktion 76/76 ohne den zusätzlichen Buildtest. Lokaler TLS-Test ist keine Abnahme bei einem Hostinganbieter.
- **Projektorganisatorischer Fehlschlag:** immer neue Prüfwerkzeuge erzeugten zusätzliche Arbeit, obwohl der kleine Produktumfang bereits umgesetzt war. Kurskorrektur: vorhandene Prüfungen verwenden, reale Blocker beseitigen, keine zusätzlichen Pflichtfunktionen oder Prüfrunden ohne konkreten Bedarf.

### 14.–15. Dezember: Geschützte Vorschau tatsächlich erreicht
- Projektbericht/Gerätetest: zunächst kleiner MVP mit Kern 0.1.4-mvp-preview hinter Login. Vercel-Zugriffsversuch scheiterte; Cloudflare-Sitzungen in unterschiedlichen Konten führten zu Verwechslungen.
- Automatischer Browser-Dateiimport und ein CLI-Uploadversuch scheiterten. Temporäre Berechtigungen wurden laut Bericht widerrufen. Kein Upload über den gescheiterten Weg.
- Schutzpilot lieferte zunächst „Vorschau nicht eingerichtet“ (fehlende oder ungültige Secret-Konfiguration); nach Korrektur Anmeldung erfolgreich und Startseite sowie Direktdatei ohne Anmeldung gesperrt.
- Der vollständige MVP-Worker wurde manuell im iPhone-Editor eingefügt und freigegeben. Doppelt eingefügter Code wurde vor dem Deploy per Undo korrigiert.
- Zwei private Zugänge (kontogeschützte Site und passwortgeschützter Worker) zum selben reduzierten Stand. 27/27 lokale Dateiidentitäten; fünf anonyme Live-Pfade laut Bericht HTTP 401 und noindex. Kein vollständiger authentifizierter Live-Dateivergleich.
- **Erster Praxistest:** Grundrechnung 17 × 24 = 408 korrekt. Natürlich formulierte Wandflächen- und Wissensfragen führten zu allgemeiner Enthaltung statt zur gewünschten Antwort. Unbekannte persönliche Information wurde nicht erfunden. Die App war noch wesentlich stärker an feste Eingabeformen gebunden als erwartet.
- Der reduzierte MVP ist nicht die vollständige Private Alpha, nicht der gesamte Forschungsstand und nicht automatisch die vorher installierte GitHub-App.

### 15. Dezember: Stärkere private Hauptapp
- Prioritätswechsel: vorhandene kompatible Fähigkeiten in die nutzbare Hauptapp bringen statt neue Experimente oder öffentliche Freigabe voranzutreiben.
- Projektbericht: stärkere private Fassung fd91378b vorbereitet; 23/23 lokale Datenprüfungen einschließlich Sicherung, Wiederherstellung und Schutz gegen alten Tab. Benötigt zum Start Internet.
- Verbindungsabbrüche bei langen Nachrichten und fehlender Cloudflare-Schreibzugriff behinderten die Aktivierung. Keine erfolgreiche Bereitstellung behauptet, solange die alte Version aktiv war.
- Projektbericht: private Version schließlich aktiviert, aktive Worker-Datei bytegenau abgeglichen, Passwortschutz und Rückfallversion erhalten.
- **Fehlschlag:** das ursprünglich installierte App-Icon zeigte weiter den älteren Stand. Verschiedene Hosting-Ursprünge und lokale Browser-Speicher waren nicht gleichzusetzen. Die stärkere geschützte Version wurde anschließend als neue private Hauptapp erfolgreich auf dem iPhone nutzbar gemacht. Kein automatischer Nachweis der Migration aller alten Daten.
- **Gerätetests:** 17 + 26 = 43 exakt; quadratische Regel liefert 16 für x=4; geometrische Folge liefert 32. Beide Musterantworten weisen auf mögliche andere Fortsetzungen hin. Persönliche Notiz gespeichert und per explizitem Abruf wiedergefunden; ein Lernfakt verarbeitet. GENESIS-Gegenprobe 5/5 mit einem eigenen Fakt (keine unabhängige Wahrheitsprüfung).
- **Systemstatus auf dem Gerät:** 14/19 Kern-Schnittstellen eingebunden. Fehlend: Auto-Lernen, Fähigkeitstest, persönlicher Lerntest, Stapeltest, Sprachmodell-Brücke. Kein Sprachmodell geladen. Ein eingebundenes Modul ist nicht automatisch vollständig verifiziert.
- **Weitere Schwächen aus lokalem Bericht:** natürliche Erinnerungsfrage nicht beantwortet, Wissensfolgefrage mit Einheitentransformation nicht aufgelöst, Fibonacci-Aufgabe nicht erkannt, Selbstbeschreibung nicht beantwortet. Diese Proben waren nachgebildete lokale Tests, keine zusätzlichen Geräteabnahmen.
- **Erster gezielter Integrationsschritt:** vorhandenes GitHub-Modul capability-test.js wieder eingebunden. Bericht: 3.600/3.600 erzeugte Aufgaben in 100 Läufen, drei enge algorithmische Domänen; keine AGI-Aussage. Update vorbereitet, nicht allein durch lokale Tests als live anerkannt.
- **Update-Infrastruktur:** separates privates GitHub-Repository für die geschützte Hauptapp angelegt, vorhandenen Worker-Code mit Fähigkeitstest und passende Build-Konfiguration hinterlegt. Bestehende öffentliche GitHub-App blieb vom privaten App-Code getrennt. Git-Verbindung eingerichtet, erster automatischer Build durch Commit ausgelöst und im Cloudflare-Dashboard sichtbar. Zum Stand dieser Chronik wurde der erfolgreiche Abschluss des Builds und der Gerätetest des Fähigkeitstests noch nicht bestätigt.

### 15. Dezember – erster automatischer Deploy bestätigt
- Gerätedashboard: Cloudflare zeigt den durch den GitHub-Commit ausgelösten Deploy als aktive Version mit 100 % Traffic. Die vorherige Version bleibt im Verlauf sichtbar. Damit ist der erste GitHub-zu-Cloudflare-Deploy nachgewiesen; die angezeigte Fehlerrate von 0 % bei 0 Requests/s beweist keine Fehlerfreiheit.
- Der zuvor vorbereitete Fähigkeitstest muss noch im laufenden iPhone-Chat geprüft werden. Passwortschutz und Datenbestand nach dem Deploy sind noch nicht erneut abgenommen. Keine neue Integration vor diesem Abschluss.

### 15. Dezember – Fähigkeitstest auf dem iPhone bestätigt
- Der Betreiber hat nach dem automatischen Deployment den Befehl Fähigkeitstest ausgeführt und den Originalbericht übermittelt: 36/36, Zahlenregeln 12/12, Rasterwege 12/12, kombinierte Rechenschritte 12/12. Testkennung 2052353212. Damit ist die praktische Nutzbarkeit dieses Moduls bestätigt; kein unabhängiger allgemeiner Intelligenztest.
- Rechnerisch sind nach der Integration 15/19 Schnittstellen zu erwarten; der neue Systemstatus wurde noch nicht vorgelegt. Passwortschutz und bestehender Datenbestand nach dem Update sind noch separat zu bestätigen. Weitere Module bleiben bis dahin unverändert.

### 15. Dezember – Stapeltest als nächster Integrationsschritt
- Der Betreiber bestätigte, dass die Anmeldung nach dem Fähigkeitstest-Update weiterhin funktioniert. Der echte Notizbestand wurde nicht ausdrücklich erneut abgenommen.
- Auf Betreiberwunsch wurde Auto-Lernen zunächst nur untersucht und nicht verändert. Stattdessen wurde das vorhandene Stapeltest-Modul integriert. Der ursprüngliche rekursive Chat-Aufruf konnte in der aktuellen App zur Verwerfung der Sammelantwort führen (Codeanalyse). Die private Einbindung nutzt daher eine vorab vollständig geprüfte Liste lesender Diagnose- und Problemlösebefehle, keinen rekursiven Chat-Aufruf. Lern-/Schreibbefehle und Modellaktivierung bleiben im Stapel bewusst gesperrt.
- Lokal 13/13 Verhaltensprüfungen mit echter Chat-Sendefunktion in simulierter DOM-/Speicherumgebung, darunter vollständige Sammelantwort, Ablehnung unzulässiger Stapel, Grundrechnung und Erhalt einer synthetischen Notiz. 85/85 anonyme Dateianfragen abgewiesen, 85/85 authentifizierte Dateikörper bytegenau in lokaler Worker-Simulation. 82 bestehende Dateien unverändert, App-Router und HTML angepasst, Originalmodul ergänzt. Kein echter Browsertest oder Nachweis des persönlichen Datenbestands.
- Bytegleich zum lokal geprüften Worker im privaten Update-Repository committed. Cloudflare-Auslieferung und Gerätetest des Stapeltests stehen noch aus. Keine Änderung an Auto-Lernen, persönlichem Lerntest oder Sprachmodell-Brücke.

### 15. Dezember – Stapeltest auf dem iPhone bestätigt
- Der Betreiber übermittelte den vollständigen Sammelbericht mit vier Befehlen. Systemstatus meldet 16/19 eingebundene Schnittstellen; Fähigkeitstest erneut 36/36 (Testkennung 2052871292), geometrische Folge korrekt mit 32 fortgesetzt, Rasterweg korrekt mit vier Schritten. Die Sammelantwort blieb vollständig. Damit sind der Stapeltest und die erneute praktische Nutzung des Fähigkeitstests bestätigt; dies ist keine vollständige Abnahme aller 16 Schnittstellen.
- Drei Schnittstellen fehlen laut Gerätetest weiterhin: Auto-Lernen, persönlicher Lerntest und Sprachmodell-Brücke. Passwortschutz und persönlicher Datenbestand nach dem jüngsten Deploy wurden noch nicht gesondert bestätigt.

### 15. Dezember – Datenerhalt nach Stapeltest-Update bestätigt
- Der Betreiber bestätigte den Erhalt seiner Daten nach dem jüngsten Update. Der Stapeltest ist praktisch nutzbar (vier Aufträge, 16/19 Schnittstellen laut Systemstatus). Eine erneute gesonderte Prüfung des Passwortschutzes nach diesem Deploy wurde noch nicht berichtet. Nächster Integrationsschritt: Auto-Lernen; weitere fehlende Module bleiben zunächst zurückgestellt.

### 15. Dezember – Auto-Lernen integriert, Geräteabnahme offen
- Das vorhandene Auto-Lernen 0.1 wurde mit seinem Lernlabor verbunden und über einen eigenen, begrenzten Privatapp-Chatpfad erreichbar gemacht. Es nutzt die letzte eingegebene Zahl als interne Gegenprobe und verändert nur lokale Gewichte bereits implementierter Strategien, keine Fakten oder Modellgewichte. Kein allgemeiner Lernnachweis. Die letzten 30 Folgen werden über Fingerabdrücke gegen erneutes Training geschützt; keine unbegrenzte Duplikaterkennung.
- Schutz ergänzt: beschädigte oder unerwartet versionierte Auto-Lerndaten werden nicht überschrieben; Schreibfehler und gesperrter/veralteter Kern verhindern einen Lernschritt. Autolernstand ist zusätzlich als lesender Stapelbefehl verfügbar. Lernaufträge bleiben im Stapel gesperrt.
- Erster isolierter Testlauf 25/26: Fähigkeitstest ohne geladenen Problemlöser fehlgeschlagen. Testaufbau um die tatsächliche, unveränderte Abhängigkeit ergänzt; zweiter Lauf 26/26, einschließlich Fähigkeitstest 36/36. Keine vollständige Browserprüfung; geprüft wurden echte Module, der extrahierte Chatpfad, Skriptsyntax, synthetischer Speicher und Paketidentitäten. Worker-Authentifizierung und Request-Handling byteidentisch, Konfiguration unverändert.
- Geprüfter Worker mit 86 Dateien im privaten Update-Repository committed; Auslieferung und Gerätetest offen. Erwartet 17/19 Schnittstellen. Persönlicher Lerntest und Sprachmodell-Brücke bleiben unverändert.

### 15. Dezember – Auto-Lernen auf dem iPhone bestätigt
- Der Betreiber übermittelte den automatischen Lernversuch: Eingabe 2, 4, 8, 16, 32; zurückgehaltene bekannte Zahl 32, geometrische Strategie passend, kubische abweichend, mögliche nächste Zahl 64. Der anschließende Stapelbericht bestätigte einen gespeicherten Lernschritt mit geometrisch +1, kubisch -1, übrige Gewichte 0.
- Systemstatus 17/19; Fähigkeitstest erneut 36/36 (Testkennung 2053299099); Stapeltest drei Aufträge vollständig. Damit ist die praktische Auto-Lernfunktion in diesem Fall bestätigt, nicht die Generalisierung auf unabhängige Aufgaben oder die dauerhafte Speicherung nach Neustart. Passwortschutz und persönlicher Datenbestand nach diesem jüngsten Deploy wurden noch nicht erneut ausdrücklich bestätigt. Persönlicher Lerntest und Sprachmodell-Brücke bleiben offen.

### 15. Dezember – Persönlicher Lerntest integriert
- Auf Betreiberwunsch nach erfolgreichem Auto-Lernbericht nächstes vorhandenes Modul integriert. Datenerhalt und Passwortschutz nach dem Auto-Lernen-Deploy wurden nicht ausdrücklich erneut bestätigt; die Freigabe zur Fortsetzung ist keine solche Bestätigung.
- Originalmodul verwendet zwölf feste zurückgehaltene Formulierungen und die tatsächliche lokale Sprachklassifikation. Zusätzliche Validierung des Testzustands und der Lernbestände; direkt trainierte Prüfphrasen sowie exakt als Bedeutungsverknüpfungen eingegebene Prüfphrasen werden ausgeschlossen. Start, Auswertung und Abbruch bleiben Einzelbefehle; nur persönlicher Lernstand ist im privaten Stapel lesend erlaubt.
- 28/28 isolierte Prüfungen bestanden, darunter echter Klassifikator, synthetischer Vorher/Nachher-Lauf 0/12 auf 2/12 nach zwei Trainingsbeispielen, kein Fortschrittsversprechen ohne Änderung, Abbruch, Speicherfehler, beschädigte Testdaten, Auto-Lernen und Fähigkeitstest. Kein vollständiger Browser-/Gerätetest. Worker-Authentifizierung und Request-Handling byteidentisch, Konfiguration unverändert.
- Worker mit 87 Dateien im privaten Repository committed (249bdff7); automatisches Cloudflare-Deployment und iPhone-Prüfung offen. Erwartet 18/19 Schnittstellen. Sprachmodell-Brücke bleibt unverändert. Kein zusätzlicher Test-/Trainingsdatensatz auf dem realen Gerät gespeichert.

### 15. Dezember – Abnahme des persönlichen Lerntests und zusätzliche eigenständige Prüfung
- Betreiber meldete die Abnahme als abgeschlossen, ohne Einzelprotokoll; Passwortschutz und persönlicher Datenbestand wurden dabei nicht einzeln ausdrücklich benannt. Keine unabhängige Live-Prüfung der geschützten App durch ChatGPT behauptet.
- ChatGPT lud den tatsächlich committed privaten Worker (Blob dfa366a5, 87 Dateien) erneut von GitHub und führte die enthaltenen Module mit getrenntem synthetischem localStorage sowie dem extrahierten echten privaten Stapel-Router aus. 20/20 neue Prüfungen bestanden. 100 reproduzierbare Fähigkeitstestläufe (Seeds 801–900) ergaben 3.600/3.600 (je 1.200 Regeln, Planung, Komposition). Persönlicher Lerntest: vier neue Sprachbeispiele, 0/12 → 4/12 richtige Zuordnungen, keine direkt trainierten Prüfphrasen. Fester Prüfbestand, kein externer Blindtest.
- Zusätzlich: fünf Befehle im echten Stapel-Router vollständig beantwortet, Auto-Lernstand nach simuliertem Neustart erhalten, Duplikat ohne erneute Gewichtung, blockierte/unerreichbare Rasterziele erkannt, beschädigten Teststand erhalten, Schreibfehler ohne Überschreibung, Schreibauftrag im Stapel abgelehnt. Synthetischer Kernspeicher byteidentisch. Kein echter Browser-, Cloudflare- oder iPhone-Zugriff durch ChatGPT; keine persönlichen Daten gelesen oder geändert. Keine neue App-Version ausgelöst.

### 15. Dezember – Sprachmodell-Brücke: privater Integrationskandidat 05, noch nicht live
- Originale WebLLM-Brücke (0.2.88, Qwen2.5 0,5B) benötigt einen gleichursprünglichen iframe und externe Laufzeit-/Modelldownloads. Die private Worker-CSP und X-Frame-Options blockieren die ursprüngliche Architektur. Direkte Übernahme oder pauschale Abschwächung des Schutzes verworfen.
- Lokaler Abruf der npm-Paketdaten scheiterte an DNS/Netzzugriff; tatsächlicher Vendor-Bundle, Modellrevision und Modellstart noch nicht nachgewiesen. Stattdessen privater Kandidat auf eigenem Branch, mit dediziertem Browser-Worker, explizitem Laden, ausschließlich ausdrücklich eingegebener Modellfrage, deaktivierter automatischer Modellnutzung, Abbruch/Timeout und unverifizierter Ausgabe. Kein zusätzliches Hosting oder kostenpflichtige API. Browser-Worker hat keinen localStorage-Zugriff, teilt aber andere Origin-Speicher; die Fremdbibliothek muss vor Freigabe geprüft werden.
- 20/20 isolierte Struktur-/Protokollprüfungen mit simuliertem Worker und simuliertem WebLLM bestanden. Kein realer WebGPU-Inferenztest. Kandidat enthält Paketvorlage und Build-Skript mit fest gewählter WebLLM-Version; aufgelöster Lockfile, gebündelte Vendor-Datei, tatsächliche Download-Domains, Paketgröße, CSP/Authentifizierung in echtem Browser und iPhone-Modellstart fehlen. Produktionsdatei und Deployment-Konfiguration bewusst nicht geändert; kein neuer produktiver Deploy ausgelöst. Stand bleibt 18/19 erwartet, 19/19 nicht behauptet. Kandidaten-Commits im privaten Repository, keine Veröffentlichung des privaten Pakets.

### 15. Dezember – Kostenloser WebLLM-Build und privater Modell-Gerätetest freigegeben
- Öffentlicher Standard-Linux-Runner im vorhandenen öffentlichen Repository erfolgreich für den Build ausschließlich der öffentlichen WebLLM-Abhängigkeit 0.2.88 genutzt (Actions-Lauf 49583792271, Archiv 16902545426); keine privaten App-Dateien veröffentlicht. Build und Prüfsummen erfolgreich, Bibliothek 6.130.631 Byte, SHA-256 ffc07194abbf49228286f8583b7799a64089f14f65a668d516dee6d9480236b9. Öffentliche Bibliotheksdateien und Herkunftsnachweise in getrenntem Build-Zweig gesichert (Lauf 49584480592).
- Einzeltransfer der großen Datei scheiterte am h2-Verbindungsfehler. In 18 Datenmodule aufgeteilt, vollständigen SHA-256 geprüft und Git-Blob-Identitäten beim Transfer in den privaten Kandidaten verglichen. Modell und WASM auf feste Quellrevisionen begrenzt. Wrangler unterstützt binäre Datenmodule; aktuelles Worker-Größenlimit auch im Free-Tarif 64 MiB. Kein kostenpflichtiger Tarif aktiviert.
- 16/16 zusätzliche isolierte Integrationsprüfungen, einschließlich nichtblockierendem Modellstart, Abbruch, Fehleranzeige, Opt-in, keiner automatischen Modellnutzung. Tatsächlicher Browser-Test scheiterte an lokaler Umgebungssperre ERR_BLOCKED_BY_ADMINISTRATOR. Simulation des tatsächlichen Worker-Routings mit realen Datenmodulen, synthetischen Zugangsdaten und simulierten WebCrypto-/Response-Objekten: 91/91 Pfade ohne Authentifizierung abgewiesen, 91/91 authentifiziert, HEAD 91/91, fünf zusätzliche Fehler-/Schutzfälle bestanden. Kein realer WebGPU-Inferenztest.
- Auf Betreiberwunsch ausschließlich ausdrücklichen Modell-Gerätetest im bisherigen privaten Update-Kanal freigegeben; produktiver GitHub-Branch mit einem atomaren Commit aktualisiert, vorheriger Produktionscommit als Rückfall erhalten. Cloudflare-Konfiguration und Geheimnisanforderung unverändert. Hauptseiten-CSP erlaubt zusätzlich nur den konkreten Modell-Worker; dessen eigene CSP begrenzt externe Modell-Downloads und WASM. Keine automatische Übergabe persönlicher Daten an den Modell-Worker. Kein zusätzliches Hosting oder bezahlte KI-API. Cloudflare-Auslieferung, realer Passwortschutz/Datenerhalt und Modellstart sowie Textgenerierung auf dem iPhone stehen noch aus; GitHub-Commit alleine ist kein Gerätenachweis. Stand bis zur Abnahme 18/19 praktisch bestätigt bzw. erwartet.

## Aktuelle Arbeitsregel und offene Punkte
- Zuerst bereits existierende Fähigkeiten zuverlässig integrieren; keine neue Baustelle eröffnen, bevor eine Verbesserung geprüft, freigegeben, ausgeliefert und praktisch nutzbar ist.
- Fähigkeitstest, Stapeltest und Auto-Lernen wurden auf dem iPhone praktisch bestätigt; Abnahme des persönlichen Lerntests vom Betreiber gemeldet und durch zusätzliche isolierte Quellstandtests ergänzt. Erwartet 18/19 Schnittstellen, erneuter Geräte-Systemstatus nicht vorgelegt. Sprachmodell-Brücke mit echtem Vendor-Build als ausdrücklich startbarer privater Gerätetest freigegeben; Cloudflare-Auslieferung, echte Browser-/iPhone-Abnahme und Inferenz bleiben offen. Unsichere oder kostenpflichtige Funktionen nicht automatisch aktivieren. Passwortschutz und persönlicher Datenbestand nach den jüngsten Deploys nicht separat erneut bestätigt.
- Gemeinsame KI statt bloßer Sammlung von Modulen: Zusammenspiel, Gedächtnisabruf, natürlicher Sprachzugang und klare Enthaltung überprüfen.
- Daten, Passwortschutz, Rückfallmöglichkeit und bestehende App-Adresse erhalten. Kein öffentliches Release aus dem privaten Update-Kanal. Keine Zugangsdaten, privaten Notizen oder privaten Quellpakete in diese öffentliche Chronik übernehmen.
- Unabhängige Browserabnahme, vollständige Safari-/Home-Bildschirm-Abnahme, tatsächliche Migration/Offline-/Updateprüfungen sowie die zwei offenen Private-Alpha-Fälle bleiben separat. Public 1.0, Qwen und neue Forschung sind derzeit nachrangig.
- Fortschritt wird an nutzbaren Fähigkeiten gemessen, nicht an Codeumfang, Anzahl von Modulen oder bestandenen internen Tests.

## Quellen und Grenzen
- [Ursprüngliche README](README.md), [Architekturübersicht](NERYX_ARCHITEKTUR.md), [Integrationsbericht](NERYX_INTEGRATION_AUDIT.md), [Git-Verlauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commits/main/).
- Ergänzungen im Dezember beruhen überwiegend auf Projekt-/Abnahmeberichten und beobachteten iPhone-Ergebnissen. Nicht alle lokalen Forschungsstände befinden sich im öffentlichen Repository; nicht alle historischen Berichte oder Tests sind für diese Aktualisierung vollständig erneut zugänglich. Die Chronik ist deshalb eine nachvollziehbare Rekonstruktion der bekannten Meilensteine, keine lückenlose Liste aller Commits oder unabhängige Wiederholung aller Tests.
