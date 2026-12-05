# Manueller iPhone-Test · lokales Gedächtnis und Sicherung

**Nicht auf deiner normalen NERYX-Adresse ausführen.** Warte auf eine autorisierte, isolierte Testadresse mit sichtbarem Commit. Ein weiterer Tab oder ein anderer URL-Pfad reicht nicht als Isolation derselben Origin. Nur synthetische Daten, keine echten Sicherungen, keine Safari-Daten löschen und keine App mit echten Daten entfernen. Bisher nicht auf einem iPhone ausgeführt.

## 1. Safari und Homescreen-App getrennt starten

1. Testadresse in Safari öffnen. Commit, iOS-Version, „Safari“, Datum und Netzstatus notieren. Wenn dort schon persönliche Daten erscheinen, sofort abbrechen.
2. In den Chat eingeben:
   - `Merke dir: NERYX-Testnotiz-S – blaue Testkarte`
   - `Lerne: NERYX-Testtafel-S: Kennfarbe – Türkis`
   - `Erinnerungen`
   - `Fakt anzeigen: NERYX-Testtafel-S: Kennfarbe`
   - `Evidenz: NERYX-Testtafel-S: Kennfarbe`
3. Erwartet: Notiz und türkiser Fakt zu genau diesem Namen; wo die Evidenzanzeige den Fakt liefert, als Nutzerangabe (`user_claim`), nicht als extern verifiziert. Falls der Evidenztreffer fehlt, als Befund festhalten, nicht nachträglich als bestanden werten.
4. Safari schließen, erneut **dieselbe Testadresse** öffnen und die drei Leseabfragen wiederholen. Danach die schon eingerichtete Testseite einmal im Flugmodus neu öffnen und den Treffer erneut prüfen; kein Qwen/Recherche starten.
5. Über die Teilen-Funktion die Testseite „Zum Home-Bildschirm“ hinzufügen und dort öffnen. Dieselben Schritte mit Suffix `P`. Zuerst notieren, welche Einträge sichtbar sind; gemeinsame oder getrennte Speicherung nicht voraussetzen. Ergebnis getrennt von Safari erfassen; falls Ergebnisse sich vermischen, die Wiederherstellungsrunde auf einer zweiten isolierten Test-Origin durchführen.

## 2. Sicherung und Wiederherstellung im Testprofil

1. `Sicherung erstellen` eingeben, die ausgegebene ID notieren.
2. `Merke dir: NERYX-Testnotiz-NachSnapshot` eingeben; sichtbar prüfen.
3. `Sicherung wiederherstellen: HIER-DIE-ID` eingeben. Erwartet: Hinweis auf Sicherung des vorherigen Stands, die ursprünglichen Testeinträge sind da, `NachSnapshot` ist im aktiven Bestand nicht mehr da. App erneut öffnen und Ergebnis bestätigen.
4. `Export` nutzen, nur diese synthetische Datei in „Dateien“ speichern. Im anderen **isolierten Testkontext** den Dateipicker der App verwenden. Datei als JSON importieren; erwartetes Zusammenführen, nicht Überschreiben des kompletten Bestands. Für einen Konflikt vorher dieselbe Kennfarbe als „Violett“ lernen: Die importierte abweichende Angabe darf den vorhandenen Wert nicht still als neue verifizierte Wahrheit ersetzen. Beide Kontexte getrennt beobachten.
5. Vor Dateiauswahl abbrechen und anschließend Einträge erneut prüfen. Eine vorbereitete synthetische Datei `ungueltiger-test.json` mit Inhalt `{` importieren: ungültiges JSON, unveränderter Bestand nach Neustart. Eine nicht existierende Sicherungs-ID abfragen: „Sicherung nicht gefunden“, Bestand unverändert. Kein Browser-Rohspeicher und keine echte Datei manipulieren.

## 3. Abbruchgrenze ehrlich dokumentieren

iOS-App vor Auslösen der Wiederherstellung bzw. vor Auswahl der Importdatei verlassen: **nur** Abbruch vor dem Schreibvorgang. Ein echtes Unterbrechen **während** `localStorage`-Schreibens oder ein Quota-Fehler ist per manuellem Timing nicht zuverlässig reproduzierbar. Dafür später in einer getrennten Testumgebung eine synthetische Vorzustands-/Schreibfehlerprobe vorbereiten und nach Neuöffnung wiederfinden, einschließlich Prüfen der bestehenden Sicherung. Bis dahin keine Crash-Atomizität behaupten.

[Quellcode](https://github.com/y6bkfhyp4d-star/Mein-lernbot/blob/8521b8f3a2cd466e236f827446e18e111face056/app.js#L86-L97): Kernzustand und Sicherungen liegen lokal; Import ist Zusammenführung, Snapshot-Restore ersetzt Kernzustand nach separater Vorsicherung. `Lerne` schreibt Fakten und Dokument getrennt. Export aus dem Kern und Sicherungen sind nicht als Vollbackup aller getrennten Lernmodule belegt. Keine gemeinsame Safari/PWA-Datenhaltung, Synchronisation oder dauerhaften Erhalt nach Neuinstallation voraussetzen.

**Kurzprotokoll:** Commit · iOS · Modus (Safari/PWA) · Schritt · erwartet · tatsächlich · bestanden / fehlgeschlagen / nicht getestet. Nur synthetische Texte, keine personenbezogenen Daten oder vollständigen Export hochladen.
