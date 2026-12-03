# LEN Labs website

The code of the tabletop counter's website. The firmware is a separate project, `tabletop_counter`: keep the two
folders side by side (`esp-projects/len-labs` and `esp-projects/tabletop_counter`), because the scripts look for each
other there. Paths such as `main/…`, `docs/…` and `tools/release/…` below are in the firmware project.

`public/` is the whole site, static files only (no build step, no server code):

- `index.html`, `style.css`, `app.js`: the one-page product site (Thai by default, with an English switch: English text is in `data-en`, give every new text one). The order button is "coming soon".
- `dial.js`: the scroll section, where scrolling turns the knob of the 3D model and changes player one's life.
- `img/screen/*.png`: the device screens at 1080 x 1080, drawn by `tools/hires_screens.py` after host simulator
  screenshots (needs the firmware project beside this folder, and Python 3 + Pillow). Run it again after a screen changes.
- `img/hero.webp` (from the pre-order poster): shown only by browsers without WebGL.
- `vendor/Nunito.ttf` (headings) and `vendor/Montserrat-Medium.ttf` (the device's font, used by `dial.js`): both under the
  SIL Open Font License, see the `*-LICENSE.txt` files beside them.
- `vendor/Mitr-SemiBold.ttf` (Thai headings) and `vendor/Anuphan.ttf` (Thai text): also SIL Open Font License.
- `img/six.webp`, `damage.webp`, `role.webp`, `dice.webp` and `tools/cards.sh`: the earlier page's feature cards, not used now.
- `device3d.js`: the counter in 3D with three.js, drag to turn it. Shape from photos of the real unit (about 58 x 18 mm),
  finish like the pre-order poster (red anodised knob and bezel, black back). Its screen cycles through five of the
  `img/screen/*.png`.
- `vendor/three/`: three.js 0.187.0 from npm (MIT, `LICENSE` beside it): `three.module.js`, `three.core.js`, and
  `RoomEnvironment.js` from its examples with the import pointed at `./three.module.js`.
- `ota/`: `manifest.json` and the firmware images, written by the firmware's `tools/release/make_release.py`.
- `_headers`: security headers (read by Cloudflare).

Preview on this computer:

```sh
python3 -m http.server 8080 --directory public
```

## Hosting (recommended, not set up yet)

Cloudflare with a domain of our own, serving `public/` as static assets: HTTPS certificates are automatic and there is
no server to patch.

Before the first deploy:

1. Buy the domain and set `OTA_MANIFEST_URL` in `main/services/ota_config.h` to `https://<domain>/ota/manifest.json`.
   The address is built into every unit sold, so use our own domain, never a `*.pages.dev` / `*.workers.dev` one, and keep
   the domain renewed.
2. Turn on two-factor authentication for the Cloudflare account, the registrar and the e-mail behind them.
3. Sign the firmware (see `docs/ota.md`, "Safety"): without it, whoever gets into the hosting account can install
   anything on customers' boards.

## Release

1. Raise `PROJECT_VER` in the top `CMakeLists.txt`.
2. `idf.py build`
3. `python3 tools/release/make_release.py` (steps 2 and 3 run in the firmware folder)
4. Deploy `public/` of this project. Keep the old `.bin` files and `manifest.json` in the folder: a deploy replaces the whole site.

## D&D tool

The character builder / D&D Beyond import is not part of `public/` and must not be deployed until it is ready.
