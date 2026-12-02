# NERYX R-17: Inaktiver Workflow-Entwurf und lokaler OCI-Nachweis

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
          "name": "DISABLED UNTIL INDEPENDENT AUTHORITY AND REAL OCI IMPORT",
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
3. Derselbe verifizierte, unveränderliche Bytebestand geht an den bestätigten Importer. Der tatsächliche Daemon muss die erwartete volle Config-/Image-ID melden. Keine Tags, kein erneutes Öffnen eines unkontrollierten Pfads, kein Pull-Fallback. Auf dem lokalen Rechner war kein Container-Importer verfügbar; dieser End-to-End-Schritt ist offen.
4. Unmittelbar vor Dispatch aktuelle, unabhängige Zustimmung für genau Run-ID, erstes Attempt und Digests prüfen und einmalig verbrauchen. Bei Unklarheit kein Start, auch kein blinder Retry. Abnahme und Rollback aus dem Auditregister gelten weiter.

[OCI Image Layout](https://github.com/opencontainers/image-spec/blob/main/image-layout.md) · [OCI Descriptors](https://github.com/opencontainers/image-spec/blob/main/descriptor.md)
