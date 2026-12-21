// Construction procédurale des décors 3D (aucune texture externe requise).
import * as THREE from "three";

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.04, ...o });

function tileTexture(a, b, repeat = 10) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = b;
  ctx.lineWidth = 3;
  ctx.strokeRect(1, 1, 62, 62);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function box(w, h, d, color, x, y, z, extra = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    extra.material || std(color, extra.mat)
  );
  mesh.position.set(x, y, z);
  if (extra.rotY) mesh.rotation.y = extra.rotY;
  mesh.castShadow = extra.cast !== false;
  mesh.receiveShadow = true;
  return mesh;
}

function flat(w, d, color, x, y, z, extra = {}) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), extra.material || std(color, extra.mat));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  return mesh;
}

function glow(color, x, y, z, w, h, rotY = 0) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
  );
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  return mesh;
}

function lamp(api, x, z, color = 0xffd9a0, intensity = 14) {
  const light = new THREE.PointLight(color, intensity, 14, 2);
  light.position.set(x, 3.4, z);
  api.group.add(light);
}

function bookshelf(api, x, z, rotY, count = 12) {
  const shelf = box(2.4, 4, 0.6, 0x3b2a1c, x, 2, z, { rotY });
  api.group.add(shelf);
  const colors = [0x7a3b3b, 0x3b5a7a, 0x6a6a3b, 0x4a3b6a, 0x8a6a3a, 0x2f4a3a];
  for (let row = 0; row < 4; row += 1) {
    for (let i = 0; i < count / 4; i += 1) {
      const bx = -0.95 + i * 0.4;
      const book = box(0.26, 0.7, 0.34, colors[(row + i) % colors.length], bx, 0.55 + row * 0.95, 0.05);
      book.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      book.position.add(new THREE.Vector3(x, 0, z));
      api.group.add(book);
    }
  }
}

