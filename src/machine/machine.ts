import {
  ACESFilmicToneMapping,
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Path,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { TIP } from "./tip";

/**
 * Máquina de bobinas. La punta de la aguja está en el origen y el tubo sube por
 * el eje Y, así que girar el modelo nunca mueve la punta de su sitio.
 */

/** Alto del lienzo en unidades del modelo. */
const VIEW = 11.8;

export type Pose = {
  /** Giro alrededor del tubo, en radianes. */
  yaw: number;
  /** Inclinación lateral, en radianes. */
  lean: number;
  /** Desplazamiento de la aguja, de 0 (dentro) a 1 (fuera). */
  stroke: number;
};

const steel = new MeshStandardMaterial({ color: "#b9bcc2", metalness: 1, roughness: 0.24 });
const darkSteel = new MeshStandardMaterial({ color: "#78767a", metalness: 1, roughness: 0.34 });
const brass = new MeshStandardMaterial({ color: "#c79a52", metalness: 1, roughness: 0.28 });
const rubber = new MeshStandardMaterial({ color: "#222226", metalness: 0, roughness: 0.5 });
const thread = new MeshStandardMaterial({ color: "#8f0f1a", metalness: 0.15, roughness: 0.42 });

function add(parent: Group, geometry: Mesh["geometry"], material: Material, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

const cylinder = (top: number, bottom: number, height: number, sides = 40) =>
  new CylinderGeometry(top, bottom, height, sides);

/** Cilindro con surcos: el hilo de las bobinas y el agarre moleteado. */
function ridged(radius: number, height: number, ridges: number, depth: number) {
  const points = [new Vector2(0, 0), new Vector2(radius - depth, 0)];
  for (let i = 0; i < ridges; i++) {
    const y = (i / ridges) * height;
    const step = height / ridges;
    points.push(new Vector2(radius, y + step * 0.3), new Vector2(radius, y + step * 0.7));
    points.push(new Vector2(radius - depth, y + step));
  }
  points.push(new Vector2(0, height));
  return new LatheGeometry(points, 48);
}

function screw(parent: Group, x: number, y: number, z: number, radius: number, material: Material) {
  const head = add(parent, cylinder(radius, radius, 0.16, 28), material, x, y, z);
  head.rotation.x = Math.PI / 2;
  add(parent, new BoxGeometry(radius * 1.5, 0.05, 0.02), rubber, x, y, z + 0.081).rotation.z = 0.6;
}

function buildFrame(parent: Group) {
  const side = new Shape();
  side.moveTo(-0.42, 4.95);
  side.lineTo(3.1, 4.95);
  side.bezierCurveTo(4.0, 4.95, 4.35, 5.5, 4.2, 6.4);
  side.bezierCurveTo(4.1, 7.1, 4.55, 7.6, 4.45, 8.5);
  side.bezierCurveTo(4.3, 9.9, 2.7, 10.35, 1.3, 9.95);
  side.bezierCurveTo(0.7, 9.8, 0.35, 9.6, 0.3, 9.2);
  side.lineTo(1.0, 9.02);
  side.bezierCurveTo(2.3, 9.45, 3.4, 9.2, 3.5, 8.3);
  side.bezierCurveTo(3.55, 7.8, 3.2, 7.3, 3.3, 6.4);
  side.bezierCurveTo(3.35, 5.75, 3.1, 5.42, 2.7, 5.42);
  side.lineTo(-0.42, 5.42);
  side.closePath();
  for (const [x, y, r] of [[3.95, 8.45, 0.2], [3.72, 9.02, 0.13], [3.78, 5.9, 0.17]]) {
    const hole = new Path();
    hole.absarc(x, y, r, 0, Math.PI * 2, true);
    side.holes.push(hole);
  }
  const geometry = new ExtrudeGeometry(side, {
    depth: 0.5,
    bevelEnabled: true,
    bevelSize: 0.06,
    bevelThickness: 0.06,
    bevelSegments: 3,
    curveSegments: 20,
  });
  add(parent, geometry, darkSteel, 0, 0, -0.25);

  // Asiento de las bobinas, más ancho que el marco.
  add(parent, new BoxGeometry(2.9, 0.2, 1.2), darkSteel, 1.35, 5.5, 0);
  // Abrazadera del tubo y su tornillo de mariposa.
  add(parent, cylinder(0.46, 0.46, 0.95), darkSteel, 0, 5.1, 0);
  const knob = add(parent, ridged(0.3, 0.36, 5, 0.04), brass, 0, 5.12, 0.4);
  knob.rotation.x = Math.PI / 2;
  add(parent, new BoxGeometry(0.16, 0.86, 0.12), brass, 0, 5.12, 0.86).rotation.z = 0.5;
  screw(parent, 3.72, 6.75, 0.36, 0.17, brass);
  screw(parent, 0.95, 9.55, 0.36, 0.15, brass);
}

function buildCoil(parent: Group, x: number) {
  const washer = cylinder(0.64, 0.64, 0.1);
  add(parent, washer, rubber, x, 5.68, 0);
  add(parent, ridged(0.57, 1.72, 19, 0.03), thread, x, 5.73, 0);
  add(parent, washer, rubber, x, 7.5, 0);
  add(parent, cylinder(0.24, 0.24, 0.16), steel, x, 7.62, 0);
}

function build() {
  const root = new Group();

  // Punta, tubo y agarre.
  const tip: [number, number][] = [
    [0.075, 0.3], [0.1, 0.32], [0.17, 0.95], [0.25, 1.35], [0.25, 1.75],
  ];
  add(root, new LatheGeometry(tip.map(([x, y]) => new Vector2(x, y)), 32), steel);
  add(root, cylinder(0.21, 0.21, 3.9), steel, 0, 3.5, 0);
  add(root, ridged(0.52, 1.9, 11, 0.045), rubber, 0, 1.85, 0);
  for (const y of [1.82, 3.76]) {
    const ring = add(root, new TorusGeometry(0.44, 0.09, 14, 44), steel, 0, y, 0);
    ring.rotation.x = Math.PI / 2;
  }

  buildFrame(root);
  buildCoil(root, 0.98);
  buildCoil(root, 2.34);

  // Poste y tornillo de contacto.
  add(root, cylinder(0.26, 0.26, 0.62, 6), brass, 0.62, 9.42, 0);
  add(root, cylinder(0.09, 0.09, 1.9, 16), brass, 0.62, 9.35, 0);
  add(root, ridged(0.25, 0.3, 4, 0.04), brass, 0.62, 10.2, 0);

  // Muelle trasero y puente donde se apoya.
  add(root, new BoxGeometry(0.75, 0.34, 0.7), darkSteel, 3.3, 7.62, 0);
  screw(root, 3.3, 7.62, 0.4, 0.13, brass);

  // Conector y cable, que se pierde en la oscuridad.
  const plug = add(root, cylinder(0.17, 0.17, 0.8), brass, 4.6, 6.1, 0);
  plug.rotation.z = Math.PI / 2 + 0.35;
  const cable = new CatmullRomCurve3([
    new Vector3(4.8, 6.0, 0), new Vector3(5.7, 5.9, 0.1), new Vector3(6.3, 7.2, 0.2),
    new Vector3(5.9, 9.4, 0), new Vector3(6.6, 11.6, -0.4), new Vector3(8.4, 14, -0.8),
  ]);
  add(root, new TubeGeometry(cable, 70, 0.11, 10), rubber);

  // Lo que vibra: martillo, muelles y aguja. Gira sobre el muelle trasero.
  const hammer = new Group();
  hammer.position.set(3.2, 7.85, 0);
  root.add(hammer);
  add(hammer, new BoxGeometry(2.5, 0.24, 0.56), steel, -1.95, 0.02, 0);
  add(hammer, new BoxGeometry(1.5, 0.05, 0.42), steel, -0.55, 0.17, 0);
  add(hammer, new BoxGeometry(1.35, 0.05, 0.4), brass, -2.25, 0.36, 0).rotation.z = -0.24;
  screw(hammer, -1.5, 0.02, 0.32, 0.1, brass);
  add(hammer, cylinder(0.11, 0.11, 0.46, 20), brass, -3.2, 0.12, 0);

  const needle = new Group();
  root.add(needle);
  add(needle, cylinder(0.035, 0.035, 7.4, 10), steel, 0, 4.2, 0);
  add(needle, cylinder(0.035, 0.004, 0.55, 10), steel, 0, 0.275, 0);
  add(needle, new TorusGeometry(0.17, 0.045, 10, 28), steel, 0, 8.02, 0).rotation.x = Math.PI / 2;

  // Ligas que sujetan la aguja al marco.
  for (const y of [6.35, 6.6]) {
    const band = add(root, new TorusGeometry(1, 0.045, 8, 60), thread, 0.75, y, 0);
    band.rotation.x = Math.PI / 2;
    band.scale.set(0.9, 0.68, 1);
  }

  return { root, hammer, needle };
}

/** Paneles de luz en un cuarto negro: son los reflejos que dan forma al metal. */
function studio() {
  const scene = new Scene();
  const panel = (color: string, power: number, size: [number, number], at: [number, number, number]) => {
    const material = new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) });
    const mesh = new Mesh(new BoxGeometry(size[0], size[1], 0.1), material);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  panel("#fff1dc", 9, [5, 9], [-9, 5, 6]);
  panel("#eeeef4", 5, [2.5, 12], [10, 3, 2]);
  panel("#ffffff", 7, [10, 2], [0, 11, 2]);
  panel("#fff6ea", 3.2, [7, 7], [-5, 1, 11]);
  panel("#f1ede8", 1.4, [5, 10], [7, -1, 10]);
  panel("#ff3a3a", 2, [4, 4], [5, -7, -6]);
  scene.background = new Color("#17171b");
  return scene;
}

