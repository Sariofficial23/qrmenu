"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const fract = (x: number) => x - Math.floor(x);

/** Warm "dust in a light beam" particles. Rendered only on capable devices (see HeroFx). */
function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const a = new THREE.Color("#FF7900");
    const b = new THREE.Color("#FFB347");
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread (stable between renders).
      const r1 = fract(Math.sin(i * 12.9898) * 43758.5453);
      const r2 = fract(Math.sin(i * 78.233) * 12345.6789);
      const r3 = fract(Math.sin(i * 37.719) * 98765.4321);
      positions[i * 3] = (r1 - 0.5) * 9;
      positions[i * 3 + 1] = (r2 - 0.5) * 6;
      positions[i * 3 + 2] = (r3 - 0.5) * 4;
      speeds[i] = 0.05 + r3 * 0.18;
      const c = a.clone().lerp(b, r2);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { positions, speeds, colors };
  }, [count]);

  useFrame((state, delta) => {
    const p = ref.current;
    if (!p) return;
    const attr = p.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * delta;
      arr[i * 3] += Math.sin(t * 0.3 + i) * 0.0015;
      if (arr[i * 3 + 1] > 3) arr[i * 3 + 1] = -3;
    }
    attr.needsUpdate = true;
    p.rotation.y = THREE.MathUtils.lerp(p.rotation.y, state.pointer.x * 0.12, 0.03);
    p.rotation.x = THREE.MathUtils.lerp(p.rotation.x, -state.pointer.y * 0.06, 0.03);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.028} vertexColors transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

export default function Particles({ count = 700 }: { count?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={host} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      >
        <Dust count={count} />
      </Canvas>
    </div>
  );
}
