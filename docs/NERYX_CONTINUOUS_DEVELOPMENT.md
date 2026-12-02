# NERYX: fortlaufende Entwicklung und Nachweise

Dieses Dokument ist der wiederaufnehmbare Entwicklungsstand. Das [Auditregister](./NERYX_AUDIT_REGISTER.md) enthält die historischen Befunde und ihre Nachweisgrenzen. Nicht als Ausführungsanweisung für fremde Systeme oder als Freigabe behandeln.

## Aktueller Stand

- Draft-[PR #97](https://github.com/y6bkfhyp4d-star/Mein-lernbot/pull/97), Basis `8521b8f3a2cd466e236f827446e18e111face056`, maximal 30 geänderte Dateien. Main bleibt unverändert.
- Aktueller Arbeitscheckpoint: [`ff01d685e23d08ef3498849bebfcc9c6a815d8e3`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/ff01d685e23d08ef3498849bebfcc9c6a815d8e3), Tree `e7bb07f9c1579b32215b0e5bc0446a12ed289c1f`. Echter begrenzter Git-Fetch im Kandidatentest, Stufen 64→128 belegt; öffentlicher REST-Pfad nicht umgestellt.
- Vorgänger `571a58a`: zwei GitHub-Runner reproduzieren das Node-Parser-Image; Kandidatenvergleich, positive Seiteneffektkontrollen und R-05-Diagnose bestätigt. Das ist keine unabhängige Freigabe.

## Hauptziele und Abnahmepunkte

| Rang | Ziel | Teilziele und objektive Abnahme | Zustand / Abhängigkeit |
| --- | --- | --- | --- |
| P0 | Vertrauenswürdige Referenzen und unveränderliche Parser (R-17) | Referenzschema trennt freigegebenen Quellcommit, Plattform, Basis-, Eingabe- und Image-Digest. Abweichend, fehlend oder aus nicht autorisierter Quelle muss vor Start abgelehnt werden. Produktionsumschaltung erst mit geschützter Referenz, vertrauenswürdigem Build und echten Integrationsnachweisen. | Node-Pilot nachgewiesen. Zuerst Referenzprüfung im Draft mit synthetischen Inputs. Keine produktive Referenz hinterlegen oder Main-Pfad umstellen. |
| P1 | CI- und Scanner-Vertrauensgrenzen (R-04/R-19/R-09) | Nachweisen, welcher Checkout, Trigger, Commit und Berechtigungsumfang je Prüflauf gemeint ist. Für jeden Lauf Kandidaten-CI, echte Integration und unabhängige Prüfung getrennt ausweisen. | Statischer Abgleich und Main-Ruleset-Abruf erfolgt. Authentifizierter Live-Dispatch und vollständiger Schutzabgleich bleiben offen; keine geschützte Konfiguration ändern. |
| P1 | Nichtausführung, Fehlerpfade und Ressourcen (R-02/R-03/R-11/R-13/R-15/R-20) | Nur belegte Lücken priorisieren. Regression muss konkrete Garantien oder kontrollierte Seiteneffekte beobachten; Zeit-/Größenlimits, Dateigrenze und fehlgeschlagene Prüfungen dürfen nicht zu grünem Gate führen. | Positive Marker und Docker-Integration vorhanden; keine allgemeine Nichtausführungsgarantie. Nächstes kleines Arbeitspaket wählen, wenn P0 blockiert. |
| P2 | Prüfergebnis und Betriebsdiagnose (R-05/R-08/R-10/R-21) | Ausgabe erklärt belegte Zustände; legitime Syntaxdiagnose bleibt erhalten; Import startet keinen CLI-Scan; fehlende Konfiguration darf nicht still erfolgreich enden. | R-05 und R-10 bearbeitet. R-08-Pfadregression am aktuellen Checkpoint lokal grün; exakte CI nachsehen. Keine weitergehende Aussage zu allen Plattformen/Startmodi. |
| P3 | Unabhängige erneute Prüfung | Unveränderliches Paket mit Head/Basis/Tree, vollständigem 30-Dateien-Inventar, Kontextdateien, Testprotokoll, offenen Risiken und Reviewer-Auftrag. Abschluss erst, wenn die Reparaturbasis feststeht. | Zwischenpaket vorhanden. Finales Paket danach erstellen, nicht extern versenden. Keine Freigabe oder Merge aus grünem CI ableiten. |

## Arbeits- und Stopppunkte

1. PR, Head und aktive Checks lesen. Priorität nach tatsächlichem Risiko, Nutzen und Abhängigkeiten wählen. Wenn der erwartete Stand oder die Berechtigung unklar ist, nicht überschreiben.
2. Pro geplanter Runde höchstens ein klar begrenztes Arbeitspaket. Vorab Erfolgskriterium festlegen. Bei Blockade einmal auf ein anderes offenes, erlaubtes Paket wechseln statt dieselbe Aktion mehrfach zu versuchen.
3. Gegenprüfen: Hilft die Änderung gegen das konkrete Risiko? Welcher Test wäre vor der Änderung fehlgeschlagen? Was wurde simuliert, was tatsächlich integriert? Lassen sich Scope und Folgekosten weiter verkleinern? Nur den kleinsten belastbaren Fix behalten.
4. Vom exakt geprüften Stand committen (kein Force-Push), CI an der neuen SHA prüfen, Nachweise und nächsten Schritt hier oder im Auditregister ergänzen. Fehlende Checks als offen markieren; keine neuen Durchläufe allein wegen einer unveränderten Warteschlange.
5. Updates nur bei Meilenstein, neuem Risiko, nötiger Entscheidung oder konkretem Blocker. Pausieren, wenn die nächsten Schritte eine Freigabe benötigen, der Nutzer stoppt, PR #97 nicht mehr Draft ist oder zwei Runden keinen sinnvollen erlaubten Schritt ergeben.


## Manuelle und geplante Arbeit koordinieren

- **Manuelle Aufträge sind jederzeit möglich.** Die geplanten Runden sind Ergänzung, kein Zeitfenster und keine Voraussetzung. Dot und ChatGPT arbeiten mit demselben Repo-Fahrplan. Ein direkter Auftrag hat bei Überschneidung Vorrang; geplante Arbeit weicht auf ein getrenntes erlaubtes Paket aus oder bleibt in dieser Runde still.
- **Vor dem Start und direkt vor jedem Schreibzugriff** aktuellen Zielbranch-Head, PR-Status, relevante offene PRs, Prüfläufe, jüngste Commits und die Einträge unten prüfen. Die neuesten bestätigten Hinweise zu parallel laufenden Arbeiten anderer Beteiligter einbeziehen. Fehlender Eintrag allein bedeutet nicht, dass niemand arbeitet.
- **Vor parallelen Änderungen** das Arbeitspaket hier reservieren: Bearbeiter oder Ursprung, Zielbranch, Basis-SHA, Dateien oder Modul, Status und letzter Abgleich. Erst den aktuellen Dokument-Blob lesen; Änderungen anderer nicht überschreiben. Bei überlappendem Scope erst abgleichen; getrennte, klar abgegrenzte Aufgaben können bei Bedarf auf eigenen Branches starten, soweit autorisiert. Separate Branches ändern keine Merge- oder Freigaberegeln. Die Automation bleibt auf ihren bestehenden Branch-Scope beschränkt.
- **Beim Commit** den erwarteten Head erneut prüfen und die Branch-Aktualisierung nur ohne Force und gegen den zuvor bestätigten Head vornehmen. Bei neuerem Head nicht blind neu anwenden: Änderungen und vorhandene Tests erst abgleichen und Doppelarbeit vermeiden. Bei Übergabe Commit-SHA, Tests, offene Punkte und den nächsten Schritt ergänzen; dabei aktive Einträge anderer Beteiligter erhalten.

| Arbeitspaket | Bearbeiter / Ursprung | Zielbranch und Basis-SHA | Umfang | Status / letzter Abgleich |
| --- | --- | --- | --- | --- |
| Koordination manueller und geplanter Arbeit | Nexus / manueller Auftrag | docs/neryx-development-plan-20261201; PR #97 auf `507b6c0` geprüft | Nur Fahrplan und Ablauf; kein Code | Abgeschlossen, 2026-12-02 |

| R-17: Referenzprüfung im Draft | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `507b6c01078aa69e1889f79190afb2c93dd5969f` | Sandbox-Referenzvalidator und Vertragstests; kein Workflow-Umbau | Draft-Validator in `dfcf3fb`; lokal und in CI grün, 2026-12-02 |

| R-17: Python/YAML Image-Pilot und Referenzalter | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `dfcf3fb6a967d629d79c472bccb7ad33cf7ce516` | Öffentlicher Smoke, dessen Vertragstest und Sandbox-Referenzvalidator; AST-Workflow aus PR #103 unberührt | Pilot und Vergleich grün in `1f0b267`, 2026-12-02 |

| R-17: signierter Build-/Startnachweis als Draft-Probe | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `1f0b2674e3cf63693a54c81f9de5eaedd5615e3c` | Sandbox-Prototyp und Tests; keine Workflows, Produktionsschlüssel oder Freigaben | Draft-Probe in `b0a12ba`, lokal grün, 2026-12-02 |

| R-17: Freigabeherkunft und Widerruf; R-09: Snapshot-Identität | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `b0a12ba981c4066c04deb7a17788cc8402b36810` | Draft-Vertrag und Offline-Snapshot, kein AST- oder manueller Workflow | Draft-Umsetzung in `df6fad4`, lokal grün, 2026-12-02 |

| R-17: Autoritätstrennung und benannte Teiltests; R-09: Stichprobe | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `df6fad4` | Draft-Verifier und Sandbox-Tests; R-09 nur lesend | `d87865d` in PR #97; PR #103 unverändert, 2026-12-02 |

| R-17: Freigabe vor Übergabe; R-09: öffentlicher REST-Transport | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `d87865d` | Draft-Vertrag, Sandbox-Tests und öffentlicher REST-Smoke; keine Workflowänderung | `217863e`, lokal geprüft; keine Überschneidung mit PR #103 |

| R-09: Git-Gegeninventar; R-17: Freigabezeitpunkt | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `217863e` | Zwei bestehende Snapshot-Dateien; R-17 Architekturentscheidung | `7e9d90e`, lokal geprüft; kein Überschnitt mit PR #103 |

| R-05/R-09: Inventar-Sonderfälle; R-17: geschützter Pilot | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `7e9d90e` | Zwei bestehende Snapshot-Dateien, R-17 Read-only-Abgleich | `292a9ee`, lokal geprüft; PR #103 unverändert |

| R-09: begrenzter Live-Inventarpilot | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `292a9ee` | Öffentlicher Workflow und vier Kandidatentestdateien; keine Berührung mit PR #103 | `c8f6418`, lokal geprüft |

| R-13: öffentliches Gesamtbudget; R-17: Freigabevorlage | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `c8f6418` | Öffentlicher Workflow und zwei Kandidatentestdateien; keine Berührung mit PR #103 | `a108bd9`, lokal geprüft |

| R-13: Restzeit und Abbruch; R-17: konkreter Beschluss | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `a108bd9` | Optionaler Launcher-Vertrag, Kandidatentests; kein neuer Workflow | `b5cc31c`, lokal geprüft; kein Überschnitt mit PR #103 |

| R-13: Docker-Gesamtquote und kontrollierte Überschreitung; R-17: Governance | Nexus / manueller Auftrag | feature/neryx-codebrain-v1-readonly; Basis `b5cc31c` | Bestehender Snapshot-Job und zwei Kandidatentestdateien | `46493f2`, keine Berührung mit PR #103 |

| A/B/D: Git-Fetch, Abstammung und Kodierung | Nexus / parallele Runde | feature/neryx-codebrain-v1-readonly; Basis `46493f2` | A vorhandener Snapshot-Workflow/Test; B nur gepinnte Git-Proben; D eigener Scanner-Test | `ff01d68`, keine Datei-Überschneidung mit PR #103 |
| C: inaktiver R-17-Entwurf | Nexus / parallele Runde | docs/neryx-development-plan-20261201 | Nur Markdown und lokales OCI-Profil, keine Signatur oder Workflow-Datei | [Entwurf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/5aea568be027f5dd68c71220b133083ed812880e/docs/NERYX_R17_OFFLINE_PILOT_DRAFT.md), Real-Import offen |

## Übergabe der aktuellen Runde

- **Abgeschlossen:** A echter Kandidatentest mit Git-Fetch und Git-ENOSPC; B Nachweis für das historische Paar bei Tiefe 128; D tatsächliche BOM-/UTF-8-Bytes mit gezieltem Transportvertrag geprüft. C Offline-Profil bestätigt, privilegierte Kette unverändert gesperrt.
- **Als Nächstes:** A/B-Übergabe für den öffentlichen Pfad priorisieren: fest begrenztes Git-Objektinventar aus dem Container, strikter Vergleich im separaten Leser, keine Rohrepo-Kopie oder Compare-Abkürzung. Den großen Image-Pull nicht automatisch je PR laufen lassen. Bei Blockade R-14 echte leere Ruby-Dateien oder R-12 Analysegrenzen prüfen. R-17 nur nach Entscheidung und bestätigtem Importer aktivieren.
- **Unverändert verbindlich:** Draft-PR, kein Merge, kein Force-Push, keine kostenpflichtigen Dienste, keine Abschwächung von Kontrollen, keine Secrets/Schutzregeln/Produktivabläufe eigenmächtig ändern.

## Gemeinsame Ursachen und Arbeitsnachweise

| Abhängigkeit | Betroffene Befunde | Gemeinsames Abnahmekriterium |
| --- | --- | --- |
| Geschützte Quelle für Verifier, Referenz und Freigabe | R-04, R-17, R-19 | Kandidaten können weder Freigabe ausstellen noch den Prüfer bestimmen; aktuelle Freigabe, Artefakt und späterer Start sind gebunden. Ohne geschützte Freigabe bleibt der produktive Pfad unverändert. |
| Unveränderliche Eingabe- und Ergebnisidentität | R-05, R-09, R-10 | Exakte Commit-/Tree-/Blob-Zuordnung je Pfad; bestätigte Befunde und fehlende Abdeckung werden nicht zu einem grünen Gate umgedeutet. |
| Beobachtbare Parsergrenzen und Fehlersicherheit | R-02, R-03, R-11, R-13, R-15, R-20 | Grenzfälle und kontrollierte Seiteneffekte mit geeigneten Positivkontrollen; Simulation, echte Integration und unabhängige Prüfung getrennt. |

**Erprobte Arbeitsweise:** Gleiche Verträge über eine parametrisierte Matrix prüfen. Hier deckt eine gemeinsame Testlogik die Freigabe- und Signaturfälle für alle drei Parser ab. Zuerst die gezielte Regression, danach die nötigen Vertragssuiten und vollständige Integration am exakten Head. Vorhandene Nachweise nur erneut anführen, wenn die betreffende Komponente, Eingabe und Ausführungsumgebung nachweislich noch gelten; nie alte CI als neuen Lauf ausgeben. Aufwand bei größeren Paketen mit Umfang, echten Laufzeiten soweit gemessen, gewonnenen Garantien und Blockaden notieren. Wiederkehrend automatisierbar sind read-only Head-, Diff- und CI-Abgleich sowie deterministische Vertragstests. Bei unverändertem Fehler ohne neue Hypothese keine Wiederholungsschleife.

**Gezielte Mutationstests:** Je Mutation Sicherheitsanforderung, genau eine temporäre Änderung, erwarteten benannten Fehler und unveränderte Kontrollfälle festlegen. Zuerst normal grün, dann isoliert mutieren, Ergebnis prüfen und Änderung verwerfen. Pro kleinem Patch nur die risikorelevante Auswahl. An Meilensteinen (erste geschützte Aktivierung, Änderung der Vertrauensgrenze, erneutes unabhängiges Audit) breiter prüfen; keine Mutanten in PR- oder Produktionsdateien veröffentlichen.

**Abfragebudget:** Einen vollständigen Check-Runs-Abruf pro relevantem Prüfzeitpunkt und Commit bevorzugen. Nur Logs entscheidender Jobs nachladen. Belege nur für identische SHA, Eingaben und Umgebung wiederverwenden. Vor Schreibzugriffen Branch-Stand und Überschneidungen weiterhin frisch prüfen. Aktuelle Freigabe, Ablauf und Widerruf niemals aus Evidence-Cache ableiten. Aufwand und Aussagekraft nur im Auditregister erfassen.

**Gemeinsame Sonderfälle:** Die temporäre Git-Historie für R-05/R-09 wiederverwenden, wenn unterschiedliche Befunde dieselbe Inventargrenze betreffen. Nur neue oder noch nicht integrierte Risiken ergänzen. Beim Start einer realen Integration vorhandene CI-Belege nur für identischen Scope nutzen, aktuelle PR-Identität und Freigabe frisch prüfen. Vergleiche CI-Kosten über bestehende Jobs, keine zusätzliche Matrix ohne konkrete Abnahmefrage.

**Isolierte Git-Fälle:** Mutierende Teiltests erhalten eigene, gemeinsam erzeugte Ausgangs-Repositories, wenn sie sich andernfalls durch Index-/Worktree-Zustand beeinflussen. Bei bloßen Vergleichen bleibt die gemeinsame unveränderliche Historie bestehen. Das spart Folgefehler; Nutzen über erkannte Regressionen und testbare Abnahmen messen, nicht über mehr Testfälle.

**Budget-Nachweise:** Baseline `c8f6418`: 188 KiB fertiger Git-Speicher, 14,66 s anonymer Probe, 27/30 geprüft. Endzustand, beobachtete Spitze und harte Grenze getrennt führen. Schichtgrenzen beibehalten, auch wenn ein gemeinsames Gesamtbudget Abbrüche koordiniert. Funktion, Sicherheit, Effizienz und Einsatzbereitschaft getrennt bewerten; einzelne Runner-Laufzeiten nicht als allgemeinen Effizienzgewinn ausgeben.

**Effizienzvergleich:** Bei einem relevanten Laufzeitproblem A/B im selben Runner mit gleichen SHAs, Eingabebytes und vorbereiteten Images; Reihenfolge wechseln, Messwerte und Streuung erfassen. Keine zusätzlichen Actions-Läufe nur zur Bestätigung eines unveränderten Baseline-Logs. Eine vermiedene Retry-Wartezeit wurde im gepinnten Stub nachgewiesen; keine allgemeine Echtzeitersparnis behaupten.

**Entscheidung zwischen Varianten:** Vor Opt-in-Live-Fetch erst eingebaute OS-/Containergrenzen in einem kurzen realen Probe-Lauf belegen; Überwacher nicht als Quote werten. Nur eine Variante integrieren, wenn Sicherheitsgewinn, Laufzeit, Wartung und Kosten gegenüber dem Stand messbar sinnvoll sind. Geschlossene Mechanismen nicht erneut allein für höhere Testzahlen prüfen.

**Parallelregel:** Maximal drei tatsächlich unabhängige Stränge zuerst. Getrennter Besitz für Erzeuger (A), Abstammungsnachweis (B) und inaktives Freigabedossier (C); D rückt bei freiem Platz nach. Ein Koordinator harmonisiert den Kandidaten-Commit mit frischer Branch-/Scope-Prüfung. Transportaustausch und Ergebnisprüfer separat testen; stabile Belege einmal lesen. Ohne passenden kontrollierten Vergleich keine Beschleunigung der parallelen Arbeitsweise behaupten.
