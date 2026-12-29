# BS-Avionics — Web Flasher, Phone OTA Hub & Docs

Static GitHub Pages site for **`https://bs-avionics.github.io`**, providing:

1. **1-Click Browser USB Web Flasher** powered by [ESP Web Tools v10](https://esphome.github.io/esp-web-tools/) (`ESP32-S3`).
2. **Smartphone Web-OTA `.bin` Download Hub** populated automatically from `firmware/releases.json`.
3. **BS Logger Quick-Start, Wiring & Beta-Tester Docs** (German UI matching the BS Logger WebUI).

Pure static HTML, CSS, and Vanilla JS served directly from the `main` branch root — no build step, npm, or bundler required.

## Automatic Firmware Releases

The `firmware/` directory (including `firmware/releases.json`, ESP Web Tools `manifest.json` files, `*_usb_factory.bin`, and `*_ota.bin` images) is **updated automatically by GitHub Actions** in [`BS-Avionics/bs-logger-firmware`](https://github.com/BS-Avionics/bs-logger-firmware) whenever a `v*` release tag is pushed.

Do not hand-edit generated files under `firmware/` unless fixing a release index manually.

## Local Preview

Start any local static HTTP server from the repository root:

```bash
python3 -m http.server 8000
```

Then open:
- **Live / Empty State:** `http://localhost:8000/`
- **Demo Mode (with sample releases):** `http://localhost:8000/?demo=1`
- **Direct Tab Links:** `#flasher`, `#wiring`, `#guide` (e.g. `http://localhost:8000/?demo=1#wiring`)

## `firmware/releases.json` Schema

Multi-product and multi-board expansion is driven directly by `firmware/releases.json`:

```json
{
  "updatedAt": "2026-12-28T18:45:00Z",
  "products": [
    {
      "id": "bs-logger",
      "name": "BS Logger",
      "description": "CRSF & Jeti Dual-GPS Telemetrie- & Flugdaten-Logger",
      "boards": [
        {
          "id": "hw-v1.0",
          "name": "HW v1.0 (ESP32-S3 SuperMini)",
          "chip": "ESP32-S3",
          "description": "45 x 20 mm · 4x JST-GH 1.25 mm",
          "releases": [
            {
              "version": "v0.1.0-beta.1",
              "channel": "beta",
              "date": "2026-12-28T18:45:00Z",
              "gitSha": "a4f9c21",
              "manifest": "firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/manifest.json",
              "otaBin": "firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/bs-logger_hw-v1.0_v0.1.0-beta.1_ota.bin",
              "otaSize": 1071616,
              "otaSha256": "<64-hex-sha256>",
              "factoryBin": "firmware/bs-logger/hw-v1.0/v0.1.0-beta.1/bs-logger_hw-v1.0_v0.1.0-beta.1_usb_factory.bin",
              "factorySize": 1137152,
              "notes": "Release-Hinweise..."
            }
          ]
        }
      ]
    }
  ]
}
```
