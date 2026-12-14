// Lumi, modelada en el espacio local del cuerpo. El ciclo de saludo dura cinco segundos.
import * as T from "./vendor/three.min.js?v=2";

function attach(parent, child, x = 0, y = 0, z = 0) {
  parent.add(child);
  child.position.set(x, y, z);
  return child;
}

function finish(color, roughness = 0.42) {
  return new T.MeshStandardMaterial({ color, roughness });
}

function ball(parent, mat, x, y, z, w, h, d) {
  const obj = attach(parent, new T.Mesh(new T.SphereGeometry(1, 40, 28), mat), x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}

function line(parent, mat, radius, points) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  attach(parent, new T.Mesh(new T.TubeGeometry(curve, 28, radius, 12), mat));
  for (const p of [points[0], points[points.length - 1]]) ball(parent, mat, ...p, radius, radius, radius);
}

// Adapta la barriga y el rubor a la curvatura del cuerpo.
function patch(parent, mat, x, y, width, height) {
  const geo = new T.SphereGeometry(1, 56, 38);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = x + pos.getX(i) * width;
    const b = y + pos.getY(i) * height;
    const z = 54 * Math.sqrt(Math.max(0, 1 - (a / 61) ** 2 - (b / 62) ** 2));
    pos.setXYZ(i, a, b, z + 1.6 * pos.getZ(i));
  }
  geo.computeVertexNormals();
  attach(parent, new T.Mesh(geo, mat));
}

function sparkle(scene, gold, x, y, size) {
  const shape = new T.Shape();
  shape.moveTo(0, 10);
  shape.quadraticCurveTo(1.4, 1.6, 8, 0);
  shape.quadraticCurveTo(1.4, -1.6, 0, -10);
  shape.quadraticCurveTo(-1.4, -1.6, -8, 0);
  shape.quadraticCurveTo(-1.4, 1.6, 0, 10);
  const geo = new T.ExtrudeGeometry(shape, { depth: 1, bevelThickness: 1, bevelSize: 1, bevelSegments: 4 });
  const star = attach(scene, new T.Mesh(geo, gold), x, y);
  star.scale.setScalar(size);
  return star;
}

export function createLumi(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-112, 112, 125, -99, 1, 800);
  camera.position.z = 400;
  scene.add(new T.HemisphereLight(0xfffef8, 0xb6e2ed, 1.64));
  attach(scene, new T.DirectionalLight(0xfff8ed, 2.15), -5, 8, 5);
  attach(scene, new T.DirectionalLight(0xcfedff, 3.8), 4, 4, -4);
  attach(scene, new T.DirectionalLight(0xfff8ef, 0.82), 1, -2, 5);

  const mint = finish("#5ad9b4");
  const teal = finish("#228d79");
  const dark = finish("#102e32", 0.25);
  const white = finish("#fffffd");
  const blush = finish("#ff9992");
  const gold = finish("#ffbd37", 0.28);
  const glint = new T.MeshBasicMaterial({ color: 0xffffff });
  const body = attach(scene, new T.Group());
  ball(body, mint, 0, 0, 0, 61, 62, 54);
  patch(body, finish("#d6f9cf"), 0, -23, 39, 33);
  line(body, dark, 1.8, [[-12, 4, 54], [-7, 0, 55.5], [0, -2, 56], [7, 0, 55.5], [12, 4, 54]]);

  const eyes = [], arms = [], feet = [];
  for (const side of [-1, 1]) {
    const ear = attach(body, new T.Group(), side * 43, 45, -6);
    ear.rotation.z = -side * 0.72;
    const shell = ball(ear, teal, 0, 0, 0, 17, 23, 13);
    const inner = ball(ear, finish("#50bda5"), 0, 0, 4, 13, 19, 10);
    // La punta de la oreja se estrecha hacia arriba.
    for (const part of [shell, inner]) {
      const pos = part.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setX(i, pos.getX(i) * (1 - 0.5 * pos.getY(i)));
      part.geometry.computeVertexNormals();
    }
    patch(body, blush, side * 39, 1, 10, 5.3);
    const eye = attach(body, new T.Group(), side * 23, 21, 46);
    eye.rotation.y = side * 0.32;
    eye.rotation.x = -0.23;
    ball(eye, white, 0, 0, 0, 13, 17, 6);
    ball(eye, dark, -side * 1.2, -0.7, 4.8, 8.3, 11.6, 4.2);
    ball(eye, glint, -1.4 - side * 1.2, 3.6, 8.5, 2.1, 2.3, 1);
    ball(eye, glint, 2.7, -4, 8.5, 1, 1, 0.6);
    eyes.push(eye);
    line(body, teal, 5.4, [[side * 53, -12, 15], [side * 60, -12, 18], [side * 65, -11, 21]]);
    const arm = attach(body, new T.Group(), side * 65, -11, 21);
    line(arm, teal, 5.4, [[0, 0, 0], [7, 3, 2], [11, 9, 3], [12, 14, 4]]);
    ball(arm, teal, 12, 14, 4, 6, 7, 6);
    arms.push(arm);
    feet.push(ball(body, teal, side * 35, -56, 10, 20, 11, 18));
  }

  const sprout = attach(body, new T.Group(), 0, 58, 0);
  line(sprout, teal, 1.9, [[0, 0, 0], [-1, 12, 1], [-8, 21, 1]]);
  const leaf = ball(sprout, finish("#9fdd52"), -13, 23, 1, 10, 16, 5);
  leaf.rotation.z = 0.84;
  line(sprout, finish("#6aaf45"), 0.85, [[-4, 15, 4], [-11, 21, 6], [-17, 27, 5.7]]);
  const stars = [sparkle(scene, gold, -85, 53, 1.13), sparkle(scene, gold, 92, -9, 0.8)];

  return function draw(x, y, seconds) {
    const size = Math.min(768, Math.round(canvas.clientWidth * Math.max(1.5, window.devicePixelRatio)));
    if (canvas.width !== size) renderer.setSize(size, size, false);
    const t = seconds * Math.PI * 2 / 5;
    const { sin, cos } = Math;
    const wave = (1 + sin(t)) / 2;
    const hop = Math.max(0, sin(2 * t)) ** 2;
    body.position.y = 8 * hop + 1.6 * sin(2 * t);
    body.rotation.set(-0.04 + 0.1 * y + 0.04 * sin(2 * t), -0.1 + 0.19 * sin(t) + 0.24 * x, 0.06 * cos(t));
    arms[0].rotation.z = Math.PI + 0.17 * sin(2 * t);
    arms[1].rotation.z = 0.06 + wave * (0.47 + 0.52 * sin(6 * t));
    feet[0].rotation.z = 0.18 * sin(2 * t);
    feet[1].rotation.z = -0.22 * sin(2 * t);
    sprout.rotation.z = 0.2 * sin(3 * t - 0.4) - 0.12 * cos(t);
    for (const eye of eyes) eye.scale.y = 1 - 0.95 * Math.max(0, cos(2 * t - 2.6)) ** 80;
    stars.forEach((star, i) => {
      star.rotation.set(0.15, 2 * t + i, 0.21 * sin(2 * t));
      star.position.y = (i ? -9 : 53) + 6 * sin(2 * t + i);
    });
    renderer.render(scene, camera);
  };
}
