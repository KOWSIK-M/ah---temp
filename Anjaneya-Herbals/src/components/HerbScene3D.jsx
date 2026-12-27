import React, { useEffect, useRef, useState } from 'react';

/**
 * Interactive 3D apothecary mortar (Three.js, lazy-loaded).
 * Drag to rotate. Pauses off-screen, respects reduced-motion,
 * caps pixel ratio for mid-range phones. Purely decorative:
 * the shopping path never depends on it.
 */
export default function HerbScene3D() {
  const mountRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let renderer, scene, camera, group, leaves = [], dust, raf = 0, visible = true, disposed = false;
    let targetRotY = 0.4, rotY = 0.4, targetRotX = 0.12, rotX = 0.12, dragging = false, lastX = 0, lastY = 0;
    const mount = mountRef.current;
    if (!mount) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onPointerDown = (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; mount.setPointerCapture?.(e.pointerId); };
    const onPointerMove = (e) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      targetRotX = Math.max(-0.25, Math.min(0.55, targetRotX + (e.clientY - lastY) * 0.004));
      lastX = e.clientX; lastY = e.clientY;
    };
    const onPointerUp = () => { dragging = false; };

    (async () => {
      try {
        const THREE = await import('three');
        if (disposed) return;
        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
        camera.position.set(0, 2.1, 7.2);
        camera.lookAt(0, 0.55, 0);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        mount.appendChild(renderer.domElement);
        renderer.domElement.style.touchAction = 'pan-y';
        renderer.domElement.style.cursor = 'grab';

        scene.add(new THREE.AmbientLight(0xfff2dd, 0.85));
        const key = new THREE.DirectionalLight(0xffe3b3, 2.4);
        key.position.set(3.5, 6, 4);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0x9caf88, 1.1);
        rim.position.set(-5, 3, -4);
        scene.add(rim);

        group = new THREE.Group();
        scene.add(group);

        // Mortar bowl (lathe profile)
        const pts = [];
        const profile = [[0.0,0.0],[0.95,0.0],[1.05,0.12],[1.35,0.45],[1.55,0.95],[1.62,1.25],[1.55,1.32],[1.38,1.28],[1.3,0.95],[1.12,0.55],[0.7,0.38],[0.0,0.36]];
        profile.forEach(([x,y]) => pts.push(new THREE.Vector2(x,y)));
        const stone = new THREE.MeshStandardMaterial({ color: 0x4a4238, roughness: 0.55, metalness: 0.08 });
        const mortar = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), stone);
        mortar.castShadow = true; mortar.receiveShadow = true;
        group.add(mortar);

        // Turmeric powder mound inside
        const powder = new THREE.Mesh(
          new THREE.SphereGeometry(1.08, 48, 32),
          new THREE.MeshStandardMaterial({ color: 0xd9901f, roughness: 1 })
        );
        powder.scale.set(1, 0.34, 1);
        powder.position.y = 1.02;
        powder.receiveShadow = true;
        group.add(powder);

        // Pestle resting across the rim
        const pestle = new THREE.Group();
        const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 1.5, 8, 24), new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.5 }));
        handle.castShadow = true;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), handle.material);
        head.position.y = -0.95; head.scale.y = 1.25; head.castShadow = true;
        pestle.add(handle, head);
        pestle.position.set(0.85, 1.95, 0.25);
        pestle.rotation.z = 0.85;
        pestle.rotation.x = -0.18;
        group.add(pestle);

        // Ground shadow catcher
        const ground = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.ShadowMaterial({ opacity: 0.28 }));
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.02;
        ground.receiveShadow = true;
        group.add(ground);

        // Floating leaves
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.bezierCurveTo(0.32, 0.18, 0.4, 0.62, 0, 1.0);
        leafShape.bezierCurveTo(-0.4, 0.62, -0.32, 0.18, 0, 0);
        const leafGeo = new THREE.ShapeGeometry(leafShape, 16);
        const leafColors = [0x5c7a59, 0x7d9b6a, 0x3f6142, 0x9caf88];
        for (let i = 0; i < 16; i++) {
          const leaf = new THREE.Mesh(leafGeo, new THREE.MeshStandardMaterial({
            color: leafColors[i % leafColors.length], roughness: 0.7, side: THREE.DoubleSide,
          }));
          const angle = (i / 16) * Math.PI * 2;
          const radius = 2.15 + (i % 4) * 0.28;
          leaf.position.set(Math.cos(angle) * radius, 0.7 + (i % 5) * 0.42, Math.sin(angle) * radius);
          leaf.rotation.set(Math.random() * 0.9 - 0.45, angle, Math.random() * 0.8 - 0.4);
          const s = 0.42 + (i % 3) * 0.14;
          leaf.scale.set(s, s, s);
          leaf.userData = { baseY: leaf.position.y, phase: i * 0.7, spin: 0.15 + (i % 4) * 0.06 };
          leaves.push(leaf);
          group.add(leaf);
        }

        // Gold dust particles
        const dustCount = 220;
        const positions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
          const r = 1.6 + Math.random() * 2.2;
          const a = Math.random() * Math.PI * 2;
          positions[i * 3] = Math.cos(a) * r;
          positions[i * 3 + 1] = Math.random() * 3.4;
          positions[i * 3 + 2] = Math.sin(a) * r;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
          color: 0xc9a227, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false,
        }));
        group.add(dust);

        const resize = () => {
          const w = mount.clientWidth || 320;
          const h = mount.clientHeight || 320;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(mount);
        mount._ro = ro;

        mount.addEventListener('pointerdown', onPointerDown);
        mount.addEventListener('pointermove', onPointerMove);
        mount.addEventListener('pointerup', onPointerUp);
        mount.addEventListener('pointercancel', onPointerUp);

        const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
        io.observe(mount);
        mount._io = io;

        setReady(true);
        const clock = new THREE.Clock();
        const tick = () => {
          if (disposed) return;
          raf = requestAnimationFrame(tick);
          if (!visible) return;
          const t = clock.getElapsedTime();
          if (!dragging && !reduced) targetRotY += 0.0016;
          rotY += (targetRotY - rotY) * 0.06;
          rotX += (targetRotX - rotX) * 0.06;
          group.rotation.y = rotY;
          group.rotation.x = rotX * 0.35;
          group.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.05;
          leaves.forEach((leaf) => {
            if (!reduced) {
              leaf.position.y = leaf.userData.baseY + Math.sin(t * 1.1 + leaf.userData.phase) * 0.12;
              leaf.rotation.y += leaf.userData.spin * 0.01;
            }
          });
          if (dust && !reduced) dust.rotation.y = t * 0.03;
          renderer.render(scene, camera);
        };
        tick();
      } catch (err) {
        console.error('3D scene failed', err);
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      mount.removeEventListener('pointerdown', onPointerDown);
      mount.removeEventListener('pointermove', onPointerMove);
      mount.removeEventListener('pointerup', onPointerUp);
      mount.removeEventListener('pointercancel', onPointerUp);
      mount._ro?.disconnect();
      mount._io?.disconnect();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      scene?.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
      });
    };
  }, []);

  if (failed) {
    return (
      <div className="grid h-full min-h-72 place-items-center rounded-[2rem] bg-brand-cream/5 p-8 text-center">
        <p className="font-serif text-2xl italic text-brand-cream/80">The mortar rests — your browser skipped the 3D.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-80 select-none sm:min-h-96" role="img" aria-label="Interactive 3D mortar with turmeric powder and floating leaves. Drag to rotate.">
      <div ref={mountRef} className="absolute inset-0" />
      {!ready && (
        <div className="absolute inset-0 grid place-items-center">
          <p className="animate-pulse font-serif text-xl italic text-brand-cream/60">Grinding the herbs…</p>
        </div>
      )}
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand-black/35 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-cream/85 backdrop-blur">
        Drag to turn the mortar
      </p>
    </div>
  );
}
