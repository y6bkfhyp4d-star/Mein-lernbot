# NERYX · unabhängige Neubewertung R-07, R-09, R-12 und R-14

Dieses Paket bindet jeden Nachweis an den **tatsächlich geprüften Commit**. Kandidaten-CI ist keine geschützte Freigabe und keine unabhängige Auditabnahme. Nicht an externe Reviewer versandt.

| Befund | Abgenommen im Kandidatenpfad | Was ausdrücklich nicht belegt ist |
| --- | --- | --- |
| R-07 | [`a16ddfb` Docker-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47177279595/job/144506496300): fünf echte gepinnte Parser akzeptieren UTF-8-BOM und gültigen Mehrbyte-Text. Hash-korrekte ungültige UTF-8-Bytes erreichen keinen Parser; Scan bleibt unvollständig. Doppelte JSON-BOM blockiert als Syntaxbefund. | GitHub-REST simuliert; keine authentifizierte Live-Prüfung oder Aussage über nicht unterstützte Kodierungen. |
| R-09 | [`a4236c2` echter anonymer REST-/Git-Lauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/46987404584/job/143844792608): 30 abgeglichene Übergänge, 30 REST-Anfragen, 1.195.724 dekodierte Antwortbytes, 16,23 s. 27 geprüft, drei bewusst ungeprüfte Markdown-Dateien; `complete=false`. | Host bestätigt Schema, erwartete SHAs, REST-Pfade und gehashte Blob-Bytes, nicht die Vertrauenswürdigkeit des Docker-Daemons. Begrenzt auf PR #97 und beweisbare Base-Abstammung. Auf [`a16ddfb`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47177279595/job/144506495710) anonyme Quote, kein neuer Live-Nachweis. |
| R-14 | [`a16ddfb` Docker-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47177279595/job/144506496300): leer und nur Kommentare akzeptiert, ungültige Ruby-Syntax abgelehnt, keine verbliebenen Parser-Container. | Keine genaue Fehlerposition und kein unabhängiger Nachweis für den authentifizierten manuellen Prüfpfad. |

## Quellbelege und Reproduktion

- [UTF-8-Scanner-Grenze und Docker-Testmatrix bei `a16ddfb`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a16ddfbe5b417de9c776c05430ca75afb465f21b/eval/tests/codebrain.test.mjs). Erst `node --test --test-name-pattern='R-07 Git blob UTF-8' eval/tests/codebrain.test.mjs`. Danach im [gepinnten Kandidatenworkflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a16ddfbe5b417de9c776c05430ca75afb465f21b/.github/workflows/neryx-codebrain-public-smoke.yml) mit vorbereiteten Docker-Images und geschütztem lokalem Parser-Stage-Verzeichnis den benannten Opt-in-Test prüfen. Ohne Docker kein Integrationsbeleg.
- [Git-Akquisition, Containerframe und Inventarvergleich bei `a4236c2`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a4236c200c38cf3b83913d560b39c88962bd079b/eval/tests/codebrain-git-snapshot.mjs), [Git- und Frame-Tests](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a4236c200c38cf3b83913d560b39c88962bd079b/eval/tests/codebrain-git-snapshot.test.mjs), [öffentlicher Live-Adapter](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a4236c200c38cf3b83913d560b39c88962bd079b/eval/tests/codebrain-live-public.test.mjs). Lokale gezielte Prüfung: `node --test --test-name-pattern='R-05/R-09|R-09|container inventory frame|C36' eval/tests/codebrain-git-snapshot.test.mjs`. Altlogs als Nachweis lesen statt Quota-Sperren erneut auszulösen.
- [Gepinnter Ruby-Adapter bei `a16ddfb`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/a16ddfbe5b417de9c776c05430ca75afb465f21b/.github/scripts/neryx-sandbox.mjs). Im Snapshot-Job positive, negative und Cleanup-Kontrolle jeweils einzeln nachprüfen. Nicht aus einer grünen Jobfarbe auf einen ausgeführten Opt-in-Test schließen.

