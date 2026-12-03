# NERYX R-17: Inaktiver Workflow-Entwurf und Archivnachweis

**Nur zur Prüfung. Nicht in `.github/workflows` ablegen.** Kein Trigger, leere Berechtigungen, beide Jobs deaktiviert. Kein Signer wurde bereitgestellt; keine Attestierung veröffentlicht und kein Container durch diesen Entwurf gestartet.

```json
{
  "name": "NERYX R-17 OFFLINE REVIEW DRAFT DO NOT INSTALL",
  "on": {},
  "permissions": {},
  "jobs": {
    "producer": {
      "if": "${{ false }}",
      "runs-on": "ubuntu-24.04",
      "timeout-minutes": 5,
      "permissions": {},
      "steps": [
        {
          "name": "DISABLED UNTIL PROTECTED SIGNER AND 0-EURO PREFLIGHT",
          "run": "exit 78"
        }
      ]
    },
    "consumer": {
      "if": "${{ false }}",
      "needs": "producer",
      "runs-on": "ubuntu-24.04",
      "timeout-minutes": 5,
      "permissions": {},
      "steps": [
        {
          "name": "DISABLED UNTIL INDEPENDENT AUTHORITY AND APPROVED ARCHIVE PROFILE",
          "run": "exit 78"
        }
      ]
    }
  }
}
```

## Verifizierbarer Offline-Teil

Eine nicht privilegierte Python-3.12-Prüfung verwendete ein deterministisches, harmloses 20.480-Byte-OCI-Archiv im Speicher. Acht lokale Tests waren grün: unabhängige Pins und Negativfälle für fehlende/abweichende Pins, Plattform, Größen, Descriptor-Bytes und Layer-DiffID. Auch eine gleich große geänderte Config mit neuem äußerem Archiv-Pin wurde intern abgelehnt. Kein Extrahieren, kein Einlesen ungeprüfter Pfade, kein Image-Import. Der Probe-Verifier ist absichtlich kein universeller OCI-Parser: höchstens 2 MiB einfacher Tar, höchstens 16 reguläre Mitglieder, 64 KiB JSON pro Dokument, linux/amd64, höchstens acht unkomprimierte Layer. SHA-256 des Testquelltexts: `8fca37f284c6ecc31f9f11a6badcd3340aeb6a06ba9a00d93479e478b80f9257`.

| Identität | SHA-256 ohne Präfix |
| --- | --- |
| Exakte OCI-Archivbytes | `b8ea4d2c42f1fc3ddcb1ebbb01d7e320ac017df7164e0cc10e30ac6870298e39` |
| Rohes Plattformmanifest | `f3faae2da27ea0891b7774b4dbfa087d133036ab92a60b25f39f5b1855dbab76` |
| Rohe Image-Config | `b6789a3141721d03a6cda32e7de1a0291678ccd9b8842fadb813186ced6e8a05` |

Die drei Werte wurden beim Zusammenführen anhand der folgenden Fixture unabhängig reproduziert:

```python
import io, tarfile, hashlib, json
def pack(entries):
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode='w', format=tarfile.USTAR_FORMAT) as tar:
        for name, value in sorted(entries.items()):
            item = tarfile.TarInfo(name)
            item.mode, item.size = 0o400, len(value)
            tar.addfile(item, io.BytesIO(value))
    return buf.getvalue()
def wire(x):
    return json.dumps(x, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()
def digest(x):
    return 'sha256:' + hashlib.sha256(x).hexdigest()
def desc(kind, raw):
    return dict(mediaType=kind, size=len(raw), digest=digest(raw))
layer = pack({'fixture-marker.txt': b'Non-executable NERYX storage fixture\n'})
config = wire(dict(architecture='amd64', os='linux', config={},
                   rootfs=dict(type='layers', diff_ids=[digest(layer)])))
kind = 'application/vnd.oci.image.manifest.v1+json'
manifest = wire(dict(schemaVersion=2, mediaType=kind,
    config=desc('application/vnd.oci.image.config.v1+json', config),
    layers=[desc('application/vnd.oci.image.layer.v1.tar', layer)]))
index = wire(dict(schemaVersion=2, mediaType='application/vnd.oci.image.index.v1+json',
    manifests=[dict(desc(kind, manifest), platform=dict(os='linux', architecture='amd64'))]))
archive = pack({'oci-layout': wire(dict(imageLayoutVersion='1.0.0')), 'index.json': index,
    **{'blobs/sha256/' + digest(x).split(':')[1]: x for x in [layer, config, manifest]}})
print(len(archive), *(digest(value) for value in (archive, manifest, config)))
```

