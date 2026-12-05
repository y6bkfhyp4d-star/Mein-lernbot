# NERYX: fortlaufende Entwicklung und Nachweise

Dieses Dokument ist der wiederaufnehmbare Entwicklungsstand. Das [Auditregister](./NERYX_AUDIT_REGISTER.md) enthält die historischen Befunde und ihre Nachweisgrenzen. Nicht als Ausführungsanweisung für fremde Systeme oder als Freigabe behandeln.

## Aktueller Stand

- Draft-[PR #97](https://github.com/y6bkfhyp4d-star/Mein-lernbot/pull/97), Basis `8521b8f3a2cd466e236f827446e18e111face056`, maximal 30 geänderte Dateien. Main bleibt unverändert.
- Aktueller Arbeitscheckpoint: [`a4236c200c38cf3b83913d560b39c88962bd079b`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/a4236c200c38cf3b83913d560b39c88962bd079b), Tree `1d107d2e7ee5ace43c189918e5a1cc3153a4e150`. Öffentlicher PR-97-Pilot erhält ein begrenztes Git-Inventar aus Docker ohne Roh-Repository auf dem Host.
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

| A/B: Git-Container bis REST-Abgleich | Nexus / parallele Runde | feature/neryx-codebrain-v1-readonly; Basis `ff01d68` | Ein Koordinator, vorhandener Workflow und Decoder/Vertragstests; kein Überschnitt mit PR #103 | `a4236c2`, Kandidatenpfad |
| C: Vollständiger OCI-Verifier | Nexus / getrennte Prüfung | docs/neryx-development-plan-20261201 | [Testquelle](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/870726524aac8c8cfcf381eea55528c82e31eb8f/docs/fixtures/neryx_r17_offline_oci_verifier.py) und isolierter Importversuch ohne Start | Kein Pilot aktiviert |
| D: R-07 Nachweisgrenze, R-14 echte Ruby-Eingaben | Nexus / getrennte Prüfung | feature/neryx-codebrain-v1-readonly; Basis `ff01d68` | Nur bestehender Kandidatenworkflow; keine AST-Workflow-Überschneidung | `a4236c2` |

## Übergabe der aktuellen Runde

- **Abgeschlossen:** A/B-Übergabe implementiert, einschließlich Ref-Bindung, kleinem Inventarframe und bestätigter Containerbereinigung als Voraussetzung. C-Quelltext mit acht Fällen festgeschrieben; D echte Ruby-Eingaben separat im Kandidatenjob.
- **Als Nächstes:** A/B-Teilabnahme im Kandidatenpfad ist belegt; unveränderte Grenzen nicht nochmals prüfen. Den kleineren Git-Kandidaten nur mit kontrolliertem Shell-/Cleanup-/Live-Vergleich einsetzen, sonst R-07 echte Parser oder R-12 als separaten Vertrag bearbeiten. R-17: exakte Fixture vom vorhandenen Docker-Importer abgelehnt; keine Umwandlung oder Rechteausweitung ohne geprüften Importweg und separate Autorisierung.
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

**Zeitprotokoll:** Künftig Workstream-Start, Abgabe, Integrations- und CI-Zeit getrennt aufzeichnen. Delegierte Überlappung von parallelen CI-Jobs unterscheiden. Nur gemessene Zeiten und Calls mit Scope vergleichen, keine seriellen Gegenwerte schätzen. A/B gemeinsam als kritischen Weg behandeln; C/D mit separatem Dateibesitz bearbeiten und nur durch den Koordinator CI bündeln.

### Weiterentwicklung 2026-12-03

- A/B bleiben ein technischer Strang mit fixem Inventarvertrag. R-09-Kandidatenabnahme abgeschlossen; der bestehende Fetch bleibt. Der kleinere Image-Kandidat scheidet vor dem Laufzeitvergleich aus, solange Austauschbarkeit nicht belegt ist.
- C: Offline-Verifier, Fixture und Testausführung getrennt, zehn lokale Tests. Native OCI-Importfrage bis zu einem bereits zulässigen, geeigneten Backend stoppen. Kein weiterer Format-Prototyp mit geringerer Nachweiskraft.
- D: R-07 und R-14 im Kandidatenpfad anhand echter gepinnter Docker-Parser nachgewiesen. Nächster unabhängiger Schritt R-12: YAML-Heuristik meldet aktuell stets Zeile 1. Präzise Fundstellen oder ausdrücklich „Dateiebene“ nachweisen, ohne heuristische Warnungen als Syntaxbefunde auszugeben.
- Kompatibilitätsprüfung vor Downloads bewährt: kein zusätzlicher Image-Pull; danach nur eine notwendige CI-Runde für den Kandidatentest. Arbeitsstränge überlappten, kein serieller Gegenversuch. Repository-Abgleich begann 18:42:48 UTC, PR-Ref aktualisiert 18:44:47; Docker-Snapshot-Job 18:44:59–18:45:43. CI-Joblaufzeit ist keine Entwicklungszeit. Den aktuellen Abschluss und die exakten Nachweise führt das Auditregister.

### Am 2026-12-03: YAML- und Archivprobe abgeschlossen

- **Abgeschlossen im Kandidatenpfad:** R-12-Zeilenvertrag und Docker-Archiv-Roundtrip mit unverändertem ID-/Layer-Nachweis; R-07/R-09/R-14 für unabhängige Prüfung gebündelt. Auditregister bleibt die zentrale Statusquelle.
- **Blockiert/außerhalb:** R-17-Produktionsumstellung; aktueller anonymer Live-Inventarnachweis; hartes netzwerkweites/kumulatives Ressourcenbudget. Kein neuer Git-Image-Vergleich.
- **Als Nächstes:** R-02/R-03/R-15 gemeinsam auf echte CLI + Docker zuschneiden, ohne geschützten manuellen Workflow anzufassen. R-13-Arbeitsfrist und Cleanup-Reserve separat behandeln.
- **Arbeitsweise:** A/B schrieben in bestehende Dateien und wurden getrennt versioniert, zuerst in einer CI-Runde gestartet. Ein nicht bestätigter OOM stoppte dort Folgeproben. Zweite notwendige Runde nach Änderung der Nachweisreihenfolge und begrenzter OOM-Statusprüfung; dieselbe 137-Kontrolle blieb verbindlich. Kandidaten-Ref 18:52:23 UTC und 18:53:48 UTC; entscheidender Docker-Job 18:53:59–18:54:33 UTC. Recherche zu Import und Ressourcen lief parallel; Dokumentpaket folgte danach. Kein Vergleich mit serieller Bearbeitung und kein behaupteter Zeitgewinn.

### 2026-12-03: echter CLI-Roundtrip und Parser-Archiv

- Kandidatenabschluss: echter CLI-Prozess plus echte Docker-Parser, harmloses Python-Archiv mit standardmäßigem Export/Import, Einzelfall und positives Cleanup. R-12 in das bestehende Paket aufgenommen. R-17 bleibt bis unabhängiger Autorität, geschütztem Start und Kosten-/Freigabeprüfung inaktiv.
- Folgepriorität: R-13 gemeinsame Arbeitsfrist mit unabhängiger Cleanup-Reserve (ohne eine Messung zur Quote umzudeuten). R-18 kann unabhängig folgen; nur sicherheitsrelevante Statuswörter und tatsächliche Parserabdeckung abgleichen.
- Parallel: CLI-Implementierung, Archivrecherche und Ressourcenanalyse überlappten. A/B separat versioniert und eine gemeinsame erste CI-Runde um 19:00:44 UTC gestartet; zweite Runde um 19:02:19 UTC nur nach konkret korrigierten Format- und Workflow-Vertragsfehlern. Erträge: zwei Kandidatenanforderungen abgeschlossen, kein serieller Gegenversuch und damit kein kausaler Zeitgewinn belegt. Wiederverwendbar: einmaliger Import nur im bereits vorhandenen Slot und gleicher Job nutzt das zuvor gebaute Image; kein weiterer Image-Pull oder zusätzlicher Job.

### 2026-12-03: Arbeitsfrist, Archiv-Fehlerpfad und Bericht

- Kandidatenabnahme: R-13 gemeinsame Arbeitsfrist inklusive echter Beendigung/Bereinigung eines kontrolliert langsamen Containers; R-18 Berichtsgenauigkeit; R-17 nur bekannte Load-Ausgabe und beobachtbarer Fehler-Nachlauf. Keine produktive Öffnung. R-07/R-09/R-12/R-14 und CLI im gemeinsamen Prüfpaket wiederverwendbar.
- Nächste Priorität: eigenständiger R-20-Berichtsvertrag. R-17 wartet auf geschützte Herkunft/Widerruf und genehmigte Laufumgebung. Unbekannte Daemon-Fehler erfordern Wegwerf-Kontext; nicht blind erneut laden. R-13 Egress/CPU-Summengrenze nicht als durchgesetzt bezeichnen.
- Parallel überlappten Fristimplementierung, Archiv-/Berichtsrecherchen und Nachweisarbeit. Separate Commits wurden um 20:59:36 UTC zusammen an den Kandidaten-Ref übergeben; um 21:00:30 UTC folgte ausschließlich die präzisere Strukturprüfung. Keine erneute einmalige Archivprobe bei unverändertem Vertrag; Originalbeleg bleibt am exakten vorherigen Commit. Kein serieller Vergleichswert, daher keine behauptete Beschleunigung. Neue Änderungen an Arbeitsreihenfolge nur mit prüfbarem, eigenem Schutzkriterium.

### 2026-12-03: feste Fehlerdiagnosen und zentrale Statusübersicht

- Zwei Kandidatenverträge abgeschlossen: R-20 Fehlerkette/keine Rohdiagnostik und R-18 vollständige Statusmatrix. R-13 Arbeitsfrist und unabhängige Bereinigung nur im kontrollierten Kandidatenumfang abgeschlossen. R-17 Checkliste enthält technische Stopps, nicht bloß eine offene Nutzerentscheidung.
- Nächste unabhängige Arbeit: R-11/R-24 auf die kleinste noch unbelegte Parser-Ressourcengrenze eingrenzen; aktuelle Evidenz und offene Status aus der zentralen Übersicht übernehmen. Kein weiterer R-17-Prototyp ohne neue, konkrete Integrationsfrage.
- R-20-Implementierung, R-17- und R-13/R-18-Evidenzsichtung überlappten. Ein Kandidatenpush für beide unabhängigen, sich im Bericht berührenden Verträge; kein manueller CI-Retry. Ein positiver und je ein relevanter negativer Nachweis vor Abschluss, alte unveränderte Integrationspunkte referenzieren statt erneut ausführen. Kein serieller Vergleichswert, daher kein behaupteter Zeitgewinn.

### 2026-12-03: R-11-Grenzprobe und konsolidierter Review

- Enger Kandidatenvertrag R-11 und kombinierter R-20-Negativbeleg abgeschlossen; bestehende R-18-/R-20-Abnahmen nicht wieder geöffnet. Zentrale Übersicht mit 36 einzeln zugeordneten IDs; nächste unabhängige Prüfung beginnt bei R-07/R-14/R-18/R-20.
- R-13/R-17 teilen einen Zustandsvertrag, nicht erzwungen eine gemeinsame Implementierung. Weiter nur mit konkret fehlender, überprüfbarer Garantie; Stop bei unklarem Daemon-Ausgang und unveränderter externer Autorität.
- Parallel überlappten Grenztest und die Ausarbeitung von Audit- und Zustandsverträgen. Ein CI-Kandidatenlauf, bestehender Job und vorhandene Images, kein zusätzliches Pull und kein manueller Retry. Reale Testmatrix ca. 2,12 s für zehn Parseraufrufe und Nachkontrollen. 67 hinzugefügte und fünf ersetzte Zeilen in zwei bestehenden Dateien; keine Produktionsänderung. Kein serieller Vergleichswert, kein behaupteter Zeitgewinn.

### 2026-12-03: Leeres Inventar und gemeinsame Ergebnisvalidierung

Zwei eng begrenzte Kandidatenverträge geschlossen: leeres synthetisches Snapshot-Inventar ohne Freigabe und konsistente Sandbox-/Scanner-Ergebnisse. R-11 vertieft vorhandene Grenzprobe ohne neue Grenzwerte. Sieben gezielte Regressionen waren vor dem Fix rot; keine wiederholte Vollprüfung ohne Änderung. Repo-Abgleich, getrennte Gate- und Ressourcenprüfung und Integrationsarbeit überlappten. Ein Kandidatenpush in vorhandene Jobs; kein Zeitgewinn gegenüber serieller Ausführung behauptet. R-07-Sichtung und dynamische Wiederholung getrennt dokumentiert. R-17 bewusst nicht erneut geöffnet.

### 2026-12-04: Geplanter Nachcheck zum vorherigen Kandidaten

Nur das ausstehende CI-Ergebnis bei `f08c7be` geklärt: [WebKit](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831083/job/144623941294) brach bei der Vorbereitung ab, kein Browsertestnachweis. Kein Kandidaten-Commit und kein Retry. #103 unverändert; #104 ist ein separater Autorisierungs-Lab-PR, keine Freigabe und keine Überschneidung mit diesem Nachcheck. Nächster sinnvoller Implementierungsschritt erst nach frischem Abgleich; R-17 bleibt zurückgestellt.

### 2026-12-04 · Nachweisabgleich nach externer Sichtung

- Drei getrennte Lesestränge: vorhandene Nichtausführungs- und CLI-Kontrollen; Host/Docker-Profile; Analysevertrag und CI-Triage. Das Zusammenführen bleibt beim Koordinator. Keine parallelen Änderungen derselben Dateien und kein behaupteter Zeitgewinn ohne Vergleich.
- Im [zentralen Abgleich](./NERYX_AUDIT_CONSOLIDATED_36.md) für jeden übernommenen Beleg Grenze und mögliche Widerlegung benennen: Quellen-/Logsichtung, Simulationskontrolle und echter Integrationslauf nicht vermischen. Dieselben unveränderten Testlogs nicht für jeden überlappenden Befund erneut abrufen.
- R-18/R-20 für die nächste unabhängige Sichtung bereit. WebKit ist ein weiterhin offener Infrastrukturbeleg. R-17 bleibt zurückgestellt. Keine Änderung des Entwicklungsrhythmus.

### 2026-12-04 · Präzision vor Regeländerung

Vor der Auswertung zehn YAML-Fälle samt Erwartung eingefroren. Lokale Psych-Knotenprobe und Kandidatenscanner anhand derselben harmlosen Daten verglichen. JavaScript-Gegenproben nutzen den vorhandenen Acorn-Weg und prüfen statt eines toleranten Entweder-oders explizit geparste CommonJS-Dateien und die AST006-Zeilen. Zwei getrennte Quellcodeabgleiche liefen neben YAML-/Audit-Koordination; keine gemeinsam geschriebenen Kandidatendateien, kein behaupteter Zeitgewinn. Die [Prioritäten für die nächste Auditphase](./NERYX_AUDIT_CONSOLIDATED_36.md#nächste-auditphase-noch-fehlende-garantien-und-ihre-abhängigkeiten) führen Stopppunkte, damit belegte Teile nicht erneut bearbeitet werden.

**Vorpush-Kontrolle:** Der AST-Testnachlauf zeigte nur 603 Byte Reserve vor der Änderung. Vor Kandidatenpush die Summe der tatsächlich unterstützten regulären PR-Dateien aus dem exakten Tree gegen das unveränderte 500.000-Byte-Budget prüfen. Das ergänzt, ersetzt aber nicht das Snapshot-Gate.

### 2026-12-04 · Präziser Budget- und Integrationsstopppunkt

Die sechs größten unterstützten Blobs beanspruchen 285.394 der 499.845 Bytes. Zulässige Teilprüfungen bleiben sichtbar partiell; ein Aggregator müsste denselben vollständigen Bestand und dieselbe kumulative Grenze durchsetzen. Der [Entscheidungsrahmen](./neryx-audit-probes/README.md#quellenbudget-am-2a01a67) stellt keine Freigabe zur Policy- oder Workflowänderung dar. Geschützte bzw. überlappende Dateien bleiben unangetastet. YAML-Diagnostik erst nach Nachweis einer kleinen sicheren Produktionsänderung inklusive Ausgabevalidierung und Kostenprognose integrieren, nicht durch Verschieben produktiver Dateien künstlich Platz schaffen. Zwei parallele Lesestränge (Inventar und Nachweiskatalog) neben lokalem Psych-Holdout und Dokumentation; kein behaupteter Zeitgewinn.

### 2026-12-04 · Vorabprüfung operationalisiert (offline)

Für einen gepinnten Merge vor neuen Kandidatenänderungen den lesenden [Quellenbudget-Helfer](./neryx-audit-probes/README.md#reproduzierbare-budget-vorabprüfung) verwenden. Zusätzlich für geplante Dateien Netto-Bytes und Pfadzahl berechnen. Die verbindliche Gegenprobe besteht nur dann, wenn zweifach einzeln zulässige Anteile von zusammen 500.001 Bytes abgewiesen werden. Kein produktiver Aggregator. Psych-Ein-Aufruf-Probe und R-15-Nachweiskatalog sind getrennte Arbeitspakete; kein Budget für Kandidatenänderung freigegeben. Keine Aussagen über Zeitgewinn aus überlappender Arbeit.

## Abschluss der Kandidatenphase von PR #97

**Bezugsstand:** Draft #97 an `2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc`, Basis `8521b8f3a2cd466e236f827446e18e111face056`. [Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568): 27 geprüft, drei Dokumente ausgelassen, kein Scannerfehler, `PARTIAL_UNSUPPORTED`, `complete=false`, keine Sicherheitszertifizierung. Die bestehende CI hat 14 erfolgreiche Checks und einen übersprungenen Gemini-Job. 499.845/500.000 Byte und 30/30 Pfade: **155 Byte, kein zusätzlicher Pfad**. Keine Behauptung, alle 36 Befunde seien vollständig abgeschlossen. Der Plan unterscheidet zwei Entscheidungen:

| Art | Abnahmekriterium | Stand am genannten Bezugsstand |
| --- | --- | --- |
| **Abschluss als dokumentierte Draft-Phase** | Prüfumfang, nicht geprüfte Pfade, Sichten und offene Risiken schriftlich am exakten Head festhalten. Feste Grenzen und bestehende Schutzmechanismen beibehalten, keinen einzelnen CI-Lauf zur Sicherheitsfreigabe umdeuten. | Erfüllbar ohne Kandidatenänderung. Zum Einfrieren des Phasenumfangs empfohlen, nicht zum Bereitstellen oder Mergen. Die nächste R-16-Sichtung ist ohne zusätzliche Änderungen möglich. |
| **Sicherheits-/Freigabeblockade bei geschützter Nutzung** | Für R-04/R-19 unabhängige Bestätigung wirksamer Autorität, Ref-/Checkout-Isolation und Berechtigungen. Für R-15 tatsächlicher freigegebener authentifizierter Live-Nachweis. R-17 nur öffnen, falls neue Belege/Projektentscheidung für geschützte Herkunft, Widerruf, Importzustand und exakten Start vorliegen. | Nicht durch grüne Kandidaten-CI ersetzt, keine zusätzlichen Rechte oder Aktivierungen. R-17 ist keine Voraussetzung, um diese Offline-/Kandidatenphase unverändert zu dokumentieren; es blockiert die Einführung des neuen geschützten Starts. |
| **Fehlende technische Breitenbelege** | R-13: harte kumulative CPU-, Egress-, Daemon- und Speichergrenzen nur mit echter Enforcement-/Endzustandsevidenz behaupten. R-09/R-23: keine allgemeine Diff-/Inventargültigkeit aus dem anonymen Pilot ableiten. R-03: nur konkret beobachtete Seiteneffekte berichten, universelle Nichtausführung nicht versprechen. | Offen für erweiterten Einsatz, kein Anlass zu unkontrollierten Wiederholungen. Falls eines dieser Versprechen zum Ziel des Releases gehört, ist der je konkrete Beleg Voraussetzung. |
| **Reproduzierbarkeit der Auditforderungen** | Original Claude Teil 1, 2 und 3 einschließlich 3C, ursprüngliche Gemini-Befundberichte inklusive T3A, jeweilige Quelle/Commit und konkrete Akzeptanzklauseln. Volltexte mit Nutzungsfreigabe in eindeutige ID-Matrix übernehmen; einen Originalbericht nicht aus Zusammenfassungen rekonstruieren. | Auf den gepinnten Bäumen per Dateinamen gesucht, Vollberichte nicht verifiziert. Die registergeführten Zusammenfassungen und acht begrenzten Quellcode-/Nachweissichtungen bleiben nutzbar. Keine allgemeine dynamische Neubewertung mit Claude/Gemini abgeschlossen. |
| **Verbesserung / späterer eigener Schnitt** | Psych-Strukturhinweise erst nach Byte-/Pfad-, Antwortvertrag und realer Docker-Abnahme. Produktiver Teilprüfungs-Aggregator nur bei tatsächlichem Bedarf und unveränderter Gesamtpolicy. Deduplizierung nur mit nachgewiesenem Netto-Gewinn und erhaltener Testsemantik. | Nicht für den eingefrorenen Draft erforderlich. Kein zusätzlicher Prototyp oder Umbau zur bloßen Ausschöpfung des Budgets. |

**Abhängigkeit #103:** #103 ist Draft an `f924c4e9186a997173e4b54e8e02a81b04de940e` und berührt mit #97 exakt `.github/workflows/neryx-genesis-ast-tests.yml` (30 gegen 18 geänderte Pfade). Keine Änderungen an dieser Datei oder #103. Erst nach einer gesonderten Scope-/Reihenfolgeentscheidung der Projektleitung die exakten Änderungen an Triggern, Vertrauensgrenzen und CI-Nachweisen zusammen abgleichen. Auch ohne textuellen Konflikt wäre ein Nachweis am späteren kombinierten, exakt gepinnten Merge-Tree erforderlich. #104 hat keine Pfadüberschneidung und ist kein Freigabebeleg.

**Vorgeschlagene Reihenfolge für eine spätere Freigabe:** (1) Draft-Nachweispaket einfrieren, R-16 gezielt nachprüfen und Originalunterlagen eindeutig zuordnen, falls verfügbar. (2) Projektleitung entscheidet separat über Zielbetrieb, Schnitt mit #103 und geschützte Nachweise. (3) Kandidaten nach vorheriger Zustimmung frisch am exakten gemeinsamen Merge-Tree validieren, mit unverändertem Gesamtbudget und allen tatsächlich erforderlichen Checks. (4) Erst nach protokollierter expliziter Freigabe wäre ein Merge zu erwägen. Kein Schritt aus (2)–(4) wird jetzt gestartet.

**Was wirklich getrennt prüfbar ist:** Die Offline-Entwicklungshilfe und ihr Nachweispaket ändern kein Gate. Ein späterer Psych-Draft kann als eigener, zunächst inaktiver Diagnosevertrag mit eigener Abnahme und exakt gepinnter Basis geprüft werden, sofern ein sicherer, kompletter Integrationspfad und ausreichende Quellen-/Pfadreserve vorhanden sind; seine isolierte Abnahme darf nicht als Abnahme der Gesamtintegration gelten. Ein Aggregator ist eine eigenständige neue Vertrauensentscheidung, kein Weg zum Zusammenzählen grüner Teiljobs. Nicht trennen, wenn Eingabe, Validator und Berichtsentscheidung erst zusammen denselben Sicherheitsvertrag erfüllen. Prüfpflichten am vollständigen integrierten Inventar bleiben unverändert.

### Nächste unabhängige Sichtung: R-16

[Historischer Integrationsjob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46953673864/job/143721788430), `19:35:53.2467614Z ok 195 - public smoke filter includes the files that supply its parser and workflow checks`; [gleicher Test am Kandidaten](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388889/job/145241852339), `17:45:43.9250892Z ok 229`. Der Kontrollfall prüft die Änderungspfade und ihre Abdeckung; echter Snapshot lief am Commit zusätzlich. Widerlegung: einer der benötigten Parser-/Abhängigkeitspfade fehlt im Dateifilter, oder gezielter Test lief nicht. Ein erfolgreicher Test beweist nicht eigenständig, dass GitHub für jede einzelne hypothetische Änderung einen Job ausgelöst hätte. Keine Aussage über geschützte Freigabe.

### 2026-12-05 · Draft-Abschluss vorbereitet, Anschlussarbeiten abgegrenzt

Das [kompakte Abschlusspaket](./NERYX_DRAFT97_CANDIDATE_CLOSURE.md) enthält den eingefrorenen Nachweisumfang, Rechenbasis für die #103-Überschneidung, eine Ja/Nein-Entscheidung zum Phasenabschluss und Abnahmekriterien für später freigegebene Integrationen. Kleine Restprüfungen werden nur lesend erledigt und benötigen keine neue CI. Das Ziel der nächsten Phase ist messbarer Nutzen auf separater, nachweisbar geeigneter Basis. Der automatische Entwicklungsrhythmus, Draft-Status und Berechtigungen bleiben unverändert.

### 2026-12-05 · Draft-Abschluss und eigenständige Produktphase

[Beschlussvorlage](./NERYX_DRAFT97_CANDIDATE_CLOSURE.md) aktualisiert, keine Freigabe. R-21, R-02/-03 sind eng begrenzte Lesesichtungen. Der [Fahrplan für NERYX als Ganzes](./NERYX_SYSTEM_NEXT_PHASE.md) priorisiert den ersten echten Offline-GENESIS-Aufruf und die unabhängige Messbasis für Wissenssuche und Antwortkontrolle. Dies ist ein getrenntes Produkt-Arbeitspaket, keine Erweiterung des nahezu ausgeschöpften #97. Keine Änderungen am Entwicklungsrhythmus.

### 2026-12-05 · Produktplanung ohne Eingriff in stabile Kandidaten

R-21 eng abgegrenzt gesichtet. Zur Abnahme von R-02/R-03 die bereits vorhandenen Originalmarker wiederverwenden. [Produkt-Fahrplan](./NERYX_SYSTEM_NEXT_PHASE.md) führt getrennte Ergebnisse für Offline-Entwurf, Wissensbaseline und Datentest (letzterer noch nicht auf Gerät durchgeführt). Für die erste Produktänderung wäre die eigene Draft-Freigabe an der gepinnten Basis und die Erfüllung der vorab definierten Kaltstart-/Unterbrechungsproben maßgeblich; keine Veröffentlichung oder automatische Erweiterung des Entwicklungsrhythmus.

### 2026-12-05 · Produktarbeit vorbereiten, nicht starten

Audit-Bericht scope-genau fertig, schriftlicher Draft-Entscheid bleibt ausstehend. Drei getrennte Produktvoraussetzungen: [generationsgebundener Offline-Draft](./NERYX_GENESIS_X_OFFLINE_DRAFT.md), [Ursachenmessung und Korpusvertrag](./NERYX_KNOWLEDGE_BASELINE.md), [isolierte iPhone-Testumgebung](./NERYX_IPHONE_MEMORY_TEST.md). Keine Produktimplementierung, keine Bereitstellung, keine Änderung von Zeitplan oder Stabilitäts-/Schutzgrenzen.
