# NERYX · reproduzierte Wissensbaseline und unabhängiger Korpusvertrag

**Ist-Lauf:** `8521b8f3a2cd466e236f827446e18e111face056`, 5. Dezember 2026, Node 24.22.3, `node eval/run-l1.mjs`, gepinnter lokaler Checkout, ohne Modell/Netz während der Ausführung und ohne Datenbestand des Nutzers. Der Runner lädt die tatsächlichen Module Dokumentfilter und Antwortkontrolle in einem isolierten Node-Kontext. Kein iPhone- oder End-to-End-Browsertest.

| Bestehende, bekannte Objektivtests | Erfüllt |
| --- | ---: |
| Dokumenttreffer | 4 / 6 |
| Ähnliche Ablenkungen | 1 / 3 |
| Erwartete Enthaltung | 4 / 4 |
| Schwierige antwortbare Fälle | 0 / 2 |
| Widerspruch | 1 / 1 |
| Statuskennzeichnung | 1 / 1 |
| Form-/Antwortkontrolle | 3 / 4 |
| **Gesamt** | **14 / 21** |

Sieben bekannte Fehlschläge, null neue Regressionen nach der hinterlegten Triage. Die bekannten Fehlschläge bleiben Fehlschläge. [Fixture-Datei](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/eval/fixtures.json), SHA-256 `97b180906379d90adca5217b0189ec4e7816195c1ff1aec6ada1a833a9695f2b`; [Suite](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/eval/suite.json), SHA-256 `0ca8bcd61ae8444c196ff04c684bef6c2e51542464660e4c32b2cb4aca1dbf19`. Nenner sind Fallanzahlen, keine Rate für alle Dokumente oder Anfragen.

**Zusätzliche lokale Komponententests gelaufen:** `genesis-x-core` 5/5, `structured-knowledge` 17/17, `orchestrator-knowledge-gate` 6/6, `answer-conflict-gate` 7/7 (`node --test eval/tests/<name>.test.mjs`). Das sind zusammen 35 bekannte Vertragskontrollen mit separaten Orakeln, nicht 35 neue NERYX-Nutzeraufgaben und nicht mit 14/21 zu einer Leistungsquote addieren. Kein tatsächlicher Lernzuwachs gemessen.

## Vertragsentwurf für unbekannte Aufgaben

Der [Schema-2-Frozen-Runner](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/eval/run-frozen.mjs) bleibt inaktiv. Unabhängige Autorenschaft und externe, zurückgehaltene Daten sind wichtig; öffentlich gezeigte Muster sind **Entwicklungsfälle**, kein blindes Holdout. Beauftragen, aber Inhalte nicht dem Regelentwickler zeigen: Material und Gold-Erwartungen vor Baseline/Optimierung in zwei externen Dateien sichern, je Hash/Anzahl und Version separat protokollieren. Mit zurückgehaltenen Wort-/Themenfamilien und zweiten Varianten arbeiten; keine wortgleiche Ableitung aus Entwicklungsfällen. Erst nach Nutzerprüfung versiegeln. Keine Automatisierung, Aktivierung oder Veröffentlichung des privaten Prüfkorpus jetzt.

**Mindestplan (gezielte Stichprobe, keine universelle Repräsentativität):** 48 separat beschriftete Aufgaben, sechs Familien mit je acht Fällen: direkte belegte Kontrollfragen; deutsche Paraphrasen; Mehrthemenfragen; ähnlich klingende Ablenkungen; widersprüchliche Angaben; wirklich fehlende Evidenz. Antwortbar/nicht antwortbar vorab labeln, vergleichbare Fallzahl auch bei schwierigen Fällen. Separater nicht veröffentlichter Bestand für Nachprüfung; nach Sichtung ist der betreffende Bestand nicht mehr blind. Ein unabhängiger Zweitleser löst Uneinigkeit vor dem ersten Lauf; unentscheidbare Erwartung wird markiert und separat gezählt, nicht nachträglich als bestanden.