**Unabhängige Fragestellung:** Stimmen Quellpfad, Testvoraussetzungen und tatsächliche Logmarker? Kann ein Fehler als vollständig erscheinen? Welches verbleibende Vertrauen in Runner, Docker, Referenzen und Prüfer wird vorausgesetzt? Endgültige Abnahme erst nach getrenntem Review; dafür keine Rechte, Branchregeln oder manuellen Prüfpfade ändern.

## Ergänzung: R-12, YAML-Position und Aussagekraft

**Gegenstand:** [`cf08f08`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/cf08f087b5ab13462f29a0f6e06d2a3090f90cbc), [Scanner](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/cf08f087b5ab13462f29a0f6e06d2a3090f90cbc/.github/scripts/neryx-codebrain.mjs), [Psych-Adapter](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/cf08f087b5ab13462f29a0f6e06d2a3090f90cbc/.github/scripts/neryx-yaml-syntax.rb), [Regressionen](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/cf08f087b5ab13462f29a0f6e06d2a3090f90cbc/eval/tests/codebrain.test.mjs).

- Lokal reproduzierbar: `node --test --test-name-pattern='R-12 YAML' eval/tests/codebrain.test.mjs`. Texttreffer bei mehrzeiligem CRLF, nicht blockierende Warnungen und bestätigte Syntaxfehler ohne belastbare Zeile sind getrennte Fälle. Sieben Fälle waren am alten Stand rot und nach dem Fix grün.
- [GitHub-Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47178963501/job/144512541911): Opt-in `R-12 real Docker YAML` lief mit dem gepinnten Psych-Parser tatsächlich durch. Testdaten kamen aus simulierten PR-Antworten. Die heuristische Warnung und die bestätigte Parserablehnung lagen beide auf Zeile 3; Rollen und Berichtsbezeichnungen sind verschieden.
- Abnahmegrenze: Die Psych-Position beschreibt den Parserkontext, nicht zwingend die Ursache. Texttreffer, auch in Kommentaren oder Strings, sind keine ausgeführten Workflow-Anweisungen. Wo die Position nicht belastbar ist, steht Dateiebene. Authentifizierter Live-Pfad und unabhängige Auditabnahme bleiben gesondert.

## Ergänzung: echter CLI-Prozess mit Docker · R-02/R-03/R-15

- Eingeführt in [CLI-Testcommit `94fe4b3`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/94fe4b3538c4c7d57fcf77cde4cd33e213a6a1c8); integrierter Prüfstand [`cfb58e8`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/cfb58e8330787a4c9df3fafbc36d7c0dcc818777). [Quelltest](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/cfb58e8330787a4c9df3fafbc36d7c0dcc818777/eval/tests/codebrain.test.mjs), [Kandidatenworkflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/cfb58e8330787a4c9df3fafbc36d7c0dcc818777/.github/workflows/neryx-codebrain-public-smoke.yml), [Originalprotokoll](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47180558774/job/144518317126).
- Reproduktion im vorhandenen Ubuntu-Kandidatenjob, nachdem die gepinnten Docker-Images und die minimale Parser-Stage bereitstehen: `CODEBRAIN_DOCKER_CLI_PROBE=1 node --test --test-name-pattern='real CLI with pinned Docker' eval/tests/codebrain.test.mjs`.
- Erwartet: fünf Parser für saubere Dateien und Exit 0; bestätigte Python-Syntaxablehnung und Exit 1; ausfallendes REST, übergroßer Blob und fehlende Stage führen zu Exit 1, ohne einen erfolgreichen Scan zu behaupten. Benannte Container nach jedem Teilfall abwesend. Synthetischer Token bleibt aus Docker-Konfiguration und sichtbarem Bericht.
- Vertrauensgrenze: echte CLI und Docker, aber simulierte GitHub-REST-Antworten; kein geschützter authentifizierter Live-Dispatch, kein unabhängiger Review und kein universeller Nichtausführungsnachweis. Separater [anonymer Live-Lauf](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47180558774/job/144518316574) für R-09: 30 Inventareinträge und Requests, 1.254.813 dekodierte Bytes in 18,81 s, 27 geprüft, drei übersprungen; keine vollständige Abdeckung. Er ersetzt weder die CLI-Matrix noch den authentifizierten Pfad.

