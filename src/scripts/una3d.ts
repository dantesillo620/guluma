// Probador 3D de esmalte (Three.js). Se carga aparte, solo cuando la mesa de esmaltes
// se acerca a la pantalla: el resto de la página no descarga Three.js.
// La geometría del tip sigue la del probador de Nails_Ivonne (contorno + malla).
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type Forma = 'cuadrada' | 'redonda' | 'almendra' | 'bailarina' | 'stiletto';
export type Acabado = 'brillante' | 'mate' | 'perlado' | 'metalico';

export interface Una3D {
  color(c: string): void;
  forma(f: Forma): void;
  acabado(a: Acabado): void;
  destruir(): void;
}

// ——— Geometría (milímetros aproximados de un tip real) ———
const DEDOS = [
  { ancho: 15, angulo: -30, radio: 58 },
  { ancho: 12.5, angulo: -15, radio: 62 },
  { ancho: 13.5, angulo: 0, radio: 64 },
  { ancho: 12.5, angulo: 15, radio: 62 },
  { ancho: 10.5, angulo: 30, radio: 58 },
];
const PERFILES: Record<Forma, { angosta: number; desde: number; punta: number; exponente: number }> = {
  cuadrada: { angosta: 0, desde: 0.5, punta: 0.14, exponente: 5 },
  redonda: { angosta: 0.04, desde: 0.4, punta: 0.5, exponente: 2 },
  almendra: { angosta: 0.12, desde: 0.35, punta: 0.85, exponente: 1.75 },
  bailarina: { angosta: 0.32, desde: 0.3, punta: 0.12, exponente: 5 },
  stiletto: { angosta: 0.1, desde: 0.3, punta: 1.35, exponente: 1.22 },
};
const suave = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const tapa = (t: number, e: number) => (t <= 0 ? 1 : t >= 1 ? 0 : Math.pow(1 - Math.pow(t, e), 1 / e));

function contorno(forma: Forma, ancho: number) {
  const total = ancho * 1.6;
  const p = PERFILES[forma];
  const punta = Math.min(p.punta * ancho, total * 0.7);
  const base = ancho * 0.24;
  const medioAncho = (y: number) => {
    if (y <= 0 || y >= total) return 0;
    return (ancho / 2) * tapa((base - y) / base, 2.4) * (1 - p.angosta * suave(p.desde * total, total - punta * 0.4, y)) * tapa((y - (total - punta)) / punta, p.exponente);
  };
  const altura = (x: number, y: number) => {
    const r = x / (ancho / 2), v = y / total;
    return ancho * 0.17 * (1 - r * r) - 0.07 * total * v * v + ancho * 0.035 * Math.sin(Math.PI * v);
  };
  return { ancho, largo: total, medioAncho, altura };
}

function malla(c: ReturnType<typeof contorno>, columnas = 24, filas = 90) {
  const grosor = c.ancho * 0.035;
  const porCara = (columnas + 1) * (filas + 1);
  const pos: number[] = [];
  const ys: number[] = [];
  for (let j = 0; j <= filas; j++) { const v = j / filas; ys.push(c.largo * (v - (Math.sin(2 * Math.PI * v) / (2 * Math.PI)) * 0.6)); }
  for (const cara of [0, 1]) for (const y of ys) {
    const m = c.medioAncho(y);
    for (let i = 0; i <= columnas; i++) { const x = ((i / columnas) * 2 - 1) * m; pos.push(x, y, c.altura(x, y) - cara * grosor); }
  }
  for (const lado of [-1, 1]) for (const y of ys) { const x = lado * c.medioAncho(y), z = c.altura(x, y); pos.push(x, y, z, x, y, z - grosor); }
  const idx: number[] = [];
  const cara = (desde: number, inv: boolean) => {
    for (let j = 0; j < filas; j++) for (let i = 0; i < columnas; i++) {
      const a = desde + j * (columnas + 1) + i, b = a + 1, d = a + columnas + 1, e = d + 1;
      if (inv) idx.push(a, d, b, b, d, e); else idx.push(a, b, e, a, e, d);
    }
  };
  cara(0, false);
  [[0, -1], [1, 1]].forEach(([n, lado]) => {
    const desde = porCara * 2 + n * (filas + 1) * 2;
    for (let j = 0; j < filas; j++) {
      const a = desde + j * 2;
      if (lado > 0) idx.push(a, a + 1, a + 3, a, a + 3, a + 2); else idx.push(a, a + 3, a + 1, a, a + 2, a + 3);
    }
  });
  const frente = idx.length;
  cara(porCara, true);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  geo.setIndex(idx);
  geo.addGroup(0, frente, 0);
  geo.addGroup(frente, idx.length - frente, 1);
  geo.computeVertexNormals();
  return geo;
}

