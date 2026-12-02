# LEN Labs website

The code of the tabletop counter's website. The firmware is a separate project (`tabletop_counter`), where this
repository is checked out as `web/`; paths such as `main/…`, `docs/…` and `tools/release/…` below are in that project.

`public/` is the whole site, static files only (no build step, no server code):

- `index.html`, `style.css`, `app.js`: the one-page landing page (Thai / English). The order button is "coming soon".
- `img/`: `screen/*.png` are host simulator screenshots (`tools/sim/build.sh tour`, `menu`, `kingdom` with `DND=0`).
  The feature cards (`six`, `damage`, `role`, `dice` `.webp`) are rendered from the 3D model by `tools/cards.sh`
  (headless Chrome): run it again after changing the model or a screen. `hero.webp` (from the pre-order poster) is only
  the fallback for browsers without WebGL.
- `device3d.js`: the counter in 3D with three.js, drag to turn it. Shape from photos of the real unit (about 58 x 18 mm),
  finish like the pre-order poster (red anodised knob and bezel, black back). Its screen cycles through `img/screen/*.png`
  (simulator screenshots). `img/hero.webp` shows instead if the browser has no WebGL.
- `vendor/three/`: three.js 0.187.0 from npm (MIT, `LICENSE` beside it): `three.module.js`, `three.core.js`, and
  `RoomEnvironment.js` from its examples with the import pointed at `./three.module.js`.
- `ota/`: `manifest.json` and the firmware images, written by `tools/release/make_release.py`.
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
3. `python3 tools/release/make_release.py`
4. Deploy `public/`. Keep the old `.bin` files and `manifest.json` in the folder: a deploy replaces the whole site.

## D&D tool

The character builder / D&D Beyond import is not part of `public/` and must not be deployed until it is ready.
