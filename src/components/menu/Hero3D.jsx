import { useEffect, useRef } from "react";
import * as THREE from "three";
import { loadCharacter } from "@/lib/game/models";

// Vitrine 3D du menu : le personnage principal tourne lentement sous un projecteur.
export default function Hero3D() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    camera.position.set(0, 1.15, 3.9);
    camera.lookAt(0, 0.78, 0);

    scene.add(new THREE.HemisphereLight(0x93b7ff, 0x080a12, 0.7));
    const key = new THREE.DirectionalLight(0xffe2b0, 2.4);
    key.position.set(2.6, 4.4, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa8ff, 2.2);
    rim.position.set(-3.4, 2.4, -2.6);
    scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.5, 48),
      new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.09, 64),
      new THREE.MeshBasicMaterial({ color: 0xd8b26a, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    scene.add(ring);

    const dust = new THREE.BufferGeometry();
    const count = 140;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 4.4;
      positions[i * 3 + 1] = Math.random() * 2.6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    dust.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const motes = new THREE.Points(
      dust,
      new THREE.PointsMaterial({ color: 0xe8cf9a, size: 0.022, transparent: true, opacity: 0.7, depthWrite: false })
    );
    scene.add(motes);

    let model = null;
    let mixer = null;
    let alive = true;
    loadCharacter("conan").then((object) => {
      if (!alive) return;
      model = object;
      model.position.y = 0.02;
      scene.add(model);
      mixer = object.userData.mixer || null;
    });

    const clock = new THREE.Clock();
    let frame = 0;
    const render = () => {
      frame = requestAnimationFrame(render);
      const t = clock.getElapsedTime();
      if (model) {
        model.rotation.y = Math.sin(t * 0.32) * 0.55 + 0.15;
        model.position.y = 0.02 + Math.sin(t * 1.1) * 0.018;
      }
      if (mixer) mixer.update(1 / 60);
      motes.rotation.y = t * 0.05;
      ring.material.opacity = 0.35 + Math.sin(t * 1.4) * 0.14;
      renderer.render(scene, camera);
    };
    render();

    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      if (model) {
        scene.remove(model);
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className="h-full w-full" role="img" aria-label="كونان ثلاثي الأبعاد تحت ضوء الكشاف" />;
}