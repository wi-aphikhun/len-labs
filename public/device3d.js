// The counter in 3D with three.js (vendor/three, r187): drag to turn it.
// Shape from photos of the real unit, finish from the pre-order poster: anodised red knob ring with slanted flutes
// and a red front bezel, a black back body with the USB-C port, a hole and a button near the bottom.
// Units are millimetres. The model is built round the Y axis (screen facing +Y) and turned to face the camera.
import * as THREE from './vendor/three/three.module.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const SCREENS = ['table', 'six', 'damage', 'role', 'dice'];
const R = 29;                  // outside radius (about 58 mm across)
// Proportions from side photos of the real unit: about 21 mm thick (0.36 of the width), the knob ring about 60 % of that.
const BACK = -10.5, FRONT = 10.5;
const SEAM = BACK + 7.4;       // top of the back body
const KNOB_FROM = SEAM + 0.6, KNOB_TO = FRONT - 1.0;
// 30 slanted cuts round the knob ring, each a shallow V; a negative TWIST slants them the other way
const FLUTES = 30, CUT_DEPTH = 0.35, TWIST = -2.0;
const BEZEL_IN = 23.4, SCREEN_R = 21.7;
const POSE = { yaw: -0.8, pitch: 0.1 };

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// radius of the knob ring at angle a and height y: a shallow V cut that winds round as it goes from back to front
// (TWIST cuts over the height, about 45 degrees on a ring this size), running out at both edges.
function knobRadius(a, y) {
  const h = (y - KNOB_FROM) / (KNOB_TO - KNOB_FROM);
  const phase = (a / (2 * Math.PI)) * FLUTES + h * TWIST;
  const f = phase - Math.floor(phase);
  const v = 1 - Math.abs(2 * f - 1);
  const ends = smooth(0, 0.03, h) * (1 - smooth(0.97, 1, h));
  return R - CUT_DEPTH * v * ends;
}

function knobGeometry() {
  const na = 1200, ny = 60;    // 40 points round each cut keeps the V edges sharp, light enough for phones
  const pos = [], nor = [], idx = [];
  const p = (a, y) => { const r = knobRadius(a, y); return [r * Math.sin(a), y, r * Math.cos(a)]; };
  const da = 1e-4, dy = 1e-3;
  for (let j = 0; j <= ny; j++) {
    const y = KNOB_FROM + ((KNOB_TO - KNOB_FROM) * j) / ny;
    for (let i = 0; i <= na; i++) {
      const a = (2 * Math.PI * i) / na;
      const c = p(a, y), pa = p(a + da, y), py = p(a, y + dy);
      const ta = new THREE.Vector3(pa[0] - c[0], pa[1] - c[1], pa[2] - c[2]);
      const ty = new THREE.Vector3(py[0] - c[0], py[1] - c[1], py[2] - c[2]);
      const n = new THREE.Vector3().crossVectors(ta, ty).normalize();   // outward
      pos.push(...c);
      nor.push(n.x, n.y, n.z);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < na; i++) {
      const a = j * (na + 1) + i, b = a + na + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const lathe = (pts, seg = 256) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
  s.lineTo(w / 2, h / 2 - r); s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  s.lineTo(-w / 2 + r, h / 2); s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-w / 2, -h / 2 + r); s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, 1.5 * Math.PI);
  return s;
}