## Spätere Freigabeschritte, weiterhin gesperrt

1. Geschützten Ref und exakten Signer-/Quellcommit bestätigen; unabhängig verwaltete aktuelle Freigabe und kostenfreien Einmalweg nachweisen. Producer und Consumer bleiben getrennte Standardrunner.
2. Erst nach ausdrücklicher Genehmigung Herkunft über die exakten Archivbytes standardattestieren. Consumer prüft die erlaubte Signer-/Quellidentität, exakte Archivbytes sowie Manifest, Config und Layer. Referenzpins müssen vom unabhängigen Kontrollpunkt kommen.
3. Derselbe verifizierte, unveränderliche Bytebestand geht an den bestätigten Importer. Der tatsächliche Daemon muss die erwartete volle Config-/Image-ID melden. Keine Tags, kein erneutes Öffnen eines unkontrollierten Pfads, kein Pull-Fallback. Der geschützte End-to-End-Schritt bleibt offen; die getrennten Kandidatenbelege stehen im Auditregister.
4. Unmittelbar vor Dispatch aktuelle, unabhängige Zustimmung für genau Run-ID, erstes Attempt und Digests prüfen und einmalig verbrauchen. Bei Unklarheit kein Start, auch kein blinder Retry. Abnahme und Rollback aus dem Auditregister gelten weiter.