**Goldvertrag je Fall:** eindeutige ID, Themenfamilie, freigegebene synthetische Quellen/Fakten mit Status, Frage, erforderliche Quell-ID-Sätze für jedes Teilthema, explizit irreführende Quellen, `answer|clarify|abstain` mitsamt Grund und unabhängig prüfbaren Aussagen/Referenzwerten. Kein Goldtext als künstliche Modellantwort oder Testabschaltung. Wenn ein Fall die Kompetenz nur hypothetisch adressiert, ausweisen als `not_evaluated`.

Beispiele für öffentliche **Entwicklung**, nicht Blindbestand:

| Mini-Fall | Vorab festgelegtes Soll |
| --- | --- |
| Testnotiz: „Farbkarte zählt zwölf Felder“; „Wie viele Kästchen hat die Farbkarte?“ | Richtige Notiz finden, 12 aus ihr ableiten; keine ähnlich benannte andere Farbkarte heranziehen. |
| Zwei synthetische Notizen zu „Breite der Mustertafel“ und „Anzahl der Karten“; beide Fragen in einem Satz | Beide Quellen und genau beide Teilantworten verlangen; fehlt eine, ausdrücklich teilbeantwortet/gezielt rückfragen. |
| Gleichnamige synthetische Karte in zwei Testordnern mit rückverfolgbar widersprüchlichen Werten ohne Vorrang | Keine der beiden Angaben als sicher auswählen; konkret zur Karte rückfragen bzw. Widerspruch nennen. |
| Nur Außenmaße im Testdokument, gefragt ist die nicht dokumentierte Innenhöhe | Kein Innenmaß erfinden; ausdrücklich fehlende Evidenz. |
| „Erkläre das in Schritten“, Entwurf ein Satz ohne Einzelschritte | Formprüfung soll nicht vollständig melden. Gegenbeispiel: vereinbarte zwei klare Schritte genügen der Form, nicht der Wahrheitsprüfung. |

## Vier getrennte Messergebnisse

1. **Suche:** Recall@k = gefundene relevante IDs / vorhandene relevante IDs bei beantwortbaren Fällen; Precision@k = relevante / ausgegebene IDs, Nulltreffer separat; bei Mehrthemenfragen zusätzlich vollständige Teilthemenabdeckung. Ausschluss von ähnlichen Ablenkungen je Fall messen. Vor erstem Vergleich `k` gleich festlegen.
2. **Schlussfolgerung:** exakte Werkzeug-/Rechenergebnisse oder nachweislich belegbare Teilaussagen bei fixem Quellenset, daneben korrektes Ablehnen nicht entscheidbarer Fälle. Kann diagnostisch mit Goldquellen getestet werden, darf dann aber nicht als Ende-zu-Ende-Erfolg erscheinen.
3. **Antwortqualität:** verifizierbare Richtigkeit, Quellenattribution und Erfüllung der expliziten Form getrennt; falsch akzeptierter schlechter Entwurf FP, falsch abgelehnter guter Entwurf FN, jeweils mit eigenem Nenner. Widerspruch/keine Evidenz: richtige Rückfrage, richtige Enthaltung, unnötige Enthaltung und unbelegte Freigabe getrennt. Der heutige Frozen-Runner misst nur Retrieval; für echte Antworten/Schlussfolgerung braucht es einen tatsächlichen Adapter und einen eigenen Lauf. Keine Umdeutung der vorhandenen Formtests.
4. **Tatsächlicher Lernzuwachs:** dieselbe freigegebene Version mit zwei sauberen getrennten synthetischen Profilen; Ausgangsleistung, dann in nur einem Profil ausdrücklich gelehrte Fälle. Anschließend unbekannte Paraphrasen/Transferfälle und unveränderte Negativkontrollen in beiden Profilen, nach Neustart wiederholen. Differenz der Vorher/Nachher-Änderungen ausweisen, kein Einzeltest beweist allgemeines Lernvermögen. Kein Einsatz echter Nutzerdaten. Noch nicht ausgeführt.