function office(api) {
  const W = 22;
  const D = 18;
  api.bounds = { minX: -10.2, maxX: 10.2, minZ: -8.2, maxZ: 8.2 };
  api.spawn = [0, 5.4];
  api.accent = 0xd8b26a;
  api.fog = 0x0a0d16;

  api.group.add(flat(W, D, 0x33261a, 0, 0, 0, { mat: { roughness: 0.95 } }));
  api.group.add(box(W, 5.6, 0.4, 0x1a2030, 0, 2.8, -D / 2));
  api.group.add(box(0.4, 5.6, D, 0x1a2030, -W / 2, 2.8, 0));
  api.group.add(box(0.4, 5.6, D, 0x1a2030, W / 2, 2.8, 0));
  api.group.add(box(W, 5.6, 0.4, 0x151a26, 0, 2.8, D / 2));

  // Fenêtre nuit sur la ville
  api.group.add(glow(0x2b4a7a, 3.6, 2.9, -8.75, 6.4, 2.6));
  api.group.add(box(6.8, 0.14, 0.18, 0x2a2118, 3.6, 1.58, -8.6));
  api.group.add(box(6.8, 0.14, 0.18, 0x2a2118, 3.6, 4.22, -8.6));
  api.group.add(box(0.14, 2.8, 0.18, 0x2a2118, 0.4, 2.9, -8.6));
  api.group.add(box(0.14, 2.8, 0.18, 0x2a2118, 6.8, 2.9, -8.6));

  // Tapis
  api.group.add(flat(7.4, 4.4, 0x3c2a33, 0, 0.01, 0.6));

  // Bureau
  api.group.add(box(4.4, 0.16, 1.9, 0x4a3524, 0, 0.92, -3.6));
  api.group.add(box(0.18, 0.9, 1.7, 0x3a2818, -2, 0.45, -3.6));
  api.group.add(box(0.18, 0.9, 1.7, 0x3a2818, 2, 0.45, -3.6));
  api.group.add(box(0.9, 0.08, 0.9, 0x22303f, 0, 0.5, -2.1));
  api.group.add(box(0.9, 0.9, 0.1, 0x22303f, 0, 0.95, -2.55));
  api.obstacles.push({ x: 0, z: -3.6, r: 2.2 }, { x: 0, z: -2.1, r: 0.7 });

  // Lampe de bureau
  const lampHead = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.34, 16, 1, true),
    std(0x1f2733, { metalness: 0.5, roughness: 0.4 })
  );
  lampHead.position.set(1.5, 1.55, -3.4);
  lampHead.rotation.x = Math.PI;
  api.group.add(lampHead);
  api.group.add(box(0.05, 0.5, 0.05, 0x1f2733, 1.5, 1.25, -3.4));
  const deskLight = new THREE.PointLight(0xffd9a0, 9, 8, 2);
  deskLight.position.set(1.5, 1.4, -3.3);
  api.group.add(deskLight);

  // Bibliothèques
  bookshelf(api, -9.3, -3, Math.PI / 2);
  bookshelf(api, -9.3, 1.5, Math.PI / 2);
  api.obstacles.push({ x: -9.3, z: -0.7, r: 2.6 });

  // Meuble classeur + plante
  api.group.add(box(1.6, 2.2, 2.6, 0x2c3543, 8.6, 1.1, -4));
  api.obstacles.push({ x: 8.6, z: -4, r: 2 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.6, 16), std(0x6a4a35));
  pot.position.set(8.4, 0.3, 4.6);
  api.group.add(pot);
  const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), std(0x2f5a3a));
  leaves.position.set(8.4, 1.25, 4.6);
  api.group.add(leaves);
  api.obstacles.push({ x: 8.4, z: 4.6, r: 0.9 });

  // Canapé
  api.group.add(box(4, 0.5, 1.8, 0x3a2f42, -2, 0.35, 6));
  api.group.add(box(4, 0.9, 0.4, 0x3a2f42, -2, 0.85, 6.8));
  api.obstacles.push({ x: -2, z: 6, r: 2.3 });

  lamp(api, -7.2, 4.2, 0xffc98a, 12);
  const ambient = new THREE.HemisphereLight(0x9db4ff, 0x120e08, 0.55);
  api.group.add(ambient);
  const moon = new THREE.DirectionalLight(0xa9c6ff, 0.9);
  moon.position.set(6, 8, -6);
  api.group.add(moon);
}