export function buildModel(screenMat) {
  const red = new THREE.MeshPhysicalMaterial({ color: 0xc4121b, metalness: 0.85, roughness: 0.42 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x141417, metalness: 0.5, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x020203, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9a9aa0, metalness: 0.9, roughness: 0.35 });

  const m = new THREE.Group();
  // back body: a metal rim with a fine groove and a rounded edge round a rubber anti-slip pad
  const rubber = new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.95, metalness: 0 });
  m.add(new THREE.Mesh(lathe([[27.15, BACK + 0.4], [27.15, BACK], [27.9, BACK], [28.0, BACK + 0.15], [28.1, BACK],
    [28.55, BACK + 0.3], [28.9, BACK + 0.9], [29, BACK + 1.6], [29, SEAM - 0.1], [28.7, SEAM + 0.15]]), black));
  m.add(new THREE.Mesh(lathe([[0, BACK - 0.25], [26.7, BACK - 0.25], [26.95, BACK - 0.1], [27.05, BACK + 0.4]]), rubber));
  const recess = new THREE.Mesh(new THREE.RingGeometry(26.9, 27.2, 128), dark);
  recess.rotation.x = Math.PI / 2; recess.position.y = BACK + 0.35; m.add(recess);
  // seam between the back body and the knob ring
  m.add(new THREE.Mesh(lathe([[28.7, SEAM + 0.15], [28.2, SEAM + 0.2], [28.2, SEAM + 0.55], [29, KNOB_FROM]]), dark));
  // knob ring with flutes, then the front chamfer and the flat bezel round the glass
  const ring = new THREE.Mesh(knobGeometry(), red);
  ring.name = 'knob';
  m.add(ring);
  m.add(new THREE.Mesh(lathe([[29, KNOB_TO], [28.85, FRONT - 0.55], [28.45, FRONT - 0.15], [27.9, FRONT], [BEZEL_IN + 0.2, FRONT],
    [BEZEL_IN, FRONT - 0.2], [BEZEL_IN, FRONT - 0.45]]), red));
  // black glass, the screen under it
  const g = new THREE.Mesh(new THREE.CircleGeometry(BEZEL_IN + 0.05, 128), glass);
  g.rotation.x = -Math.PI / 2; g.position.y = FRONT - 0.45; m.add(g);
  const sc = new THREE.Mesh(new THREE.CircleGeometry(SCREEN_R, 128), screenMat);
  sc.rotation.x = -Math.PI / 2; sc.position.y = FRONT - 0.42; m.add(sc);

  // ports on the back body; angle 0 is straight down once the model faces the camera
  const at = (mesh, deg, y, out = 0) => {
    const a = (deg * Math.PI) / 180;
    mesh.position.set((R + out) * Math.sin(a), y, (R + out) * Math.cos(a));
    mesh.rotation.y = a;
    m.add(mesh);
  };
  // left to right along the bottom edge (screen facing you): pin hole, USB-C, round hole, button
  const portY = (BACK + 1.6 + SEAM) / 2;
  const disc = (r, depth, mat) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 40), mat);
    d.geometry.rotateX(Math.PI / 2);
    return d;
  };
  const plate = (w, h, r, depth, mat, bevel = false) => new THREE.Mesh(new THREE.ExtrudeGeometry(roundedRect(w, h, r),
    bevel ? { depth, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 3 } : { depth, bevelEnabled: false }), mat);

  at(disc(0.45, 0.4, dark), -28, portY, -0.15);

  const usb = plate(8.9, 3.2, 1.55, 0.5, dark);
  usb.geometry.translate(0, 0, -0.45);
  at(usb, 0, portY);
  const usbRim = plate(9.5, 3.8, 1.85, 0.12, steel);
  usbRim.geometry.translate(0, 0, -0.1);
  at(usbRim, 0, portY);
  at(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.7, 0.3), steel), 0, portY, -0.3);

  at(disc(2.4, 0.3, black), 42, portY, -0.2);     // chamfer round the hole
  at(disc(1.7, 0.4, dark), 42, portY, -0.15);

  const slot = plate(6.8, 4.0, 1.0, 0.2, dark);
  slot.geometry.translate(0, 0, -0.18);
  at(slot, 72, portY);
  const button = plate(6.0, 3.3, 0.8, 0.5, black, true);
  button.geometry.translate(0, 0, -0.5);
  at(button, 72, portY);
  return m;
}

export function addLights(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(-60, 90, 120);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8);
  rim.position.set(120, 40, -40);
  scene.add(rim);
}