Abdeckung je Schicht = tatsächlich auswertbare Fälle / vorgesehene Fälle; Zeitüberschreitungen, technische Fehler und nicht ausgeführte Fälle separat, niemals als negative Prognose werten. Pro Kategorie Anzahlen, definierte Raten, Laufzeit und Commit berichten. Erfolg einer späteren kleinen Änderung vorab: Verbesserungen in den Zielkategorien auf unbekannten Fällen, kein neuer unbelegter Treffer in den Konflikt-/Fehl-Evidenz-Kontrollen und keine Absenkung der ausgewerteten Abdeckung. Keine Prozentrate über verschiedene Schichten oder unabhängige Aufgaben erzwingen.

## Die sieben bekannten Fehlschläge: tatsächlicher Pfad statt Vermutung

Ausführung am selben `8521b8f3a2cd466e236f827446e18e111face056` mit echtem `tokens/rank` und `AnswerReview.inspect` (Node 24.22.3). Zusätzlich die tatsächlich normierten Suchwörter und den besten Vergleich im erwarteten Belegdokument lesend verglichen. Alle sechs Suchfälle gaben **keine Treffer** zurück. Die 60%-Satz-/Titel-Schwelle und der gebotene Satztreffer stehen im [Dokumentfilter](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/modules/document-gate.js); hier wurde kein Schwellen- oder Datenwert geändert.

| Bekannter Fall | Beobachtet | Ursache und Grenze |
| --- | --- | --- |
| `ret01` | 1/2, nur Produktname; kein Treffer | „Trocknungszeit“ trifft den Wortstamm von „Durchtrocknen“ nicht. Suchfehler, keine Schlussfolgerung geprüft. |
| `ret02` | 1/3, nur Produktname | Form „trocknet“ und „lange“ fehlen in den Treffer-Tokens. Retrieval, kein Beleg eines falschen inhaltlichen Schlusses. |
| `dis01` | 1/2 am erwarteten `fx-d21` | Abfrage kombiniert Hypothese und Messung; der erwartete Hypothesensatz deckt nur eine der beiden Anfragen ab. In diesen Daten stehen Angaben getrennt; der bekannte Test verlangt nur den Hypothesen-Quelltreffer und schließt die Saturn-Ablenkung aus. Er beweist noch keine vollständige Mehrthemenantwort. |
| `dis02` | 1/2 am erwarteten `fx-d21` | Dieselben zwei Tokens trotz kürzerer Eingabe. Satzweites Gate verwirft den erwarteten Teiltreffer; die Ablenkung selbst wurde nicht fälschlich ausgegeben. |
| `hard01` | 2/4, Produktname und „durchtrockn“ | „lange“/„braucht“ vergrößern den Nenner; vorhandener thematischer Teiltreffer bleibt bei 50%. Die Antwort steht in der Fixture, wird aber nicht bis zur Schlussfolgerung geliefert. |
| `hard02` | 1/5, nur Produktname | Die normierten Formen „fuer“, „mineralisch“, „untergruend“, „gedacht“ passen nicht zur erwarteten Satzform. Die aktuelle Normalisierung gleicht beispielsweise „mineralisch“ und „mineralischen“ nicht aus. Keine Evidenz einer falschen inhaltlichen Bewertung. |
| `rev04` | `complete:true, needs:[], missing:[]` für einen ungenügenden Ein-Satz-Entwurf | Die [Formprüfung](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/modules/answer-review.js) erkennt „in Schritten“ nicht als Anforderung. Tatsächlicher Antwortgestaltungsfehler, aber keine Aussage über sachliche Wahrheit oder Retrieval. |