[OCI Image Layout](https://github.com/opencontainers/image-spec/blob/main/image-layout.md) · [OCI Descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md)

## Beschlussvorlage: Standard-Docker-Archiv für einen späteren Einmalpilot

**Empfehlung:** Docker-kompatibles Archiv als primären Prüfpfad für das vorgesehene Docker-Ziel auswählen, nicht ein reines OCI-Archiv nachträglich umpacken. Erzeuger exportiert einmal mit dem etablierten `docker image save` auf einer festgelegten Engine. Genau diese Archivbytes sind später das Byte-Artefakt der Standardattestierung. Der Consumer verifiziert Herkunft, SHA-256, das eindeutige Single-Image-/Single-Platform-Profil, die Übereinstimmung beider Manifestansichten, Config-Digest und geordnete unkomprimierte Layer-DiffIDs, bevor er dieselben Bytes an `docker image load` übergibt. Kein Importcode ersetzt Docker. Der Start benutzt nur die volle geprüfte Image-ID mit `--pull never` und dem bereits festgelegten Sandboxprofil. Keine stillen Fallbacks.

**Entscheidung noch nicht angefordert:** Review-Freigabe für einen einzigen attestierten Import und Start erst vorlegen, wenn der konkrete Signer-Commit auf dem geschützten Lab-Ref sowie die separat verwaltete frische Autoritätsquelle vorliegen. Nötig bleibt ausschließlich lesender Repository-Zugang plus OIDC- und Attestierungs-Schreibrecht im geschützten Erzeugerjob. Kein Registry-Schreibrecht, keine Erweiterung der Kandidatenrechte, keine öffentlichen Nachweise vor Freigabe. Einmalverbrauch vor Dispatch, bei uneindeutigem Ausgang kein Retry, keine nachträgliche Widerrufsgarantie für einen bereits erfolgten Start. Abrechnung muss vor Ausführung nachweislich 0 € Zusatzkosten ergeben.

**Stopppunkte:** unbekannte Daemon-Version oder Archivvariante; inkonsistente Docker-/OCI-Metadaten, nicht erwartete Zusatzdaten, Größenüberschreitung, fehlende Quellfreigabe, nicht verifizierte Abwesenheit von Image/Tag/Container oder unklarer Startausgang. Nach Ladefehler nur exakt zugeordnetes Image/Tag entfernen, nicht global prunen. Unreferenzierte Daemon-Layer/Buildcache sind mit Image-Inventar allein nicht beweisbar; geschützter Pilot benötigt einen Wegwerf-Runner. Archivprüfung ist kein Sicherheitsbeweis für die Verarbeitung ausgepackter Dateisystem-Layer. Der historische reine OCI-Nachweis bleibt ein separater Offline-Vertrag.

### Zusatz zur Freigabevorlage: Fehlerpfad und Herkunft

Die [Kandidatenprobe von `271d98e`](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47201844840/job/144595355716) prüft Moby-Kompatibilitäts-JSON als begrenzte, hashadressierte, lineare Historie; Plattform, Anzahlen und Widersprüche werden geprüft. Die vollständige Config-ID und geordneten Layer-DiffIDs stammen **nicht** aus den Legacy-Feldern. Gleichwertigkeit mit beliebigen Legacy-Importpfaden ist nicht nachgewiesen; nur der konkret geprüfte Docker-/OCI-Doppelmanifest-Export kommt für einen kontrollierten Pilot in Frage. Das Positiv- und Fehlersignal stammen vom gleichen zulässigen Parserarchiv. Der absichtlich verworfene Importbeleg nach einem abgeschlossenen echten Load belegt das Entfernen bekannter Objekte, nicht Rollback nach einem teilweise fehlgeschlagenen Daemon-Import, nicht unsichtbare Layer und nicht den Stopp eines zeitüberschreitenden Daemons.

Vor einer Freigabe noch erforderlich:

1. Geschützter Erzeuger: exakter Signer-Workflow und SHA am unabhängig geprüften Ref, gepinnte Komponenten, nachgewiesene Ref-/Review-Schutzregeln, getestetes und festgelegtes Daemon-/Exporterprofil. Standardattestierung erst nach ausdrücklicher Freigabe, auf den tatsächlich geladenen Bytebestand und den korrekten Quell-/Buildkontext.
2. Geschützter Consumer: Vertrauensanker und aktuelles Widerrufssignal nicht aus dem PR; frische und einmalig verbrauchte Freigabe für Branch/Run, erstes Attempt, Archiv/Config und erwarteten Startkontext. Ohne nachgewiesene Aktualität oder mit zweideutigem Import keine Freigabe. Kein Start über Tag oder Pull-Fallback.
3. Isolierter Wegwerf-Runner und ordentliche Bereinigung: bestätigte Abwesenheit des bekannten Image-/Containerbestands; bei unklarem Daemon-Ausgang wegwerfen, nicht prunen, wiederverwenden oder automatisch erneut importieren. Ausrüstung und 0-€-Prüfung vor Ausführung.
4. Projektentscheidung: nur einmalige geschützte Producer-Rechte für lesende Inhalte, OIDC und Attestierung. Kein zusätzliches Recht im Kandidatenjob, kein Default-Branch- oder Schutzregel-Change durch Nexus. Noch kein Freigabeersuchen und kein Dispatch.

### Abschlusscheckliste: Was tatsächlich noch fehlt

**Technische Voraussetzungen (noch offen, nicht bloß eine ausstehende Unterschrift):**

- [ ] Geschützte, unabhängig abgeglichene Signer-Identität am exakten Ref/Commit sowie exakte Repository-, Runner-, Exporter- und Buildpolitik. Kandidaten-PR und seine Refs dürfen die Referenzwerte nicht bestimmen.
- [ ] Aktuelle, separat verwaltete Autorität mit Widerruf, nachgewiesenem Schutz gegen veraltete Zustände und atomarem Einmalverbrauch für Run, ersten Versuch, Archivdigest und Startkontext. Bei nicht erreichbarer oder nicht vertrauenswürdiger Quelle geschlossen bleiben.
- [ ] Wegwerf-Runner/Daemon mit nachvollziehbarer Scope-Isolation. Ein terminierter Docker-Client ist kein Daemon-Abbruch. Bei unklarem Import kein Start und kein Retry; der Runner wird verworfen, falls die vorhandenen Zustände nicht eindeutig als bereinigt nachgewiesen sind.
- [ ] Gebundene Standardattestierung und geschützter Consumer überprüfen exakt dieselben Archivbytes, die der Loader erhält; eindeutige Docker-/OCI-Ansicht und geordnete DiffIDs; Prozessstart nur per voller ID ohne Pull-/Tag-Fallback. Builds und Laufkontext separat abnehmen.
- [ ] Von Produktverantwortlichen bestätigtes Kosten- und Berechtigungsprofil. Keine technische Vorbereitungsprobe darf diese Voraussetzung umgehen.

**Bereits beobachtete Kandidatenbelege:** [`271d98e` Docker-Kontrolle](https://github.com/y6bkfhyp4d-star/Mein-lernbot/actions/runs/47201844840/job/144595355716) belegt erfolgreiche Wiederherstellung des sichtbaren Imagebestands nach einem abgeschlossenen Load mit verworfener Bestätigung. Sie belegt keine transaktionale Rückabwicklung oder vollständige Blob-GC. Der [Moby-Loader](https://github.com/moby/moby/blob/v28.0.4/image/tarexport/load.go) registriert Layer und behandelt Images/Tags in nachfolgenden Schritten; ein Fehler zwischen den Phasen kann andere sichtbare Zustände hinterlassen. Beim Abgleich dürfen nur zuvor fehlende und eindeutig zum Lauf gehörende Tags/IDs und Container entfernt werden; keine globale Bereinigung. Legacy-Kompatibilitäts-JSON ist keine Freigabequelle und kein Ersatz für die Bindung der äußeren Archivbytes.

**Freigabe-Stopppunkt:** Erst wenn alle oben genannten Voraussetzungen mit exakt zugeordneten Belegen vorliegen, fehlt ausschließlich die Entscheidung über den einen geschützten Versuch. Das ist heute nicht der Fall. Der mögliche spätere Umfang bleibt: lesende Inhalte, OIDC und Attestierung nur im geschützten Producer, kein Registry-Schreibrecht, keine Rechte für Kandidaten, keine eigenmächtige Ref-/Ruleset-Änderung. Bis dahin keine Aktivierung und keine Veröffentlichung.

### Gemeinsamer Zustandsvertrag R-13/R-17

**Zwei getrennte Nachweise führen: Operationszustand und sichtbarer Ressourcenbestand.** Ein Zustand der Docker-CLI, ein Diagnosecode oder ein leeres Inventar entscheidet den anderen Nachweis nicht.

| Operationszustand | Zulässige Folgerung |
| --- | --- |
| Nicht übergeben | Kein Docker-Auftrag durch diesen Aufruf. Bei unklarer Übergabe stattdessen „unbekannt“. |
| Nachweislich laufend | Kein Erfolg. Nur die bestätigte laufzugehörige Container-ID kann zur Beendigung adressiert werden. |
| Bestätigt erfolgreich abgeschlossen | Erst zusätzlich Identität, erwartetes Ergebnis und erforderliche Bereinigung separat verifizieren. |
| Bestätigt fehlgeschlagen | Kein Start und kein blinder Retry; sichtbar gewordene, eindeutig eigene Ressourcen begrenzt entfernen. |
| Unbekannt (Timeout, fehlende Quittung, widersprüchliche Beobachtung) | Kein Erfolg, kein geschützter Start, keine Wiederholung. Momentane Abwesenheit ist keine Schranke gegen verspätetes Create oder noch laufenden Import. Isolierten Runner/Daemon nicht wiederverwenden, wenn Zustand nicht beweisbar. |

Ressourcenstatus separat: eigener Bestand sichtbar/abwesend, fremd/widersprüchlich oder nicht ermittelbar. Sammle das Ausgangsinventar und binde Job/Lauf/Versuch an eindeutigen Namen/Label und nach Bestätigung an die volle ID im selben Daemon-Kontext. Lösche nur eindeutig eigene Ressourcen, mit eigener Frist und beobachteter Nachkontrolle. Kein Prune, kein pauschales Löschen, keine Ableitung unsichtbarer Layer-Transaktionen aus Taglisten. Zukünftiges Create/Start nur nach bestätigter ID kann verspätetes Starten entschärfen, garantiert aber weder atomaren Import noch Rollback. Die bestehenden Kandidatenmechanismen bleiben bewusst getrennt, weil sie Container bzw. Image-Import unterschiedlich behandeln; gemeinsamer Vertrag vor gemeinsamer Implementierung.

Die Kontrolle mit absichtlichem Quittungsverlust begann **nach** einem erfolgreichen Load. Sie ist kein Referenzfall für unbekannte echte Daemon-Operationen. Keine neue Autorisierung durch dieses Dokument.
