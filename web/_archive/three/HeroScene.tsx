"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Progress = { current: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const range = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type BuildBoxProps = {
  progress: Progress;
  from: number;
  to: number;
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

function BuildBox({
  progress,
  from,
  to,
  position,
  size,
  color,
  roughness = 0.85,
  metalness = 0,
}: BuildBoxProps) {
  const ref = useRef<THREE.Mesh>(null);
  const baseY = position[1];

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = easeOut(range(progress.current, from, to));
    const k = Math.max(t, 0.0001);
    mesh.visible = t > 0.004;
    mesh.scale.y = k;
    mesh.position.y = baseY + (size[1] * k) / 2;
  });

  return (
    <mesh ref={ref} position={[position[0], baseY + size[1] / 2, position[2]]} scale={[1, 0.001, 1]} visible={false} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

type WindowPanelProps = {
  progress: Progress;
  from: number;
  to: number;
  position: [number, number, number];
  size: [number, number];
};

function WindowPanel({ progress, from, to, position, size }: WindowPanelProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = easeOut(range(progress.current, from, to));
    const k = Math.max(t, 0.0001);
    group.visible = t > 0.004;
    group.scale.set(k, k, 1);
  });

  return (
    <group ref={ref} position={position} scale={[0.001, 0.001, 1]} visible={false}>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[size[0] + 0.18, size[1] + 0.18, 0.1]} />
        <meshStandardMaterial color="#2a231c" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[size[0], size[1], 0.04]} />
        <meshStandardMaterial color="#ffd9b3" emissive="#ffb877" emissiveIntensity={1.15} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[0.045, size[1], 0.02]} />
        <meshStandardMaterial color="#241e18" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <boxGeometry args={[size[0], 0.045, 0.02]} />
        <meshStandardMaterial color="#241e18" roughness={0.7} />
      </mesh>
    </group>
  );
}

function SlatScreen({
  progress,
  from,
  to,
  position,
  count = 16,
  width = 2.8,
  height = 2.55,
}: {
  progress: Progress;
  from: number;
  to: number;
  position: [number, number, number];
  count?: number;
  width?: number;
  height?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = easeOut(range(progress.current, from, to));
    group.visible = t > 0.004;
    group.scale.y = Math.max(t, 0.0001);
  });

  const gap = width / count;

  return (
    <group ref={ref} position={position} scale={[1, 0.0001, 1]} visible={false}>
      {Array.from({ length: count }).map((_, index) => (
        <mesh key={index} position={[-width / 2 + gap / 2 + index * gap, height / 2, 0]} castShadow>
          <boxGeometry args={[gap * 0.52, height, 0.09]} />
          <meshStandardMaterial color="#7a5a3a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Tree({
  progress,
  from,
  to,
  position,
  scale = 1,
}: {
  progress: Progress;
  from: number;
  to: number;
  position: [number, number, number];
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    const t = easeOut(range(progress.current, from, to));
    ref.current.scale.setScalar(Math.max(t * scale, 0.0001));
  });

  return (
    <group ref={ref} position={position} scale={0.0001}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 3.2, 6]} />
        <meshStandardMaterial color="#3a2c21" roughness={1} />
      </mesh>
      <mesh position={[0, 3.6, 0]} castShadow>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshStandardMaterial color="#2f3a2a" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.5, 3.1, 0.2]} castShadow>
        <icosahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#374330" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