function lab(api) {
  const W = 20;
  const D = 18;
  api.bounds = { minX: -9.2, maxX: 9.2, minZ: -8.2, maxZ: 8.2 };
  api.spawn = [0, 5.6];
  api.accent = 0x7fb2e5;
  api.fog = 0x0a1118;

  const floorTex = tileTexture("#c9d3dc", "#9fadb9", 14);
  api.group.add(flat(W, D, 0xffffff, 0, 0, 0, { material: std(0xffffff, { map: floorTex, roughness: 0.35 }) }));
  api.group.add(box(W, 5.4, 0.4, 0x18222e, 0, 2.7, -D / 2));
  api.group.add(box(0.4, 5.4, D, 0x18222e, -W / 2, 2.7, 0));
  api.group.add(box(0.4, 5.4, D, 0x18222e, W / 2, 2.7, 0));

  // Paillasses
  api.group.add(box(16, 0.9, 1.4, 0x2c3a48, 0, 0.45, -8));
  api.group.add(box(16.2, 0.1, 1.5, 0xd7e0e8, 0, 0.95, -8));
  api.obstacles.push({ x: 0, z: -8, r: 4.5 });

  // Moniteurs
  for (let i = 0; i < 3; i += 1) {
    const x = -4 + i * 4;
    api.group.add(box(2.2, 1.2, 0.12, 0x0b1420, x, 1.75, -8.2));
    api.group.add(glow(0x2f7fb5, x, 1.75, -8.12, 2, 1));
  }

  // Armoires vitrées
  for (let i = 0; i < 2; i += 1) {
    const cabinet = box(1.2, 3, 3.4, 0xbfd6e6, -8.8, 1.5, -3 + i * 4, {
      material: new THREE.MeshStandardMaterial({
        color: 0xbfd6e6,
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        metalness: 0.2,
      }),
    });
    api.group.add(cabinet);
  }
  api.obstacles.push({ x: -8.8, z: -1, r: 2.6 });

  // Table centrale + microscope
  api.group.add(box(3.4, 0.12, 1.8, 0xe4ebf1, 0, 0.92, -0.6));
  api.group.add(box(0.14, 0.9, 1.6, 0x9aa8b5, -1.5, 0.45, -0.6));
  api.group.add(box(0.14, 0.9, 1.6, 0x9aa8b5, 1.5, 0.45, -0.6));
  api.obstacles.push({ x: 0, z: -0.6, r: 2 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.12, 20), std(0x2a3644, { metalness: 0.6, roughness: 0.3 }));
  base.position.set(0.3, 1.04, -0.6);
  api.group.add(base);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), std(0x2a3644, { metalness: 0.7, roughness: 0.3 }));
  arm.position.set(0.3, 1.5, -0.6);
  arm.rotation.z = 0.22;
  api.group.add(arm);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.3, 16), std(0x121a24, { metalness: 0.8, roughness: 0.25 }));
  lens.position.set(0.2, 1.95, -0.6);
  lens.rotation.z = 0.4;
  api.group.add(lens);

  // Éprouvettes lumineuses
  const colors = [0x4fd1c5, 0x9f7aea, 0xf6ad55];
  colors.forEach((color, i) => {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 14), std(color, { emissive: color, emissiveIntensity: 0.7 }));
    tube.position.set(-4.4 + i * 0.5, 1.28, -8);
    api.group.add(tube);
  });

  // Écran mural
  api.group.add(box(6, 3.2, 0.2, 0x0a1420, 6.4, 2.8, -8.2));
  api.group.add(glow(0x1f6f9e, 6.4, 2.8, -8.08, 5.6, 2.8));

  // Étagère à preuves, caisses et tabourets : le laboratoire doit être habité.
  api.group.add(box(0.6, 2.6, 3.6, 0x33414f, 8.7, 1.3, 1.8));
  for (let i = 0; i < 3; i += 1) {
    api.group.add(box(0.5, 0.12, 3.4, 0x9aa8b5, 8.7, 0.55 + i * 0.8, 1.8));
  }
  api.obstacles.push({ x: 8.7, z: 1.8, r: 1.9 });
  api.group.add(box(1.1, 0.9, 1.1, 0x4a3a2a, -6.8, 0.45, 4.6));
  api.group.add(box(0.9, 0.7, 0.9, 0x3f3122, -6.6, 1.15, 4.5));
  api.obstacles.push({ x: -6.7, z: 4.6, r: 1.3 });
  [-1.9, 1.9].forEach((x) => {
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.55, 14), std(0x2f3b48));
    stool.position.set(x, 0.28, 1.1);
    stool.castShadow = true;
    api.group.add(stool);
  });
  for (let i = 0; i < 5; i += 1) {
    api.group.add(box(0.42, 0.04, 0.3, 0xe8e3d4, -3 + i * 0.5, 1.02, -7.7, { cast: false }));
  }

  const ambient = new THREE.HemisphereLight(0xbfe0ff, 0x0a1018, 1.1);
  api.group.add(ambient);
  const top = new THREE.DirectionalLight(0xdff0ff, 1.5);
  top.position.set(3, 9, 2);
  top.castShadow = true;
  top.shadow.mapSize.set(1024, 1024);
  top.shadow.camera.left = -12;
  top.shadow.camera.right = 12;
  top.shadow.camera.top = 12;
  top.shadow.camera.bottom = -12;
  api.group.add(top);
  lamp(api, 0, 1.6, 0x9fd8ff, 8);
}