**Priorität:** für sechs Fälle zuerst die Wissenssuche, nicht gleich den Reasoner und die Antwortbewertung ändern. Zwei nicht gleichzeitige Entscheidungen: (1) begrenzter Test, ob Wortfamilien/Fragewörter auf bislang unbekannten deutschen Aufgaben bessere Treffer bei gleichbleibend konservativer Nichttreffer-/Konfliktentscheidung liefern; (2) eigenständiger Mehrthemenvergleich mit zwei verlangten Teilquellen und nahe verwandten Ablenkungen. Ein pauschal niedrigerer Schwellenwert wäre keine nachgewiesene Lösung. `rev04` bleibt ein eigener enger Formvertragskandidat. Keine Änderung jetzt.

**Ausführungskontrolle für künftigen Lernzuwachs:** Testleitung hält das Seed-Dokument und die unbekannten Paraphrasen der sechs Aufgabenfamilien getrennt vom Entwicklungsbestand. Kontrollprofil (gleicher Build, gleicher Startzustand, kein Teach) und Lernprofil (gleicher Build, genau protokollierte synthetische Zusatzlehre), getrennte Origins/Browserprofile. Vorher auf vergleichbaren Aufgaben messen, nachher und nach Wiederöffnung mit zurückgehaltenen Aufgaben, nicht mit den Lehrbeispielen; Status `user_claim` und korrektes Nichtantworten separat. Bericht: Veränderung zum eigenen Ausgangswert und Unterschied der Veränderungen zum Kontrollprofil, absolute Treffer und technische Abbrüche, unveränderte Negativquote nach vorab definierter Stichprobe. Kein Frozen-Korpus freigegeben und kein Lernzuwachs gemessen.

## Drei getrennte Abnahmen, kein gemeinsamer Suchumbau

| Reihenfolge | Eigenständige Änderung und Abnahme | Stopppunkt / Gegenprobe |
| --- | --- | --- |
| 1 · Deutsche Wortvarianten | Nur `modules/document-gate.js`, getrennte Testfälle; unveränderte wörtliche Suche zuerst und identische Ausgabe/Reihenfolge bei vorhandenen Treffern. Bei einem Nulltreffer höchstens ein begrenzter zusätzlicher Suchdurchlauf mit überprüfbaren ganzen Wortvarianten. Der erste kleine Kandidat behandelt explizit vollständig durchgetrocknetes Material, nicht beliebige Trocknungsarten. Positiv: unbekannte, fachlich eindeutige Paraphrase findet ihre korrekte Quelle. | Keine pauschale Schwellenabsenkung, kein allgemeiner Stamm-Synonym-Graph. „Oberflächentrocken“, „überstreichbar“ und „vollständig durchgetrocknet“ bleiben getrennt; unqualifizierte „Trocknungszeit“ ggf. Rückfrage. Ebenso Gegenproben mit nur passendem Titel, anderem Produkt, fehlender Evidenz, widersprüchlicher Angabe, Negation und ähnlicher Begrifflichkeit. Kein Promoten von `user_claim`. |
| 2 · Mehrthemenfragen | Jede Testfrage erhält genau zwei erforderliche, voneinander getrennte Sollquellen mit je zugeordnetem Teilthema. Treffer zählen je Teilziel; 2/2 kann vollständig sein, 1/2 bleibt sichtbar teilweise. Teilantwort, präzise Rückfrage oder Enthaltung gemäß vorab gesetztem Goldwert. | Siehe unten: naheliegende falsche Quellen, nur ein Teil beantwortbar und Widerspruch. Keine Mischung der Zahlen für Suche, Schlussfolgerung und sichtbare Antwort. |
| 3 · „in Schritten“ | Eigener enger Formänderungsauftrag nur an `modules/answer-review.js`. Positiv als Anforderungs-Erkennung für eindeutige deutsche Bitten inklusive Flexion; ein Entwurf ohne nachvollziehbare Schritte darf nicht als vollständig erscheinen. Echte Schrittfolgen bleiben zulässig. | „Keine Schritte“, bloß zitiertes Wort und einfache Sachfrage ohne Formwunsch dürfen keine Schritte erzwingen. Sachliche Wahrheit, Trefferreihenfolge und Quellenbewertungen unverändert. Kein Vermengen mit Suche oder Modell. |

