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
