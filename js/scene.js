// Las unidades coinciden con la composición de 620 × 520 de la portada.
import * as T from "./vendor/three.min.js?v=2";

function studio() {
  const map = document.createElement("canvas");
  map.width = 512;
  map.height = 256;
  const ctx = map.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  ["#fffdf7", "#dfdcd6", "#383537", "#756a60", "#e8dfd8"].forEach((color, i) => {
    gradient.addColorStop(i / 4, color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "white";
  ctx.fillRect(5, 38, 126, 43);
  ctx.fillRect(154, 52, 27, 84);
  ctx.fillRect(303, 65, 117, 46);
  ctx.fillRect(457, 86, 30, 88);
  ctx.fillRect(80, 170, 226, 9);
  const texture = new T.CanvasTexture(map);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function add(parent, object, x, y, z = 0) {
  parent.add(object);
  object.position.set(x, y, z);
  return object;
}

function material(color, metalness = 0.15, roughness = 0.29) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}

function box(parent, mat, w, h, depth, radius, z) {
  const geo = new T.RoundedBoxGeometry(w, h, depth, 6, radius);
  return add(parent, new T.Mesh(geo, mat), 0, 0, z);
}

function codeKey(scene, graphite, white) {
  const key = add(scene, new T.Group(), -201, 116);
  box(key, graphite, 106, 103, 39, 19, 0);
  // Glifo </> en relieve.
  function stroke(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const bar = new T.Mesh(new T.CapsuleGeometry(4.2, Math.hypot(dx, dy), 6, 16), white);
    add(key, bar, (x1 + x2) / 2, (y1 + y2) / 2, 20);
    bar.rotation.z = Math.atan2(-dx, dy);
  }
  for (const side of [-1, 1]) {
    stroke(22 * side, 13, 35 * side, 0);
    stroke(22 * side, -13, 35 * side, 0);
  }
  stroke(-7, -21, 7, 21);
  return key;
}

export function createScene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new T.Scene();
  scene.environment = studio();
  const camera = new T.OrthographicCamera(-310, 310, 260, -260, 1, 1500);
  camera.position.z = 750;
  scene.add(new T.HemisphereLight(0xffffff, 0xb8a99c, 1.1));
  add(scene, new T.DirectionalLight(0xfffaf3, 1.95), -4, 6, 4);
  add(scene, new T.DirectionalLight(0xfff7ed, 2.5), 3, 2, -3);

  const graphite = material("#333437", 0.43, 0.29);
  const white = material("#fcfaf5", 0.15, 0.35);
  const key = codeKey(scene, graphite, white);
  const layers = add(scene, new T.Group(), -212, -94);
  for (const level of [-1, 0, 1]) {
    box(layers, level ? white : graphite, 87, 87, 17, 8, 25 * level);
  }
  const knot = add(scene, new T.Mesh(
    new T.TorusKnotGeometry(37, 14, 192, 32), material("#b8966d", 0.83, 0.27)
  ), 218, 12);
  const pearl = add(scene, new T.Mesh(new T.SphereGeometry(17, 48, 32), material("#efe8e1", 0.9, 0.21)), 146, 178);
  const bead = add(scene, new T.Mesh(new T.SphereGeometry(11, 32, 24), graphite), -266, 9);
  const copper = add(scene, new T.Mesh(new T.SphereGeometry(13, 32, 24), material("#883f4e")), 227, -137);

  return function draw(x, y, t = 0) {
    const scale = Math.min(1.6, Math.max(1.2, window.devicePixelRatio) * canvas.clientWidth / 620);
    const width = Math.round(scale * 620);
    if (canvas.width !== width) renderer.setSize(width, Math.round(scale * 520), false);
    const { sin, cos } = Math;
    key.rotation.set(0.23 + y * 0.3 + 0.14 * sin(t), 0.42 + x * 0.42 + 0.25 * sin(t * 0.8), 0.28 - y * 0.12);
    layers.rotation.set(-0.98 + y * 0.24, -0.12 + x * 0.24, 0.68 + x * 0.4 + 0.32 * sin(t));
    layers.children.forEach((layer, i) => {
      layer.position.z = (i - 1) * (29 - 6 * cos(t * 1.8));
      layer.rotation.z = (i - 1) * 0.18 * sin(t * 1.8);
    });
    knot.rotation.set(-0.22 + y * 0.7 + 0.35 * sin(t), 0.48 + x * 0.8 + 0.38 * sin(0.6 * t), 0.45 + x * 0.6 + t * 0.43);
    key.position.set(-201 + 13 * x, 116 - 10 * y + 10 * sin(1.6 * t), 0);
    layers.position.set(-212 - x * 18, -94 + y * 12 - 9 * sin(1.3 * t), 0);
    knot.position.set(218 + x * 12, 12 - 18 * y + 12 * sin(1.2 * t), 0);
    pearl.position.set(146 - x * 16 + 14 * sin(t), 178 + y * 15 + 9 * cos(t), 0);
    bead.position.set(-266 + x * 8 + 12 * sin(t * 1.4), 9 - y * 18, 0);
    copper.position.set(227 - x * 20, -137 + y * 24 + 16 * sin(t * 1.5), 0);
    renderer.render(scene, camera);
  };
}