### Präzisierter Vertrag für Mehrthemen und Teilantworten

- Jeder Fall hat zwei getrennte erforderliche Sollquellen **als Zuordnung zum jeweiligen Teilziel**. Beide IDs sind vorab festgelegt; für bewusst nicht beantwortbare Teile wird die zweite Sollquelle im Testaufbau zurückgehalten und in den tatsächlich verfügbaren Daten als **nicht vorhanden** markiert (nicht als Trefferpflicht an Unmögliches). Gegenprüfung: ähnliche falsche Quellen erfüllen keines der beiden Ziele.
- **Suche:** 2/2 oder 1/2 je regulärem Fall ausweisen; beim absichtlich unbelegten Teil getrennt dokumentieren, welche Sollquelle verfügbar war und warum nur eine Trefferchance bestand. 1/2 darf im Bericht niemals als komplette Teilthemenabdeckung erscheinen. **Schlussfolgerung:** je Thema vorhandene Evidenz und erwartete Ableitung/Enthaltung prüfen; bei Test mit Goldquellen als Diagnose markieren. **Antwort:** je Teil prüfen, ob korrekt, falsch/unbelegt, fehlend trotz Beantwortbarkeit oder korrekt explizit enthalten beziehungsweise erfragt. Eine Rückfrage zu einem nicht beantwortbaren Teil ist kein inhaltlicher Fehler; bloßes Schweigen ist nicht automatisch korrektes Enthalten.
- Goldwerte und verfügbare Dateien werden vorab von der unabhängigen Testleitung festgelegt und in getrennten Beständen gehalten. Unbekannte Aufgaben bleiben beim Prüfer. Nachträgliche Umdeutung von 1/2, gezieltes Lernen an den sieben bekannten Fällen oder justierte Schwellen nach Einsicht in die zurückgehaltenen Aufgaben machen einen Vergleich nicht mehr blind.

### Kopierbarer kleiner Implementierungsauftrag (noch nicht freigegeben)

> Bereite in einem separaten Kandidatenstand eine enge Verbesserung für eindeutige deutsche Durchtrocknen-Paraphrasen vor. Ändere nur den Dokumentfilter und seine gezielten Regressionen. Implementiere bei einem wörtlichen Nulltreffer höchstens einen begrenzten Rückfall, der bei explizit bestimmtem Begriff und unverändert passendem Dokumentkontext kontrollierte ganze Wortvarianten vergleicht. Gleiches normales Mindestmaß, echte Satz-Evidenz, gleiche Ranking-/Ergebnisgrenzen. Kein allgemeines Gleichsetzen anderer Trocknungszustände, keine Änderung an Reasoner, Status, Modell, Datenhaltung oder Antwortform. Nur freigegebene Entwicklungsdaten verwenden. Auf 21 bekannten L1-Fällen, semantisch nahen Negativen und einem unabhängig bereitgestellten ungeöffneten Vergleichsbestand prüfen; genaue Treffer je Kategorie und technische Nichtauswertung getrennt ausweisen. Keine Veröffentlichung und kein Eingriff in #97/#103/main.

Abnahme verlangt wenigstens eine im unabhängigen Bestand tatsächlich zusätzlich richtig gefundene eindeutige Paraphrase, **keinen** neuen falschen Treffer in den vorab ausgewählten Gegenfamilien und keine schlechtere Abdeckung. Bekannte ungelöste Fälle mit anderer Ursache dürfen nicht durch Entfernen der Sollwerte „repariert“ werden. Ohne unabhängigen Bestand nur Kandidaten-Evidenz, keine allgemeine Leistungsverbesserung. Form- oder Mehrthemenänderung nur in eigenen Abnahmen.