export function createMachine(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio(), 0.02);
  scene.environment = environment.texture;
  pmrem.dispose();

  const key = new DirectionalLight("#fff0da", 2.2);
  key.position.set(-6, 9, 9);
  scene.add(key);

  const { root, hammer, needle } = build();
  // El modelo se construye con el marco a la derecha; se gira para que mire al dibujo.
  const tilt = new Group();
  tilt.add(root);
  scene.add(tilt);

  // La cámara mira de frente y se desplaza para dejar la punta en TIP.
  const distance = 34;
  const camera = new PerspectiveCamera(
    (2 * Math.atan(VIEW / 2 / distance) * 180) / Math.PI, 1, 5, 80,
  );
  camera.position.set((0.5 - TIP.x) * VIEW, (TIP.y - 0.5) * VIEW, distance);

  return {
    resize(size: number, ratio: number) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(size, size, false);
    },
    render({ yaw, lean, stroke }: Pose) {
      tilt.rotation.set(0.42, 0, 0.5 + lean);
      root.rotation.y = Math.PI + yaw;
      needle.position.y = stroke * 0.22;
      hammer.rotation.z = -stroke * 0.035;
      renderer.render(scene, camera);
    },
    dispose() {
      environment.dispose();
      scene.traverse((item) => item instanceof Mesh && item.geometry.dispose());
      renderer.dispose();
    },
  };
}