### R-07: unabhängige Quellcode- und Nachweissichtung

Nach der am 3. Dezember 2026 durch Cedric übermittelten Prüfung von ChatGPT besteht R-07 die unabhängige **Quellcode- und Nachweisprüfung im getesteten Kandidatenumfang** für [`208e3fc`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/208e3fcca087eb83e5d456d28da7ca3c997e45b4). [Originalprotokoll](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866260): `21:15:11.3377061Z ok 1 - R-07 real Docker parsers preserve the scanner UTF-8 boundary`, davor erfolgreicher JSON-Doppel-BOM-Negativtest. Der Reviewer hat **keine eigene dynamische Wiederholung** und keinen geschützten authentifizierten Live-Lauf durchgeführt.

### R-14: unabhängige Quellcode- und Nachweissichtung am `f08c7be`

Die über Cedric erhaltene ChatGPT-Sichtung stuft R-14 als bestanden **im getesteten Kandidatenumfang** ein. Der [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322) protokolliert `21:44:49.7568576Z NERYX_RUBY_EMPTY_AND_COMMENT_ONLY_OK`. Der Kontrollblock umfasst leere Datei, reine Kommentare, ungültige Syntax und festgestellte Containerabwesenheit. **Keine eigene dynamische Wiederholung durch den Reviewer**, kein geschützter authentifizierter Live-Lauf und kein Nachweis einer exakten Ruby-Fehlerposition.

### Gezielte Gegenprüfungen desselben Kandidaten (keine vollständigen Reaudits)

- **R-05:** [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322), `21:44:25.2685900Z`: gültig leer, fehlgeschlagener Git-Aufruf und ungültiger Diff bleiben getrennt; kein Fall öffnet das Gate. Kein Schluss auf den geschützten manuellen Pfad oder alle GEM-F04-Unterfälle.
- **R-10:** [Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322), `21:44:25.2688254Z`, und [Scanner-Matrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941827), `21:44:46.5426209Z`: zeilenloser YAML-Dateibefund bleibt gültig; inkonsistente/unvollständige Parserantwort zählt nicht als geprüft. Scanner-Negativfälle nutzen eingespeiste Adapterantworten und sind kein realer Parserausfall.

### R-11 und R-12: unabhängige Quellcode- und Belegsichtigung

