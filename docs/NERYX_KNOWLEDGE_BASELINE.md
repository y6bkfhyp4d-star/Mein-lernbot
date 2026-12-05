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
