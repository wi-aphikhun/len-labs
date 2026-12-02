#!/bin/sh
# Renders the four feature-card pictures of the website from the 3D model (front view, the real screens),
# with headless Chrome, into public/img/<name>.webp. Run from anywhere; needs Google Chrome and Python 3 + Pillow.
set -e
cd "$(dirname "$0")/.."
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
PORT=8093
OUT=$(mktemp -d)
python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER; rm -rf "$OUT"' EXIT
sleep 1
for name in six damage role dice; do
  "$CHROME" --headless=new --disable-gpu-sandbox --use-angle=swiftshader --hide-scrollbars --window-size=900,900 \
    --virtual-time-budget=8000 --screenshot="$OUT/$name.png" \
    "http://127.0.0.1:$PORT/tools/card.html?screen=$name" >/dev/null 2>&1
done
python3 - "$OUT" <<'PY'
import sys
from PIL import Image, ImageChops
src = sys.argv[1]
for name in ['six', 'damage', 'role', 'dice']:
    im = Image.open(f'{src}/{name}.png').convert('RGB')
    box = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).convert('L').point(lambda v: 255 if v > 8 else 0).getbbox()
    side = max(box[2] - box[0], box[3] - box[1]) + 16
    cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
    im = im.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)).resize((440, 440), Image.LANCZOS)
    im.save(f'public/img/{name}.webp', quality=90)
    print(name, box)
PY
