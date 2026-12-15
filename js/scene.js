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

function add(parent, object, x = 0, y = 0, z = 0) {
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

// Al inclinar el conjunto, las esferas siguen el trazado de su órbita.
function orbit(scene, radius, tilt, speed, metal) {
  const ring = add(scene, new T.Group(), 0, 0, -300);
  const path = new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => {
    const a = i * Math.PI / 24;
    return new T.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0);
  }), true);
  const wire = new T.MeshBasicMaterial({
    color: tilt > 0 ? "#996950" : "#855267", transparent: true, opacity: 0.34, depthWrite: false,
  });
  add(ring, new T.Mesh(new T.TubeGeometry(path, 144, 0.75, 6, true), wire));
  const satellites = [10, 4, 6].map((r) =>
    add(ring, new T.Mesh(new T.SphereGeometry(r, 24, 16), metal)));

  return (x, y, t) => {
    ring.rotation.set(0.93 + 0.09 * Math.sin(t * 0.5) + y * 0.12, 0,
      tilt + 0.1 * Math.sin(t * 0.5 + tilt) + x * 0.11, "ZXY");
    satellites.forEach((sphere, i) => {
      const a = speed * t + tilt + (i === 1 ? -0.12 : i * Math.PI / 2);
      sphere.position.set(radius * Math.cos(a), radius * Math.sin(a), 0);
      sphere.scale.setScalar(1 + 0.28 * Math.sin(a));
    });
  };
}

// Texturas de código pequeñas, creadas una sola vez.
function snippet(scene, lines) {
  const label = document.createElement("canvas");
  label.width = 512;
  label.height = 144;
  const ctx = label.getContext("2d");
  ctx.font = "bold 47px monospace";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => {
    ctx.fillStyle = i ? "#574d49" : "#842f43";
    ctx.fillText(line, 4, 35 + i * 65);
  });
  const map = new T.CanvasTexture(label);
  map.colorSpace = T.SRGBColorSpace;
  const ink = new T.MeshBasicMaterial({ map, transparent: true, opacity: 0.69, depthWrite: false });
  const panel = add(scene, new T.Mesh(new T.RoundedBoxGeometry(1, 1, 1, 0), ink));
  panel.scale.set(171, 48, 0.01);
  return panel;
}

// La línea de corte usa píxeles del búfer, de modo que también atraviesa
// los objetos en movimiento sin duplicar su geometría ni su animación.
function illustratedMaterials(scene) {
  const divider = { value: 0 };
  const palette = new Set();
  scene.traverse((obj) => {
    if (!obj.isMesh) return;
    const mat = obj.material;
    if (palette.has(mat)) return;
    palette.add(mat);
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.divider = divider;
      const shading = mat.isMeshStandardMaterial ? `
        vec3 n = normalize(normal);
        float light = dot(n, normalize(vec3(-.45, .72, .62)));
        vec3 base = diffuseColor.rgb;
        if (base.r < .055) base = vec3(.105, .048, .080);
        vec3 shade = mix(base * .44, vec3(.075, .046, .10), .24);
        vec3 lit = light < .03 ? shade : light < .57 ? base : base * 1.28 + .026;
        if (light > .91) lit = mix(lit, vec3(1., .87, .66), .5);
        if (n.z < .44) lit = vec3(.022, .012, .021);
        outgoingLight = lit;
      ` : `
        outgoingLight *= vec3(.88, .64, .78);
        diffuseColor.a = min(1., diffuseColor.a * 1.35);
      `;
      shader.fragmentShader = "uniform float divider;\n" + shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "if (gl_FragCoord.x < divider) {" + shading + "}\n#include <opaque_fragment>"
      );
    };
  });
  return divider;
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
  const bronze = material("#b8966d", 0.83, 0.27);
  const wine = material("#883f4e", 0.38, 0.25);
  const outerOrbit = orbit(scene, 294, 0.48, 0.5, wine);
  const innerOrbit = orbit(scene, 269, -0.54, -0.5, bronze);
  const api = snippet(scene, ["async def plan():", "  await lumi()"]);
  const stack = snippet(scene, ["FastAPI", "  Supabase"]);
  const key = codeKey(scene, graphite, white);
  key.scale.setScalar(0.9);
  const layers = add(scene, new T.Group(), -212, -94);
  layers.scale.setScalar(0.9);
  for (const level of [-1, 0, 1]) {
    box(layers, level ? white : graphite, 87, 87, 17, 8, 25 * level);
  }
  const knot = add(scene, new T.Mesh(
    new T.TorusKnotGeometry(35, 13, 192, 32), bronze
  ), 218, 12);

  const divider = illustratedMaterials(scene);
  return function draw(x, y, seconds = 0, split = 0.5) {
    // Ciclo de diez segundos, también usado por la versión de vídeo.
    const t = seconds * 4 * Math.PI / 10;
    const scale = Math.min(1.6, Math.max(1.2, window.devicePixelRatio) * canvas.clientWidth / 620);
    const width = Math.round(scale * 620);
    if (canvas.width !== width) renderer.setSize(width, Math.round(scale * 520), false);
    divider.value = width * split;
    const { sin, cos } = Math;
    outerOrbit(x, y, t);
    innerOrbit(x, y, t);
    api.position.set(221 - 7 * x, 121 + 4 * sin(t) + 6 * y, -50);
    stack.position.set(-151 - 8 * x, 9 + 4 * cos(t) + 5 * y, -50);
    api.rotation.set(0.12 * y, -0.22 + x * 0.2, 0.07);
    stack.rotation.set(0.15 * y, 0.22 + x * 0.2, -0.06);
    key.rotation.set(0.23 + y * 0.3 + 0.22 * sin(t), 0.32 + x * 0.4 + 0.42 * sin(t * 1.5), 0.28 - y * 0.12 + .13 * sin(t));
    layers.rotation.set(-0.98 + y * 0.24, -0.12 + x * 0.24, 0.68 + x * 0.4 + 0.32 * sin(t));
    layers.children.forEach((layer, i) => {
      layer.position.z = (i - 1) * (32 - 10 * cos(t * 2));
      layer.rotation.z = (i - 1) * 0.34 * sin(t * 2);
    });
    knot.rotation.set(-0.22 + y * 0.7 + 0.35 * sin(t), 0.48 + x * 0.8 + 0.38 * sin(0.5 * t), 0.45 + x * 0.6 + t * 0.5);
    key.position.set(-201 + 13 * x, 126 - 10 * y + 18 * sin(1.5 * t), 0);
    layers.position.set(-212 - x * 18, -94 + y * 12 - 14 * sin(1.5 * t), 0);
    knot.position.set(218 + x * 12, 10 - 16 * y + 16 * sin(1.5 * t), 0);
    renderer.render(scene, camera);
  };
}
