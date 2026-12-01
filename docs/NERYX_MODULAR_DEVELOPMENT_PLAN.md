# NERYX / GENESIS X — Modularer Entwicklungsplan

Stand: 2026-12-01

## Erhaltung des bisherigen Entwicklungsstands

PR #97 bleibt Draft. Keine Freigabe und kein Merge ohne ausdrückliche Zustimmung. Referenzstand: 5c01a544a4bf078ed7925de69e3e1c6c22e29bea. Archivbranch: archive/neryx-pr97-20261201. Das Archiv ist eine zusätzliche Git-Referenz, kein unabhängiges externes Backup.

Bestehende Funktionen, Tests, Auditbefunde, Dokumentation und Projektziele bleiben erhalten. Keine Funktion wird allein wegen eines offenen Entwicklungsschritts entfernt. Änderungen an Schnittstellen benötigen nachvollziehbare Kompatibilitäts- und Regressionstests. Keine zusätzlichen kostenpflichtigen Dienste. Keine Abschwächung von Schutzmechanismen.

## Arbeitspakete

| ID | Bereich | Abschlusskriterium |
| --- | --- | --- |
| 01 | Parser-Zuverlässigkeit | Gültige und ungültige Eingaben liefern nachvollziehbare Ergebnisse. |
| 02 | Analysequalität | Unabhängige Positiv- und Negativtests; Grenzen dokumentiert. |
| 03 | Ergebnisverträge | Konsistente Befunde; keine stillschweigend verlorenen Diagnosen. |
| 04 | Datenbeschaffung | Version und Dateiabdeckung nachvollziehbar. |
| 05 | Isolation | Bestehende Schutzmechanismen erhalten; unabhängige Überprüfung. |
| 06 | Berichtssystem | Fehler, erfolgreiche Prüfungen und Abdeckungslücken klar getrennt. |
| 07 | Integration | Regressionstests und Integrationsergebnisse überprüft. |
| 08 | Abschluss | Auditbefunde abgeglichen; offene Risiken dokumentiert; ausdrückliche Freigabe. |

## Reihenfolge und offene Aufgaben

Zunächst Arbeitspaket 06: Berichtssystem. Danach weitere Pakete nach tatsächlichen Abhängigkeiten. Der offene AST-Ergebnisvertrag bleibt in Paket 03 ausdrücklich offen. Alle bisherigen Auditbefunde bleiben offen, sofern ihre Behebung nicht durch geeignete Nachweise belegt ist. Kein Paket wird allein aufgrund eines Plans als abgeschlossen markiert.

## Entwicklungszyklus

1. Aktuellen Stand und betroffene Schnittstellen prüfen.
2. Konkretes Ziel und Abschlusskriterien festlegen.
3. Begrenzte Änderung implementieren.
4. Relevante Tests ausführen und Ergebnisse dokumentieren.
5. Änderungen überprüfen und nachvollziehbar committen.
6. GitHub Actions für den konkreten Commit prüfen; fehlende oder ausstehende Nachweise ausdrücklich kennzeichnen.

Keine erfundenen Testresultate. Ein grüner Lauf ist keine vollständige Sicherheitsfreigabe. Bei blockierten Aufgaben die Einschränkung dokumentieren und andere unabhängige, zulässige Aufgaben bearbeiten.