// ——— Escena ———
export function montar(canvas: HTMLCanvasElement, inicial: { color: string; forma: Forma; acabado: Acabado }, movimiento: boolean): Una3D {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;
  const clave = new DirectionalLight('#ffffff', 1.1); clave.position.set(40, 70, 90);
  const contra = new DirectionalLight('#ffd6df', 0.8); contra.position.set(-70, 30, -50);
  scene.add(clave, contra);

  const camera = new PerspectiveCamera(28, 1, 1, 3000);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.75, minAzimuthAngle: -1.2, maxAzimuthAngle: 1.2, minPolarAngle: 0.9, maxPolarAngle: 2 });
  canvas.style.touchAction = 'pan-y';

  const pintura = new MeshPhysicalMaterial({ side: DoubleSide });
  const interior = new MeshPhysicalMaterial({ color: '#f4e9e4', roughness: 0.35, transmission: 0.2, transparent: true, opacity: 0.9 });
  const raiz = new Group();
  scene.add(raiz);
  const tips = DEDOS.map((d) => {
    const g = new Group();
    g.position.set(d.radio * Math.sin((d.angulo * Math.PI) / 180), d.radio * Math.cos((d.angulo * Math.PI) / 180) - 60, 0);
    g.rotation.set(-0.22, 0, (-d.angulo * Math.PI) / 180, 'YXZ');
    raiz.add(g);
    return { d, g, mesh: null as Mesh | null };
  });

  let forma = inicial.forma;
  let acabado = inicial.acabado;
  let latido = 1;

  const construir = () => tips.forEach((t) => {
    if (t.mesh) { t.g.remove(t.mesh); t.mesh.geometry.dispose(); }
    t.mesh = new Mesh(malla(contorno(forma, t.d.ancho)), [pintura, interior]);
    t.g.add(t.mesh);
  });

  const aplicarAcabado = () => {
    Object.assign(pintura, { roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, iridescence: 0, sheen: 0 });
    if (acabado === 'mate') Object.assign(pintura, { roughness: 0.8, clearcoat: 0, sheen: 0.3, sheenRoughness: 0.8 });
    if (acabado === 'perlado') Object.assign(pintura, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 1, iridescenceIOR: 1.35, sheen: 0.6, sheenRoughness: 0.4 });
    if (acabado === 'metalico') Object.assign(pintura, { metalness: 0.9, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 });
    pintura.sheenColor = new Color('#ffffff');
    Object.assign(pintura, { iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 680 });
    pintura.needsUpdate = true;
  };

  pintura.color = new Color(inicial.color);
  construir();
  aplicarAcabado();
  camera.position.set(0, 14, 150);
  controls.target.set(0, 12, 0);
  controls.update();

  const medir = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Que el abanico quepa a lo ancho en pantallas angostas.
    const d = w < 560 ? 190 : 150;
    camera.position.setLength(w / h < 1 ? d / Math.max(0.62, w / h) : d);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir);
  ro.observe(canvas);
  medir();

  let interactuo = false;
  controls.addEventListener('start', () => { interactuo = true; });
  const destino = new Color(inicial.color);
  let reloj = 0, ultimo = performance.now(), visible = true, cuadroId = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  const cuadro = (ahora: number) => {
    cuadroId = requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (ahora - ultimo) / 1000);
    ultimo = ahora;
    if (!visible) return;
    reloj += dt;
    if (movimiento && !interactuo) raiz.rotation.y = Math.sin(reloj * 0.55) * 0.28;
    pintura.color.lerp(destino, movimiento ? Math.min(1, dt * 7) : 1);
    if (latido < 1) {
      latido = Math.min(1, latido + dt / 0.35);
      const s = 1 + Math.sin(latido * Math.PI) * 0.05;
      raiz.scale.setScalar(s);
    }
    controls.update();
    renderer.render(scene, camera);
  };
  cuadroId = requestAnimationFrame(cuadro);

  const late = () => { if (movimiento) latido = 0; };
  return {
    color(c) { destino.set(c); late(); },
    forma(f) { forma = f; construir(); late(); },
    acabado(a) { acabado = a; aplicarAcabado(); late(); },
    destruir() {
      cancelAnimationFrame(cuadroId); ro.disconnect(); io.disconnect(); controls.dispose();
      tips.forEach((t) => t.mesh?.geometry.dispose()); pintura.dispose(); interior.dispose(); pmrem.dispose(); renderer.dispose();
    },
  };
}
