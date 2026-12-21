// Moteur 3D du jeu : personnage jouable, caméra 3e personne, interactions, projecteur.
import * as THREE from "three";
import { loadCharacter } from "./models";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { buildWorld } from "./worlds";

const KIND_COLOR = { talk: 0x7fb2e5, clue: 0xd8b26a, puzzle: 0xd9736b };

function makeLabel(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(8,11,18,0.82)";
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(6, 26, 500, 76, 24);
    ctx.fill();
  } else {
    ctx.fillRect(6, 26, 500, 76);
  }
  ctx.strokeStyle = "rgba(216,178,106,0.65)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f2e3c4";
  ctx.font = "700 40px Cairo, Noto Sans Arabic, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.direction = "rtl";
  ctx.fillText(text, 256, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }));
  sprite.scale.set(2.6, 0.65, 1);
  return sprite;
}

export class GameEngine {
  constructor(host, { mission, onEvent }) {
    this.host = host;
    this.mission = mission;
    this.onEvent = onEvent || (() => {});
    this.keys = new Set();
    this.virtual = { x: 0, z: 0 };
    this.camYaw = 0;
    this.camPitch = 0.28;
    this.camDist = 6.6;
    this.paused = true;
    this.searchMode = false;
    this.aerial = false;
    this.huntActive = false;
    this.fugitive = null;
    this.markers = [];
    this.npcs = [];
    this.near = null;
    this.playerPos = new THREE.Vector3();
    this.searchTarget = new THREE.Vector2(0, 0);
    this.searchFound = false;
    this.clock = new THREE.Clock();
    this.disposed = false;
    this.frame = 0;
    this.drag = null;
    this.tick = this.tick.bind(this);
  }

