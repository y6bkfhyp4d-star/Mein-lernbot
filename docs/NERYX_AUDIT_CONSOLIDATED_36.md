# NERYX · Konsolidierte Auditübersicht (36 Befunde)

Stand: [Test-Ergänzung `2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc) (nur AST-Testdatei, kein Produktionscode). Ausführungsbelege der Tabelle bleiben an ihren jeweiligen Commits. [Voriger Kandidatencommit `f08c7be`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/f08c7be0b58939ffece29b23143e170ca5bdc996), Draft PR #97. **K** = Kandidatenvertrag im genannten Umfang abgenommen; **N** = Nachweis/Integration fehlt; **I** = Implementierungs- oder Aufklärungsbedarf; **B** = geschützter Vertrauenspfad extern blockiert; **H** = Hypothese/historischer Befund. Unabhängige Sichtung und dynamische Wiederholung werden gesondert geführt. Gemini-Querverweise zeigen Überschneidungen, keine Gleichsetzung.

| ID | Stand | Commit/Beleg | Noch erforderlich oder bewusst außerhalb |
| --- | --- | --- | --- |
| R-01 | K | [e251515](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/e251515cfea9aa6b2242c6cc3775a8e9bd087741), [CLI] | Geschützter authentifizierter Dispatch unabhängig prüfen. |
| R-02 | K (Start-/Fehlervertrag) + unabhängige Quellcode-/Belegsichtigung, N (Breite) | [ee82a2e](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/ee82a2e54150c1336131f48c078844dc8b0049b8), [CLI], [R11] | Stage-Fehler belegt Abbruch und sichtbare Abwesenheit, nicht zwingend Entfernung; kein eigener dynamischer Lauf. |
| R-03 | K (benannte Kontrollproben) + unabhängige Quellcode-/Belegsichtigung, N (Breite) | [5c01a54](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/5c01a544a4bf078ed7925de69e3e1c6c22e29bea), [Register] | Acorn-Prozess mit aktiver Detektorkontrolle; Python/Ruby/Node-Proben im jeweiligen Profil. Keine eigene dynamische Wiederholung oder universelle Nichtausführungsgarantie. |
| R-04 | B | [Regeln 27848423](https://github.com/y6bkfhyp4d-star/Mein-lernbot/rules/27848423), [R17] | Geschützte Quelle und tatsächlich wirksame Berechtigungen außerhalb der Kandidaten-CI. |
| R-05 | K (Kandidaten-Gate-Fälle), gezielt gegengeprüft | [f08c7be](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/f08c7be0b58939ffece29b23143e170ca5bdc996), [Neue Matrix], [Kernpaket] | Belegtes leeres Inventar, Doku/Löschung, fehlendes AST: kein voller Erfolg; geschützter Live-Pfad nicht übernommen. |
| R-06 | N | [65b0b6e](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/65b0b6e66799dece9a1b1d15dbc157441c64aff5) | Lokale Blindproben bestätigen Falschhinweis bei getrennten JS-Scopes und Auslassung bei Unicode-Namen. Sechsermatrix (vier ergänzende Fälle) belegt vorhandene Scope-/Unicode-Unterstützung mit Acorn. Fallback bleibt unvollständig; keine Präzisionsquote. |
| R-07 | K + unabhängige Quellcode-/Belegsichtigung | [208e3fc](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/208e3fcca087eb83e5d456d28da7ca3c997e45b4), [Originalmarker](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866260) | Eigenständige dynamische Wiederholung und geschützter authentifizierter Pfad nicht erfolgt. |
| R-08 | K | [507b6c0](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/507b6c0), [Register] | Direkter Node-Einstieg mit Sonderzeichen; andere Plattformen nicht abgedeckt. |
| R-09 | K (Pilot) + unabhängige Quellcode-/Belegsichtigung | [9b410ad](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/9b410ad3733faa5dfc3d9b186bf6335af1ab9241), [Inventar], [Kernpaket] | Begrenzter Pilot bei beweisbarer Abstammung; keine eigene dynamische Wiederholung und keine allgemeine Diff-/REST-Freigabe. |
| R-10 | K (konsistenter Ergebnisvertrag im Kandidatenpfad), gezielt gegengeprüft | [f08c7be](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/f08c7be0b58939ffece29b23143e170ca5bdc996), [Neue Matrix], [Kandidatenvertrag](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941827) | AST-Meldungen und vier Syntaxadapter bleiben prüfbar; keine unabhängige Live-Freigabe. |
| R-11 | K (getesteter Umfang) + unabhängige Quellcode-/Belegsichtigung, N (Maxima) | [Echte Docker-Matrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388936/job/145241852568), [Kernpaket] | Fünf Parser bei 48 Ebenen, technische Abbrüche simuliert; maximale Rekursion, tatsächlicher Spitzen-RAM und allgemeine Daemon-/Ressourcengrenzen nicht behauptet. |
| R-12 | K (YAML-Positionsvertrag) + unabhängige Quellcode-/Belegsichtigung, N (Semantik) | [cf08f08](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/cf08f087b5ab13462f29a0f6e06d2a3090f90cbc), [YAML], [Kernpaket] | Echte Psych-Position getestet; YAML-Heuristik meldet auch Marker in Kommentaren, kein bestätigter Befund. Offline-Strukturvergleich unten; nicht im Scanner integriert. |
| R-13 | K (Arbeitsfrist) + unabhängige Quellcode-/Belegsichtigung, N (Aggregate) | [Frist], [Kernpaket], [Register] | Daemon-Ruhezustand, kumulative CPU und Egress nicht nachgewiesen. |
| R-14 | K + unabhängige Quellcode-/Belegsichtigung | [a16ddfb](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/a16ddfbe5b417de9c776c05430ca75afb465f21b), [Neue Matrix], [Kernpaket] | Leer, Kommentare, negative Syntax und Cleanup am f08c7be gesichtet; kein eigener dynamischer Lauf. |
| R-15 | K (CLI–Docker) + unabhängige Quellcode-/Belegsichtigung, N (geschützter Pfad) | [cfb58e8](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/cfb58e8330787a4c9df3fafbc36d7c0dcc818777), [CLI], [exakte Sechsermatrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322) | Echter CLI-Prozess, reale Parser, Fehler und sichtbares Cleanup; REST simuliert. Sechs Fälle bei f08c7be unabhängig anhand von Quellcode und Originalprotokollen gesichtet, kein eigener dynamischer Lauf. Keine Aussage über stillen Seiteneffekt oder geschützten Dispatch. |
| R-16 | K + unabhängige Quellcode-/Belegsichtigung | [5c0ab39](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/5c0ab3976300aadf0267552eda59f8560a2637bb), [Register], [Originalmarker](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388889/job/145241852339) | Pfadfilter und Regression am 2a01a67 gesichtet; keine eigene dynamische Wiederholung, keine Einzelereignis- oder geschützte CI-Abnahme. |
| R-17 | B | [271d98e](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/271d98e5a837b9bb0e59606d5736f43b2476b83c), [Archiv], [R17] | Geschützter Signer, aktuelle Autorität, belastbarer Import-/Startkontext. |
| R-18 | K (Bericht) + unabhängige Quellcode-/Belegsichtigung | [d271539](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/d2715395d1ecba83125dcd679034c146b597b55e), [Diagnosepaket] | Gezielt 1/2 am f08c7be, kein eigener dynamischer Lauf. Andere Texte nicht automatisch abgedeckt. |
| R-19 | B | [Register], [R17] | Effektive Ref-/Checkout-Isolation und geschützter Dispatch. |
| R-20 | K + unabhängige Quellcode-/Belegsichtigung | [d271539](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/d2715395d1ecba83125dcd679034c146b597b55e), [Diagnosepaket], [R11] | Echter Worker bei d271539 und simulierter Kombinationsfehler bei 208e3fc; keine eigene dynamische Wiederholung oder physische Bereinigung aus Simulation. |
| R-21 | K (CLI-Adapterwahl) + unabhängige Quellcode-/Belegsichtigung, N (Host-Profil) | [CLI], [Kernpaket] | CLI bindet explizite Docker-Adapter und fällt bei fehlerhafter Stage nicht auf Host-Parser zurück. Host-Subprozess ist keine Docker-Isolation. Keine eigene dynamische Wiederholung oder allgemeine Gleichwertigkeit. |
| R-22 | H | [Register] | Überanpassung nicht bestätigt; verblindete unabhängige Stichprobe nötig. |
| R-23 | H/N | [46493f2](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/46493f2), [Inventar] | Allgemeine Skalierungs- und Diff-Semantik nicht bewiesen. |
| R-24 | I/N | [Archiv], [R11], [Register] | Gepinnte Parserprofile und getrennte Build-Vergleiche sind kein Herkunftsnachweis. V8-Old-Space ist kein Gesamt-RAM. Weitere Profile und Wartungsgrenzen bleiben offen. |
| R-25 | H (positiv) | [Lockfile am Kandidaten](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/208e3fcca087eb83e5d456d28da7ca3c997e45b4/eval/genesis-ast/package-lock.json), [Register] | Kein aktueller Advisory- oder Lieferkettennachweis. |
| GEM-F01 | K (Kandidatenvertrag) | R-10: [Neue Matrix], [Kandidatenvertrag](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941827) | Widersprüchliche Ergebnisse bleiben unvollständig; unabhängig neu bewerten. |
| GEM-F02 | K | R-20: [Diagnosepaket] | Feste Fehlerklassifikation unabhängig wiederholen. |
| GEM-F03 | N | R-12/R-22: [YAML], [Register] | YAML-Meldungen belegt; Analyseannahmen breiter offen. |
| GEM-F04 | K (Kandidaten-Gate-Fälle) | R-05/R-13: [Neue Matrix], [Frist] | Gültig leer und gescheiterte Akquisition sind verschieden; kein grünes leeres Gate. |
| GEM-F05 | K (Diagnose) | R-20/R-21: [Diagnosepaket], [CLI] | Fehlender Ruby-Adapter klar erkannt; keine Fallback-Gleichwertigkeit. |
| GEM-F06 | K (YAML-Vertrag), N (Breite) | R-12/R-20: [YAML], [Diagnosepaket] | Position/Diagnose prüfbereit; Qualität beliebiger Heuristiken offen. |
| GEM-F07 | N | R-14/R-24: [UTF8], [R11] | Leere Ruby-Eingabe belegt; Heap und Wartbarkeit nicht vollständig. |
| GEM-F08 | N | R-06/R-12: [65b0b6e](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/65b0b6e66799dece9a1b1d15dbc157441c64aff5), [YAML] | Heuristik zählt nicht als geprüft, Präzision offen. |
| GEM-F09 | N | R-23: [46493f2](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/46493f2), [Inventar] | Begrenzte Fehlerbehandlung real; breitere Akquisition offen. |
| GEM-F10 | N | R-02/R-15: [Kernpaket], [Diagnosepaket] | Fehlende ursprüngliche Testbelege extern neu abgleichen. |
| GEM-F11 | N | R-01/R-13/R-15/R-25: [CLI], [Frist], [Register] | Authentifizierter Lauf, genaue Ressourcen- und Lieferkettenprüfung bleiben getrennt. |

**Unabhängig anhand von Quellcode und Originalprotokollen gesichtet:** R-02, R-03, R-07, R-09, R-11, R-12, R-13, R-14, R-15, R-16, R-18, R-20 und R-21 im je angegebenen Umfang, ohne eigene dynamische Wiederholungen. R-05/R-10 bleiben gezielte Gegenprüfungen statt vollständiger Reaudits. Keine redundanten weiteren Sichtungen geplant. Formale Entscheidung zum dokumentarischen Draft-Abschluss steht aus. R-17 bleibt zurückgestellt.

[Register]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/409e8857432a6e39d01abd65bca812747f7dd838/docs/NERYX_AUDIT_REGISTER.md
[Kernpaket]: ./NERYX_REAUDIT_R07_R09_R14.md
[Diagnosepaket]: ./NERYX_REAUDIT_R18_R20.md
[CLI]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47180558774/job/144518317126
[UTF8]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47177279595/job/144506496300
[Inventar]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47202025497/job/144595970259
[YAML]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47178963501/job/144512541911
[Frist]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47202025497/job/144595970315
[Archiv]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47201844840/job/144595355716
[R17]: ./NERYX_R17_OFFLINE_PILOT_DRAFT.md
[R11]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866260

### R-11: historischer und aktueller Reproduktionsstand

**Aktuell:** [Quellcode bei `f08c7be`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/eval/tests/codebrain.test.mjs), [Originaljob](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322): 48 Ebenen bei 70.000 UTF-8-Bytes und Ablehnung von 70.001 Bytes ohne zusätzliche Docker-Operation. Der ältere 24-Ebenen-Nachweis unten gehört ausschließlich zu `208e3fc`. Keiner der beiden Läufe misst die maximale Rekursion oder den Spitzen-RAM.

#### Historischer Nachweis und kombinierter Diagnosefall (`208e3fc`)

[Ressourcenmatrix im Quellcode](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/208e3fcca087eb83e5d456d28da7ca3c997e45b4/eval/tests/codebrain.test.mjs). Mit den bereits gepinnten Images und der Stage des Snapshot-Jobs: `CODEBRAIN_DOCKER_ENCODING_PROBE=1 node --test --test-name-pattern='R-11 real Docker parser' eval/tests/codebrain.test.mjs`. Je Parser: gültige 70.000 UTF-8-Bytes mit 24 moderaten Verschachtelungsebenen, eigener Syntax-Negativfall, ein überschüssiges Byte ohne Docker-Start, tatsächlich beobachtete Containerkonfiguration und Abwesenheit. Variante unter Docker messen, nicht aus Simulation ableiten.

| Parser | RAM/Speicherkonfiguration | Prozesse | Ausgabegrenze | Arbeitsaufruf |
| --- | ---: | ---: | ---: | ---: |
| Acorn/Node | 192 MiB, gleiche RAM+Swap-Grenze | 32 | 128 KiB pro Prozessausgabe-Puffer | höchstens 15 s |
| JSON/Node | 192 MiB, gleiche RAM+Swap-Grenze | 32 | 4 KiB | höchstens 15 s |
| Python | 64 MiB, gleiche RAM+Swap-Grenze | 16 | 4 KiB | höchstens 15 s |
| Ruby | 64 MiB, gleiche RAM+Swap-Grenze | 16 | 4 KiB | höchstens 15 s |
| Psych/YAML | 64 MiB, gleiche RAM+Swap-Grenze | 16 | 4 KiB | höchstens 15 s |

Alle fünf mit CPU-Rate 0,5, keinem Netzwerk und separatem Bereinigungsbudget. Die Profile sind nachgewiesene Konfiguration, keine Messung des höchsten RSS oder ausgeführter kumulativer CPU. 24 Ebenen sind ein gewählter harmloser Testfall, kein Parsermaximum. JS-Transport hat zusätzlich einen separaten serialisierten Grenzwert. Die ca. 2,12 s sind Gesamtlaufzeit dieser Matrix im Originaljob, keine obere Schranke pro Parser. Ein Parser-Timeout, Parserabsturz oder Ausgabeüberlauf aller fünf wurde nicht künstlich erzeugt.

Der [kombinierte CLI-Test](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866180) nutzt simuliertes REST und simuliertes Docker; er erwartet `sandbox-parser-and-cleanup-failed / sandbox-timeout`, Exit 1, keine abgeschlossene Abdeckung, beide Cleanup-Aufrufe und keine Rohdetails. Er ist **kein physischer Bereinigungsnachweis**. Die tatsächliche Timeout-/Cleanup-Grenzprobe bleibt im getrennten Docker-Job.


### R-07: unabhängige Quellcode- und Nachweissichtung

Nach der am 3. Dezember 2026 durch Cedric übermittelten Prüfung von ChatGPT besteht R-07 die unabhängige **Quellcode- und Nachweisprüfung im getesteten Kandidatenumfang** für [`208e3fc`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/208e3fcca087eb83e5d456d28da7ca3c997e45b4). [Originalprotokoll](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47204509229/job/144604866260): `21:15:11.3377061Z ok 1 - R-07 real Docker parsers preserve the scanner UTF-8 boundary`, davor erfolgreicher JSON-Doppel-BOM-Negativtest. Der Reviewer hat **keine eigene dynamische Wiederholung** und keinen geschützten authentifizierten Live-Lauf durchgeführt.

[Neue Matrix]: https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322


### Anforderungs-Nachweis-Abgleich am `f08c7be`

| Anforderung / Befunde | Positiv- und Negativkontrollen | Nachweisgrenze |
| --- | --- | --- |
| R-02: begrenzter Sandbox-Aufruf und Fehlerablehnung | [Launcher-Test](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/eval/tests/codebrain-sandbox.test.mjs): simulierte falsche Ausgabe, ungültige Stage und Fehlerpfade. [Echte Docker-Matrix](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322): reale Parser, Profile, Eingabegrenze und Abwesenheit. | Simulierte Launch-/Output-Fehler sind keine reale Erschöpfung jedes Parsers. |
| R-03: kontrollierte Beobachtung von Nichtausführung | [Acorn-Worker-Tests](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/eval/genesis-ast/tests/codebrain-worker.test.mjs) mit aktiver Detektorkontrolle; [Kandidatenworkflow](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/.github/workflows/neryx-genesis-ast-tests.yml) mit Ruby-/Node-tmpfs-Proben und Parserkette, [Kernpaket]. | Nur beobachteter Kanal, Parser, Ausführungspfad und Fixture. Ausbleibender Marker beweist weder generelle noch stille Nichtausführung; keine Wiederholung bereits belegter Kanäle ohne zusätzliche Fragestellung. |
| R-15: realer CLI-Einstieg und sichere Teilabdeckung | [CLI]: echter CLI-Prozess und echte gepinnte Parser, positive Eingabe, bestätigte Syntax, technischer Fehler, Eingabelimit und Cleanup. [CLI-Testquellcode](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/eval/tests/codebrain.test.mjs). | Simuliertes GitHub-REST. Eine weitere stdout-Probe in derselben CLI-Kette würde vor allem den bereits getrennt nachgewiesenen Kanal wiederholen; kein zusätzliches Gate und keine dynamische Wiederholung eingeplant. |
| R-06/R-12/GEM-F03/GEM-F08: Analysequalität | Drei zusätzliche lokale Scanner-Stichproben: gleicher Funktionsname in getrennten JS-Scopes meldet JS006; gewöhnliche Unicode-Namen werden bei derselben Duplikat-Heuristik nicht erfasst; YAML-Marker im Kommentar und üblicher Schlüsselwert erzeugen denselben heuristischen Hinweis. Positivkontrollen: ASCII-Duplikat im selben Scope und YAML-Schlüsselwert. | Echter Host-Analyzer, REST und YAML-Parserantwort simuliert; keine repräsentative Quote, kein Docker-/AST-Holdout, keine Änderung der Regeln. Der Fallback zählt JS weiter nicht als geprüft. YAML prüft Syntax und zeigt Textmarker getrennt; kein semantischer Workflowcheck. |
| R-21/R-24: Laufzeitprofile, Herkunft und Wartung | [Host-Defaults](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/.github/scripts/neryx-codebrain.mjs#L40-L69), [CLI](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/.github/scripts/neryx-codebrain.mjs#L238-L252), [Docker-Profile](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/f08c7be0b58939ffece29b23143e170ca5bdc996/.github/scripts/neryx-sandbox.mjs#L237-L284), [CLI] als Laufzeitbeleg. Kandidaten-Builds getrennt von Herkunfts-/Freigabenachweisen. | Keine allgemeine Gleichwertigkeit nötig: CLI muss fail-closed in seinem Docker-Profil bleiben. Host-Kindprozess hat keine Containerisolation oder garantierte Nachkommenkontrolle. Node-Majorwahl ist kein Patch-Pin, V8-Old-Space kein Gesamt-RAM. Ruby/Psych hängen an ihren Runtime-Profilen. Schutzpfad und R-17 offen. |

Dieser Abgleich verwendet Original-IDs und Forderungszusammenfassungen aus dem Register. Ohne Volltexte beider Auditoren ist er kein vollständiger wortgetreuer Abgleich jeder ursprünglichen Klausel.


### Nächste Auditphase: noch fehlende Garantien und ihre Abhängigkeiten

| Prüfung | Fertig / nächster sinnvoller Schritt | Stopppunkt |
| --- | --- | --- |
| R-06/GEM-F03/GEM-F08 · JavaScript | Die Scope- und Unicode-Frage in den Stichproben löst der vorhandene Acorn-AST. [Vier neue Tests](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc/eval/genesis-ast/tests/ast.test.mjs) erfassen echte Duplikate, getrennte Scopes, unterschiedliche Unicode-Codepunktfolgen und Zeilenposition. Keine neue Analyse oder Normalisierung. | Keine allgemeine Aussage über projektspezifische Dialekte, Regex-Genauigkeit oder repräsentative Präzision. Fehlendes AST bleibt unvollständig. |
| R-12/GEM-F03/GEM-F08 · YAML | Psych-Konzept nutzt bestehende Syntaxknoten; zwei Kandidatenregeln getrennt vom Scanner evaluiert. [Offline-Vergleich](./neryx-audit-probes/README.md). | Vor einer Integration: Verhalten bei nicht unterstützten Strukturen, konservative Positionsfreigabe, begrenzte Antwort und echter gepinnter Docker-Parserlauf auf einem unabhängigen Prüfbestand. Die Ausdrucksregel bleibt separat. |
| R-02/R-03/R-15 · Nichtausführung/CLI | Begrenzter Start-/Fehlervertrag, benannte kontrollierte Beobachtungskanäle und CLI–Docker-Matrix sind als Kandidaten-Teilanforderungen abgeschlossen. [Sechs tatsächlich gelaufene CLI-Fälle](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47209831128/job/144623941322), Elternmarker `21:44:49.2406575Z`. | Kein universelles Ausbleiben stiller Seiteneffekte und kein geschützter authentifizierter Lauf. Nur zusätzlichen Nachweis hinzufügen, wenn er einen neuen Kanal oder neuen Ausführungspfad belegt. |
| R-11/R-12 · nächste unabhängige Sichtung | R-11: 70.000/70.001 Bytes und 48 Ebenen in [Neue Matrix]. R-12: [YAML] und [Kernpaket] für getrennte Parserposition, Texttreffer und Dateiebene. | Konfiguration vs. tatsächlich ausgelastete Limits; Positionsvertrag vs. semantische Korrektheit. |
| Restliche Grenzen | R-09/R-13: vollständiges geschütztes Inventar, Daemon-Endzustand und technisch erzwungene Egress-/CPU-Summengrenzen. R-17: geschützte Herkunft, unabhängige aktuelle Freigabe und eindeutiger Startpfad. WebKit: früherer Abbruch bleibt historisch, echter Offlinetest am 2a01a67 nachgewiesen. | Keine zusätzlichen Rechte, kein Browser-Rerun zur bloßen Ursachenklärung, kein R-17-Dispatch. |


### Nachlauf: AST006-Snapshotbudget

Der [ursprüngliche Testcommit](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/84083ca9f5fa1053c78bdf618e8cdfd7122787b4) brachte die Summe der 27 prüfbaren Dateien auf 500.174 Bytes. Der [echte Offline-Snapshot](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390037807/job/145240622008) lief kontrolliert unvollständig aus: 26 geprüft, drei Doku-Dateien übersprungen und eine weitere Datei wegen des Scanbudgets nicht geprüft, Exit 1. Das Gate und das Budget von 500.000 Bytes wurden nicht geändert. [`2a01a67`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/commit/2a01a6728a1ca0c74693b1e7dc6bc9a96cad95dc) integriert die Proben in den vorhandenen Duplikat-Test; 499.845 Bytes laut Git-Tree, 136 Analyzer-Tests lokal grün mit überprüftem Acorn 8.15.0. Der Git-Tree-Abgleich ist noch kein vollständiger CI-Nachweis. Vor dem nächsten Kandidatenpush den Byteumfang der prüfbaren Dateien gegen das unveränderte Budget vorprüfen; oberhalb der Grenze keinen vollständigen Scan behaupten.


### Nachweisabgleich nach `2a01a67`

- [Commitgebundenes Quelleninventar](./neryx-audit-probes/source-budget-2a01a67.tsv): 27 prüfbare Blobs, 499.845 Bytes, 155 Bytes Reserve. [Haushalt und Entscheidungen](./neryx-audit-probes/README.md#quellenbudget-am-2a01a67). Keine Abdeckung über mehrere Jobs addieren, um das Gesamtlimit zu umgehen.
- [YAML-Holdout](./neryx-audit-probes/README.md#zweite-unabhängige-fixture-matrix): 16 vorab beschriftete Fälle als lokaler Psych-Nachweis. Nicht ausgewertet ist ein eigener Zustand, keine Entwarnung. Der Sandbox-/Scannervertrag bleibt unverändert.
- R-02/R-03/R-15: Kandidaten-Teilabnahmen aus der obigen Matrix bleiben bestehen. Die Repository-Quellen enthalten die Forderungszusammenfassungen, keine hier bestätigten Volltexte der Originalaudits. Bei R-03 ist ein eigener, beobachtbarer Datei-Seiteneffekt in der echten CLI-Kette nur dann ein sinnvoller nächster Test, wenn diese spezifische Abdeckung benötigt wird; keine universelle Garantie und keine wiederholte stdout-Probe. R-15: geschützter authentifizierter Pfad bleibt separat offen. [AST006](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47390388916/job/145241852463) bestätigt gezielt Duplikate im gleichen Scope, getrennte Scopes, unterschiedliche Unicode-Codepunktfolgen und Zeilenposition; kein Beleg für Isolation und keine Reparatur des heuristischen Fallbacks.


### Fortschritt und Stopppunkte am unveränderten `2a01a67`

- [Budget-Vorabprüfung und Gegenproben](./neryx-audit-probes/README.md#reproduzierbare-budget-vorabprüfung): 30 identische Git-Pfade/Blob-IDs/Modi/Größen im realen gepinnten Merge bestätigt, 27 berechtigt, 499.845 Bytes. Die Referenzfunktion lehnt 500.001 Bytes auch bei zwei einzeln zulässigen Teilbeständen ab. Nur Doku-/Offline-Helfer, kein produktiver Aggregator oder neuer Freigabepfad.
- [Psych-Ein-Aufruf-Vorschau](./neryx-audit-probes/README.md#psych-ein-aufruf-vorschau): 21 lokale Vergleiche mit dem tatsächlichen bisherigen Helfer, sieben zusätzliche ungültige Frames abgelehnt. Keine neue Docker-Ausführung. Der Ansatz passt einschließlich der notwendigen Host-/Scanner-Validierung nicht nachweislich in die 155 Byte Reserve. Führt einen eigenen Zustand „nicht ausgewertet“, der bestehende Warnungen nicht verdrängen darf.
- Ohne neue Rechte abschließbar: die eng begrenzten Quellcode-/Log-Sichtungen (nächste R-15), zusätzliche Offline-Prüfungen mit konkreter Erkenntnisfrage und eine echte Kandidatenintegration erst nach nachgewiesenem Byte-/Pfadspielraum. Nicht dadurch abschließbar: geschützter R-15-Live-Pfad und R-17. Die CLI-/Docker-Garantie ist nicht dieselbe wie fehlende stille Seiteneffekte.


### Phasenabschluss ist keine Merge-Freigabe

Der [Abschlussfahrplan](./NERYX_CONTINUOUS_DEVELOPMENT.md#abschluss-der-kandidatenphase-von-pr-97) trennt betriebliche Blockaden, begrenzte Kandidatennachweise, fehlende Originalunterlagen und optionale Nacharbeit. R-15 ist im getesteten Kandidatenumfang inzwischen gesichtet; der geschützte authentifizierte Pfad bleibt unbewiesen. Die lokale Budgethilfe misst Quellenumfang und hat kein Gate- oder Scanurteil.


[Draft-Abschlusspaket](./NERYX_DRAFT97_CANDIDATE_CLOSURE.md): dreizehn eng abgegrenzte unabhängige Sichtungen, zwei separate Gegenprüfungen, eingefrorener Umfang, #103-Abhängigkeit, Budgetgrenze und nächste Phase. Kein Merge oder Freigabe.


[Gesamtsystem-Fahrplan nach der Auditphase](./NERYX_SYSTEM_NEXT_PHASE.md): lesende Bestandsaufnahme separat auf Basis von `main`; kein neuer Kandidatenumfang.
