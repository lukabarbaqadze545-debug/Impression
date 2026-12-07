import * as THREE from "three";
import { buildSculpture } from "./sculptureGeometry.mjs";

type Card = [number, number, number, number, number, number, number];
const softboxes: Card[] = [
  [-3.5, 4.6, 2.8, 5.5, 3.2, 7.5, 0xfffcf7],
  [4.5, 1.6, 1.4, 1.8, 6.8, 6.2, 0xf5faff],
  [0.6, -4.6, 0.8, 4, 1.9, 2.8, 0xf5f7ff],
  [-4, -0.8, -2.4, 2.9, 4.1, 4.4, 0xf0f7ff],
  [0.15, 3.8, -3.2, 5.7, 0.7, 5.3, 0xfffcf5],
  [-2.6, 0.45, 5.7, 2.1, 4.4, 1.1, 0xffffff],
];

export type View = { pitch: number; yaw: number; color?: string };

export function createSculptureScene(
  container: HTMLElement,
  onLoss: () => void,
) {
  // WebGL is optional. Reject slow software emulation before allocating the mesh.
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) throw new Error("Hardware WebGL unavailable");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.AgXToneMapping;
  canvas.style.cssText =
    "width:100%;height:100%;display:block;pointer-events:none";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0.043, 0.045, 0.049);
  const plane = new THREE.PlaneGeometry(1, 1);
  const cards = softboxes.map(([x, y, z, width, height, intensity, color]) => {
    const surface = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const card = new THREE.Mesh(plane, surface);
    card.position.set(x, y, z);
    card.lookAt(0, 0, 0);
    card.scale.set(width, height, 1);
    studio.add(card);
    return surface;
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(studio, 0, 0.1, 30);
  scene.environment = reflections.texture;
  pmrem.dispose();
  plane.dispose();
  cards.forEach((card) => card.dispose());
  const segments = container.clientWidth < 600 ? 144 : 224;
  const { positions, normals, indices, sheetIndices, layers } =
    buildSculpture(segments);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.addGroup(0, 6 * sheetIndices, 0);
  geometry.addGroup(6 * sheetIndices, sheetIndices, 1);
  geometry.addGroup(7 * sheetIndices, (layers - 7) * sheetIndices, 0);
  const steel = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0.65, 0.72, 0.78),
    metalness: 1,
    roughness: 0.205,
  });
  const inlay = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0.025, 0.38, 0.86),
    metalness: 1,
    roughness: 0.245,
  });
  const sculpture = new THREE.Mesh(geometry, [steel, inlay]);
  scene.add(sculpture);
  const camera = new THREE.OrthographicCamera(-2.5, 2.5, 2.3, -2.3, 0.1, 18);
  camera.position.z = 8;
  let currentPitch = 0,
    currentYaw = 0,
    targetPitch = 0,
    targetYaw = 0;
  const defaultInlay = inlay.color.clone();
  let frame = 0;
  function draw() {
    const deltaPitch = targetPitch - currentPitch;
    const deltaYaw = targetYaw - currentYaw;
    currentPitch += deltaPitch * 0.17;
    currentYaw += deltaYaw * 0.17;
    sculpture.rotation.set(currentPitch, currentYaw, 0, "YXZ");
    renderer.render(scene, camera);
    frame =
      Math.max(Math.abs(deltaPitch), Math.abs(deltaYaw)) > 0.001
        ? requestAnimationFrame(draw)
        : 0;
  }
  function invalidate() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const width = Math.max(1, container.clientWidth),
      height = Math.max(1, container.clientHeight);
    const pixelScale = Math.min(width / 1120, height / 1000);
    const scale = 4.95 / (1120 * pixelScale);
    camera.left = (-width * scale) / 2;
    camera.right = -camera.left;
    camera.top = (height * scale) / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  }
  let disposed = false;
  // A small, view-independent ray bake darkens the gaps between neighbouring
  // sheets. It adds contact shadows without a per-frame shadow pass.
  void fetch("/sculpture-occlusion.bin")
    .then(async (response) => {
      if (!response.ok) return;
      const field = new Uint8Array(await response.arrayBuffer());
      const slices = 80,
        sides = 12;
      if (disposed || field.length !== layers * slices * sides) return;
      const colors = new Uint8Array(positions.length);
      for (let layer = 0; layer < layers; layer++) {
        for (let i = 0; i < segments; i++) {
          const sample = (i / segments) * slices;
          const start = Math.floor(sample),
            fraction = sample - start;
          for (let k = 0; k < sides; k++) {
            const a = field[(layer * slices + start) * sides + k];
            const b =
              field[(layer * slices + ((start + 1) % slices)) * sides + k];
            const value = Math.round(a + (b - a) * fraction);
            const vertex = ((layer * segments + i) * sides + k) * 3;
            colors.fill(value, vertex, vertex + 3);
          }
        }
      }
      geometry.setAttribute(
        "color",
        new THREE.BufferAttribute(colors, 3, true),
      );
      steel.vertexColors = true;
      inlay.vertexColors = true;
      steel.needsUpdate = true;
      inlay.needsUpdate = true;
      invalidate();
    })
    .catch(() => {
      /* Geometry remains usable without the optional shadow field. */
    });
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  canvas.addEventListener("webglcontextlost", onLoss);
  return {
    update({ pitch, yaw, color }: View, immediate = false) {
      targetPitch = pitch;
      targetYaw = yaw;
      if (color) inlay.color.set(color);
      else inlay.color.copy(defaultInlay);
      if (immediate) {
        currentPitch = pitch;
        currentYaw = yaw;
      }
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", onLoss);
      observer.disconnect();
      scene.environment = null;
      geometry.dispose();
      steel.dispose();
      inlay.dispose();
      reflections.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
