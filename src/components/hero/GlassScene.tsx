"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  Text,
} from "@react-three/drei";
import { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const PAPER = "#fafaf7";
const INK = "#121211";

type TroikaText = THREE.Mesh & { fillOpacity: number };

/* The headline lives inside the scene so the glass can refract it. */
function Headline({
  lines,
  version,
  onReady,
}: {
  lines: [string, string, string];
  version: number;
  onReady: () => void;
}) {
  const { viewport } = useThree();
  const longest = Math.max(...lines.map((l) => l.length), 11);
  // Size to the longest line so rewritten headlines always fit
  const size = Math.min((viewport.width * 0.135 * 11.5) / longest, viewport.height * 0.2);
  const lead = size * 0.96;
  const refs = useRef<(TroikaText | null)[]>([]);
  const group = useRef<THREE.Group>(null);
  const fade = useRef(1);
  const seen = useRef(version);

  useFrame((_, delta) => {
    if (seen.current !== version) {
      seen.current = version;
      fade.current = 0;
    }
    if (fade.current >= 1) return;
    fade.current = Math.min(1, fade.current + delta * 1.6);
    const e = 1 - Math.pow(1 - fade.current, 3);
    refs.current.forEach((t, k) => {
      if (t) t.fillOpacity = Math.min(1, Math.max(0, e * 1.4 - k * 0.2));
    });
    if (group.current) group.current.position.y = size * 0.05 - (1 - e) * 0.15;
  });

  const fonts = [
    "/fonts/fraunces-latin-400-normal.woff",
    "/fonts/fraunces-latin-400-normal.woff",
    "/fonts/fraunces-latin-400-italic.woff",
  ];
  return (
    <group ref={group} position={[0, size * 0.05, 0]}>
      {lines.map((line, k) => (
        <Text
          key={k}
          ref={(t: TroikaText | null) => {
            refs.current[k] = t;
          }}
          font={fonts[k]}
          fontSize={size}
          letterSpacing={k === 2 ? -0.03 : -0.04}
          position={[0, lead * (1 - k), 0]}
          color={INK}
          anchorX="center"
          anchorY="middle"
          onSync={k === 2 ? onReady : undefined}
        >
          {line}
        </Text>
      ))}
    </group>
  );
}

const SHAPES = ["torus", "pebble", "pill"] as const;
type Shape = (typeof SHAPES)[number];

function Geometry({ shape }: { shape: Shape }) {
  if (shape === "pebble") return <icosahedronGeometry args={[1.15, 24]} />;
  if (shape === "pill") return <capsuleGeometry args={[0.62, 1.3, 24, 64]} />;
  return <torusGeometry args={[1, 0.36, 96, 192]} />;
}

function Lens() {
  const ref = useRef<THREE.Mesh>(null);
  const { viewport, size } = useThree();
  const [shape, setShape] = useState<Shape>("torus");
  const pop = useRef(1);
  const touched = useRef(false);
  const mobile = size.width < 768;
  const base = Math.min(0.62, viewport.width / 13);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const m = ref.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (state.pointer.x !== 0 || state.pointer.y !== 0) touched.current = true;
    if (touched.current) {
      target.set((state.pointer.x * viewport.width) / 2, (state.pointer.y * viewport.height) / 2, 1.6);
    } else {
      // Idle drift until the visitor moves (and always gentle on touch screens)
      target.set(Math.sin(t * 0.35) * viewport.width * 0.22, Math.cos(t * 0.27) * viewport.height * 0.12, 1.6);
    }
    m.position.lerp(target, Math.min(1, dt * (mobile ? 2 : 3.2)));

    // Tilt toward the direction of travel, plus a slow idle spin
    const vx = target.x - m.position.x;
    const vy = target.y - m.position.y;
    m.rotation.x += (vy * -0.35 + Math.sin(t * 0.4) * 0.25 - m.rotation.x) * dt * 3;
    m.rotation.y += (vx * 0.35 - m.rotation.y) * dt * 3;
    m.rotation.z += dt * 0.15;

    // Springy pop when the shape changes
    pop.current += (1 - pop.current) * Math.min(1, dt * 6);
    m.scale.setScalar(base * pop.current);
  });

  function next() {
    pop.current = 0.6;
    setShape((s) => SHAPES[(SHAPES.indexOf(s) + 1) % SHAPES.length]);
  }

  return (
    <mesh
      ref={ref}
      position={[0, 0, 1.6]}
      onClick={next}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <Geometry shape={shape} />
      <MeshTransmissionMaterial
        backside
        backsideThickness={0.4}
        samples={mobile ? 4 : 10}
        resolution={mobile ? 384 : 1024}
        transmission={1}
        thickness={0.55}
        roughness={0.02}
        ior={1.4}
        chromaticAberration={0.12}
        anisotropy={0.25}
        distortion={0.15}
        distortionScale={0.4}
        temporalDistortion={0.06}
        color="#ffffff"
        background={new THREE.Color(PAPER)}
      />
    </mesh>
  );
}

export default function GlassScene({
  lines,
  version,
  active = true,
  onReady,
}: {
  lines: [string, string, string];
  version: number;
  active?: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 9], fov: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
    >
      <color attach="background" args={[PAPER]} />
      <Suspense fallback={null}>
        <Headline lines={lines} version={version} onReady={onReady} />
        <Lens />
        {/* Studio lighting built in code: no external HDR download */}
        <Environment resolution={256} frames={1}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="circle" intensity={2.5} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
            <Lightformer form="circle" intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} />
            <Lightformer form="ring" intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={3} />
            <Lightformer form="rect" intensity={1.5} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[10, 2, 1]} />
          </group>
        </Environment>
      </Suspense>
    </Canvas>
  );
}