function library(api) {
  const W = 22;
  const D = 20;
  api.bounds = { minX: -10, maxX: 10, minZ: -9, maxZ: 9 };
  api.spawn = [0, 6.4];
  api.accent = 0xe0b070;
  api.fog = 0x0b0d12;

  api.group.add(flat(W, D, 0x2e2418, 0, 0, 0, { mat: { roughness: 0.95 } }));
  api.group.add(flat(9, 6, 0x4a2a30, 0, 0.01, 2));
  api.group.add(box(W, 6.4, 0.4, 0x1b1a22, 0, 3.2, -D / 2));
  api.group.add(box(0.4, 6.4, D, 0x1b1a22, -W / 2, 3.2, 0));
  api.group.add(box(0.4, 6.4, D, 0x1b1a22, W / 2, 3.2, 0));

  // Rayonnages
  for (let i = 0; i < 4; i += 1) {
    bookshelf(api, -9.4, -6 + i * 3.6, Math.PI / 2, 8);
    bookshelf(api, 9.4, -6 + i * 3.6, -Math.PI / 2, 8);
  }
  // Un obstacle par rayonnage : les allées restent largement praticables.
  for (let i = 0; i < 4; i += 1) {
    const z = -6 + i * 3.6;
    api.obstacles.push({ x: -9.4, z, r: 1.4 }, { x: 9.4, z, r: 1.4 });
  }
  bookshelf(api, 0, -8.6, 0, 16);
  api.obstacles.push({ x: 0, z: -8.6, r: 1.8 });

  // Table de lecture
  api.group.add(box(4, 0.14, 2, 0x5a4026, 0, 0.94, 2));
  api.group.add(box(0.2, 0.9, 1.8, 0x3f2c1a, -1.8, 0.45, 2));
  api.group.add(box(0.2, 0.9, 1.8, 0x3f2c1a, 1.8, 0.45, 2));
  api.obstacles.push({ x: 0, z: 2, r: 1.5 });

  // Chaises
  [-3.9, 3.9].forEach((x) => {
    api.group.add(box(0.8, 0.1, 0.8, 0x3a2c1e, x, 0.5, 2));
    api.group.add(box(0.8, 0.9, 0.1, 0x3a2c1e, x, 0.95, 2.4));
    api.obstacles.push({ x, z: 2, r: 0.6 });
  });

  // Lampes de lecture
  [1.4, -1.4].forEach((x) => {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.3, 14, 1, true), std(0x2f4a3a));
    shade.position.set(x, 1.7, 2);
    shade.rotation.x = Math.PI;
    api.group.add(shade);
    api.group.add(box(0.05, 0.6, 0.05, 0x2f4a3a, x, 1.4, 2));
    const light = new THREE.PointLight(0xffcf94, 8, 9, 2);
    light.position.set(x, 1.6, 2);
    api.group.add(light);
  });

  api.group.add(new THREE.HemisphereLight(0xb9c8ff, 0x14100a, 0.4));
  const moon = new THREE.DirectionalLight(0x9db4ff, 0.7);
  moon.position.set(-6, 9, 4);
  api.group.add(moon);
}

