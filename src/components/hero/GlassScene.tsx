"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  Text,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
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

/** Touch screens have no cursor to follow, so the glass is dragged instead. */
const isTouchDevice = () => typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;

function Lens() {
  const ref = useRef<THREE.Mesh>(null);
  const { viewport, size, gl, camera } = useThree();
  const [shape, setShape] = useState<Shape>("torus");
  const pop = useRef(1);
  const touched = useRef(false);
  const mobile = size.width < 768;
  const base = Math.min(0.62, viewport.width / 13);
  const target = useMemo(() => new THREE.Vector3(), []);

  // Touch state: where the visitor left the glass, and whether a finger is holding it
  const [touch] = useState(isTouchDevice);
  const placed = useMemo(() => new THREE.Vector3(0, 0, 1.6), []);
  const hold = useRef({ dragging: false, placed: false, x: 0, y: 0, t: 0, moved: false, onLens: false });
  const vp = useRef(viewport);
  vp.current = viewport;

  useEffect(() => {
    if (!touch) return;
    const el = gl.domElement;
    const toWorld = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      const nx = ((cx - r.left) / r.width) * 2 - 1;
      const ny = -((cy - r.top) / r.height) * 2 + 1;
      placed.set((nx * vp.current.width) / 2, (ny * vp.current.height) / 2, 1.6);
    };
    // Is the finger on (or close to) the glass? Generous radius: fingers are big, the glass is small.
    const onGlass = (cx: number, cy: number) => {
      const m = ref.current;
      if (!m) return false;
      const r = el.getBoundingClientRect();
      const p = m.position.clone().project(camera);
      const sx = r.left + ((p.x + 1) / 2) * r.width;
      const sy = r.top + ((1 - p.y) / 2) * r.height;
      const radius = Math.max(56, ((m.scale.x * 1.4) / vp.current.width) * r.width * 1.3);
      return Math.hypot(cx - sx, cy - sy) < radius;
    };

    const start = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t0 = e.touches[0];
      const h = hold.current;
      h.x = t0.clientX;
      h.y = t0.clientY;
      h.t = performance.now();
      h.moved = false;
      h.onLens = onGlass(t0.clientX, t0.clientY);
      h.dragging = h.onLens;
    };
    const move = (e: TouchEvent) => {
      const h = hold.current;
      const t0 = e.touches[0];
      if (!t0) return;
      if (Math.hypot(t0.clientX - h.x, t0.clientY - h.y) > 8) h.moved = true;
      if (!h.dragging) return; // let the page scroll
      e.preventDefault(); // holding the glass: the page stays put
      touched.current = h.placed = true;
      toWorld(t0.clientX, t0.clientY);
    };
    const end = (e: TouchEvent) => {
      const h = hold.current;
      const quick = !h.moved && performance.now() - h.t < 350;
      if (quick && h.onLens) next();
      else if (quick) {
        // Tap on empty space: the glass glides there
        const t0 = e.changedTouches[0];
        if (t0) {
          toWorld(t0.clientX, t0.clientY);
          touched.current = h.placed = true;
        }
      }
      h.dragging = false;
    };

    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchmove", move);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, [touch, gl, camera, placed]);

  useFrame((state, delta) => {
    const m = ref.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!touch && (state.pointer.x !== 0 || state.pointer.y !== 0)) touched.current = true;
    const held = hold.current;
    if (touch && held.placed) {
      // Stays where the visitor left it, breathing gently
      target.set(placed.x, placed.y + (held.dragging ? 0 : Math.sin(t * 1.2) * 0.04), 1.6);
    } else if (!touch && touched.current) {
      target.set((state.pointer.x * viewport.width) / 2, (state.pointer.y * viewport.height) / 2, 1.6);
    } else {
      // Idle drift until the visitor moves or places it
      target.set(Math.sin(t * 0.35) * viewport.width * 0.22, Math.cos(t * 0.27) * viewport.height * 0.12, 1.6);
    }
    const speed = touch ? (held.dragging ? 14 : 4) : mobile ? 2 : 3.2;
    m.position.lerp(target, Math.min(1, dt * speed));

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
      onClick={touch ? undefined : next}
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
