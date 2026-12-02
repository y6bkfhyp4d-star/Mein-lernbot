# NERYX – gemeinsames Auditregister
Stand: 2026-12-02. Historischer Auditcommit: 2e351a2a0a2cf3275e001dacf34be289789cc150. Aktueller Vergleichsstand: 9889eb3cfbdfd8f0038c8097dd00aa5d0be14c01.
Quellen: die vom Projekteigentümer übermittelten Abschlussberichte von Claude und Gemini (Pakete 1–3C). Dieses Register ist eine Zusammenfassung, keine wortgetreue Archivierung der Originalberichte und keine unabhängige Zertifizierung.

## Historische Befunde Claude
25 Einträge: 1 hoch, 3 mittel, 15 niedrig, 6 Information. 17 Dateien gelesen. Dynamische und statische Nachweise mit Einschränkungen: kein Docker, Ruby oder Netzwerk; teilweise Mocks und Acorn 8.16.0 statt 8.15.0. Blob-Gleichheit laut Prüfer gegenüber übermittelten Erwartungswerten.
Status: offen bedeutet noch nicht abschließend am aktuellen Stand verifiziert, nicht zwingend weiterhin reproduzierbar.

| ID | Historischer Schweregrad | Thema | Arbeitspaket | Status |
| --- | --- | --- | --- | --- |
| R-01 | Hoch | Manueller Einstiegspunkt / Modulabhängigkeiten | AP03, AP07 | Reparatur berichtet; Nachweisabgleich offen |
| R-02 | Mittel | Aussagekraft der Sandbox-Regressionstests | AP05, AP07 | Testerweiterung berichtet; Nachweisabgleich offen |
| R-03 | Mittel | Aussagekraft der Nichtausführungstests | AP05, AP07 | Testerweiterung berichtet; Nachweisabgleich offen |
| R-04 | Mittel | Vertrauenswert der PR-eigenen CI | AP05, AP08 | Architekturgrenze; Bewertung offen |
| R-05 | Niedrig | Gate- und Abdeckungssemantik | AP03, AP06 | Offen |
| R-06 | Niedrig | Heuristischer Fallback | AP01, AP03 | Offen; historisch von Mittel herabgestuft |
| R-07 | Niedrig | BOM und Kodierungsdifferenzen | AP01 | Offen |
| R-08 | Niedrig | CLI-Einstiegspunkt und Pfade | AP01, AP07 | Offen |
| R-09 | Niedrig | Zuordnung zum geprüften Commit | AP04 | Offen |
| R-10 | Niedrig | Analyzer-/Validator-Ergebnisvertrag | AP03 | Offen |
| R-11 | Niedrig | Rekursion und Ressourcenbegrenzung | AP01 | Offen |
| R-12 | Niedrig | Analysequalität und heuristische Grenzen | AP02 | Offen |
| R-13 | Niedrig | Verfügbarkeit und Größenbegrenzungen | AP01, AP04 | Offen; 30-Dateien-Limit bewusst beibehalten |
| R-14 | Niedrig | Leere Ruby-Dateien | AP01 | Offen |
| R-15 | Niedrig | Regressionstestlücken | AP07 | Teilweise bearbeitet; Abgleich offen |
| R-16 | Niedrig | Workflow-Pfadfilter | AP07 | Offen; historisch teilweise kompensiert |
| R-17 | Niedrig | Stage-Validierung | AP05 | Offen |
| R-18 | Niedrig | Bezeichnungen und Dokumentation | AP06 | Offen |
| R-19 | Niedrig | Checkout-Vertrauensgrenzen | AP05 | Offen |
| R-20 | Information | Fehlerklassifizierung | AP06 | Offen |
| R-21 | Information | Host-Parser-Verhalten | AP01, AP05 | Offen |
| R-22 | Information | Mögliche Überanpassung | AP02 | Hypothese |
| R-23 | Information | Skalierung und Diff-Semantik | AP04 | Hypothese |
| R-24 | Information | Technische Härtungs- und Reproduzierbarkeitsnotizen | AP07 | Offen |
| R-25 | Information | Abhängigkeiten und Lockfile | AP07 | Positiver historischer Befund; keine Advisory-Aussage |

## Gemini: konsolidierte historische Befunde
11 Einträge: 4 mittel, 6 niedrig, 1 Information. Alle statisch belegt laut Bericht; keine dynamischen Tests oder unabhängigen Hash-Berechnungen. Zuordnungen sind thematisch, nicht vollständige Gleichsetzungen.

| ID | Original-IDs | Schweregrad | Thema | Claude-Zuordnung |
| --- | --- | --- | --- | --- |
| GEM-F01 | GEM-T3A-F02, GEM-T1-F01 (Vertragsteil) | Mittel | Ergebnisvertrag | R-10 |
| GEM-F02 | GEM-T1-F02, GEM-T2-F02, GEM-T1-F01 (Fehlerteil) | Mittel | Fehlerklassifizierung | R-20 |
| GEM-F03 | GEM-T3A-F03 | Mittel | Analyseannahmen | R-12, R-22 |
| GEM-F04 | GEM-T3B-F01 | Mittel | Snapshot ohne geprüfte Dateien | R-05, R-13 |
| GEM-F05 | GEM-T2-F01 | Niedrig | Diagnose fehlender Ruby-Adapter | R-20, R-21 |
| GEM-F06 | GEM-T2-F03 | Niedrig | YAML-Zeilenangaben und Warnungen | R-12, R-20 |
| GEM-F07 | GEM-T1-F03 | Niedrig | Heap-Grenzen und Ruby-Wartbarkeit | R-14, R-24 |
| GEM-F08 | GEM-T3A-F04 | Niedrig | Approximative JS-Heuristik | R-06, R-12 |
| GEM-F09 | GEM-T3B-F02 | Niedrig | Verfügbarkeit der Git-Akquisition | R-23 |
| GEM-F10 | GEM-T3C-F01 | Niedrig | Fehlende Auditdateien und ergänzende Testnachweise | R-02, R-15 |
| GEM-F11 | GEM-T1-F04, GEM-T3B-F03, GEM-T3C-F02 | Information | Größen-/Stage-Grenzen und Live-Nachweise | R-01, R-13, R-15, R-25 |

Alle Gemini-Themen bleiben zur Nachprüfung offen, soweit nicht als bewusste Grenze oder positive Eigenschaft einzuordnen. Fehlender Ruby-Adapter wird absichtlich abgelehnt; Diagnose bleibt ein eigener Punkt. Heap-Grenzen sind nicht automatisch ein Defekt. Fehlende Auditdateien sind keine Produktfehler.

## Historische Zuordnung Claude
R-01=T2-F01; R-04=T1-2; R-05=T3-F05/F08,T2-F07; R-06=T2-F02,T3-F04; R-07=T2-F03; R-08=T2-F04; R-09=T2-F05; R-10=T3-F01; R-11=T3-F02; R-12=T3-F03,T2-F06; R-13=T2-F08,T3-F09; R-14=T2-F09; R-16=T1-1; R-17=T1-7; R-18=T1-3; R-19=T1-5/6; R-20=T2-F10; R-21=T2-F12,T3-F04; R-22=T3-F07; R-23=T3-F10/F11; R-24=T2-F13,T3-F06; R-25=T2-F14. R-02, R-03, R-15 kamen in Teil 3C hinzu. T2-F11 (Schema allein belegt keine Wahrheit) bleibt als allgemeine Nachweisgrenze erhalten. T1-4 betrifft Node-Versionsangaben, T1-8 positive Fehlerbehandlung mit Mock-Grenzen, T1-9 Verfügbarkeit und Kodierung.

## Zurückgezogene bzw. revidierte Aussagen
Claude: Sandbox sei nur ein Subprozess; Bytes würden nach Hash-Prüfung verändert; einzelner UTF-8-Fehler breche den gesamten manuellen Scan ab; behauptete quadratische Laufzeit nicht ausreichend belegt; Public-Git sei nicht verdrahtet (durch Teil 3C teilweise widerlegt, Laufzeitnachweis separat). Gemini: GEM-T3A-F01 zurückgezogen, nachdem Quelldateien vorlagen. GEM-T2-F01 von Mittel auf Niedrig reduziert. Historische Bewertungsänderungen bleiben erhalten.

## Bisherige Änderungen und Nachweisgrenzen
e251515cfea9aa6b2242c6cc3775a8e9bd087741: berichtete Bearbeitung R-01 und CLI-Tests.
ee82a2e54150c1336131f48c078844dc8b0049b8: berichtete Testerweiterung R-02.
5c01a544a4bf078ed7925de69e3e1c6c22e29bea: berichtete Testerweiterung R-03.
9889eb3cfbdfd8f0038c8097dd00aa5d0be14c01: Dokumentationsdatei aus PR entfernt, separat erhalten; zuvor bestätigte fünf erfolgreiche Workflows. Keine Befundschließung allein aufgrund grüner CI.

Offen: gezielter Reparaturabgleich, unabhängige Neubewertung, fehlende Testdateien aus den ursprünglichen Auditpaketen, tatsächliche Laufzeitnachweise mit gepinnten Abhängigkeiten, Ruleset-/Branch-Protection-Nachweise, authentifizierter manueller Ende-zu-Ende-Lauf und menschlicher Review. Keine Release-Freigabe.

## Fortsetzung
AP01–AP08 gemäß NERYX_MODULAR_DEVELOPMENT_PLAN.md. Zunächst Nachweisabgleich der bisherigen Reparaturen, danach begrenzte zulässige Verbesserungen mit Regressionstests. Kein Merge, keine Änderung an main, keine Abschwächung von Schutzmechanismen, keine zusätzlichen kostenpflichtigen Dienste. Dieses Register liegt bewusst außerhalb PR #97.

## Nachweisabgleich 2026-12-02

Die folgenden GitHub-Vergleiche und Workflow-Ergebnisse wurden im vorherigen Entwicklungsschritt tatsächlich abgerufen. Sie ersetzen keine unabhängige Neubewertung.

| Befund | Commit | Bestätigte Änderung | CI | Restnachweis |
| --- | --- | --- | --- | --- |
| R-01 | e251515cfea9aa6b2242c6cc3775a8e9bd087741 | Drei Dateien geändert; CLI-Prozesstest im aktuellen Stand vorhanden | 5/5 erfolgreich | Authentifizierter Live-Test und unabhängige Neubewertung |
| R-02 | ee82a2e54150c1336131f48c078844dc8b0049b8 | Bestehende Sandbox-Testdatei erweitert (81 Zeilen hinzugefügt, eine entfernt) | 5/5 erfolgreich | Gezielter Abgleich der tatsächlichen Testabdeckung |
| R-03 | 5c01a544a4bf078ed7925de69e3e1c6c22e29bea | Zwei bestehende Testdateien geändert; zusätzliche Worker- und Manual-Contract-Tests im aktuellen Stand vorhanden | 5/5 erfolgreich | Unabhängige Neubewertung |
| R-15 | dieselben drei Commits | Mehrere ursprüngliche Testlücken bearbeitet | siehe oben | Vollständiger Abgleich aller ursprünglichen Testlücken |