function city(api) {
  const W = 44;
  const D = 44;
  api.bounds = { minX: -13.5, maxX: 13.5, minZ: -9.5, maxZ: 11 };
  api.spawn = [0, 8.5];
  api.accent = 0x8fa8e8;
  api.fog = 0x05070c;

  api.group.add(flat(W, D, 0x14171f, 0, 0, 0, { mat: { roughness: 0.8 } }));
  // Trottoirs
  api.group.add(box(W, 0.18, 3, 0x2a2f3a, 0, 0.09, -7.6));
  api.group.add(box(W, 0.18, 3, 0x2a2f3a, 0, 0.09, 7.6));
  // Marquages
  for (let i = -10; i <= 10; i += 3) {
    api.group.add(box(1.6, 0.02, 0.18, 0xb9b3a4, i, 0.03, 0));
  }

  // Immeubles
  const blocks = [
    [-12, -13, 7, 10, 8],
    [-4, -14, 6, 14, 7],
    [3, -13, 8, 9, 8],
    [11, -14, 6, 12, 7],
    [-11, 14, 7, 11, 8],
    [-3, 15, 6, 8, 7],
    [4, 14, 8, 13, 8],
    [12, 15, 6, 10, 7],
  ];
  blocks.forEach(([x, z, w, h, d]) => {
    api.group.add(box(w, h, d, 0x1a1f2b, x, h / 2, z));
    for (let wy = 2; wy < h - 1; wy += 2.4) {
      for (let wx = -w / 2 + 1; wx < w / 2 - 0.6; wx += 1.6) {
        if ((wx + wy) % 3 < 1.6) {
          api.group.add(glow(0xe8c874, x + wx, wy, z + d / 2 + 0.03, 0.7, 0.9));
        }
      }
    }
    api.obstacles.push({ x, z, r: Math.max(w, d) / 2 + 0.6 });
  });

  // Lampadaires
  [-9, -3, 3, 9].forEach((x) => {
    api.group.add(box(0.16, 4.4, 0.16, 0x2b3140, x, 2.2, -5.6));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe1a8 }));
    head.position.set(x, 4.4, -5.6);
    api.group.add(head);
    const light = new THREE.PointLight(0xffd08a, 12, 13, 2);
    light.position.set(x, 4.2, -5.6);
    api.group.add(light);
  });

  // Voiture garée
  api.group.add(box(3.4, 0.7, 1.6, 0x1f2733, -7.6, 0.6, 5.4));
  api.group.add(box(1.8, 0.6, 1.4, 0x2a3444, -7.6, 1.2, 5.4));
  api.obstacles.push({ x: -7.6, z: 5.4, r: 2 });

  // Lune
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 18), new THREE.MeshBasicMaterial({ color: 0xdfe8ff }));
  moonMesh.position.set(-16, 16, -26);
  api.group.add(moonMesh);

  api.group.add(new THREE.HemisphereLight(0x4a5a8a, 0x05070c, 0.32));
  const moonLight = new THREE.DirectionalLight(0x9fb4e8, 0.55);
  moonLight.position.set(-8, 14, -10);
  api.group.add(moonLight);
}

function house(api) {
  const W = 20;
  const D = 16;
  api.bounds = { minX: -9.2, maxX: 9.2, minZ: -7.2, maxZ: 7.2 };
  api.spawn = [0, 5.4];
  api.accent = 0xd9736b;
  api.fog = 0x0d0a10;

  api.group.add(flat(W, D, 0x352a20, 0, 0, 0, { mat: { roughness: 0.95 } }));
  api.group.add(flat(8, 5, 0x4a2f33, 0, 0.01, 1.4));
  api.group.add(box(W, 5.2, 0.4, 0x22202a, 0, 2.6, -D / 2));
  api.group.add(box(0.4, 5.2, D, 0x22202a, -W / 2, 2.6, 0));
  api.group.add(box(0.4, 5.2, D, 0x22202a, W / 2, 2.6, 0));
  api.group.add(box(W, 5.2, 0.4, 0x1c1a22, 0, 2.6, D / 2));

  // Fenêtre lune
  api.group.add(glow(0x2b3a6a, -6.6, 2.9, -7.75, 3, 2.4));
  // Cheminée
  api.group.add(box(3, 2.2, 0.5, 0x3a3238, 6.6, 1.1, -7.7));
  api.group.add(glow(0xff8a3d, 6.6, 0.9, -7.4, 2, 1.2));
  const fire = new THREE.PointLight(0xff9a4d, 12, 10, 2);
  fire.position.set(6.6, 1.2, -6.6);
  api.group.add(fire);

  // Canapé + table
  api.group.add(box(4.2, 0.5, 1.9, 0x3b3244, -3.4, 0.35, -3.4));
  api.group.add(box(4.2, 0.9, 0.4, 0x3b3244, -3.4, 0.85, -4.3));
  api.obstacles.push({ x: -3.4, z: -3.4, r: 2.4 });
  api.group.add(box(3, 0.12, 1.6, 0x4a3a2a, 0.4, 0.85, 1.4));
  api.group.add(box(0.16, 0.8, 1.4, 0x3a2c1e, -0.9, 0.42, 1.4));
  api.group.add(box(0.16, 0.8, 1.4, 0x3a2c1e, 1.7, 0.42, 1.4));
  api.obstacles.push({ x: 0.4, z: 1.4, r: 2 });
  api.group.add(box(2.6, 0.7, 0.8, 0x2a2f3a, 5.6, 0.35, 4.4));
  api.obstacles.push({ x: 5.6, z: 4.4, r: 1.8 });

  // Ruban de police
  api.group.add(box(7, 0.08, 0.12, 0xf0c94a, -5.2, 1.1, -1.2, { rotY: 0.2 }));
  api.group.add(box(7, 0.08, 0.12, 0xf0c94a, -5.2, 1.1, -1.9, { rotY: 0.2 }));

  lamp(api, 2.4, -1.4, 0xffc98a, 9);
  api.group.add(new THREE.HemisphereLight(0x8a90c0, 0x140f12, 0.4));
  const key = new THREE.DirectionalLight(0xc8b8ff, 0.6);
  key.position.set(-4, 8, 3);
  api.group.add(key);
}