ChatGPT hat über Cedric die unabhängige Sichtung für [`2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc) übermittelt. **Kein eigener dynamischer Lauf des Reviewers.**

| Befund | Ausführungsnachweis im [echten Docker-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568) | Umfang und Grenze |
| --- | --- | --- |
| R-11 | `17:46:02.7892239Z ok 3 - R-11 real Docker parser boundary checks all five adapters` | 70.000 UTF-8-Bytes mit 48 Ebenen, 70.001 Bytes ohne zusätzliche Docker-Operation laut exakter Aufrufliste, fünf Adapter. Keine Messung des RAM-Spitzenwerts und keine Behauptung maximaler Rekursion. |
| R-12 | `17:46:02.7879255Z ok 2 - R-12 real Docker YAML distinguishes parser position and literal match` | Bestätigter Psych-Syntaxbefund und heuristischer Texttreffer bleiben auch bei gleicher Zeile getrennt. Ergänzender Vertragstest: fehlende/uneindeutige Position bleibt Dateiebene. Nicht die Abnahme einer semantischen Workflowprüfung oder des neuen Offline-Prototyps. |

Weitere bestätigte Originalmarker am selben Commit: [AST006](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463) `17:45:28.3877354Z`, [Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568) `17:45:59.3050084Z` (27 geprüft, drei Doku-Dateien übersprungen, null Fehler, `complete=false`, `PARTIAL_UNSUPPORTED`), [WebKit](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388889/job/145241852271) `17:46:09.5175938Z REAL_BROWSER_OFFLINE_OK` (42 gecachte Assets, Service-Worker-kontrollierter Offlinetest). Der frühere [Abbruch bei `f08c7be`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831083/job/144623941294) bleibt historisch ohne damaligen Browsertest; die neue Evidenz ist ein normaler Lauf an einem anderen Kandidatencommit, kein manueller Rerun.

### R-09: unabhängige Sichtung des anonymen Inventarpiloten

Über Cedric übermittelte unabhängige Quellcode- und Belegsichtung am [`9b410ad`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/9b410ad3733faa5dfc3d9b186bf6335af1ab9241), **keine eigene dynamische Wiederholung**.

| Was der [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47202025497/job/144595970259) direkt meldet | Was zusätzlich nur aus dem verpflichtenden Codepfad folgt |
| --- | --- |
| `21:01:25.3464743Z NERYX_PUBLIC_INVENTORY_MATCHED`: 30 Git-Übergänge am gebundenen Head und an der Basis. | Vor der Container-Inventarausgabe steht die erfolgreiche Git-Abstammungsprüfung `merge-base --is-ancestor`. Host vergleicht Pfad, Status und Blob-ID, nicht bloß die Anzahl. Es gibt keinen gesonderten positiven Abstammungs-Logmarker. |
| `21:01:08.6263007Z ok 2 - mismatched blob fails before any scan`: Negativkontrolle. | Der Scanner bindet die tatsächlichen Bytes vor Übergabe an einen Parser an ihren Git-Blob-Hash. Kein positiver Logmarker für jeden einzelnen Hash. |
| `21:01:25.3493765Z`: 30 Dateien, 27 geprüft, drei übersprungen, null Fehler, `complete=false`. | Kein vollständiger Scan, kein geschützter authentifizierter Live-Pfad, keine allgemeine Freigabe beliebiger Historien. |

### R-15: Kandidatenmatrix für die nächste unabhängige Gegenprüfung

[Quellmatrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/eval/tests/codebrain.test.mjs#L802-L908) und [Originaljob zu `f08c7be`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322), Elternmarker `21:44:49.2406575Z ok 1 - real CLI with pinned Docker parsers fails closed outside clean success`. Echter Node-CLI-Prozess, reale gepinnte Docker-Parser und tatsächliche Sichtkontrolle über Docker; nur REST ist simuliert. Enger Kandidatenvertrag damit abgeschlossen, unabhängige Sichtung ausstehend.

| Kontrollfall und tatsächlicher UTC-Marker | Nachgewiesene Erwartung |
| --- | --- |
| clean `21:44:49.2393741Z` | Exit 0; fünf tatsächliche Parser, 5/5 geprüft. |
| syntax `21:44:49.2395023Z` | Exit 1; bestätigter Python-Syntaxbefund bei 1/1 geprüft. |
| transport `21:44:49.2401850Z` | Simulierter REST-503; keine Parserstarts, keine vollständige Abdeckung. |
| oversized `21:44:49.2403043Z` | 70.001 Bytes; Ressourcengrenze, kein Parserstart und kein Syntaxbefund. |
| worker `21:44:49.2404165Z` | Kontrolliert eingespeiste ungültige Worker-Eingabe im echten Container; technischer Code, kein AST000 und keine rohe Diagnose. Kein natürlich aufgetretener Produktausfall. |
| stage `21:44:49.2405281Z` | Fehlende Stage: kein REST-/Docker-Aufruf der CLI. Getrennte reale Sichtkontrolle durch den Test ist davon zu unterscheiden. |

Die Matrix beobachtet run/rm/ps, die Abwesenheit passender Namen im sichtbaren Docker-Zustand und dass das Fixture-Token weder im Bericht noch in Docker-Argumenten/Umgebung auftaucht. R-03-Proben für benannte Seiteneffekte sind eine **andere** Prüfung. Kleinste offene Garantie: authentifizierter geschützter Dispatch mit tatsächlichem REST und den echten Freigabegrenzen, ohne zusätzliche Autorisierung hier nicht ausführbar. Ein weiteres stdout-Beispiel würde diese Lücke nicht schließen. Der Quellenabgleich verwendet die Original-IDs und vorhandenen Zusammenfassungen; kein vollständiger Zugriff auf den Wortlaut aller Originalforderungen bestätigt.

#### Unabhängige R-15-Sichtung abgeschlossen (Kandidatenumfang)

Die über Cedric übermittelte ChatGPT-Sichtung bestätigt die obigen sechs Marker und den Elternmarker am [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322) von `f08c7be`. Im Fall fehlender Stage: Exit 1 und leere Aufrufliste der **CLI**; die Docker-Abwesenheitsprüfung erfolgt separat durch den Testprozess. Der Worker-Fall nutzt einen echten Container mit kontrolliert ungültigem Input; REST ist weiterhin simuliert. Kein eigener dynamischer Lauf des Reviewers, keine Prüfung des geschützten authentifizierten Dispatches und keine Vollabnahme sämtlicher ursprünglicher Klauseln.

### R-16: unabhängige Pfadfilter- und Regressionssichtung

Über Cedric übermittelt, am Kandidaten [`2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc). [Dateifilter](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/.github/workflows/neryx-codebrain-public-smoke.yml) deckt Scanner, Sandbox, Parser-Helfer und Abhängigkeiten ab; `eval/genesis-ast/**` umfasst Analyzer, Worker, Paketdatei und Lockfile. Im [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388889/job/145241852339) lief `2026-12-04T17:45:43.9250892Z ok 229 - public smoke filter includes the files that supply its parser and workflow checks`. **Keine eigene dynamische Wiederholung** und kein Ereignisnachweis für jede hypothetische Einzeländerung; keine Aussage über den geschützten Dispatcher.