### Historische CI-Referenzen

- e251515: 46649984889, 46649985258, 46649984907, 46649984893, 46649984943.
- ee82a2e: 46666749625, 46666749808, 46666749666, 46666749719, 46666749598.
- 5c01a54: 46668437963, 46668437993, 46668438029, 46668438357, 46668438477.
- Aktueller PR-Stand 9889eb3: 46738045413, 46738045293, 46738045241, 46738045203, 46738045157. Alle fünf erneut als erfolgreich abgerufen.

Jede Nummer bezeichnet einen GitHub-Actions-Workflow-Lauf, nicht einen einzelnen Test. Abrufbare Referenz: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/<Run-ID>.

Status: Reparaturcommits und CI bestätigt; kein Befund endgültig geschlossen. Keine neuen Programmtests in diesem Dokumentationsschritt. Die historischen Registerzeilen bleiben unverändert. PR #97 bleibt Draft; keine Release-Freigabe. Nächster Schritt: verbleibende Nachweise und Dokumentationsabweichungen anhand aktueller Quellen abgleichen.

## Aktueller Befundstatus am 2026-12-02

PR [#97](https://github.com/y6bkfhyp4d-star/Mein-lernbot/pull/97) bleibt offen, Draft und ungemergt. Entwicklungsstand dieses Abgleichs: `af472fc8978fcbe28e040567ef3bac7895dded40` (Worker-Änderung in `0d642893b5a9195d454226bc24b8086e39acdc5f`). Die historischen Einstufungen und der frühere Vergleichsstand oben bleiben erhalten. „Offen“ umfasst noch nicht erneut geprüfte Befunde. **Unabhängig am reparierten Stand erneut verifiziert: 0 von 36.** Projekt-Tests, GitHub-CI und eigene Nachprüfungen sind keine unabhängige Neubewertung und keine Release-Freigabe.

| Befund | Status | Nachweis oder nächster Prüfpunkt |
| --- | --- | --- |
| R-01 | Behoben | Der Rückimport fehlt. Beide Module geladen, direkter CLI-Start endet ohne konfigurierte Sandbox kontrolliert mit Exit 1 statt im früheren Importzyklus. Authentifizierter Live-Start offen. |
| R-02 | Teilweise bearbeitet | Regressionstests ergänzt; Abgleich der ursprünglichen Testgrenzen bleibt offen. Der GitHub-AST-Lauf enthält echte Docker-Integration mit synthetischen Fällen. |
| R-03 | Teilweise bearbeitet | Regressionstests ergänzt; Abgleich der ursprünglichen Testgrenzen bleibt offen. Der GitHub-AST-Lauf enthält echte Docker-Integration mit synthetischen Fällen. |
| R-04 | Offen | Vertrauensgrenzen von PR-eigener CI und Checkout getrennt prüfen; keine Schutzmechanismen lockern. |
| R-05 | Teilweise bearbeitet | `65b0b6e`: Heuristik ohne AST zählt nicht als geprüft. Heuristikqualität und Behandlung reiner Doku-/Löschänderungen bleiben separat offen. |
| R-06 | Teilweise bearbeitet | `65b0b6e`: Heuristik ohne AST zählt nicht als geprüft. Heuristikqualität und Behandlung reiner Doku-/Löschänderungen bleiben separat offen. |
| R-07 | Offen | BOM-/Kodierungsfälle und alternative CLI-Aufrufpfade prüfen. |
| R-08 | Offen | BOM-/Kodierungsfälle und alternative CLI-Aufrufpfade prüfen. |
| R-09 | Offen | Commit-Zuordnung, Größen-/Verfügbarkeitsgrenzen und Git-Akquisition getrennt prüfen; 30-Dateien-Limit unverändert. |
| R-10 | Offen | Analyzer-/Validator-Ergebnisvertrag abgleichen. |
| R-11 | Offen | Ressourcen-, Reproduzierbarkeits- und Wartungsfragen getrennt prüfen. |
| R-12 | Offen | Analyseannahmen, Präzision und YAML-Diagnostik prüfen. |
| R-13 | Offen | Commit-Zuordnung, Größen-/Verfügbarkeitsgrenzen und Git-Akquisition getrennt prüfen; 30-Dateien-Limit unverändert. |
| R-14 | Offen | Verhalten leerer Ruby-Dateien mit dem tatsächlichen Parser erneut prüfen. |
| R-15 | Teilweise bearbeitet | Regressionstests ergänzt; Abgleich der ursprünglichen Testgrenzen bleibt offen. Der GitHub-AST-Lauf enthält echte Docker-Integration mit synthetischen Fällen. |
| R-16 | Offen | Workflow-Pfadfilter und Stage-Nachweis erneut prüfen. |
| R-17 | Offen | Workflow-Pfadfilter und Stage-Nachweis erneut prüfen. |
| R-18 | Teilweise bearbeitet | `ae6a1b7`: technische Beschreibung korrigiert; andere Berichte und PR-Text gesondert prüfen. |
| R-19 | Offen | Vertrauensgrenzen von PR-eigener CI und Checkout getrennt prüfen; keine Schutzmechanismen lockern. |
| R-20 | Teilweise bearbeitet | `e74cc9f`: Scanner und Sandbox klassifizieren Fehler. Der Worker-Commit ergänzt feste stderr-Phasencodes. CLI-Startdiagnose und Übernahme der Untercodes in den Gesamtbericht offen. |
| R-21 | Offen | Host- und isolierte Parser getrennt abgleichen. |
| R-22 | Hypothese | Überanpassung, Skalierung und Diff-Semantik nicht als Defekte bestätigt. |
| R-23 | Hypothese | Überanpassung, Skalierung und Diff-Semantik nicht als Defekte bestätigt. |
| R-24 | Offen | Ressourcen-, Reproduzierbarkeits- und Wartungsfragen getrennt prüfen. |
| R-25 | Historisch positiv | Keine Aussage zu aktuellen Advisories. |
| GEM-F01 | Offen | Analyzer-/Validator-Ergebnisvertrag abgleichen. |
| GEM-F02 | Teilweise bearbeitet | `e74cc9f`: Scanner und Sandbox klassifizieren Fehler. Der Worker-Commit ergänzt feste stderr-Phasencodes. CLI-Startdiagnose und Übernahme der Untercodes in den Gesamtbericht offen. |
| GEM-F03 | Offen | Analyseannahmen, Präzision und YAML-Diagnostik prüfen. |
| GEM-F04 | Offen | Leerer Snapshot: Status und beabsichtigte Gate-Politik prüfen, ohne die Sperre abzuschwächen. |
| GEM-F05 | Teilweise bearbeitet | Fehlender Ruby-Adapter hat seit `e74cc9f` einen eigenen Fehlercode; Sperre bleibt bestehen. |
| GEM-F06 | Offen | Analyseannahmen, Präzision und YAML-Diagnostik prüfen. |
| GEM-F07 | Offen | Ressourcen-, Reproduzierbarkeits- und Wartungsfragen getrennt prüfen. |
| GEM-F08 | Teilweise bearbeitet | `65b0b6e`: Heuristik ohne AST zählt nicht als geprüft. Heuristikqualität und Behandlung reiner Doku-/Löschänderungen bleiben separat offen. |
| GEM-F09 | Offen | Commit-Zuordnung, Größen-/Verfügbarkeitsgrenzen und Git-Akquisition getrennt prüfen; 30-Dateien-Limit unverändert. |
| GEM-F10 | Offen | Fehlende Auditunterlagen und Nachweise ergänzen; kein eigener Produktfehler. |
| GEM-F11 | Teilweise bearbeitet | Echte Docker- und Parser-Integration in GitHub beobachtet; authentifizierter Live-Lauf und Grenzabgleich weiterhin offen. |

### Nachweise nach Art und Commit

- **Lokale Tests mit Simulation:** `65b0b6e`: 18 gezielte Tests zur AST-Abdeckung; `e74cc9f`: 19 gezielte Diagnose-Tests. Docker- und API-Aufrufe teilweise simuliert; keine lokalen Docker-Integrationsläufe.
- **Echte lokale Prozessintegration:** `0d64289`: 6 gezielte Tests mit echtem Node-Worker und Acorn aus dem gepinnten Lockfile. Eingaben synthetisch, Worker nicht simuliert, kein Docker. Nur feste stderr-Phasencodes, Exit 1 bei technischem Fehler, unverändertes stdout-JSON für gültige Anfragen und erkannte Syntaxfehler. Beide Module real importiert und CLI im Fehlerpfad gestartet (R-01).
- **GitHub-Integration auf `e74cc9f`:** [AST-Workflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46950864665) meldet erfolgreiche Schritte mit tatsächlichem Acorn-Worker und Docker auf synthetischen Fällen. [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46950864609), [Kandidatenprüfung mit Chromium und WebKit](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46950864637) und [Kandidatenrichtlinie](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46950864792) melden erfolgreiche Jobs. Gemini-Review war übersprungen; die grüne optionale API-Diagnose allein ist kein Live-Nachweis. Diese Läufe gelten nicht für den späteren Worker-Commit.
- **Docker-Nachweis für den Worker-Fix:** Auf `0d64289` liefen die Acorn-Fälle mit echtem Docker bis zur Grenze erfolgreich. Der [AST-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46952146874) scheiterte danach an einem exakten Vergleich mit der alten Fehlermeldung. Der Folgecommit `af472fc` verlangt den neuen exakten `source-size`-Code. Exit 1, leerer stdout und diese genaue Meldung sind mit echtem lokalem Node-Worker belegt; die korrigierte Docker-Ausführung auf GitHub steht noch aus.
- **Offen:** Unabhängige Neubewertung und authentifizierter manueller Live-Lauf nicht durchgeführt.

Nächster Fokus: Worker-CI am exakten Commit auswerten, danach Status und Abdeckung für Doku-/Löschänderungen (R-05 / GEM-F04) prüfen, ohne das Gate abzuschwächen.

### CI-Nachtrag zum Folgecommit

- [`af472fc` / AST-Workflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46952457738): Der Schritt mit echtem Acorn-Worker im Docker-Container ist erfolgreich. Der gesamte AST-Job war beim Abruf noch nicht abgeschlossen. Kein externer Re-Audit.

### Priorisierte Nachprüfung: Vertrauensgrenzen und Smoke-Abdeckung

- **R-04 / R-19 (Vertrauensgrenze, zuerst):** Kandidaten-Workflows führen PR-eigene Tests aus und sind nicht unabhängig. Der manuelle Pfad bleibt statisch getrennt: Dispatch-Commit auf main, Leserechte, kein PR-Checkout dort. Das [Main-Ruleset](https://github.com/y6bkfhyp4d-star/Mein-lernbot/rules/27848423) wurde aktiv abgerufen; die CodeBrain-Smoke-Jobs sind in diesem Ruleset nicht als Pflichtchecks aufgeführt. Erweiterte Branch-Protection- und Runner-Einstellungen sowie der authentifizierte Live-Dispatch bleiben offen. Keine Regeln geändert.
- **R-16 (konkrete CI-Abdeckungslücke):** [`5c0ab39`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/5c0ab3976300aadf0267552eda59f8560a2637bb) erfasst Änderungen an den Parser-Helfern, dem AST-Verzeichnis, am Heuristik-Analyzer und manuellen Workflow. Der Workflow-Vertragstest wird im bestehenden unprivilegierten Job ausgeführt. Neue Regression vor dem Fix fehlgeschlagen und danach bestanden; insgesamt 4 gezielte lokale Prüfungen grün. Keine Berechtigungsänderung. CI des Folgecommits gesondert nachweisen.
- **AST #442:** [Workflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46952457738) für `af472fc` vollständig abgeschlossen und erfolgreich. Echte Acorn-/Docker-Probe und Launcher-Integration mit synthetischen Fällen erfolgreich. Nicht gleichbedeutend mit unabhängigem Re-Audit oder authentifiziertem Live-Dispatch.
- **Nächster Fokus:** R-02/R-03/R-15: Nichtausführungsvertrag und Grenzen der Testbelege. Danach R-17/R-10/R-11/R-13: Stage-, Ergebnis- und Ressourcenverträge. Keine endgültige Schließung durch grüne Kandidaten-CI.

[Commitgebundenes Audit-Zwischenpaket](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/104215dbc2f418482b4dc8040bdc891b101bf983/docs/NERYX_REAUDIT_CHECKPOINT_5c0ab39.md): alle 30 geänderten Dateien und Kontextreferenzen; die finale Übergabe folgt auf dem späteren Reparaturstand. Unabhängig erneut verifiziert: weiterhin 0 von 36.

**CI-Nachtrag für `5c0ab39`:** R-16 behoben im geprüften Smoke-Pfad; [80 Offline-Vertragstests](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46953673853) und [223 AST-Tests](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46953673875) bestanden. Die AST-Logs belegen getrennt echte Docker-/Parser-Integration, Ressourcenlimit und Cleanup mit synthetischen Inputs. Die lokalen 4 Prüfungen waren statische bzw. gezielte Vertragsprüfungen. R-02/R-03/R-15: Kandidaten-Testnachweise präzisiert, unabhängiger und authentifizierter Live-Nachweis weiterhin offen. [Aktualisiertes Zwischenpaket](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/076c8d2e5d74c2376ecdaf47f01c4048425147d9/docs/NERYX_REAUDIT_CHECKPOINT_5c0ab39.md).

### Nichtausführungsvertrag und Stage-Grenze: `45d1b8c`

Prüfcommit [`45d1b8c1ebd37954129fbc24997d5cd6b873503d`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/45d1b8c1ebd37954129fbc24997d5cd6b873503d), Tree `b141ce571557325f8012142d3cc0956d7f90fa47`. PR #97 bleibt Draft mit 30 geänderten Dateien; main unverändert.

| Priorität | Befund | Bewerteter Nachweis und Status |
| --- | --- | --- |
| 1 | R-17: Schreibrechte der Parser-Stage | Vorher wurden die Dateirechte geprüft, aber nicht die Schreibrechte des Stage-Stammordners und seiner Unterordner. Gehärtet: Gruppe und andere Benutzer dürfen diese Verzeichnisse nicht beschreiben; Prüfung erneut direkt vor dem Launcher. Der Regressionstest war auf der alten Version rot und ist mit dem Fix grün. Das ist keine Inhaltsattestierung und ersetzt keine vertrauenswürdige Erstellung der Stage. |
| 2 | EVID-01 (neu): Gekoppelter Scanner- und Containerpfad fehlte im gezielten Nachweis | Bisher prüften die synthetischen Launcher-Tests und der simulierte manuelle CLI/REST-Vertrag unterschiedliche Teile. Der neue Test verbindet den echten Scanner und alle fünf echten Docker-Parser (JS, Python, Ruby, YAML, JSON) mit synthetischen Blobs. Nur REST ist simuliert. Er prüft die tatsächlichen Adapteraufrufe, Dateistatus, erneuten PR-Abgleich, strikte Parserantwort und Cleanup. Beobachtung im CI steht beim Eintrag noch aus. Das ist eine Nachweislücke, kein belegter Ausführungs- oder Sandbox-Bypass. |
| 3 | R-02 / R-03 / R-15: Aussagekraft der Tests | JavaScript-Test im gleichen Prozess erkennt nur den beobachteten Zustandswechsel; die bestehenden Worker-Prozess-Tests prüfen zusätzlich einen beobachtbaren Seiteneffekt. Der frühere Test mit eingespritztem Python-Ergebnis konnte nie eine echte Python-Ausführung überprüfen; Name und synthetischer Testwert kennzeichnen jetzt die Zählerprüfung. Ausgabe-, Status- und Seiteneffektprüfungen zusammen sind stärker, aber keine allgemeine Nichtausführungsgarantie. |

**Lokal:** 11 gezielte Tests grün. Docker-Aufrufe der Stage-/Launcher-Vertragstests simuliert. Der ausgewählte Python-Prozess-Test lief mit echtem Python ohne Docker. Workflow-Shell und eingebettetes JavaScript wurden syntaktisch geprüft, der neue Docker-Test lokal nicht ausgeführt. Authentifizierter Live-Workflow und unabhängige Neubewertung bleiben offen. EVID-01 ist getrennt von den 36 externen Audit-IDs erfasst.

**CI-Nachtrag für `45d1b8c`:** [AST-Workflow #444](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46954864398) erfolgreich; das Laufprotokoll enthält den tatsächlich ausgegebenen Erfolgsmarker des neuen Scanner-/Docker-Integrationstests. Alle fünf Adapter wurden aufgerufen, REST blieb simuliert. Der [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46954864378) ist ebenfalls grün. Damit ist EVID-01 für diesen konkreten Kandidatenpfad bearbeitet, nicht für den authentifizierten Live-Pfad oder einen unabhängigen Review. Ergänzend liefen lokal 3 gezielte Node-/Acorn-Worker-Tests und die harmlose Modulprobe mit dem echten Host-Worker ohne Docker. R-17 bleibt insgesamt teilweise bearbeitet: Verzeichnisrechte sind geprüft, Stage-Inhaltsintegrität und private Erstellung bleiben separate Prüfpunkte.

### R-17: Stage-Integrität und Herkunft, `5eb33cb`

Prüfcommit [`5eb33cb073094e41ac2579c69cd727b490e89351`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/5eb33cb073094e41ac2579c69cd727b490e89351), Tree `c200023c02c6f9a62036ff88754b54c557af1c2d`. PR #97 bleibt Draft, 30 Dateien, unveränderte Basis `8521b8f`. Keine Änderung an Runner-Rechten, Docker-Restriktionen, Ressourcenlimits oder Schreibberechtigungen.

| Ansatz | Sicherheitswirkung | Wartbarkeit / Aufwand | Entscheidung |
| --- | --- | --- | --- |
| Nur Dateiattribute und Pfadliste | Verwirft unzulässige Typen, Links und Schreibrechte; sagt nichts über den Inhalt einer regulären Datei aus. | Schnell, einfach. | Beibehalten, nicht als Integritätsnachweis behandeln. |
| Lokaler Fingerabdruck und Eigentümerprüfung | Verlangt denselben Besitzer wie der Launcher, validiert die Identität der geöffneten Dateien und vergleicht SHA-256 sowie Pfad-/Dateimetadaten mit der vorbereiteten Stage. Ein Wechsel wird vor dem Docker-Aufruf abgelehnt. | Kein neuer Dienst und keine Abhängigkeit. Prüft höchstens 4 MiB pro Start. Bei einer synthetischen 4-MB-Stage brauchten Initialprüfung plus 30 Prüfungen lokal 475 ms zusammen; Docker war simuliert. | Implementiert. |
| Extern attestierter Inhaltsnachweis | Bindet die erste Stage an separat verifizierte Quell- und Abhängigkeitsartefakte, statt dem ersten Fingerabdruck allein zu vertrauen. | Benötigt einen getrennten Beleg für Checkout, Lockfile und Erzeugung. | Für den authentifizierten Reviewpfad separat prüfen. |
| Unveränderliches Parser-Artefakt ohne Host-Bind-Mount | Kann das Prüf-/Mount-Zeitfenster für den Stage-Pfad entfernen; Voraussetzung ist ein nachweislich vertrauenswürdiger Build und ein fest gepinntes Artefakt. | Höherer Build-, Update- und Prüfaufwand; keine Registry- oder Pipeline-Änderung vorgenommen. | Stärkere Option, wenn Schutz gegen gleichberechtigte Hostprozesse zum Bedrohungsmodell gehört. |

Der neue Startabgleich übernimmt keinen fremden Vertrauensbeweis: Er misst die erste lokal bereitgestellte Stage. Im manuellen Pfad kommt diese laut Workflow aus dem unveränderlichen Dispatch-Checkout auf main und dem gepinnten Acorn-Lockfile. Die Kandidaten-CI verwendet dagegen ihren PR-Stand. Ein read-only Mount schützt vor Änderungen aus dem Container, nicht allgemein vor späteren Host-Änderungen. Prüfung und Docker-Mount bleiben getrennte Operationen. Symlinks werden weiterhin abgelehnt; reguläre Dateien werden mit No-Follow geöffnet und anhand des Dateideskriptors geprüft. Änderungen gleicher Länge und der Austausch eines Workers gegen einen Link wurden mit synthetischen Testdateien vor dem simulierten Docker-Start abgefangen. Lokale Umgebung war kein Root; fremde Eigentümerschaft wurde nicht durch einen echten Besitzerwechsel getestet.

**EVID-01:** Der echte [Docker-Test in #444](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46954864398) geht über Adapterzählung hinaus: Die JavaScript-, Python- und Ruby-Proben enthalten eine harmlose stdout-Markierung, die bei regulärer Ausführung zusätzliche Bytes erzeugt. Die Launcherantwort würde dann nicht mehr als einzelnes Parser-JSON akzeptiert. Ein zusätzlicher Test bestätigt diese Fehlererkennung an simuliertem Parser-stdout für alle drei Adapter, einschließlich Cleanup. Der reale Test beweist nicht, dass keine Ausführung ohne beobachtbare stdout-Änderung stattfindet. YAML und JSON liefern hier keinen vergleichbaren ausführbaren Marker. Authentifizierter Live-Nachweis und unabhängiger Re-Audit offen.

**Lokal:** 16 ausgewählte Launcher-Vertragstests grün, Docker-Aufrufe simuliert; die neue Gleichlängen-Regression schlug mit dem alten Launcher fehl. CI für diesen Folgecommit separat prüfen. R-17 weiterhin teilweise bearbeitet.

**CI-Nachtrag für `5eb33cb`:** GitHub meldet die Launcher-Vertragstests und den Schritt mit echten Docker-Parsern im [AST-Lauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46955826932) als abgeschlossen und erfolgreich. Der [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46955826689) war ebenfalls grün. Gesamtstatus des AST-Laufs beim Abruf noch laufend. Dies belegt die Kandidaten-Integration am neuen Stand, nicht den authentifizierten manuellen Live-Pfad oder unabhängige Verifikation.

### R-17: Architekturentscheidung und Herkunftsnachweis

Bedrohungsmodell: Die zu prüfenden PR-Bytes sind nicht vertrauenswürdig. Der manuelle Workflow auf geschütztem main, der Git-Objektspeicher, die geprüfte Runner-Umgebung und der Docker-Daemon bilden die Vertrauensbasis. Kandidaten-CI und vom PR gelieferte Prüfsummen zählen nicht als unabhängige Vertrauensanker. Ein kompromittierter Runner oder Docker-Daemon liegt außerhalb der aktuellen Garantie.

| Ansatz | Wirkung und Grenzen | Entscheidung |
| --- | --- | --- |
| Referenz aus dem Dispatch-Commit und dem npm-Lockfile | Prüfsummen stammen nicht vom Ziel-PR. Git-Objektbytes statt Arbeitskopie; Acorn getrennt aus dem commitgebundenen Lockfile installiert, Skripte deaktiviert. Identität ist keine Aussage über Fehlerfreiheit des freigegebenen Inhalts. | In [`44bdc0e`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/44bdc0ec6996863fcaad3ebecec895e1c91ce6dc) umgesetzt; keine neuen Dienste. |
| Separates Referenzmanifest | Nützlich für Artefakt-Übergabe, aber nur aus einem geschützten Vertrauensbereich; von derselben veränderlichen Stage abgeleitete Prüfsummen belegen keine Herkunft. | Erst beim Artefakt-Nachweis nötig; nicht redundant für einzelne Git-Dateien pflegen. |
| Reproduzierbarer Build | Gepinnte Basisimages, Lockfile, Buildwerkzeug und normalisierte Zeit-/Dateimetadaten. Reproduzierbarkeit erst behaupten, wenn zwei saubere Builds unabhängig übereinstimmen. | Für die nächste Architektur als Abnahmekriterium vorgesehen, noch nicht durchgeführt. |
| Unveränderliches Parser-Artefakt ohne Host-Bind-Mount | Parsercode und Abhängigkeiten liegen im Image; Start nur per geprüftem Digest. Damit entfällt für diese Dateien der Wechsel zwischen Host-Pfadprüfung und Mount. Der Builder und Docker bleiben Teil der Vertrauensbasis. | Bevorzugte Zielarchitektur: auf geschütztem CI-Runner lokal bauen und nutzen, ohne Pflicht zu einer externen Registry. Keine Umstellung oder neue Pipeline in diesem Commit. |

Der lokale Funktionstest führte die aktuelle Vorbereitung aus: echtes Git und npm, Docker-Pull simuliert. Vier kopierte Parserdateien stimmten bytegleich mit den Git-Blobs überein, auch bei einer absichtlich abweichenden Arbeitskopie. Der separate Installationslauf nutzte das commitgebundene Lockfile. Der Startabgleich aus `5eb33cb` bleibt erhalten. Der tatsächliche authentifizierte Dispatch und das Prüf-/Mount-Zeitfenster bleiben offen.

Quellen: [Docker Bind-Mounts](https://docs.docker.com/engine/storage/bind-mounts/), [reproduzierbare Docker-Builds](https://docs.docker.com/build/building/reproducible-builds/), [npm-Lockfile](https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json), [SLSA-Artefaktverifikation](https://slsa.dev/spec/v1.1/verifying-artifacts).

### EVID-01: Kontrollierte Seiteneffekte ohne stdout

Normale synthetische JavaScript- und Python-Eingaben enthalten je eine harmlose Dateimarker-Operation in einem privaten Testordner. Die echten Host-Parser liefern einen gültigen Parse; die Marker bleiben abwesend. Python: GitHub-REST simuliert; Node: echter Worker mit Acorn; beide ohne Docker. Diese Tests erkennen genau den beobachteten Seiteneffekt und erweitern die bisherige stdout-Probe. Sie belegen keine allgemeine Nichtausführung, keine Beobachtung anderer Seiteneffekte und keine zusätzliche Garantie für Container oder YAML/JSON. Keine fremden Eingaben absichtlich ausgeführt.

### R-10 / GEM-F01: AST-Vertrag

[`d293023`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/d2930232e2183209fba3565c183ed12208ef0ab3) behebt den Widerspruch zwischen Analyzer und Validator: Eine echte Syntaxdiagnose und unabhängige Quellenwarnungen können zusammen ausgegeben werden. Ein technischer Parserfehler bleibt ein Fehler; bei unbekanntem .js-Dialekt bleibt die Syntaxdiagnose heuristisch. Die Syntaxdiagnose bleibt auch beim Ausgabelimit erhalten. Zwei gezielte Regressionen schlugen vor dem Fix fehl und bestanden danach; 11 ausgewählte Scanner-/Worker-Tests insgesamt grün, teils Adapter-Mocks, teils echte Node-/Acorn-Prozesse. Keine echten Schlüssel in den Testdaten.

CI trennt die Commits: Für `44bdc0e` meldete die isolierte öffentliche Git-Akquisition einen unvollständigen Lauf; die genaue Ursache ist im Log nicht aufgeschlüsselt. Diese Prüfung bleibt unverändert. Kandidaten-CI für `d293023` gesondert nachweisen. Unabhängige Neubewertung ausstehend; PR #97 bleibt Draft, main unverändert.

**CI-Nachtrag für `d293023`:** Neun Checks abgeschlossen und erfolgreich; Gemini-Review übersprungen. [Smoke-Logs](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46957342216) bestätigen Herkunfts-Vertragstest, Python-Dateimarker und Ergebnis-Regressionsfall. [AST-Logs](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46957342393) bestätigen Node-Dateimarker, Priorisierung am Ausgabelimit, echte Docker-Integration mit simuliertem REST sowie die erfolgreiche öffentliche Git-Akquisition dieses exakten Stands. Das erklärt den früheren Git-Akquisitionsfehler nicht rückwirkend. Kein authentifizierter Live-Dispatch und kein unabhängiger Re-Audit.

### R-17: Pilot für reproduzierbares Parser-Image ohne Host-Bind-Mount

Prüfcommit [`48907d62d9d17b30bea09580826ccee333f50509`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/48907d62d9d17b30bea09580826ccee333f50509), Tree `a8b07afabf4801d8a00aa5d700d6fa278a5a8ddb`. Nur Kandidaten-CI; der bisherige Launcher und der authentifizierte manuelle Prüfpfad bleiben unverändert.

- **Build:** Ein neuer Node-Pilot erzeugt zwei frische Kontexte ohne Build-Cache, mit eigenen npm-Caches. Inputs sind der exakte ausgecheckte CI-Commit, die darin hinterlegten Parser-Git-Blobs und das gesperrte Acorn-Paket, plus ein per Digest festgelegtes Node-Basisimage für Linux/amd64. Dateizeit und der Build-Zeitwert werden normalisiert. Docker-Build enthält keine RUN-Schritte, Secrets oder Veröffentlichung; der npm-Bezug und Basis-Image-Bezug finden vor dem eigentlichen Build statt. Die lokalen Archive werden nach dem Laden gelöscht. Abnahme: Beide geladenen Image-Konfigurations-IDs müssen exakt übereinstimmen.
- **Vertrauen:** Zwei saubere Kontexte auf demselben Runner sind kein unabhängiger Rebuild. Der aus dem Kandidatenlauf stammende Image-Digest ist keine vertrauenswürdige Produktionsreferenz. Vor Umstellung braucht es reproduzierbare Builds auf voneinander unabhängigen vertrauenswürdigen Runnern, Prüfung des Builders und der Eingaben, geschützte Ablage der akzeptierten Digest-/Provenienzreferenz und einen Test, der eine abweichende Referenz ablehnt. Keine externe Registry oder neue Kostenstelle für den Pilot.
- **TOCTOU und Isolation:** Der Node-Pilot startet per lokaler Image-ID ohne Host-Mount der Parserdateien. Er übernimmt die vorhandenen Netzwerk-, Root-Dateisystem-, UID-, Capability-, Privilegien-, tmpfs-, Speicher-, CPU-, PID- und Zeitgrenzen. Im Pilot entfällt das Prüf-/Mount-Zeitfenster für diese Parserdateien; der bestehende Produktionspfad ist noch nicht umgestellt. Kompromittierter Runner oder Docker-Daemon ist weiterhin außerhalb der Garantie.
- **EVID-01:** Zwei zusätzliche Container-Proben beobachten stille Dateiseiteneffekte im privaten tmpfs: Node im neuen Image und Ruby mit dem bisherigen Compiler, identischen Docker-Restriktionen und einer Test-Hülle. Die Hülle bestätigt den Markerpfad mit einer harmlosen Kontrolloperation, entfernt den Kontrollmarker und beobachtet danach, ob der Parser-Eingabetext erneut einen Marker erzeugt. Normaler Parser-JSON-Output wird weiterhin geprüft. Der Test beobachtet nur diesen konkreten Seiteneffekt; keine pauschale Nichtausführungs- oder Unumgehbarkeitsgarantie. YAML/JSON wurden nicht um solche Marker erweitert.

**Lokal:** YAML geparst, Shell und eingebettetes Launcher-JavaScript syntaktisch überprüft, wesentliche Flags und Mountfreiheit statisch abgeglichen. Docker lokal nicht vorhanden. [GitHub-AST-Lauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46958277973) war beim ersten Abruf noch ausstehend; erst echte Joblogs zählen als Build-/Laufnachweis. PR #97 bleibt Draft, main unverändert.

Quellen: [Docker: reproduzierbare Builds](https://docs.docker.com/build/building/reproducible-builds/) und [OCI-/Docker-Exporter](https://docs.docker.com/build/exporters/oci-docker/).

**Pilot-Nachtrag:** Der [erste Kandidatenjob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46958277973/job/143738708847) brach beim nicht unterstützten Tar-Exporter des Runner-Docker-Treibers ab. [`3c1685e`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/3c1685e873c218942c9aea42102388d33a9ef865) verwendet stattdessen den lokalen Image-Speicher des vorhandenen Docker-Treibers, weiterhin mit frischen Kontexteingaben, getrennten npm-Caches, deaktiviertem Build-Cache, normalisierten Zeitwerten und exaktem ID-Vergleich. Keine neue Builder-Abhängigkeit, kein Push. [Der Image-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46958532925/job/143739611377) meldet gleiche Image-Konfigurations-IDs `sha256:a03dca08f0f6cf69218c1c374356d8f90b37039c3eb5b8fc69423c66a90115ad` für den synthetischen Kandidaten-Merge `2c5b7102e5bc8dc6477df6617df4481d2d6233da`, normalen Parse und erfolgreiche Node-tmpfs-Probe. Das ist eine lokale Image-ID, kein freigegebener OCI-Manifestdigest und keine externe Attestierung. Der [Ruby-Probenmarker im ersten AST-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46958277973/job/143738709740) wurde tatsächlich ausgegeben. Kein authentifizierter Live-Dispatch. Siehe [Docker-Treiber](https://docs.docker.com/build/builders/drivers/docker/) für lokales Laden ohne Tar-Export.

**R-05 / GEM-F04, nächster Abgleich:** `snapshotPasses` bleibt bei null tatsächlich geprüften Dateien false. Die heutige Zusammenfassung beschreibt diesen Status allerdings nur als Scanfehler/Abbruch, obwohl er auch dokumentierte reine Doku-/Löschänderungen abdeckt. Diagnose künftig getrennt ausweisen, ohne Gate, Exit-Code oder Erfolgsdefinition abzuschwächen.

### R-17: Zwei GitHub-Runner und Vergleich ohne Freigabewirkung

Prüfcommit [`571a58abe630a2abde84cd735662183c8966a80c`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/571a58abe630a2abde84cd735662183c8966a80c), Tree `ef6dc5bd1b4c7341ec8f10ffb5586352d9a09546`. PR #97 bleibt Draft mit 30 geänderten Dateien; main und Rulesets unverändert.

- **Getrennte Builds:** Zwei Jobs auf frischen GitHub-gehosteten Linux-VMs, je ein Docker-Daemon und ein eigener npm-Cache. Die gleichen Buildschritte werden im Workflow wiederverwendet. Der Vergleichsjob ist lesend und übernimmt nur kurze Job-Outputs. Er verlangt zwei erfolgreiche Jobs, unterschiedliche Boot-Kennungen, den erwarteten Checkout-SHA und Übereinstimmung der Image-ID und des SHA-256-Inhaltsfingerabdrucks über Dockerfile, Parserdateien und Abhängigkeitsmetadaten. Fehlende, abweichende oder ungültige Daten führen zum Fehler. Integrierte harmlose Kontrollen prüfen abweichende Image-ID, fehlende Eingaben, fehlgeschlagenen Builder und identische Boot-Kennung.
- **Abhängigkeiten und Kosten:** Basisimage per Digest für Linux/amd64, Parser-Git-Blobs und npm-Dateien direkt aus dem CI-Commit, Acorn-Installation aus dem Lockfile ohne Lifecycle-Skripte. Docker-/Buildx-Versionen werden im Log erfasst, der gehostete Runner und die Docker-/npm-Versionen selbst sind nicht komplett gepinnt. Keine neuen Actions, Uploads, Registry oder kostenpflichtigen Dienste. Zwei Builds insgesamt wie beim ersten Pilot; zwei statt einer VM plus kurzer Vergleich erhöhen mögliche Runner-Start- und Abrechnungszeit. Nur kleine Job-Outputs, keine Image-Übertragung.
- **Produktionsreferenz:** Kandidaten-Jobs und ihre eigenen Vergleichswerte sind kein Vertrauensanker. Das aktive Main-Ruleset wurde read-only bestätigt. Für den späteren manuellen Pfad die freigegebene Referenz nur aus dem verifizierten, geschützten Dispatch-Commit lesen, getrennt vom Kandidaten. Referenzeintrag: Parser/Laufzeit, Plattform, Basis- und Eingabedigest, freigegebener Vorgänger-Build-Commit und erwartete Image-Konfigurations-ID. Vor jedem produktiven Start strikt prüfen und ohne Fallback stoppen, wenn Referenz fehlt oder abweicht. Gib den Referenzdigest nicht als Build-Label in genau das Image hinein, dessen ID er festlegt. Für portable OCI-Artefakte zusätzlich Manifestdigest und überprüfbare Attestation von freigegebenem Repo, Ref und Builder. Diese Freigabestrecke ist nicht eingerichtet; kein Kandidatenwert wurde auf main übernommen.
- **Übertragbarkeit:** Python und YAML haben je einen commitgebundenen Helper ohne zusätzliches npm; einfache Kopie in das jeweilige gepinnte Image. Ruby-Syntax läuft auf derselben Ruby-Basis wie YAML und hat Inline-Code; JSON verwendet Inline-Code im Node-Pfad. Für Ruby/JSON keinen zusätzlichen Imagebau erzwingen, solange kein Host-Parser-Dateibestand gebraucht wird; bei gemeinsam genutzten Images getrennte Parser-Verträge beibehalten. Node bleibt der einzige aktuelle Image-Pilot. Bind-Mount-freier Pilot ist keine Umstellung des manuellen Prüfpfads.
- **Positive Kontrollen:** Node- und Ruby-Container testen dieselbe Abwesenheitsprüfung vor und nach einer absichtlich erzeugten harmlosen Datei. Die Prüfung muss den vorhandenen Marker ablehnen; danach wird er entfernt und der Parser erhält die harmlose Eingabe. Gemessen wird nur dieser Dateiseiteneffekt unter der Test-Hülle, nicht jede Art möglicher Ausführung.

### R-05 / GEM-F04: Null prüfbare Dateien klar melden

Reine dokumentierte Ausschlüsse (nicht unterstützte oder gelöschte Dateien) werden von Scanfehlern unterschieden. Betroffene Läufe bleiben `INCOMPLETE` mit Exit 1. Keine Änderungen an Gate, Erfolgsdefinition oder `neryx.scan-evidence.v1`. 24 lokale Snapshot-Vertragstests bestanden; Fixtures und Git-/Parseradapter nicht mit Live-Integration verwechseln. Workflow-Shell, eingebettetes JavaScript und die Vergleichslogik mit synthetischen Ergebnissen lokal geprüft. Docker war lokal nicht verfügbar.

[CI für die tatsächlichen Runner-Builds](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46959672024) separat beobachten; beim ersten Abruf standen die Jobs noch in der Warteschlange.

Quellen: [GitHub-gehostete Runner](https://docs.github.com/en/actions/reference/runners/github-hosted-runners), [Job-Outputs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/pass-job-outputs), [SLSA-Artefaktverifikation](https://slsa.dev/spec/v1.1/verifying-artifacts).

**CI-Nachtrag für `571a58a`:** Beide [Build-Jobs und der Vergleich](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46959672024) bestanden. Der ausgeführte Vergleich meldete Image-Konfigurations-ID `sha256:ff1cfb9adcc80b97d7cf9d27a8da46b86aaf2fc1e11b7cd9a0aecf0cbe452161`, Inhaltsfingerabdruck `f2af1b2473e6bc221a7900c4da579aa982d0479dc180d56526de85fc7b5c78d1` und den synthetischen Kandidaten-Merge `f79334b91c2bdb4798f72fa25347d13a48153144`. Die Runner-Kennungen unterschieden sich. Die Node-Seiteneffektprobe und ihre positive Kontrolle liefen in beiden Jobs. Die [Offline-Snapshot-CI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46959672109) bestätigt den neuen R-05-Fall. Das ist Reproduzierbarkeit auf zwei GitHub-VMs desselben Anbieters am Kandidatenstand, keine unabhängige Freigabe und kein produktiver Herkunftsnachweis.

**Referenz-Trennung:** Der zukünftige freigegebene Build-Quellcommit und der spätere Commit, der seine geschützte Referenz hinterlegt, sind verschiedene Eingaben. Ein Git-Label im Image muss den freigegebenen Build-Quellstand bezeichnen, nicht den späteren Verifier-/Referenz-Commit. Sonst ändert die Referenzaktualisierung die erwartete Image-ID. Diese Freigabestrecke ist weiter offen.

### R-08: Direkter CLI-Start bei Sonderzeichen im Pfad

[`507b6c0`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/507b6c01078aa69e1889f79190afb2c93dd5969f) kodiert die Startpfade des manuellen Scanners und Offline-Snapshots mit der Node-Datei-URL-API. Fehlende Stage in einem Pfad mit `#` und `%` endete vorher still mit Status 0. Die neue Regression prüft beide direkten Starts und dazu beide reinen Modulimporte: Start ohne Stage meldet Fehler und Exit 1; Import bleibt inert. Drei gezielte lokale Tests grün, echte Node-Prozesse auf synthetischen Dateien; der vorhandene CLI-Vertragstest simuliert REST und Docker. Keine Änderung an Gate, Parser, Secrets oder Berechtigungen. Symlink-spezifische Startmodi und andere Plattformen sind nicht Gegenstand dieses Nachweises.

[Offline-Snapshot-CI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46960538548) und [Runner-Imagevergleich](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46960538491) waren für diesen Commit beim Abgleich grün; laufende weitere Checks getrennt auswerten. Kein unabhängiger Re-Audit und kein authentifizierter Live-Dispatch.

Der [fortlaufende Entwicklungsplan](./NERYX_CONTINUOUS_DEVELOPMENT.md) enthält Prioritäten, Abnahmekriterien, nächste Schritte und Stopppunkte. R-17 bleibt offen.

### R-17: Referenzvertrag als Draft-Probe, `dfcf3fb`

[`verifyParserImageReference`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/dfcf3fb6a967d629d79c472bccb7ad33cf7ce516/.github/scripts/neryx-sandbox.mjs) ist ein nicht in den Launcher eingebundener Validator. Er verlangt einen separat gelieferten SHA-256-Pin der exakten Referenzbytes und eine unabhängige Parser-Auswahl. Das kanonische Format `neryx.parser-image-reference.v1` enthält genau `schema, parser, platform, buildCommit, baseImage, inputsSha256, imageId` in dieser Reihenfolge, als kompaktes UTF-8-JSON mit abschließendem Zeilenumbruch. Beobachtung und freigegebene Referenz müssen vollständig übereinstimmen. Fehlen, falscher Pin, ungültige Kodierung oder Struktur, falsche Parser-/Basiszuordnung oder Abweichungen werden ohne Fallback abgelehnt. Die Profilbasis ist mit den bestehenden gepinnten Images für Node, Python und YAML gekoppelt.

**Vertrauensgrenze:** Der Pin in den Tests ist synthetisch. Der Validator authentifiziert weder den Ursprung des Pin noch die Entstehung der Beobachtung. Eine produktive Umsetzung darf die Referenz nur aus dem verifizierten geschützten Stand beziehen und muss die Beobachtung tatsächlich aus dem lokal gemessenen Artefakt sowie dem festgelegten Build ableiten. Die lokale Docker-Image-ID ist kein OCI-Manifestdigest und kein Herkunftsnachweis. Noch keine produktive Referenz, keine Attestierung und keine Änderung an manuellem Prüfpfad, Freigaben, Docker-Restriktionen oder main.

**Nachweis:** 19 ausgewählte lokale Validator-/Launcher-Vertragstests grün, darunter Profilabgleich, geänderte oder fehlende Felder, falsche Referenzbytes und inkonsistentes Format. Docker war lokal nicht verfügbar; Launcher-Aufrufe waren simuliert. CI separat prüfen. Keine echten PR-Artefakte als vertrauenswürdig akzeptiert.

**Nächster Scope:** Python-/YAML-Image-Pilot und geeignete positive Kontrollen im Kandidatenpfad. `neryx-genesis-ast-tests.yml` liegt auch in PR #103; vor Workflowänderungen Besitz und Änderungen abgleichen. Diese Runde rührt den Workflow nicht an. R-17 bleibt offen.

**CI-Nachtrag:** Der [AST-Lauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46963877945) auf `dfcf3fb` protokolliert alle drei neuen Referenztests als erfolgreich; beide Node-Image-Builds und der Runner-Vergleich sind ebenfalls grün. Es bleibt ein synthetischer Nachweis des Referenzvertrags, kein Nachweis geschützter Herkunft oder produktiver Nutzung.

### R-17: Python/YAML Image-Pilot und Referenzvertrag v2

[`1f0b2674e3cf63693a54c81f9de5eaedd5615e3c`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/1f0b2674e3cf63693a54c81f9de5eaedd5615e3c), Tree `a64d39576c1997075a9ae976cfee0de27807c73d`. PR #97 bleibt Draft, 30 Dateien, main unverändert. PR #103 bei Start und Commit abgeglichen. Der dort ebenfalls bearbeitete AST-Workflow bleibt unberührt; der Pilot ist ausschließlich in der öffentlichen, berechtigungslosen Smoke-CI von PR #97 verdrahtet. Der authentifizierte manuelle Prüfpfad bleibt unverändert.

- **Build und Zuordnung:** Pro Runner ein Python-/YAML-Paar ohne Build-Cache aus separat prepared Kontexten. Gepinnte Python-/Ruby-Basisimages für Linux/amd64, Helper direkt als Git-Blob aus dem CI-Commit, keine npm-, Python- oder Ruby-Zusatzinstallation. Der Vergleich verlangt zwei unterschiedliche VM-Boot-Kennungen, den erwarteten Checkout-SHA, je Profil identische Parser-Version, Basisdigest, Eingabefingerabdruck und lokale Image-Konfigurations-ID. Beim YAML-Profil wird zusätzlich die Ruby-Version im Buildlog ausgewiesen. Fehlend, abweichend, falscher Commit oder identischer Runner wird im Vergleich abgelehnt. Kein Image-Push und keine neuen Dienste.
- **Nichtausführung:** Python-Image parst harmlosen Quelltext mit einer beobachtbaren Dateimarkierung im privaten tmpfs. Positive Kontrolle weist nach, dass ein vorhandener Marker erkannt würde; beim Parsen entsteht keiner. Die YAML-Probe verwendet eine testseitige Sperre für die benannten Psych-Lade-/Objektkonvertierungsfunktionen; der harmlose Kontrollaufruf wird vor der Funktion abgefangen und die normale Syntaxprobe läuft ohne den Aufruf durch. Beide prüfen zusätzlich den syntaktischen Negativfall. Keine allgemeine Nichtausführungsgarantie, keine Beobachtung uninstrumentierter Seiteneffekte.
- **Sandbox:** Die Pilotcontainer starten per gemessener Image-ID ohne Host-Mount, mit bisherigen Netzwerk-, Read-only-, Capability-, UID-, Privilegien-, tmpfs-, Speicher-, CPU-, PID- und Laufzeitbeschränkungen. Der normale Sandbox-Launcher und der manuelle Workflow werden nicht anders aufgerufen.
- **Referenzvalidator v2:** Das kanonische Format ergänzt `parserVersion`. Der Aufrufer muss unabhängig `expectedBuildCommit` liefern; eine alte Referenz und alte Observation werden trotz passend mitgeliefertem Pin gegen den aktuell erwarteten Commit verworfen. `v1` wird nicht stillschweigend angenommen. Die Prüffunktion bleibt nicht in den Launcher eingebunden. Der CI-Vergleich der Build-Beobachtungen arbeitet getrennt und dient nicht als Referenzfreigabe.
- **Vertrauenskette:** Der Validator selbst liegt derzeit im Kandidatenstand; das Modul war beim direkten read-only Abruf von `main` nicht vorhanden. Weder der Kandidaten-Validator noch ein eigener erfolgreich verglichener Digest kann die Produktionsfreigabe liefern. Ein späterer vertrauenswürdiger Pfad braucht einen explizit freigegebenen und unveränderlichen Verifier-Stand, eine am getrennten geschützten Stand verankerte Referenz und getrennt gemessene Artefakt-/Buildbelege. Kandidaten dürfen keinen dieser Vertrauensanker definieren oder den Schutz ersetzen.

**Lokal:** 20 ausgewählte Sandbox-/Referenztests und vier Workflow-Textprüfungen grün. YAML- und Shell-Syntax sowie der Vergleich mit synthetischen Ergebnissen geprüft. Docker und Ruby lokal nicht vorhanden; echte Builds, Psych-Vertragsstruktur und Containerproben werden erst durch die CI belegt. R-17 bleibt offen.

**CI-Nachtrag für `1f0b267`:** [Beide Helper-Builds, Beobachtungs-/Negativproben und der Vergleich](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46965178734) sind grün. Checkout des synthetischen Kandidaten-Merges: `890627f8d738d30e6ae97dbad98b9c368105c9a7`. Python `3.12.16`: Eingaben `d103d6a407b5a47cf63d7608bebe78e97e28d6bae7b18be5dbc441a518b6f61c`, Image-ID `sha256:56e840e9becaef623a3f008c5820a2d2be298ee92850b059bf24b2eca276c00e`. Psych `5.2.2`: Eingaben `50b16b5020b9051c9b9f3f389301b679b3186a35106c442c887f2d26e48ea727`, Image-ID `sha256:982e9f0bc078c300f47f09986ff11a117417b5e720e4f77796c8e365a71ac87f`. Die Logs bestätigen außerdem den echten Psych-basierten Strukturtest des Workflows auf Berechtigungen und unveränderte Sandbox-Vertragsgrenzen. Keine der Beobachtungen ist eine produktive Freigabe. Offen: geschützter Verifier- und Referenzstand, überprüfbare Build-Herkunft sowie authentifizierter Live-Pfad.

### R-17: Signierter Build-/Startnachweis als Draft-Probe

Prüfcommit [`b0a12ba981c4066c04deb7a17788cc8402b36810`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/b0a12ba981c4066c04deb7a17788cc8402b36810), Tree `78da9aa3aac0532a974be3f7d575b99abbdea1bb`. Der [Vertrauenskette-Prüfstand](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a5f97ea0ded95f0d7c30fa83f284df1a0b26ea97/docs/NERYX_REAUDIT_TRUST_CHAIN_b0a12ba.md) enthält 30 abgeglichene Blob-IDs, Abnahmekriterien für die Übergänge und den späteren unabhängigen Prüfauftrag. Keine externe Kontaktaufnahme. PR #103 abgeglichen; kein Überschneiden der geänderten Dateien und kein Workflow-Umbau.

`planVerifiedParserImageStart` modelliert die Prüfentscheidung mit temporären Ed25519-Testschlüsseln. Der separat festgelegte Test-Vertrauensanker bindet Repo, Workflowpfad und -Commit, Quellref/Build-Commit, Lauf und Versuch, Referenz-SHA sowie gemessene Image-ID. Das Modell lehnt fehlenden Beleg, nicht erwarteten Schlüssel, falschen Kontext trotz gültiger Signatur, alten Lauf/Versuch und eine ausgetauschte gemessene ID ab. Es gibt im positiven Fall ausschließlich das eingefrorene Start-Deskriptor-Objekt zurück, keine Pfade, Tags oder Docker-Argumente. 24 lokale gezielte Tests grün, Docker-Aufrufe der Launcher-Vertragstests simuliert. Kein tatsächlicher Start durch das Modell.

**Architekturgrenze:** Fixture-Signaturen sind kein standardisierter Build-Herkunftsnachweis. Kandidaten-Workflow und Draft-Verifier dürfen weiterhin keine Freigabe erteilen. Für Produktion vorhandene Standard-Attestierungen und einen unabhängig freigegebenen, geschützten Verifier bevorzugen. Installer und Start müssen das identische unveränderliche Artefakt binden; der tatsächliche Übergang bis zum Docker-Start ist noch nicht integriert. Kein eigener Produktionsschlüssel, kein produktiver Verifier-/Referenzstand, keine Änderungen am manuellen Pfad oder an main. R-17 bleibt offen.

### R-17 / R-09: Freigabeherkunft, Widerruf und exakte Snapshot-Identität

Prüfcommit [`df6fad451e75f5052d94a32eff4dc921f6095fce`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/df6fad451e75f5052d94a32eff4dc921f6095fce), Tree `77bf9ff71435f1172ce6299b3b96fb0c14e35393`. PR #97 bleibt Draft, 30 Dateien. PR #103 bei Start und Commit abgeglichen; keine seiner Dateien geändert. Manueller Scanner, manueller Workflow und der tatsächliche Sandbox-Launcher blieben unverändert.

- **Freigabemodell:** Der Draft-Prototyp akzeptiert nicht mehr direkt eine beliebige `trustedPolicy`. Er benötigt kanonische Richtlinienbytes, eine separate Freigabesignatur und einen unabhängig gelieferten Anker aus öffentlichem Schlüssel, festem Prüfsummenwert und aktiver Generation. Die Richtlinie muss aktiv sein; die Build-Signatur bindet jetzt auch die Freigabegeneration. Damit werden in den Fixtures widerrufene, veraltete, ausgetauschte oder unter fremdem Schlüssel signierte Freigaben abgelehnt. Eine aktuelle Richtlinie aus authentischer, geschützter Quelle bleibt Voraussetzung; es gibt keinen produktiven Widerrufsdienst, kein neues Produktionsformat und keinen Start.
- **Testmatrix:** Dieselben Freigabe-, Signatur-, Kontext- und Austauschfälle gelten für Node/Acorn, Python/AST und YAML/Psych. Lokale Fixtures verwenden echte Ed25519-Operationen mit Wegwerfschlüsseln; Docker-Aufrufe der Launcher-Tests simuliert.
- **Digest-Begriffe:** Die lokale Docker-Image-ID identifiziert die Image-Konfiguration. Der OCI-Manifestdigest identifiziert die Manifestbytes mit ihren Verweisen auf Konfiguration und Layer. Ein attestierter Artefakt-Digest bindet den Gegenstand einer überprüften Attestierung; je nach Art kann das z. B. ein OCI-Manifest oder eine Dateibundle-SHA sein. Diese Werte sind nicht austauschbar. Für das spätere echte Startverfahren: standardisierte Attestierung für das freigegebene Manifest/Artefakt verifizieren, den geladenen lokalen Inhalt unabhängig an dessen Manifest und Konfiguration binden und nur die bestätigte unveränderliche ID mit festen Sandbox-Parametern starten. Keine neue Integration aktiviert.
- **R-09, Offline:** Der Offline-Snapshot bindet den Checkout zusätzlich an die exakte synthetische Merge-SHA des laufenden GitHub-Ereignisses, bevor Eltern, Diff oder Blobs gelesen werden. Die Bindungen an beide Eltern, Git-Tree-Pfade, re-gehashte Blob-Bytes und der abschließende Head-Abgleich bleiben bestehen. Die neue Regression war vorher rot und danach grün; die falsche, fehlende oder ungültige Merge-SHA erreicht keine Eltern- oder Blob-Abfrage. Kandidaten-CI bleibt dennoch kein unabhängiger Nachweis.
- **R-09, weitere Pfade:** Der öffentliche Git-Kollektor prüft bereits gepinnte Git-Commit-/Tree-Objekte und ermittelt den Endpoint-Diff unabhängig. Die REST-Prüfung prüft Head/Basis und Blob-Bytes, vertraut aber auf GitHubs Dateiinventar statt auf einen separat aufgelösten Tree. Kein Vollabschluss von R-09 und keine Änderung am manuellen Pfad.

**Aufwand und Wiederverwendung:** Sechs vorhandene Dateien, keine neuen Abhängigkeiten oder Jobs. Lokal 25 Snapshot- und 23 ausgewählte Sandbox-/Freigabetests bestanden. Gezielte Regression zuerst, danach Vertragssuiten und exakter GitHub-Lauf. Die Launcher-Implementierung unterhalb des neuen Prototyps und die Python-/YAML-Buildjobs wurden bytegleich abgeglichen; frühere Laufnachweise dienen als Kontext für unverändertes Verhalten, nicht als CI-Nachweis des neuen Head. Geschützte Produktion und unabhängige Neubewertung bleiben offen.

Quellen: [GitHub-Ereignis-SHA](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request), [OCI-Manifest](https://github.com/opencontainers/image-spec/blob/main/manifest.md), [GitHub-Attestationsprüfung](https://cli.github.com/manual/gh_attestation_verify).

**CI-Nachtrag für `df6fad4`:** [AST](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46967177471) bestätigt die drei Parser-Matrixfälle und die bestehende Launcher-Integration. Der [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46967177451) protokolliert die neue Merge-Identitätsregression als bestanden; beide Image-Vergleiche sind grün. Es bleibt Kandidaten-CI; weder der produktive Vertrauensanker noch der Startpfad sind nachgewiesen.

### R-17 / R-09: Vertrauensanker, Aktualität und Scanidentität

Stand: [`d87865d`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/d87865dd94e8d7fce4e6a6000e68e8f9f9930ab4), Tree `82a69c8d930ac5dd29e97970b30f34f6afb6e34e`. Zwei bestehende Dateien geändert; Laufzeit-Launcher und Workflowdefinitionen unverändert. PR #97 bleibt Draft mit 30 Dateien, kein Überschnitt mit PR #103.

| Anforderung | Implementierung / geplante Grenze | Test | Commitgebundener Nachweis | Verbleibende Einschränkung |
| --- | --- | --- | --- | --- |
| Freigabe stammt nicht aus dem Kandidatenpaket | Draft-Verifier wird mit einem separat gelieferten Pin initialisiert und kopiert Schlüssel, Policy-Digest und Generation. Erst danach erhält er Nachweise. | Benannte Fälle für vollständigen Austausch bei gleicher Generation, fehlenden Anker, Widerruf sowie Änderungen am ursprünglichen Ankerobjekt; Node, Python, YAML. | Lokale Matrix am Prüfcommit; echte Ed25519-Prüfung mit Wegwerfschlüsseln, keine Produktionssignatur. | Die Factory authentifiziert ihren Aufrufer nicht. Geschützte Quelle und Verifier müssen noch separat bereitgestellt und geprüft werden. |
| Veraltete, in sich stimmige Freigabe führt nicht zum Start | Die aktuelle autoritative Policy entscheidet, nicht die Generation aus dem Paket. | Altes Paket mit altem Anker wird als Positivkontrolle akzeptiert; dasselbe Paket wird gegen den aktuellen Anker abgelehnt. | Benannter Fall pro Parser am Prüfcommit. | Wenn der geschützte Aufrufer selbst nur den alten Anker erhält, erkennt das Modell keine Veraltung. Aktuell autorisierten Stand vor jeder Startfreigabe abrufen; ohne bestimmbare Aktualität ablehnen. Offline wären getestete Ablauf- und Rollbackregeln samt vertrauenswürdiger Zeit und geschütztem Persistenzzustand nötig, z. B. nach [TUF](https://theupdateframework.github.io/specification/latest/). |
| Verifiziertes Artefakt ist exakt das gestartete Artefakt | Geplant: Geschützter Verifier prüft GitHub/Sigstore-Provenienz für den freigegebenen OCI-Subject-Digest mit festem Quellrepo, Quellcommit, Signer-Workflow und Signer-Digest. Der Launcher löst daraus das freigegebene Plattform-Manifest und dessen Config-Digest auf, prüft die tatsächliche lokale ID und startet ohne Tag-Wechsel, erneute Auflösung oder Rückfall. Startentscheid nur innerhalb desselben geschützten Prozesses. | Abnahme: echtes attestiertes Image; unveränderliche Image-Identität am gestarteten Container prüfen; fehlender oder abweichender Digest muss vor Start blockieren; bestehende Sandbox und Nichtausführung erneut integrieren. | [GitHub-Verifier](https://cli.github.com/manual/gh_attestation_verify), [OCI-Manifest](https://github.com/opencontainers/image-spec/blob/main/manifest.md); Draft liefert bisher nur eine lokale Config-ID. | Docker-Image-ID, OCI-Manifest-Digest und attestierter Subject-Digest bezeichnen unterschiedliche Objekte. Letzterer kann z. B. ein Image-Index sein; Plattform und Manifest müssen dann separat gebunden werden. Kein attestierter End-to-End-Start, kein produktiver Verifier. |
| R-09: Commit → Tree → Pfad → Blob-ID → Prüfbytes | Offline prüft gepinnte Git-Objekte und reguläre Dateien; REST rehasht geprüfte Blobs, hat aber keine unabhängige Pfadzuordnung oder Vollständigkeitsquelle. | Read-only: alle 30 REST-Pfade am Vorgänger `df6fad4` gegen dessen Head-Tree `77bf9ff71435f1172ce6299b3b96fb0c14e35393` abgeglichen; 30/30 reguläre Dateien mit identischer Blob-ID, Tree nicht als abgeschnitten gemeldet. | Commitgebundene GitHub-Abfrage am Vorgänger; kein neuer Live-Dispatch und kein Nachweis, dass REST nie Dateien auslässt. | REST muss bei widersprüchlicher Seitennavigation, abweichender Anzahl, Duplikaten, abgeschnittenen Trees oder geänderten PR-Metadaten vor Freigabe schließen. Bei höchstens 30 Dateien passt das Inventar auf eine 100er-Seite; [GitHub](https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api#using-link-headers) dokumentiert dann keinen Link-Header. Der Connector legt Header nicht offen. Base-SHA explizit mitprüfen. Endpoint-Tree-Diff und PR-Diff nicht als dieselbe Menge behandeln; Vergleich erst bei gleicher Diff-Basis. Keine Änderung am manuellen Pfad. |

**Wiederverwendung:** Reine Prüfung von Git-Objekt-ID, Blob-Bytes und Pfadform kann ein gemeinsamer, separat getesteter Baustein sein. Ermittlung des Inventars, Auflösung der Pfadzugehörigkeit, Diff-Definition und abschließender Identitätsabgleich bleiben unabhängige Kontrollen. Ein gemeinsamer Berichtskern darf der REST-Quelle keine Offline-Nachweisstärke zuschreiben.

**Methode:** 198 gezählte lokale Testknoten für Referenz/Signatur inkl. sechs Parent-Tests; gesamte Sandbox-Suite 227 grün. Gezielter Lauf rund 0,63 s, gesamte Suite rund 0,65 s (je eine Messung; kein Vorher/Nachher-Nachweis zur Beschleunigung). Eine isolierte fehlerhafte Assertion in einer temporären Kopie ließ alle anderen Subtests weiterlaufen; Node zählt zusätzlich den betroffenen Parent als fehlgeschlagen. Den nachgewiesenen Diagnosevorteil übernehmen, keine Laufzeitersparnis behaupten.

**CI am Prüfcommit:** [AST und Sandbox](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46968165535/job/143774929615) grün; die Logzeilen bestätigen je drei vollständig ausgetauschte sowie vollständig veraltete Pakete und die echte Docker-Scannerintegration mit simuliertem GitHub-Transport. [Offline-Snapshot und Parser-Image-Vergleiche](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46968165465) grün. Getrennte Nachweise, keine produktive Vertrauenskette und keine unabhängige Freigabe.

### R-17 / R-09: Frische Freigabe und REST-Einzelantwort

Prüfcommit [`217863e`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/217863e229bf0d4fd497ba02f80b2ed59ab480a9), Tree `47e49ca790785f46b7d1e2eb7f2c5db21bef2bcd`. Drei bestehende Dateien. Keine Workflowänderung; der geteilte Scanner und die laufende Sandbox-Konfiguration sind unverändert. PR #103 hat keine der drei Dateien geändert.

- **R-17, Draft:** Die Startübergabe liest den aktuellen Anker vor der Signaturprüfung und unmittelbar vor der Übergabe. Unbekannte Autorität oder Abweichung von Generation, Policy-Digest oder Schlüssel stoppt vor dem simulierten Verbraucher. Ein langlebiges Übergabeobjekt speichert keine Freigabe. Der Verbraucher erhält nur eingefrorenes Parserprofil, Plattform und geprüfte lokale Config-ID, keine Tags oder Argumente aus Belegen. Tests verwenden echte Ed25519-Signaturen mit synthetischen Schlüsseln, aber keinen attestierten Containerstart.
- **R-17, Abnahme für den echten Start:** Eine unabhängig geschützte Instanz verwaltet aktuellen Pin, Widerruf, Rotation und Aktualitätsregel. Sie muss Frische als Vorbedingung nachweisen; wiederholtes Lesen einer unveränderten, aber veralteten Quelle genügt nicht. Vor Start verifiziert der geschützte Pfad Standard-Provenienz, freigegebenes OCI-Manifest, Plattform und dessen Config-Digest. Der geplante Start bindet diese Identität an dieselbe vertrauenswürdige Daemon-Instanz und den unveränderten Sandbox-Kontext, ohne Tags oder Fallback. Ein Produktionsentwurf muss klar definieren, wann die Freigabe verbindlich wird und wie Start und Widerruf koordiniert werden. Die zwei Draft-Lesevorgänge sind kein atomarer Widerrufsschutz; ein Widerruf nach der letzten Abfrage bleibt außerhalb des belegten Vertrags.
- **R-09, öffentliche REST-Diagnose:** Nur für den erwarteten Inventar-Endpunkt akzeptiert der Transport eine einzelne HTTP-200-Antwort ohne Link-Header. Er folgt keinen Redirects, sendet keine Credentials und behält die 403/429-Rate-Limit-Diagnose bei. Simulierte HTTP-Antworten prüfen außerdem die bestehenden unabhängigen Count-, Duplikat- und Abschluss-Metadatenchecks des Scanners. Die positive Probe nutzt eine vom Scanner nicht unterstützte Dateiendung absichtlich zur Isolation des Inventarvertrags. REST beweist damit weiterhin keine lückenlose Pfadzuordnung zum Ereignis-Tree; der Offline-Snapshot bindet Merge, Eltern, Tree-Pfade und gehashte Bytes separat. Diff-Umfänge nicht gleichsetzen.

**Messung:** In Mock-Läufen zwei Autoritätsabfragen pro gültigem Handoff, eine für ungültige Nachweise. Beim REST-Vertrag drei simulierte HTTP-Aufrufe auf dem Erfolgspfad, zwei bei fehlerhafter Inventarantwort (keine Blob-Anfrage), drei bei widersprüchlichen Abschlussdaten. Kein Internetzugriff durch die lokalen Tests. Gezielte Läufe ca. 0,36 s (Freigabe), 0,39 s (REST), gemeinsam mit gesamter Sandbox-Suite ca. 0,55 s: 266 grün, ein opt-in Live-Test lokal übersprungen. Einzelmessungen, keine behauptete Zeitersparnis. Temporär entfernte Ankervergleichsregel führte zu neun erwarteten Teiltest-Fehlschlägen; temporär entfernte Link-Prüfung zu zwei. Andere Teiltests liefen weiter. Keine Mutation veröffentlicht.

**CI am Prüfcommit:** 15 Checks erfolgreich, Gemini übersprungen. [AST/Sandbox](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46969455961/job/143779688122) bestätigt alle drei Übergabe-Matrizen sowie die bestehende echte Docker-Scannerintegration mit simuliertem GitHub-Transport. [Öffentliche Diagnose](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46969455860/job/143779689422): alle Mock-Inventarfälle grün, echte anonyme REST-Probe wegen Quota ausdrücklich INCONCLUSIVE. [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46969455860/job/143779690034) und Image-Vergleiche grün. Keine produktive Startintegration und kein unabhängiger Review.

### R-09: Unabhängiges Git-Gegeninventar; R-17: Freigabezeitpunkt

Prüfcommit [`7e9d90e`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/7e9d90ee00f62cf8f0a7ceb576dda85484be544d), Tree `d00d09cc89fa62dd40720697098b4552f66de19c`. Zwei bestehende Kandidatenprüfdateien, 30 Dateien im Draft insgesamt. Manueller Prüfpfad, Candidate-Workflowdefinitionen und PR #103 unverändert.

**R-09:** Echte Git-Befehle leiten aus gepinntem Base- und Head-Commit und eindeutigem Merge-Base die regulären, geänderten Pfade und Head-Blob-IDs ab. Die Prüfung gleicht PR-Metadaten, Pfadmenge, Änderungsart und die Blob-ID für jede vorhandene Datei ab. Löschen hat keinen Head-Blob. Eine ausgelassene Datei fällt auch dann auf, wenn die REST-Antwort eine passende kleinere Anzahl meldet. Unvollständige Historie, nicht eindeutig vergleichbare Renames/Copies und nicht reguläre Dateien bekommen keinen Vollständigkeitsnachweis. [GitHub dokumentiert](https://docs.github.com/en/pull-requests/reference/pull-requests#differences-between-commits-on-compare-and-pull-request-pages), dass sich die Vergleichsbasen unterscheiden können. Der neue Vergleich ist bisher nur an die Kandidatensuite angeschlossen, nicht an den Live-REST-Pfad. Für den Anschluss zuerst dieselbe Diff-Definition belegen; bei Differenz oder unbekannter Basis keine Freigabe.

| Prüfpfad | Was tatsächlich geprüft wird | Was daraus nicht folgt |
| --- | --- | --- |
| Gemeinsamer Scanner | Zählung, doppelte Pfade, Antwort-/Datei-/Parsergrenzen, Blob-Bytes und Hash, Vergleich der PR-Metadaten am Schluss. | Eigenständige Inventarvollständigkeit und kryptografische Pfadzuordnung zum PR-Tree. |
| Öffentliche anonyme REST-Diagnose | Gemeinsamer Scanner plus Einzelantwort ohne Link-Header, keine Weiterleitungen oder Credentials, explizite Quota-Diagnose. | Keine Gleichstellung mit dem authentifizierten manuellen Pfad; Quota bedeutet INCONCLUSIVE. |
| Offline-Snapshot / öffentlicher Git-Kollektor | Snapshot bindet Event-Merge und Eltern, aus Git bestimmte Pfade und Blob-Bytes. Kollektor bindet gepinnte Git-Objekte und seinen Endpoint-Diff. Neuer Kandidatenvertrag testet separat Merge-Base→PR-Head. | Drei verschiedene Diff-Umfänge; kein Beleg für Erreichbarkeit oder Vollständigkeit des laufenden REST-Inventars. |
| Authentifizierter manueller Pfad | Gemeinsamer Scanner und bestehende manuelle Workflowgrenze. | Unverändert; kein neuer authentifizierter Live-Nachweis und keine automatisch übernommene Kandidatengarantie. |

**R-17, Entscheidung:** Für die erste geschützte Integration keine übertragbaren Freigabetokens und keine eigenen Produktionssignaturen. Bevorzugt den kleinsten geschützten Launcher als einzigen Docker-Aufrufer verwenden; Freigabe als kurzlebigen, zweckgebundenen internen Datensatz behandeln. Bindung: Verifier-/Policy-Stand und Generation, einmalige Start-ID, Plattform, freigegebener OCI-Subject/Manifest, lokale Config-ID, fester Daemon und Sandbox-Kontext. Build-Herkunft weiter mit Standardattestierung prüfen. Die Autorität muss direkt und gegen Rückschritt abgesichert sein; eine als frisch markierte Kopie genügt nicht. Nicht erreichbare Autorität, nicht belegte Aktualität, abgelaufene Freigabe oder fehlende geschützte Zustandsuntergrenze bedeuten Ablehnung. Ein Zeitstempel allein erkennt keine zurückgehaltene neuere Entscheidung.

- **Garantierter Zeitpunkt (Ziel, noch nicht implementiert):** Beim Übergeben des einzigen Startbefehls an den vorgesehenen Daemon ist die konkret gebundene Freigabe gültig und gerade einmalig verbraucht worden. Der Launcher muss die Autoritätsänderung und das Einlösen an einem festgelegten Punkt koordinieren und unmittelbar vor Dispatch nach Ablauf prüfen. Nach Ablauf in der lokalen Queue kein Start. [Docker](https://docs.docker.com/reference/cli/docker/container/run/) kann mit `--pull=never` fehlende lokale Images ablehnen. Ohne daemonseitige Zulassung folgt daraus weder, wann der Prozess tatsächlich läuft, noch dass ein Widerruf danach noch eingreift. Laufende Container werden nicht rückwirkend gestoppt; Begrenzung/Aufräumen kontrollieren sie getrennt.
- **Verbrauch und Fehler:** Wiederverwendung oder Parallelversuch mit derselben Start-ID ablehnen. Falls der Consumer nach Einlösen fehlschlägt oder sein Ergebnis unklar ist: nicht erneut starten, kein Fallback; Status unvollständig, tatsächlichen Containerzustand anhand der gebundenen ID abgleichen und bereinigen. Ein neuer Versuch benötigt neue Autorisierung nach diesem Abgleich. Bei Neustart muss der Verbrauchszustand geschützt erhalten bleiben oder der Startkontext samt allen alten Entscheidungen verworfen werden.
- **Abwägung:** Ein einzelner geschützter Launcher mit lokalem Verbrauchszustand ist für kurze isolierte Scans wartbarer und ohne zusätzliche Dienste. Ein verteilter Broker oder dauerhafte daemonseitige Zulassung lohnt erst bei mehreren Schreibern oder einer harten Widerrufsgarantie bis zum realen Start. Ohne nachgewiesenen Schutz des Launchers und der Autorität kein Produktionswechsel.
- **Abnahme:** Geschützter Run mit Standardattestierung startet exakt das gebundene Image unter unveränderten Sandbox-Flags; beobachtete Image-/Container-ID und Startstatus nachweisen. Negativfälle: veraltete/fehlende Autorität, Ablauf in der Queue, Widerruf vor Dispatch, doppelter Startversuch und Fehler vor/nach Docker-Bestätigung. Nichtgestartete Fälle müssen null Starts zeigen; nach Dispatch sind Ist-Zustand und Cleanup zu belegen. Gegenwärtig kein solcher Lauf.

**Messung:** 36 lokale Snapshot-Testknoten grün; Zielvertrag rund 0,44 s, Suite rund 0,48 s, Mutation rund 0,42 s. Keine Live-API-Aufrufe durch die lokalen Tests. Anforderung R-09 „Pfad an richtigen Blob binden“: In temporärer Kopie genau den Blobvergleich entfernt; nur der erwartete benannte Teiltest wurde rot (plus Parent), neun Teiltests blieben grün. Unveröffentlichte Mutation. Sammelabrufe liefern Gesamtstatus mit einem API-Aufruf statt eines Statusabrufs pro Check; zusätzliche Logs werden gezielt gelesen. Keine gemessene End-to-End-Zeitersparnis behauptet.

**Reale PR-97-Stichprobe am Prüfcommit:** Beide separat abgefragten, nicht abgeschnittenen [Base-Tree](https://api.github.com/repos/y6bkfhyp4d-star/Mein-lernbot/git/trees/26260a36dff31a830603594998d0aeb23c57fda8)- und [Head-Tree](https://api.github.com/repos/y6bkfhyp4d-star/Mein-lernbot/git/trees/d00d09cc89fa62dd40720697098b4552f66de19c)-Inventare ergaben dieselben 30 Änderungen wie die REST-PR-Liste (27 hinzugefügt, 3 geändert; Pfad, Status und Head-Blob-ID jeweils identisch). Die Vergleichsmetadaten wiesen hier den Base-Commit als Merge-Base aus; PR-Head, Base und Anzahl blieben beim Abschlussabgleich gleich. Sechs Connector-Aufrufe in drei Runden. Das ist eine getrennte Auswertung von GitHub-Tree-Metadaten an einem konkreten Stand, keine unabhängig bezogene oder lokal re-gehashte GitHub-Historie und keine automatische Laufzeitkontrolle.

**CI:** 15 Checks grün, Gemini übersprungen. [Offline-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46970679108/job/143784126596) bestätigt den neuen echten Git-Vertrag und getrennt den Docker-Snapshot: 27 geprüft, 3 nicht unterstützt. Die [echte anonyme REST-Probe](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46970679108/job/143784127264) war diesmal erreichbar und meldete ebenfalls 27 geprüft, 3 ausgelassen, keine Scannerfehler, `complete=false`. Dieser Lauf führte die neue Gegenprüfung nicht live aus. Kein authentifizierter Live-Nachweis und keine unabhängige Freigabe.
