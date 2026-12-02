// The scroll section: the same 3D counter, seen a little from the side. Scrolling turns the knob ring and
// changes player one's life on its screen.
import * as THREE from './vendor/three/three.module.js';
import { buildModel, addLights } from './device3d.js';

const START = 40, STEPS = 19, DEG_PER_STEP = 5;
const SIZE = 1080, S = SIZE / 360;          // the screen is drawn at three times the device's 360 px
const rad = d => (d * Math.PI) / 180;

function mountDial(host, pin) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;   // no WebGL: the still picture stays
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  addLights(renderer, scene);
  const camera = new THREE.PerspectiveCamera(26, 1, 10, 1000);
  camera.position.set(0, 0, 158);

  const screen = document.createElement('canvas');
  screen.width = screen.height = SIZE;
  const g = screen.getContext('2d');
  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const model = buildModel(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  model.rotation.x = Math.PI / 2;
  const tilted = new THREE.Group();
  tilted.add(model);
  // order YXZ: leant back first, then turned about the upright axis, so player one's row stays level
  tilted.rotation.set(0.32, -0.42, 0, 'YXZ');
  scene.add(tilted);
  const knob = model.getObjectByName('knob');

  const table = new Image();
  let shown = null;

  // the simulator screenshot, with player one's number and ring drawn again over it
  function paint(life) {
    g.drawImage(table, 0, 0, SIZE, SIZE);
    g.fillStyle = g.strokeStyle = '#101010';
    g.fillRect(130 * S, 244 * S, 100 * S, 80 * S);
    const arc = (to, colour) => {
      g.beginPath();
      g.arc(180 * S, 180 * S, 166 * S, rad(128), rad(to), true);
      g.strokeStyle = colour;
      g.stroke();
    };
    g.lineCap = 'round';
    g.lineWidth = 15 * S;
    arc(51, '#101010');
    g.lineWidth = 12 * S;
    arc(52, '#2a2a31');
    arc(128 - 76 * (life / START), '#ff9800');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ff9800';
    g.font = `${16 * S}px Montserrat, -apple-system, sans-serif`;
    g.fillText('P1', 180 * S, 259 * S);
    g.fillStyle = '#ffffff';
    g.font = `${48 * S}px Montserrat, -apple-system, sans-serif`;
    g.fillText(String(life), 180 * S, 300 * S);
    texture.needsUpdate = true;
  }

  function draw() {
    if (!table.complete || !table.naturalWidth) return;
    const done = Number(pin.dataset.progress) || 0;
    const life = START - Math.round(done * STEPS);
    if (life !== shown) paint(shown = life);
    knob.rotation.y = rad(done * STEPS * DEG_PER_STEP);   // anticlockwise from the front: counting down
    renderer.render(scene, camera);
  }

  function resize() {
    const w = host.clientWidth;
    if (!w) return;
    renderer.setSize(w, w, false);
    draw();
  }

  table.onload = () => {
    host.appendChild(renderer.domElement);
    host.classList.add('ready');
    new ResizeObserver(resize).observe(host);
    resize();
    pin.addEventListener('progress', draw);
  };
  // the device's own font; if it cannot load, the system font is used
  const font = new FontFace('Montserrat', 'url(vendor/Montserrat-Medium.ttf)');
  font.load().then(f => document.fonts.add(f)).catch(() => {}).finally(() => { table.src = 'img/screen/table.png'; });
}

const host = document.getElementById('dial');
if (host) mountDial(host, document.getElementById('pin'));