function Furniture({ progress }: { progress: Progress }) {
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!group.current) return;
    const t = easeOut(range(progress.current, 0.55, 0.8));
    group.current.scale.setScalar(Math.max(t, 0.0001));
  });

  return (
    <group ref={group} position={[0, 0.35, -1.4]} scale={0.0001}>
      {/* rug */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <boxGeometry args={[6, 0.02, 4.6]} />
        <meshStandardMaterial color="#2b2620" roughness={1} />
      </mesh>
      {/* sofa seat */}
      <mesh position={[0, 0.42, -1.4]} castShadow receiveShadow>
        <boxGeometry args={[4, 0.42, 1.3]} />
        <meshStandardMaterial color="#b7a48b" roughness={0.9} />
      </mesh>
      {/* sofa back */}
      <mesh position={[0, 0.85, -1.95]} castShadow>
        <boxGeometry args={[4, 0.75, 0.22]} />
        <meshStandardMaterial color="#a8947c" roughness={0.9} />
      </mesh>
      {/* coffee table */}
      <mesh position={[0, 0.42, 0.1]} castShadow>
        <boxGeometry args={[2.2, 0.12, 1]} />
        <meshStandardMaterial color="#3a2f24" roughness={0.6} />
      </mesh>
      {/* side chair */}
      <mesh position={[3, 0.5, 0]} castShadow>
        <boxGeometry args={[1, 0.9, 1]} />
        <meshStandardMaterial color="#8c7458" roughness={0.9} />
      </mesh>
      {/* pendant lights */}
      {[-1.2, 0, 1.2].map((x) => (
        <mesh key={x} position={[x, 3.1, 0.4]}>
          <sphereGeometry args={[0.13, 12, 12]} />
          <meshStandardMaterial color="#ffd7a0" emissive="#ffb060" emissiveIntensity={2.4} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

function InteriorGlow({ progress }: { progress: Progress }) {
  const light = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (!light.current) return;
    const t = range(progress.current, 0.5, 0.8);
    light.current.intensity = 22 * t * (0.94 + Math.sin(state.clock.elapsedTime * 1.4) * 0.06);
  });

  return (
    <>
      <pointLight ref={light} position={[0, 2.6, 0.5]} color="#ffab5e" distance={18} decay={2} intensity={0} />
    </>
  );
}

function Dust({ progress }: { progress: Progress }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 260;
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 6 + Math.random() * 16;
      const angle = Math.random() * Math.PI * 2;
      array[i * 3] = Math.cos(angle) * radius;
      array[i * 3 + 1] = Math.random() * 12;
      array[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return array;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.018;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.25;
    const material = ref.current.material as THREE.PointsMaterial;
    material.opacity = 0.18 + range(progress.current, 0.1, 0.7) * 0.4;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#ffd7a1" transparent opacity={0.35} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function SkyDome() {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context) return null;
    const gradient = context.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#05060a");
    gradient.addColorStop(0.4, "#0d1017");
    gradient.addColorStop(0.62, "#241a14");
    gradient.addColorStop(0.78, "#6b4426");
    gradient.addColorStop(0.9, "#170f0b");
    gradient.addColorStop(1, "#0a0908");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 16, 256);
    const canvasTexture = new THREE.CanvasTexture(canvas);
    canvasTexture.colorSpace = THREE.SRGBColorSpace;
    return canvasTexture;
  }, []);

  return (
    <mesh>
      <sphereGeometry args={[150, 32, 32]} />
      <meshBasicMaterial
        map={texture ?? undefined}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function CameraRig({ progress }: { progress: Progress }) {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, 3, 0));

  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(20, 10, 24),
        new THREE.Vector3(17, 8.5, 19),
        new THREE.Vector3(13, 7, 16),
        new THREE.Vector3(10, 5.5, 14),
        new THREE.Vector3(11, 4.2, 13.5),
        new THREE.Vector3(12, 3.6, 12.5),
      ]),
    [],
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.6, 0),
        new THREE.Vector3(0, 3, 0),
        new THREE.Vector3(0, 3.2, 0),
        new THREE.Vector3(0, 2.8, 0),
        new THREE.Vector3(0, 2.6, 0.4),
        new THREE.Vector3(0, 2.4, 0.8),
      ]),
    [],
  );

  useFrame((_, delta) => {
    const t = clamp01(progress.current);
    const eased = t * t * (3 - 2 * t);
    const nextPosition = positionCurve.getPoint(eased);
    const nextLook = lookCurve.getPoint(eased);
    const damp = 1 - Math.exp(-4 * Math.min(delta, 0.05));
    camera.position.lerp(nextPosition, damp);
    lookTarget.current.lerp(nextLook, damp);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

function Scene({ progress, quality }: { progress: Progress; quality: "high" | "low" }) {
  return (
    <>
      <color attach="background" args={["#0a0908"]} />
      <fog attach="fog" args={["#0a0908", 30, 95]} />
      <SkyDome />

      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#7d8798", "#1a1410", 0.55]} />
      <directionalLight
        position={[16, 20, 12]}
        intensity={2.6}
        color="#ffc891"
        castShadow={quality === "high"}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <directionalLight position={[-14, 9, -12]} intensity={0.8} color="#7f93c9" />

      <CameraRig progress={progress} />
      <InteriorGlow progress={progress} />

      {/* site */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#13110e" roughness={1} />
      </mesh>

      {/* site boundary outline */}
      <group position={[0, 0.03, 0]}>
        <mesh position={[0, 0, 5.6]}>
          <boxGeometry args={[14, 0.02, 0.04]} />
          <meshBasicMaterial color="#c0955b" transparent opacity={0.35} />
        </mesh>
        <mesh position={[0, 0, -5.6]}>
          <boxGeometry args={[14, 0.02, 0.04]} />
          <meshBasicMaterial color="#c0955b" transparent opacity={0.35} />
        </mesh>
        <mesh position={[7, 0, 0]}>
          <boxGeometry args={[0.04, 0.02, 11.2]} />
          <meshBasicMaterial color="#c0955b" transparent opacity={0.35} />
        </mesh>
        <mesh position={[-7, 0, 0]}>
          <boxGeometry args={[0.04, 0.02, 11.2]} />
          <meshBasicMaterial color="#c0955b" transparent opacity={0.35} />
        </mesh>
      </group>

      {/* plinth */}
      <BuildBox progress={progress} from={0.02} to={0.1} position={[0, 0, 0]} size={[13, 0.35, 10.5]} color="#494139" roughness={0.95} />

      {/* columns */}
      {[-5.2, 0, 5.2].map((x) =>
        [-3.9, 0, 3.9].map((z) => (
          <BuildBox
            key={`${x}-${z}`}
            progress={progress}
            from={0.07}
            to={0.2}
            position={[x, 0.35, z]}
            size={[0.34, 6.65, 0.34]}
            color="#b9b1a4"
            roughness={0.9}
          />
        )),
      )}

      {/* slabs */}
      <BuildBox progress={progress} from={0.18} to={0.26} position={[0, 3.45, 0]} size={[11.6, 0.26, 8.9]} color="#a8a196" roughness={0.9} />
      <BuildBox progress={progress} from={0.36} to={0.44} position={[0, 6.75, 0]} size={[11.6, 0.26, 8.9]} color="#a8a196" roughness={0.9} />

      {/* ground floor walls */}
      <BuildBox progress={progress} from={0.26} to={0.36} position={[0, 0.35, -4.3]} size={[11, 2.8, 0.2]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.27} to={0.37} position={[-5.4, 0.35, 0]} size={[0.2, 2.8, 8.6]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.27} to={0.37} position={[5.4, 0.35, 0]} size={[0.2, 2.8, 8.6]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.29} to={0.39} position={[-3.3, 0.35, 4.3]} size={[4.4, 2.8, 0.2]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.29} to={0.39} position={[3.3, 0.35, 4.3]} size={[4.4, 2.8, 0.2]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.33} to={0.41} position={[0, 2.35, 4.3]} size={[2.2, 0.8, 0.2]} color="#d8d0c3" />

      {/* first floor walls */}
      <BuildBox progress={progress} from={0.44} to={0.54} position={[0, 3.7, -4.3]} size={[11, 2.7, 0.2]} color="#e2dbcf" />
      <BuildBox progress={progress} from={0.45} to={0.55} position={[-5.4, 3.7, 0]} size={[0.2, 2.7, 8.6]} color="#e2dbcf" />
      <BuildBox progress={progress} from={0.45} to={0.55} position={[5.4, 3.7, 0]} size={[0.2, 2.7, 8.6]} color="#e2dbcf" />
      <BuildBox progress={progress} from={0.47} to={0.57} position={[0, 3.7, 4.3]} size={[11, 2.7, 0.2]} color="#e2dbcf" />

      {/* roof + parapet */}
      <BuildBox progress={progress} from={0.56} to={0.64} position={[0, 7.0, 0]} size={[11.9, 0.24, 9.2]} color="#8f887c" roughness={0.95} />
      <BuildBox progress={progress} from={0.6} to={0.68} position={[0, 7.24, 4.45]} size={[11.9, 0.75, 0.2]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.6} to={0.68} position={[0, 7.24, -4.45]} size={[11.9, 0.75, 0.2]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.6} to={0.68} position={[-5.85, 7.24, 0]} size={[0.2, 0.75, 8.9]} color="#d8d0c3" />
      <BuildBox progress={progress} from={0.6} to={0.68} position={[5.85, 7.24, 0]} size={[0.2, 0.75, 8.9]} color="#d8d0c3" />

      {/* windows */}
      <WindowPanel progress={progress} from={0.48} to={0.6} position={[-3.1, 4.95, 4.42]} size={[1.9, 1.2]} />
      <WindowPanel progress={progress} from={0.49} to={0.61} position={[3.1, 4.95, 4.42]} size={[1.9, 1.2]} />
      <WindowPanel progress={progress} from={0.5} to={0.62} position={[-2.6, 4.9, -4.42]} size={[1.7, 1.15]} />
      <WindowPanel progress={progress} from={0.51} to={0.63} position={[3.2, 4.9, -4.42]} size={[1.7, 1.15]} />
      <WindowPanel progress={progress} from={0.52} to={0.64} position={[5.52, 4.85, -1.4]} size={[1.7, 1.15]} />
      <WindowPanel progress={progress} from={0.53} to={0.65} position={[-5.52, 4.85, 1.6]} size={[1.7, 1.15]} />

      {/* ground floor glazing */}
      <WindowPanel progress={progress} from={0.56} to={0.66} position={[-3.3, 1.75, 4.42]} size={[1.6, 1.1]} />
      <WindowPanel progress={progress} from={0.57} to={0.67} position={[5.52, 1.75, 0.6]} size={[1.5, 1.05]} />
      <WindowPanel progress={progress} from={0.58} to={0.68} position={[-5.52, 1.75, -0.4]} size={[1.5, 1.05]} />

      {/* timber slat screen beside the entrance */}
      <SlatScreen progress={progress} from={0.58} to={0.7} position={[3.4, 0.35, 4.46]} width={2.7} height={2.55} />

      {/* entrance canopy */}
      <BuildBox
        progress={progress}
        from={0.62}
        to={0.7}
        position={[0, 3.1, 5.0]}
        size={[3.4, 0.18, 1.5]}
        color="#cfc7b9"
        roughness={0.9}
      />

      {/* entrance doors */}
      <BuildBox
        progress={progress}
        from={0.5}
        to={0.58}
        position={[0, 0.35, 4.42]}
        size={[2.0, 2.7, 0.06]}
        color="#231c15"
        roughness={0.35}
        metalness={0.35}
      />

      {/* pool + driveway */}
      <BuildBox progress={progress} from={0.62} to={0.72} position={[8.4, 0.02, 2.2]} size={[5.6, 0.12, 3.4]} color="#2a7d8c" roughness={0.12} metalness={0.15} />
      <BuildBox progress={progress} from={0.71} to={0.76} position={[8.4, 0.12, 3.95]} size={[5.9, 0.12, 0.18]} color="#cfc4b2" roughness={0.9} />
      <BuildBox progress={progress} from={0.71} to={0.76} position={[8.4, 0.12, 0.45]} size={[5.9, 0.12, 0.18]} color="#cfc4b2" roughness={0.9} />
      <BuildBox progress={progress} from={0.72} to={0.77} position={[5.55, 0.12, 2.2]} size={[0.18, 0.12, 3.7]} color="#cfc4b2" roughness={0.9} />
      <BuildBox progress={progress} from={0.72} to={0.77} position={[11.25, 0.12, 2.2]} size={[0.18, 0.12, 3.7]} color="#cfc4b2" roughness={0.9} />
      <BuildBox progress={progress} from={0.64} to={0.74} position={[8.2, 0.02, -3.2]} size={[4.6, 0.09, 5.6]} color="#211d18" roughness={0.9} />

      {/* garden */}
      <BuildBox progress={progress} from={0.66} to={0.76} position={[-8.4, 0.01, 3.4]} size={[4.2, 0.6, 1.0]} color="#2b3526" roughness={1} />
      <BuildBox progress={progress} from={0.67} to={0.77} position={[-8.4, 0.01, -3.6]} size={[4.2, 0.6, 1.0]} color="#2b3526" roughness={1} />

      <Tree progress={progress} from={0.62} to={0.74} position={[-9.4, 0, -5.4]} scale={1.15} />
      <Tree progress={progress} from={0.64} to={0.76} position={[10.6, 0, -5.8]} scale={1.3} />
      <Tree progress={progress} from={0.66} to={0.78} position={[-9.2, 0, 6.2]} scale={0.95} />
      <Tree progress={progress} from={0.68} to={0.8} position={[11.2, 0, 5.4]} scale={1.05} />

      <Furniture progress={progress} />
      <Dust progress={progress} />

      {quality === "high" && (
        <ContactShadows position={[0, 0.02, 0]} opacity={0.55} scale={44} blur={2.6} far={14} color="#000000" />
      )}

      {quality === "high" && (
        <EffectComposer enableNormalPass={false}>
          <Bloom intensity={0.55} luminanceThreshold={0.55} luminanceSmoothing={0.2} mipmapBlur />
          <Vignette eskil={false} offset={0.2} darkness={0.75} />
        </EffectComposer>
      )}
    </>
  );
}

export default function HeroScene({ progress }: { progress: Progress }) {
  const [ready, setReady] = useState(false);
  const [quality, setQuality] = useState<"high" | "low">("high");

  useEffect(() => {
    const low =
      window.innerWidth < 900 ||
      (typeof navigator !== "undefined" && (navigator.hardwareConcurrency ?? 8) <= 4);
    setQuality(low ? "low" : "high");
  }, []);

  return (
    <div className="absolute inset-0">
      <Canvas
        shadows={quality === "high"}
        dpr={quality === "high" ? [1, 1.6] : [1, 1.15]}
        camera={{ position: [19, 10, 23], fov: 38, near: 0.1, far: 220 }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          setReady(true);
        }}
      >
        <Suspense fallback={null}>
          <Scene progress={progress} quality={quality} />
        </Suspense>
      </Canvas>
      <div
        className={`pointer-events-none absolute inset-0 grid place-items-center bg-ink transition-opacity duration-700 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
      >
        <span className="eyebrow animate-pulse">Preparing the site</span>
      </div>
    </div>
  );
}