function rooftop(api) {
  const W = 24;
  const D = 24;
  api.bounds = { minX: -10, maxX: 10, minZ: -9, maxZ: 9 };
  api.spawn = [0, 6.4];
  api.accent = 0xc9c9d6;
  api.fog = 0x060810;

  api.group.add(flat(W, D, 0x1d2029, 0, 0, 0, { mat: { roughness: 0.9 } }));
  // Garde-corps
  api.group.add(box(W, 1.1, 0.4, 0x2b3040, 0, 0.55, -D / 2));
  api.group.add(box(W, 1.1, 0.4, 0x2b3040, 0, 0.55, D / 2));
  api.group.add(box(0.4, 1.1, D, 0x2b3040, -W / 2, 0.55, 0));
  api.group.add(box(0.4, 1.1, D, 0x2b3040, W / 2, 0.55, 0));

  // Blocs techniques
  api.group.add(box(2.4, 1.4, 2.4, 0x30364a, -6, 0.7, -4));
  api.group.add(box(2.4, 1.4, 2.4, 0x30364a, 6.4, 0.7, 3.4));
  api.obstacles.push({ x: -6, z: -4, r: 1.9 }, { x: 6.4, z: 3.4, r: 1.9 });
  // Antenne
  api.group.add(box(0.14, 6, 0.14, 0x3a4152, 7.4, 3, -5.4));
  api.group.add(box(2, 0.1, 0.1, 0x3a4152, 7.4, 5.6, -5.4));

  // Lune + étoiles
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 26, 20), new THREE.MeshBasicMaterial({ color: 0xe8eeff }));
  moon.position.set(8, 14, -18);
  api.group.add(moon);
  const starGeo = new THREE.BufferGeometry();
  const starCount = 220;
  const pos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 70;
    pos[i * 3 + 1] = 6 + Math.random() * 22;
    pos[i * 3 + 2] = -30 - Math.random() * 20;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  api.group.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdde6ff, size: 0.22 })));

  // Skyline au loin
  for (let i = 0; i < 14; i += 1) {
    const h = 3 + Math.random() * 9;
    api.group.add(box(3 + Math.random() * 3, h, 3, 0x11141d, -26 + i * 4.2, h / 2 - 6, -26));
  }

  const moonLight = new THREE.DirectionalLight(0xb9c8ff, 1.1);
  moonLight.position.set(9, 12, -6);
  api.group.add(moonLight);
  api.group.add(new THREE.HemisphereLight(0x5a6a9a, 0x080a10, 0.5));
}

export function buildWorld(location) {
  const api = { group: new THREE.Group(), obstacles: [] };
  const builders = { office, lab, library, city, house, rooftop, museum: library };
  (builders[location] || office)(api);
  const environments = {
    office: "/assets/models/environments/bureau_detective.glb",
    // Le chapitre « Le numéro de la plaque » réutilise aussi le vrai bureau 3D.
    house: "/assets/models/environments/bureau_detective.glb",
    city: "/assets/models/environments/ville.glb",
    museum: "/assets/models/environments/musee_antiquites.glb",
  };
  api.environmentUrl = environments[location] || null;
  return api;
}