### R-13: unabhängige Sichtung der Arbeitsfrist und sichtbaren Bereinigung

Über Cedric übermittelte Quellcode-/Belegsichtigung am [`2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc), **kein eigener dynamischer Lauf**. [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568), 4. Dezember 2026 UTC:

| Marker | Aussage |
| --- | --- |
| `17:46:07.2587258Z NERYX_R13_WORK_DEADLINE_CLEANUP_CONFIRMED` | Arbeitsfrist abgelaufen und unabhängige Cleanup-Reserve genutzt; kein nachträglicher Arbeitserfolg. |
| `17:46:07.2722493Z ok 1 - R-13 real Docker timeout retains the independent cleanup path` | Der echte Docker-Zeitgrenzentest lief. |
| `17:46:08.3093612Z NERYX_R13_TIMED_OUT_CONTAINER_REMOVED_AND_ABSENT` | Entfernung und sichtbare Abwesenheit des bekannten Containers nach der Nachkontrolle, nicht bloß ein abgelaufener Client-Aufruf. |
| `17:46:08.3100464Z ok 3 - timed-out client is followed by daemon cleanup of a running parent and child` | Kontrollierter Teilfall: Client beendet, Container noch real beobachtet, danach separat bereinigt. |

Keine Garantie für allgemeinen Daemon-Ruhezustand, nach der Sichtkontrolle verspätet angelegte Ressourcen, kumulative CPU, vollständiges Egress-Limit oder alle Workflows. Diese Grenzen bleiben offen.

### R-21: nächste unabhängige Sichtung · explizite CLI-Adapterwahl

- [Host-Defaults und direkter Einstieg](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/.github/scripts/neryx-codebrain.mjs#L40-L69), [CLI-Wiring](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/.github/scripts/neryx-codebrain.mjs#L238-L252) und [Docker-Adapter](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/.github/scripts/neryx-sandbox.mjs#L237-L284) getrennt lesen: Host-Kindprozesse sind keine Containerisolation; die CLI bindet explizit Docker-Adapter und fällt bei ungültiger Stage nicht auf Host-Defaults zurück.
- [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568) um `17:46:04.6431831Z ok 6 - stage` plus Elternmarker `17:46:04.6434233Z`: CLI Exit 1 und leere tatsächliche CLI-Aufrufliste (REST/Docker); getrennte Docker-Sichtkontrolle des Tests ist kein CLI-Aufruf. Quellcodepfad und Testbeleg gemeinsam bewerten.
- [Isolierter Vergleich](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463) `17:45:50.5401882Z NERYX_PARSER_PARITY_OK cases=17` bestätigt nur 17 ausgewählte Fälle; **keine allgemeine Host-/Docker-Gleichwertigkeit**, keine Plattform- oder geschützte Dispatch-Freigabe. Gegenprobe: kein Bedingungszweig darf das CLI-`inspect` ohne die erforderlichen Adapter aufrufen, wenn Stage-Aufbau scheitert.

### R-02 und R-03: ohne neue Ausführung prüfbare Teilanforderungen

- **R-02**: [Genesis-/Docker-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463) `17:45:54.4503651Z NERYX_SYNTHETIC_RESOURCE_TESTS_OK`, `17:46:00.8561866Z NERYX_LAUNCHER_FAILURE_CLEANUP_OK`, danach tatsächliche Launcher-Integration. Gegenprüfbar: Ressourcenprofil, beobachtete Mechanismusgrenzen, Abwesenheit nach kontrolliertem Launcher-/Stage-Fehler (keine zwingende Containerentfernung). Abweichende Diagnoseformate aus Launcher-Mocks sind separat; keine Erschöpfungs- oder Cleanup-Garantie für jeden Parser/jede Daemon-Lage.
- **R-03**: [gleicher Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463) `17:45:29.8979853Z ok 158` und `17:45:29.9027097Z ok 168` (Beobachter und seine positive Kontrolle), `17:45:57.7219448Z NERYX_RUBY_TMPFS_NONEXECUTION_OK`. Gegenprüfbar: ausbleibender benannter lokaler Seiteneffekt und nachweislich ansprechender Beobachter in diesen Fällen. Kein allgemeiner Nichtexekutionsbeweis, keine Aussage über andere/unsichtbare Effekte. Keine Wiederholung erforderlich.

#### Unabhängige R-21-Sichtung abgeschlossen, Kandidatenumfang

Am [`2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc) durch über Cedric mitgeteilte ChatGPT-Quellcode- und Belegsichtigung bestätigt. [Echter CLI-/Docker-Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568): `17:46:04.6431831Z ok 6 - stage` und `17:46:04.6434233Z ok 1 - real CLI with pinned Docker parsers fails closed outside clean success`. Die CLI bindet die Docker-Adapter vor `inspect`; fehlende Stage führt zu Exit 1 ohne Host-Fallback. Leerer CLI-Trace ist nicht die spätere Docker-Sichtkontrolle des Tests. [Separater Paritätsjob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463): `17:45:50.5401882Z NERYX_PARSER_PARITY_OK cases=17` bestätigt nur 17 ausgewählte Fälle. Kein eigener dynamischer Lauf des Reviewers, keine allgemeine Gleichwertigkeit und keine geschützte Dispatch-Freigabe.