// still = { screen, yaw, pitch }: draw one picture and stop (tools/web/cards.sh renders the feature cards with it).
export function mount(host, { base = '', still = null } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    return;   // no WebGL: the still picture stays
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0xffffff, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);
  addLights(renderer, scene);

  const loader = new THREE.TextureLoader();
  const textures = SCREENS.map(n => {
    const t = loader.load(`${base}img/screen/${n}.png`, () => {
      draw();
      if (still && n === still.screen) document.body.dataset.done = '1';
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  });
  const screenMat = new THREE.MeshBasicMaterial({ map: textures[still ? SCREENS.indexOf(still.screen) : 0], toneMapped: false });

  const turn = new THREE.Group();
  const model = buildModel(screenMat);
  model.rotation.x = Math.PI / 2;           // screen (+Y) toward the camera (+Z)
  turn.add(model);
  scene.add(turn);

  const camera = new THREE.PerspectiveCamera(26, 1, 10, 1000);
  camera.position.set(0, 0, 150);

  // orientation as a quaternion, so it turns all the way round in any direction (no gimbal limits)
  const poseAt = (yaw, pitch) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, 'XYZ'));
  turn.quaternion.copy(still ? poseAt(still.yaw, still.pitch) : poseAt(POSE.yaw, POSE.pitch));
  function draw() {
    renderer.render(scene, camera);
  }
  function resize() {
    const w = host.clientWidth, h = still ? host.clientHeight : Math.round(w * 0.95);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = `${w}px`;
    renderer.domElement.style.height = `${h}px`;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  }

  host.appendChild(renderer.domElement);
  host.classList.add('ready');
  new ResizeObserver(resize).observe(host);
  resize();
  if (still) return;

  let shown = 0;
  setInterval(() => {
    if (!visible) return;         // scrolled away: no point drawing
    shown = (shown + 1) % SCREENS.length;
    screenMat.map = textures[shown];
    draw();
  }, 3500);

  // drag to turn, any direction, all the way round: sideways turns about the vertical axis of the view, up/down
  // about the horizontal one. It sways gently by itself until touched, and drifts back to that a few seconds after.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dragging = null, lastTouch = -1e9, swayStart = null, visible = true;
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  function spin(dx, dy) {
    turn.quaternion.premultiply(q.setFromAxisAngle(Y, dx)).premultiply(q.setFromAxisAngle(X, dy)).normalize();
    lastTouch = performance.now();
    draw();
  }
  // Mouse: drag at once. Touch: press and hold first (HOLD_MS), so a finger that only swipes past still scrolls the page.
  host.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    dragging = { x: e.clientX, y: e.clientY };
    host.setPointerCapture(e.pointerId);
    host.classList.add('dragging');
  });
  host.addEventListener('pointermove', e => {
    if (!dragging || e.pointerType === 'touch') return;
    spin((e.clientX - dragging.x) * 0.008, (e.clientY - dragging.y) * 0.008);
    dragging = { x: e.clientX, y: e.clientY };
  });
  const end = () => { dragging = null; host.classList.remove('dragging'); lastTouch = performance.now(); };
  host.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') end(); });
  host.addEventListener('pointercancel', e => { if (e.pointerType !== 'touch') end(); });

  const HOLD_MS = 280, SLOP_PX = 10;
  let hold = null;
  host.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { hold && clearTimeout(hold.timer); hold = null; return; }
    const t0 = e.touches[0];
    hold = { x: t0.clientX, y: t0.clientY, active: false };
    hold.timer = setTimeout(() => {
      hold.active = true;
      dragging = { x: hold.x, y: hold.y };
      host.classList.add('dragging');
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);   // a small tick where phones allow it
    }, HOLD_MS);
  }, { passive: true });
  host.addEventListener('touchmove', e => {
    if (!hold) return;
    const t1 = e.touches[0];
    if (hold.active) {
      e.preventDefault();                       // turning, not scrolling
      spin((t1.clientX - dragging.x) * 0.008, (t1.clientY - dragging.y) * 0.008);
      dragging = { x: t1.clientX, y: t1.clientY };
    } else if (Math.hypot(t1.clientX - hold.x, t1.clientY - hold.y) > SLOP_PX) {
      clearTimeout(hold.timer);                 // a swipe: let the page scroll
      hold = null;
    }
  }, { passive: false });
  const touchEnd = () => { if (hold) { clearTimeout(hold.timer); if (hold.active) end(); hold = null; } };
  host.addEventListener('touchend', touchEnd);
  host.addEventListener('touchcancel', touchEnd);
  host.addEventListener('contextmenu', e => e.preventDefault());   // no long-press menu
  host.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
    if (!step) return;
    e.preventDefault();
    spin(step[0], step[1]);
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(host);

  function tick(now) {
    requestAnimationFrame(tick);
    if (reduced || !visible || dragging || now - lastTouch < 5000) { swayStart = null; return; }
    if (!swayStart) swayStart = { t: now, from: turn.quaternion.clone() };
    const s = (now - swayStart.t) / 1000;
    const target = poseAt(POSE.yaw + 0.38 * Math.sin(s * 0.55), POSE.pitch + 0.08 * Math.sin(s * 0.4));
    turn.quaternion.slerpQuaternions(swayStart.from, target, smooth(0, 2.5, s));   // ease back into the sway
    draw();
  }
  requestAnimationFrame(tick);
}

const host = document.getElementById('device3d');
if (host) mount(host);