  async init() {
    const world = buildWorld(this.mission.location);
    this.world = world;

    // Charge les vrais décors GLB fournis ; le décor procédural reste le secours.
    if (world.environmentUrl) {
      try {
        const gltf = await new GLTFLoader().loadAsync(world.environmentUrl);
        if (this.disposed) return;
        const environment = gltf.scene;
        environment.updateMatrixWorld(true);
        const originalBounds = new THREE.Box3().setFromObject(environment);
        const originalSize = new THREE.Vector3();
        originalBounds.getSize(originalSize);
        // Les GLB fournis n'ont pas la même échelle d'origine :
        // bureau (6 m), musée (19 m) et ville (187 m). On les ramène
        // à une échelle cohérente avec des personnages d'environ 1,3–1,8 m.
        const targetSpan = this.mission.location === "city" ? 90 : this.mission.location === "museum" ? 18 : 12;
        environment.scale.setScalar(targetSpan / Math.max(originalSize.x, originalSize.z, 0.001));
        environment.updateMatrixWorld(true);
        const scaledBounds = new THREE.Box3().setFromObject(environment);
        environment.position.x -= (scaledBounds.min.x + scaledBounds.max.x) / 2;
        environment.position.z -= (scaledBounds.min.z + scaledBounds.max.z) / 2;
        environment.position.y -= scaledBounds.min.y;

        world.group.clear();
        world.group.add(environment);
        world.group.add(new THREE.HemisphereLight(0xdce8ff, 0x55505a, 1.25));
        const environmentKey = new THREE.DirectionalLight(0xffffff, 1.35);
        environmentKey.position.set(8, 16, 10);
        environmentKey.castShadow = true;
        world.group.add(environmentKey);

        if (this.mission.location === "museum") {
          const exhibit = new THREE.Group();
          const gold = new THREE.MeshStandardMaterial({ color: 0xd7a92f, metalness: 0.78, roughness: 0.22 });
          const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 0.28, 32), new THREE.MeshStandardMaterial({ color: 0x282b32, metalness: 0.35, roughness: 0.45 }));
          pedestal.position.y = 0.14;
          const eggPoints = [];
          for (let i = 0; i <= 24; i += 1) {
            const v = i / 24;
            eggPoints.push(new THREE.Vector2(0.38 * Math.sin(Math.PI * v) * (1 - 0.22 * v), 0.28 + v * 1.12));
          }
          const egg = new THREE.Mesh(new THREE.LatheGeometry(eggPoints, 32), gold);
          egg.position.y = 0.28;
          const glass = new THREE.Mesh(
            new THREE.CylinderGeometry(0.62, 0.62, 1.75, 32, 1, true),
            new THREE.MeshPhysicalMaterial({ color: 0xcfe5f5, transparent: true, opacity: 0.13, roughness: 0.08, metalness: 0.05, side: THREE.DoubleSide })
          );
          glass.position.y = 1.08;
          exhibit.add(pedestal, egg, glass);
          exhibit.position.set(0, 0, 0);
          world.group.add(exhibit);
        }

        const finalBounds = new THREE.Box3().setFromObject(environment);
        world.bounds = {
          minX: finalBounds.min.x + 0.8,
          maxX: finalBounds.max.x - 0.8,
          minZ: finalBounds.min.z + 0.8,
          maxZ: finalBounds.max.z - 0.8,
        };
        world.spawn = [0, Math.max(world.bounds.minZ + 2, Math.min(world.bounds.maxZ - 2, 5))];
        world.obstacles = [];
        world.collisionMeshes = [];
        environment.traverse((node) => {
          if (!node.isMesh) return;
          node.castShadow = true;
          node.receiveShadow = true;
          world.collisionMeshes.push(node);
        });
        world.environmentLoaded = true;
      } catch (error) {
        console.warn("Environnement GLB non chargé ; décor de secours conservé :", world.environmentUrl, error);
      }
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    this.host.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(world.fog || 0x070b14);
    scene.fog = new THREE.Fog(world.fog || 0x070b14, 16, 42);
    scene.add(world.group);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);
    this.camera = camera;

    const [conan, ...npcModels] = await Promise.all([
      loadCharacter("conanWalk"),
      ...this.mission.npcs.map((npc) => loadCharacter(npc.kind)),
    ]);
    if (this.disposed) return;

    // Joueur
    this.player = new THREE.Group();
    this.player.add(conan);
    this.playerModel = conan;
    // Dans la ville, les modèles paraissaient trop grands par rapport aux rues.
    // La ville GLB est agrandie et les personnages sont légèrement réduits.
    this.characterScale = this.mission.location === "city" ? 0.78 : 1;
    conan.scale.multiplyScalar(this.characterScale);
    this.player.position.set(world.spawn[0], 0, world.spawn[1]);
    this.playerPos.copy(this.player.position);
    scene.add(this.player);

    // PNJ
    this.mission.npcs.forEach((npc, index) => {
      const model = npcModels[index];
      if (!model) return;
      const group = new THREE.Group();
      if (this.characterScale !== 1) model.scale.multiplyScalar(this.characterScale);
      group.add(model);
      group.position.set(npc.pos[0], 0, npc.pos[1]);
      group.rotation.y = npc.rot || 0;
      const label = makeLabel(
        npc.kind === "kogoro"
          ? "كوغورو موري"
          : npc.kind === "prof"
            ? "الدكتور أغاسا"
            : npc.kind === "kid"
              ? "كايتو كيد"
              : "Personnage"
      );
      label.position.set(0, this.mission.location === "city" ? 1.75 : 2.25, 0);
      group.add(label);
      scene.add(group);
      this.npcs.push({ group, model, base: group.position.clone(), phase: Math.random() * 6 });
    });

    // Kaito Kid en fuite (finale dans la ville)
    if (this.mission.hunt) {
      const kidModel = await loadCharacter("kid");
      if (this.disposed) return;
      if (this.characterScale !== 1) kidModel.scale.multiplyScalar(this.characterScale);
      const group = new THREE.Group();
      group.add(kidModel);
      const [fx, fz] = this.mission.hunt.waypoints[0];
      group.position.set(fx, 0, fz);
      group.visible = false;
      const kidLabel = makeLabel("كايتو كيد");
      kidLabel.position.set(0, this.mission.location === "city" ? 1.75 : 2.25, 0);
      group.add(kidLabel);
      scene.add(group);
      this.fugitive = { group, model: kidModel, index: 0, escapes: 0, target: null, caught: false };
    }

    // Repères d'interaction
    this.mission.steps.forEach((step) => this.addMarker(step));

    // Lumières pour le mode projecteur
    this.dimLights = [];
    scene.traverse((node) => {
      if (node.isHemisphereLight || node.isDirectionalLight) this.dimLights.push({ node, base: node.intensity });
    });

    if (this.mission.location === "city") {
      this.suspect = await this.createSuspect();
    }

    this.spot = new THREE.SpotLight(0xfff3cf, 0, 40, 0.42, 0.55, 1.4);
    this.spot.position.set(0, 14, 6);
    this.spot.target.position.set(0, 0, 0);
    scene.add(this.spot, this.spot.target);

    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.pointer = new THREE.Vector2();

    this.bindEvents();
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(this.host);

    this.clock.start();
    this.tick();
    this.onEvent("ready", {});
  }

  async createSuspect() {
    const model = await loadCharacter("kidSuspect");
    if (this.characterScale !== 1) model.scale.multiplyScalar(this.characterScale);
    const group = new THREE.Group();
    group.add(model);
    group.position.set(-7.4, 0, -3.4);
    group.rotation.y = 0.6;
    group.traverse((node) => {
      if (node.isMesh && node.material) {
        node.material = node.material.clone();
        node.material.emissive = new THREE.Color(0x1a1d26);
        node.material.emissiveIntensity = 0.4;
      }
    });
    this.scene.add(group);
    return group;
  }

  addMarker(step) {
    if (step.auto) return;
    const color = KIND_COLOR[step.type] || 0xd8b26a;
    let pos = step.pos;
    if (!pos && step.type === "talk") {
      const npc = this.mission.npcs.find((n) => n.kind === step.npc);
      pos = npc ? [npc.pos[0], npc.pos[1] + 1.4] : [0, 0];
    }
    if (!pos) return;
    const group = new THREE.Group();
    group.position.set(pos[0], 0, pos[1]);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.035, 8, 40),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.6, roughness: 0.3 })
    );
    core.position.y = 1.15;
    group.add(core);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 16, 12),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12 })
    );
    halo.position.y = 1.15;
    group.add(halo);

    const label = makeLabel(step.label);
    label.position.set(0, 1.95, 0);
    group.add(label);

    this.scene.add(group);
    this.markers.push({ id: step.id, group, core, ring, position: new THREE.Vector3(pos[0], 0, pos[1]) });
  }

  removeMarker(id) {
    const marker = this.markers.find((m) => m.id === id);
    if (!marker) return;
    this.scene.remove(marker.group);
    this.markers = this.markers.filter((m) => m.id !== id);
    if (this.near === id) {
      this.near = null;
      this.onEvent("near", null);
    }
  }

  bindEvents() {
    this.onKeyDown = (event) => {
      const target = event.target;
      const typing =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (typing) return;
      if (!event.key) return;
      const key = event.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
      this.keys.add(key);
      if (key === "e" || key === "enter") this.interact();
      if (key === "m") this.toggleAerial();
      if (key === "escape" && this.searchMode) {
        this.exitSearch(false);
        this.onEvent("search:exit", {});
      }
    };
    this.onKeyUp = (event) => {
      if (event?.key) this.keys.delete(event.key.toLowerCase());
    };
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);

    const el = this.renderer.domElement;
    this.onPointerDown = (event) => {
      el.setPointerCapture?.(event.pointerId);
      this.drag = { x: event.clientX, y: event.clientY, moved: 0 };
      this.updatePointer(event);
    };
    this.onPointerMove = (event) => {
      this.updatePointer(event);
      if (this.searchMode) {
        this.updateSearchTarget();
        return;
      }
      if (!this.drag) return;
      const dx = event.clientX - this.drag.x;
      const dy = event.clientY - this.drag.y;
      this.drag.moved += Math.abs(dx) + Math.abs(dy);
      this.drag.x = event.clientX;
      this.drag.y = event.clientY;
      this.camYaw -= dx * 0.005;
      this.camPitch = Math.max(-0.15, Math.min(0.95, this.camPitch + dy * 0.004));
    };
    this.onPointerUp = (event) => {
      const moved = this.drag?.moved || 0;
      this.drag = null;
      if (this.searchMode || moved > 10) return;
      this.updatePointer(event);
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.markers.map((m) => m.core),
        false
      );
      if (hits.length) {
        const marker = this.markers.find((m) => m.core === hits[0].object);
        if (marker && this.distanceTo(marker.position) < 4) this.interact(marker.id);
      }
    };
    this.onWheel = (event) => {
      event.preventDefault();
      this.camDist = Math.max(3.8, Math.min(9.5, this.camDist + event.deltaY * 0.004));
    };

    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerup", this.onPointerUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
  }

  updatePointer(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  updateSearchTarget() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hit)) {
      this.searchTarget.set(
        Math.max(-13, Math.min(13, hit.x)),
        Math.max(-9, Math.min(10, hit.z))
      );
    }
  }

  distanceTo(position) {
    return Math.hypot(this.player.position.x - position.x, this.player.position.z - position.z);
  }

  setPaused(value) {
    this.paused = value;
    this.keys.clear();
    this.virtual = { x: 0, z: 0 };
  }

  setVirtualDirection(x, z) {
    this.virtual = { x, z };
  }

  interact(id) {
    const targetId = id || this.near;
    if (!targetId) return;
    const marker = this.markers.find((m) => m.id === targetId);
    if (!marker) return;
    if (this.distanceTo(marker.position) > 4) return;
    this.onEvent("interact", targetId);
  }

  enterSearch() {
    if (this.searchMode) return;
    this.searchMode = true;
    this.paused = true;
    this.dimLights.forEach(({ node, base }) => {
      node.intensity = base * 0.12;
    });
    this.spot.intensity = 260;
    this.scene.fog.near = 8;
    this.scene.fog.far = 30;
    if (this.suspect) this.suspect.visible = true;
    this.onEvent("search:start", {});
  }

  exitSearch(found) {
    this.searchMode = false;
    this.spot.intensity = 0;
    this.dimLights.forEach(({ node, base }) => {
      node.intensity = base;
    });
    this.scene.fog.near = 16;
    this.scene.fog.far = 42;
    this.paused = false;
    if (found) {
      this.searchFound = true;
      const light = new THREE.PointLight(0xffd9a0, 30, 14, 2);
      light.position.set(this.suspect.position.x, 3, this.suspect.position.z);
      this.scene.add(light);
    }
  }

  // Vue aérienne : la caméra monte au-dessus du quartier (touche M).
  applyAerialFog() {
    if (!this.scene?.fog) return;
    this.scene.fog.near = this.aerial ? 55 : 16;
    this.scene.fog.far = this.aerial ? 150 : 42;
  }

  toggleAerial() {
    if (!this.mission.aerial) return;
    this.aerial = !this.aerial;
    this.keys.clear();
    this.virtual = { x: 0, z: 0 };
    this.applyAerialFog();
    this.onEvent("aerial", this.aerial);
  }

  setAerial(value) {
    if (!this.mission.aerial) return;
    this.aerial = Boolean(value);
    this.keys.clear();
    this.virtual = { x: 0, z: 0 };
    this.applyAerialFog();
    this.onEvent("aerial", this.aerial);
  }

  // Traque : Kaito Kid apparaît puis fuit dès que Conan approche.
  startHunt() {
    if (!this.fugitive || this.huntActive) return;
    this.huntActive = true;
    this.fugitive.group.visible = true;
    this.onEvent("hunt:start", {});
  }

  updateFugitive(dt) {
    const fugitive = this.fugitive;
    if (!fugitive || !this.huntActive || this.paused) return;

    if (fugitive.target) {
      if (fugitive.model?.userData?.action) fugitive.model.userData.action.paused = false;
      const dx = fugitive.target[0] - fugitive.group.position.x;
      const dz = fugitive.target[1] - fugitive.group.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.2) {
        fugitive.target = null;
        if (fugitive.model?.userData?.action) fugitive.model.userData.action.paused = true;
      } else {
        const step = Math.min(dist, 6.5 * dt);
        fugitive.group.position.x += (dx / dist) * step;
        fugitive.group.position.z += (dz / dist) * step;
        fugitive.group.rotation.y = Math.atan2(dx, dz);
        fugitive.model?.userData?.mixer?.update(dt);
      }
      return;
    }

    const distance = Math.hypot(
      this.player.position.x - fugitive.group.position.x,
      this.player.position.z - fugitive.group.position.z
    );
    const angle = Math.atan2(
      this.player.position.x - fugitive.group.position.x,
      this.player.position.z - fugitive.group.position.z
    );
    let delta = angle - fugitive.group.rotation.y;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    fugitive.group.rotation.y += delta * 0.06;

    if (fugitive.escapes < this.mission.hunt.escapes) {
      if (distance < 6) {
        fugitive.escapes += 1;
        const points = this.mission.hunt.waypoints;
        fugitive.index = (fugitive.index + 1) % points.length;
        fugitive.target = points[fugitive.index];
        this.onEvent("hunt:fled", { escapes: fugitive.escapes });
      }
    } else if (distance < 3.2 && !fugitive.caught) {
      fugitive.caught = true;
      this.onEvent("hunt:caught", {});
    }
  }

  updatePlayer(dt) {
    const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    let ix = 0;
    let iz = 0;
    if (this.keys.has("z") || this.keys.has("w") || this.keys.has("arrowup")) iz += 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) iz -= 1;
    if (this.keys.has("q") || this.keys.has("a") || this.keys.has("arrowleft")) ix -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) ix += 1;
    ix += this.virtual.x;
    iz += this.virtual.z;

    const move = new THREE.Vector3().addScaledVector(forward, iz).addScaledVector(right, ix);
    const speed = this.keys.has("shift") ? 7 : 4.4;
    if (move.lengthSq() > 0.001) {
      move.normalize().multiplyScalar(speed * dt);
      const next = this.player.position.clone().add(move);
      const bounds = this.world.bounds;
      next.x = Math.max(bounds.minX, Math.min(bounds.maxX, next.x));
      next.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, next.z));
      this.world.obstacles.forEach((obstacle) => {
        const dx = next.x - obstacle.x;
        const dz = next.z - obstacle.z;
        const dist = Math.hypot(dx, dz);
        const min = obstacle.r + 0.45;
        if (dist < min && dist > 0.0001) {
          next.x = obstacle.x + (dx / dist) * min;
          next.z = obstacle.z + (dz / dist) * min;
        }
      });
      if (this.world.collisionMeshes?.length) {
        const direction = new THREE.Vector3(move.x, 0, move.z).normalize();
        const origin = this.player.position.clone().add(new THREE.Vector3(0, 0.9, 0));
        this.collisionRay ||= new THREE.Raycaster();
        this.collisionRay.set(origin, direction);
        this.collisionRay.far = move.length() + 0.55;
        const hit = this.collisionRay.intersectObjects(this.world.collisionMeshes, false)[0];
        if (hit) next.copy(this.player.position);
      }
      this.player.position.copy(next);
      const targetRot = Math.atan2(move.x, move.z);
      let delta = targetRot - this.player.rotation.y;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.player.rotation.y += delta * Math.min(1, dt * 12);
      this.moving = true;
    } else {
      this.moving = false;
    }
    this.playerPos.copy(this.player.position);
  }

  updateCamera(dt) {
    if (this.aerial) {
      this.camera.position.lerp(new THREE.Vector3(0, 36, 0.01), Math.min(1, dt * 3));
      this.camera.lookAt(0, 0, 0);
      return;
    }
    const target = this.player.position.clone().add(new THREE.Vector3(0, 1.25, 0));
    const cosPitch = Math.cos(this.camPitch);
    const desired = new THREE.Vector3(
      target.x + this.camDist * cosPitch * Math.sin(this.camYaw),
      target.y + this.camDist * Math.sin(this.camPitch) + 0.4,
      target.z + this.camDist * cosPitch * Math.cos(this.camYaw)
    );
    this.camera.position.lerp(desired, Math.min(1, dt * 6));
    this.camera.lookAt(target);
  }

  updateNpcs(t) {
    this.npcs.forEach((npc) => {
      npc.group.position.y = Math.sin(t * 1.3 + npc.phase) * 0.012;
      const dist = Math.hypot(this.player.position.x - npc.group.position.x, this.player.position.z - npc.group.position.z);
      if (dist < 4.5) {
        const angle = Math.atan2(
          this.player.position.x - npc.group.position.x,
          this.player.position.z - npc.group.position.z
        );
        let delta = angle - npc.group.rotation.y;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        npc.group.rotation.y += delta * 0.05;
      }
    });
  }

  updateMarkers(t) {
    let nearest = null;
    let best = 3.2;
    this.markers.forEach((marker, index) => {
      marker.core.rotation.y = t * 1.4 + index;
      marker.core.position.y = 1.15 + Math.sin(t * 2 + index) * 0.09;
      marker.ring.scale.setScalar(1 + Math.sin(t * 2.4 + index) * 0.06);
      const dist = this.distanceTo(marker.position);
      const visible = dist < 9;
      marker.group.visible = visible;
      if (dist < best) {
        best = dist;
        nearest = marker.id;
      }
    });
    if (nearest !== this.near) {
      this.near = nearest;
      const step = this.mission.steps.find((s) => s.id === nearest);
      this.onEvent("near", nearest ? { id: nearest, label: step?.label || "" } : null);
    }
  }

  updateSearch() {
    const keys = this.keys;
    const speed = 9;
    const dt = 1 / 60;
    if (keys.has("arrowleft") || keys.has("q") || keys.has("a")) this.searchTarget.x -= speed * dt;
    if (keys.has("arrowright") || keys.has("d")) this.searchTarget.x += speed * dt;
    if (keys.has("arrowup") || keys.has("z") || keys.has("w")) this.searchTarget.y -= speed * dt;
    if (keys.has("arrowdown") || keys.has("s")) this.searchTarget.y += speed * dt;
    this.searchTarget.x = Math.max(-13, Math.min(13, this.searchTarget.x));
    this.searchTarget.y = Math.max(-9, Math.min(10, this.searchTarget.y));

    const x = this.searchTarget.x;
    const z = this.searchTarget.y;
    this.spot.position.set(x, 14, z + 6);
    this.spot.target.position.set(x, 0, z);
    this.spot.target.updateMatrixWorld();

    if (!this.searchFound && this.suspect) {
      const dist = Math.hypot(this.suspect.position.x - x, this.suspect.position.z - z);
      if (dist < 3.4) {
        this.searchFound = true;
        this.onEvent("search:found", {});
      }
    }
  }

  tick() {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    if (!this.aerial && !this.paused && !this.searchMode) this.updatePlayer(dt);
    const walkAction = this.playerModel?.userData?.action;
    if (walkAction) {
      // Modèle fourni par le créateur : vraie animation de marche.
      walkAction.paused = !this.moving || this.aerial;
      this.playerModel.userData.mixer?.update(dt);
    } else if (this.moving && this.playerModel) {
      this.playerModel.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
      this.playerModel.rotation.z = Math.sin(t * 9) * 0.03;
    } else if (this.playerModel) {
      this.playerModel.position.y = Math.sin(t * 1.6) * 0.015;
      this.playerModel.rotation.z = 0;
    }
    this.updateFugitive(dt);
    this.updateCamera(dt);
    this.updateNpcs(t);
    this.updateMarkers(t);
    if (this.searchMode) this.updateSearch();
    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = this.host.clientWidth || 1;
    const h = this.host.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    const el = this.renderer?.domElement;
    if (el) {
      el.removeEventListener("pointerdown", this.onPointerDown);
      el.removeEventListener("pointermove", this.onPointerMove);
      el.removeEventListener("pointerup", this.onPointerUp);
      el.removeEventListener("wheel", this.onWheel);
      if (el.parentNode === this.host) this.host.removeChild(el);
    }
    // Seuls les décors sont libérés : les personnages GLB restent en cache.
    this.world?.group.traverse((node) => {
      if (node.isMesh) {
        node.geometry?.dispose?.();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => m?.dispose?.());
      }
    });
    this.renderer?.dispose();
  }
}