#### R-02 / R-03: zwölfte und dreizehnte unabhängige Sichtung

[Originaljob bei `2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463), geprüft anhand von Code und Ausführungsprotokollen, **keine eigene dynamische Wiederholung**.

- **R-02, kontrollierter Start-/Abbruchumfang.** `17:45:54.4503651Z NERYX_SYNTHETIC_RESOURCE_TESTS_OK`, `17:46:00.8561866Z NERYX_LAUNCHER_FAILURE_CLEANUP_OK`. Im [Workflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/.github/workflows/neryx-genesis-ast-tests.yml#L479-L489) wird der Python-Helfer vor dem Aufruf umbenannt; die Stage-Prüfung kann **vor Anlage eines Containers** abbrechen. Die nachfolgende Sichtkontrolle zeigt Abwesenheit, nicht zwingend Entfernung eines zuvor gestarteten Containers. Für tatsächliche Entfernung nach realem Timeout gelten ausschließlich die [getrennten R-13-Belege](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568). Simulierte Parserantworten nicht als echte Ressourcenfehler lesen.
- **R-03, konkret beobachtete Seiteneffekte.** `17:45:29.8979853Z ok 158` und `17:45:29.9027097Z ok 168`: Ausbleiben des festen lokalen Markers und eine positive Testkontrolle, die die beabsichtigte Beobachtbarkeit zeigt. `17:45:57.7219448Z NERYX_RUBY_TMPFS_NONEXECUTION_OK`: Ruby-Beobachtung des temporären Dateikanals mit Positivkontrolle. Nur diese Kanäle in ihren jeweiligen Proben/Profilen, keine generelle Nichtausführungsgarantie.
