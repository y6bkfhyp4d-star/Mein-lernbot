# NERYX · unabhängige Neubewertung R-18 / R-20

**Prüfstand:** [`d271539`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/d2715395d1ecba83125dcd679034c146b597b55e). Kandidatenbeleg, keine unabhängige oder produktive Auditabnahme.

| Vertrag | Belege |
| --- | --- |
| R-18: vollständige/partielle/null Abdeckung und bestätigte Syntax unabhängig | [Bericht und Test](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/d2715395d1ecba83125dcd679034c146b597b55e/eval/tests/codebrain.test.mjs). Insbesondere 1 von 2 Dateien geprüft bei nicht unterstützter Markdown-Datei, Hinweis nur für tatsächlich geprüfte Dateien. Eigenständiges Signal „keine vollständige Codefreigabe“. |
| R-20: feste Fehlercodes ohne Rohdiagnostik | [Sandbox](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/d2715395d1ecba83125dcd679034c146b597b55e/.github/scripts/neryx-sandbox.mjs), [Scanner/CLI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/d2715395d1ecba83125dcd679034c146b597b55e/.github/scripts/neryx-codebrain.mjs) und [Negativmatrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/d2715395d1ecba83125dcd679034c146b597b55e/eval/tests/codebrain-sandbox.test.mjs). Vollständiger exakter Worker-Record oder vertrauenswürdiger Prozesszustand, nur feste, bekannte Ausgaben. Fremde/angehängte Daten, falscher Exit, falscher Parser bleiben generisch. Cleanup-Fehler bleibt separat und blockierend für vollständige Abdeckung. |
| Tatsächliche Worker–Docker–Scanner–CLI-Kette | [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47203426271/job/144600985554): `ok 5 - worker` im ausgeführten CLI-Test, absichtlich ungültiges **Fixture-JSON** über STDIN; wirklicher Worker, nicht nachgebildeter Rückgabecode. Technischer `ast-worker-input-json` im Bericht, kein Parser-Syntaxbefund und kein Roh-stderr. CSV/Artefakte sind nicht erforderlich. |

Reproduktion: `node --test eval/tests/codebrain-sandbox.test.mjs`; `node --test --test-name-pattern='R-18' eval/tests/codebrain.test.mjs`; im vorhandenen Kandidatenworkflow mit gepinnten Images und Stage `CODEBRAIN_DOCKER_CLI_PROBE=1 node --test --test-name-pattern='real CLI with pinned Docker' eval/tests/codebrain.test.mjs`.

**Nicht belegt:** Authentifizierter geschützter Live-Dispatch (Fixture-REST), Verhalten jedes externen Runtimefehlers, vollständige Egress-/Ressourcenfreigabe. Unbekannte Fehler bleiben ein fester generischer Code. Der [anonyme Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47203426271/job/144600986344) dieses Prüfstands war wegen belegter API-Quote ohne aktuellen Live-Nachweis. Der zuvor bestätigte Inventarlauf bleibt am eigenen Commit. [Vorheriges Neubewertungspaket mit CLI- und Inventarbelegen](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/abf950fe070a8c8f7c27077784cbb2dc25265421/docs/NERYX_REAUDIT_R07_R09_R14.md).

## Über Cedric übermittelte unabhängige Quellcode- und Nachweisprüfung

| ID und Geltungsbereich | Commit und Originalmarker | Grenze |
| --- | --- | --- |
| R-18: Teilsichtung mit einer von zwei geprüften Dateien | [`f08c7be`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/f08c7be0b58939ffece29b23143e170ca5bdc996), [Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941827) `21:44:46.5413643Z ok 96 - R-18 partial coverage limits the statement to checked files` | Fehlende bestätigte Syntaxfehler gelten nur für geprüfte Dateien; kein vollständiger Scan und keine Codefreigabe. |
| R-20: echter AST-Worker-Fehler bis zum CLI-Bericht | `d271539`, [Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47203426271/job/144600985554) `21:08:59.7971872Z ok 5 - worker` | Technische Klassifikation; kein AST000 und keine rohe Diagnose. Dieser Lauf belegt nicht jeden Parser- und Fehlerpfad. |
| R-20: simulierter Timeout plus Cleanup-Fehler | `208e3fc`, [Job](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866180) `21:14:50.5057159Z ok 87 - manual CLI process reaches the scan and fails closed on rejected input` | Beide festen Codes, unvollständiges Ergebnis. Simulierte Aufrufe belegen keine reale Containerentfernung. |

Der Reviewer hat **keinen eigenen dynamischen Test** ausgeführt. Die drei benannten Originalmarker wurden beim Eintragen gegengeprüft.
