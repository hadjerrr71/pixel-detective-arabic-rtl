// Chargement et normalisation des personnages GLB.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

export const CHARACTERS = {
  conan: { url: "/assets/models/characters/detective_conan_walk.glb", height: 1.32, color: 0x2f6fb0, label: "كونان" },
  // Modèle fourni par le créateur : squelette + animation de marche.
  conanWalk: {
    url: "/assets/models/characters/detective_conan_walk.glb",
    height: 1.32,
    color: 0x2f6fb0,
    label: "كونان",
  },
  kogoro: { url: "/assets/models/characters/kogoro_mouri.glb", height: 1.78, color: 0x8b6b3f, label: "كوغورو موري" },
  prof: { url: "/assets/models/characters/pondering_professor.glb", height: 1.72, color: 0x5f7a63, label: "الدكتور أغاسا" },
  kid: { url: "/assets/models/characters/kaito_kid_walk.glb", height: 1.82, color: 0xe6e6ea, label: "كايتو كيد" },
  kidSuspect: { url: "/assets/models/characters/kaito_kid_walk.glb", height: 1.82, color: 0xe6e6ea, label: "كايتو كيد" },
};

const cache = new Map();
let loader = null;

function getLoader() {
  if (!loader) {
    loader = new GLTFLoader();
    // كوغورو, أغاسا et Kaito كيد sont compressés en Draco : décodeur servi localement.
    const draco = new DRACOLoader();
    draco.setDecoderPath("/assets/draco/");
    loader.setDRACOLoader(draco);
  }
  return loader;
}

// Certains modèles arrivent en "unlit" : on les repasse en matériau éclairé
// pour qu'ils réagissent aux lumières de la scène.
function relight(root) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = false;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    const next = mats.map((mat) => {
      if (!mat) return mat;
      if (mat.isMeshBasicMaterial && mat.map) {
        const std = new THREE.MeshStandardMaterial({
          map: mat.map,
          color: mat.color,
          transparent: mat.transparent,
          opacity: mat.opacity,
          alphaTest: mat.alphaTest,
          roughness: 0.72,
          metalness: 0.02,
        });
        std.map.colorSpace = THREE.SRGBColorSpace;
        return std;
      }
      mat.side = THREE.FrontSide;
      return mat;
    });
    node.material = Array.isArray(node.material) ? next : next[0];
  });
}

function fallbackCharacter(color) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.26, 0.62, 6, 14),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.1 })
  );
  body.position.y = 0.82;
  body.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xf0d9b8, roughness: 0.8 })
  );
  head.position.y = 1.34;
  head.castShadow = true;
  group.add(body, head);
  group.userData.fallback = true;
  return group;
}

export function loadCharacter(kind) {
  const spec = CHARACTERS[kind] || CHARACTERS.conan;
  if (cache.has(kind)) return cache.get(kind);
  if (spec.procedural) {
    const built = Promise.resolve(buildAi(spec));
    cache.set(kind, built);
    return built;
  }

  const promise = new Promise((resolve) => {
    getLoader().load(
      spec.url,
      (gltf) => {
        const root = gltf.scene;
        relight(root);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = spec.height / Math.max(size.y, 0.001);
        const wrapper = new THREE.Group();
        root.scale.setScalar(scale);
        box.setFromObject(root);
        root.position.x -= (box.min.x + box.max.x) / 2;
        root.position.z -= (box.min.z + box.max.z) / 2;
        root.position.y -= box.min.y;
        wrapper.add(root);
        wrapper.userData.mixer = null;
        wrapper.userData.action = null;
        if (gltf.animations && gltf.animations.length) {
          const mixer = new THREE.AnimationMixer(root);
          const walkClip = gltf.animations.find((clip) => clip.name.toLowerCase().includes("walk")) || gltf.animations[0];
          const action = mixer.clipAction(walkClip);
          action.play();
          action.paused = true;
          wrapper.userData.mixer = mixer;
          wrapper.userData.action = action;
        }
        resolve(wrapper);
      },
      undefined,
      () => resolve(fallbackCharacter(spec.color))
    );
  });

  cache.set(kind, promise);
  return promise;
}

export function disposeObject(object) {
  object.traverse((node) => {
    if (!node.isMesh) return;
    node.geometry?.dispose?.();
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    mats.forEach((mat) => {
      if (!mat) return;
      mat.map?.dispose?.();
      mat.dispose?.();
    });
  });
}