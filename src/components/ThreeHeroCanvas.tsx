"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeHeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0.3, 6.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Architectural woven textile ribbon (Charcoal + White wireframe)
    const planeGeo = new THREE.PlaneGeometry(11.5, 6.2, 56, 30);
    const basePositions = new Float32Array(
      (planeGeo.attributes.position.array as Float32Array).length
    );
    basePositions.set(planeGeo.attributes.position.array as Float32Array);

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.085,
    });
    const clothMesh = new THREE.Mesh(planeGeo, wireMat);
    clothMesh.rotation.x = -0.58;
    clothMesh.position.set(0, -0.45, -1.1);
    scene.add(clothMesh);

    // Signal Orange architectural torus knot accent floating in 3D space
    const knotGeo = new THREE.TorusKnotGeometry(1.15, 0.022, 160, 14, 2, 3);
    const knotMat = new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.55,
      wireframe: true,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotMesh.position.set(2.35, 0.35, -0.3);
    scene.add(knotMesh);

    // Floating fiber particles: 60% charcoal-silver, 30% white, 10% signal orange
    const particleCount = 340;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    const cWhite = new THREE.Color(0xf7f7f5);
    const cSilver = new THREE.Color(0x52525b);
    const cOrange = new THREE.Color(0xff5a1f);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      speeds[i] = 0.25 + Math.random() * 0.65;

      const r = Math.random();
      const chosen = r < 0.14 ? cOrange : r < 0.45 ? cWhite : cSilver;
      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.042,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Undulate woven textile grid
      const posAttr = planeGeo.attributes.position;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < posAttr.count; i++) {
        const ix = i * 3;
        const bx = basePositions[ix];
        const by = basePositions[ix + 1];
        const wave =
          Math.sin(bx * 0.65 + t * 0.85) * 0.24 +
          Math.cos(by * 0.85 + t * 0.65) * 0.18;
        arr[ix + 2] = wave;
      }
      posAttr.needsUpdate = true;

      knotMesh.rotation.x = t * 0.18 + pointer.y * 0.35;
      knotMesh.rotation.y = t * 0.24 + pointer.x * 0.45;

      particles.rotation.y = t * 0.03 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.05;

      camera.position.x = pointer.x * 0.35;
      camera.position.y = 0.3 + pointer.y * 0.22;
      camera.lookAt(0, 0, -0.4);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      planeGeo.dispose();
      wireMat.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-0 opacity-90"
      aria-hidden="true"
    />
  );
}
