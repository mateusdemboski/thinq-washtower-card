# ThinQ WashTower Card

[![HACS custom](https://img.shields.io/badge/HACS-custom-41BDF5.svg)](https://www.hacs.xyz/)
[![CI](https://github.com/mateusdemboski/thinq-washtower-card/actions/workflows/ci.yml/badge.svg)](https://github.com/mateusdemboski/thinq-washtower-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/mateusdemboski/thinq-washtower-card)](https://github.com/mateusdemboski/thinq-washtower-card/releases)

A Home Assistant dashboard card for stacked LG ThinQ washers and dryers. The tower is drawn live:
water moves while it washes, the drum glows while it dries, and a ring around each door shows how
far the cycle is.

![The card while washing and drying, in the dark and light appearances](docs/images/card.png)

## Features

- Time left, end time, current step and progress for each machine
- A different animation for washing, rinsing, spinning, drying and cooling down
- Errors in words, scheduled end time, remote start and connection status
- Visual editor: pick two devices, and the card finds their entities even if you renamed them
- Dark appearance, or colors from your Home Assistant theme
- English and Brazilian Portuguese
- Respects the reduced motion setting and works with the keyboard

The card is read-only. Selecting a machine opens its details in Home Assistant.

## Requirements

- Home Assistant 2026.6 or newer
- The official [LG ThinQ](https://www.home-assistant.io/integrations/lg_thinq/) integration, with
  the washer and the dryer as two devices

Developed for the WK14BS6A. Other models that the integration splits into a washer and a dryer
should work too. If yours doesn't, please
[open an issue](https://github.com/mateusdemboski/thinq-washtower-card/issues).

## Installation

### HACS

[![Open this repository in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=mateusdemboski&repository=thinq-washtower-card&category=plugin)

Or add it by hand:

1. In HACS, open the menu in the top right corner and select **Custom repositories**.
2. Add `https://github.com/mateusdemboski/thinq-washtower-card` with the type **Dashboard**.
3. Find **ThinQ WashTower Card**, select **Download**, and reload the browser.

### Manual

1. Download `thinq-washtower-card.js` from the
   [latest release](https://github.com/mateusdemboski/thinq-washtower-card/releases/latest) to
   `/config/www/`.
2. Add `/local/thinq-washtower-card.js` as a **JavaScript module** under **Settings > Dashboards >
   Resources**.

## Configuration

Edit a dashboard, add the **ThinQ WashTower Card** and choose your washer and dryer. If the
integration identifies them as a WashTower, they are already filled in.

| Option            | Type   | Default | Description                                        |
| ----------------- | ------ | ------- | -------------------------------------------------- |
| `washer`          | string |         | Device ID of the washer                            |
| `dryer`           | string |         | Device ID of the dryer                             |
| `appearance`      | string | `dark`  | `dark`, or `theme` to use the colors of your theme |
| `brand`           | string |         | Text on the top left corner of the tower           |
| `washer_entities` | map    |         | Entity overrides for the washer, see below         |
| `dryer_entities`  | map    |         | Entity overrides for the dryer, see below          |

```yaml
type: custom:thinq-washtower-card
washer: 0123456789abcdef0123456789abcdef
dryer: fedcba9876543210fedcba9876543210
appearance: theme
```

### Entity overrides

Only needed when the card can't find an entity through the device. Overrides work without a device
too, as long as `status` is set and uses the states of the LG ThinQ integration.

```yaml
type: custom:thinq-washtower-card
washer_entities:
  status: sensor.washer_current_status
  remaining: sensor.washer_remaining_time
  total: sensor.washer_total_time
  delayed_end: sensor.washer_delayed_end
  remote_start: binary_sensor.washer_remote_start
  notification: event.washer_notification
  error: event.washer_error
dryer_entities:
  status: sensor.dryer_current_status
  remaining: sensor.dryer_remaining_time
```

`remaining` and `delayed_end` must be timestamps, and `total` a number of minutes.

## Troubleshooting

- **Offline:** Home Assistant has no data from the machine. Check that it is online in the ThinQ
  app, then reload the LG ThinQ integration.
- **Not set up:** no device is selected, or the device has no status sensor.
- **No progress ring:** the machine isn't reporting the total time of the cycle.
- **The old version still shows after an update:** clear the browser cache, or reset the frontend
  cache in the companion app.

## Contributing

Translations, bug reports and support for other models are welcome. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## Disclaimer

This is an independent community project. It is not affiliated with or endorsed by LG Electronics.
LG, ThinQ and WashTower are trademarks of their owner.

## License

[MIT](LICENSE)
