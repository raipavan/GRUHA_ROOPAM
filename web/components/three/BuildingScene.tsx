"use client";

/**
 * A procedural tropical-modern villa that assembles as the user scrolls.
 *
 * Sequence (scroll progress 0 → 1):
 *   gold particles converge into the massing → footings rise → plinth →
 *   ground-floor columns grow → first slab drops in → walls → upper frame →
 *   roof slab → glazing → teak fins → pitched roof → pool & landscape →
 *   interior lights come on.
 *
 * Every element is first drawn as gold blueprint edges, then fills in as a
 * solid "architectural model" material — drawn, then built.
 */

import { useMemo, useRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as THREE from "three";

export interface SceneState {
  /** Target progress from scroll (0–1). */
  target: number;
  /** Eased progress actually rendered. */
  value: number;
  /** Pointer offset, -1..1. */
  px: number;
  py: number;
}

const GOLD = new THREE.Color("#CD924A");
const IVORY = "#EFE7DA";
const SAND = "#D8C3A5";
const TEAK = "#6E4529";
const CONCRETE = "#CFC6B8";
const OLIVE = "#606B50";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t: number) => {
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const LOCK_FLASH = new THREE.Color("#FFE2B0");
const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};

type Motion = "rise" | "drop" | "grow" | "fade" | "scale" | "slideZ";
type Finish = "ivory" | "sand" | "teak" | "concrete" | "glass" | "water" | "olive" | "gold";

interface PieceDef {
  size: [number, number, number];
  pos: [number, number, number];
  rot?: [number, number, number];
  finish: Finish;
  win: [number, number];
  motion: Motion;
  shape?: "box" | "cylinder" | "sphere";
  noEdges?: boolean;
  glow?: boolean;
}

/* ------------------------------------------------------------------------ */
/* The model                                                                 */
/* ------------------------------------------------------------------------ */

function buildModel(): PieceDef[] {
  const pieces: PieceDef[] = [];
  const colX = [-9, -3, 3, 9];
  const colZ = [-5, 0, 5];

  // Footings (below grade) — rise from the excavation.
  colX.forEach((x, i) =>
    colZ.forEach((z, j) =>
      pieces.push({
        size: [1.4, 0.7, 1.4],
        pos: [x, -0.35, z],
        finish: "concrete",
        motion: "rise",
        win: [0.1 + (i * 3 + j) * 0.006, 0.2 + (i * 3 + j) * 0.006],
      }),
    ),
  );

  // Plinth / ground slab.
  pieces.push({ size: [21, 0.5, 13], pos: [0, 0.25, 0], finish: "sand", motion: "rise", win: [0.17, 0.27] });
  // Entrance steps.
  [0, 1, 2].forEach((k) =>
    pieces.push({
      size: [5 - k * 0.6, 0.17, 0.6],
      pos: [-1, 0.085 + k * 0.17, 6.9 - k * 0.5],
      finish: "sand",
      motion: "rise",
      win: [0.24, 0.3],
    }),
  );

  // Ground-floor columns grow from the plinth.
  colX.forEach((x, i) =>
    colZ.forEach((z, j) =>
      pieces.push({
        size: [0.42, 3.4, 0.42],
        pos: [x, 0.5 + 1.7, z],
        finish: "concrete",
        motion: "grow",
        win: [0.25 + (i * 3 + j) * 0.007, 0.34 + (i * 3 + j) * 0.007],
      }),
    ),
  );

  // First-floor slab drops in.
  pieces.push({ size: [21.6, 0.36, 13.4], pos: [0, 4.08, 0], finish: "ivory", motion: "drop", win: [0.36, 0.45] });

  // Ground-floor walls: back wall + two returns + courtyard screen.
  pieces.push({ size: [20, 3.4, 0.28], pos: [0, 2.2, -5.9], finish: "ivory", motion: "grow", win: [0.43, 0.52] });
  pieces.push({ size: [0.28, 3.4, 11.8], pos: [-10.2, 2.2, 0], finish: "ivory", motion: "grow", win: [0.45, 0.54] });
  pieces.push({ size: [0.28, 3.4, 5.6], pos: [10.2, 2.2, -3], finish: "ivory", motion: "grow", win: [0.46, 0.55] });
  pieces.push({ size: [6, 3.4, 0.28], pos: [-6.5, 2.2, 1.2], finish: "teak", motion: "grow", win: [0.47, 0.56] });

  // Upper volume: cantilevers 3 m past the plinth to the right.
  const upX = [-5, 1, 7, 12];
  upX.forEach((x, i) =>
    [-4.4, 4.4].forEach((z, j) =>
      pieces.push({
        size: [0.36, 3.2, 0.36],
        pos: [x, 4.26 + 1.6, z],
        finish: "concrete",
        motion: "grow",
        win: [0.5 + (i * 2 + j) * 0.006, 0.58 + (i * 2 + j) * 0.006],
      }),
    ),
  );
  pieces.push({ size: [18.6, 0.34, 10.2], pos: [3.4, 7.62, 0], finish: "ivory", motion: "drop", win: [0.57, 0.65] });
  pieces.push({ size: [18.2, 3.2, 0.26], pos: [3.4, 5.86, -4.95], finish: "ivory", motion: "grow", win: [0.6, 0.67] });
  // Cantilevered balcony slab.
  pieces.push({ size: [7, 0.22, 2.4], pos: [8.5, 4.2, 6.2], finish: "ivory", motion: "slideZ", win: [0.58, 0.66] });

  // Glazing (with warm interior glow at the end).
  pieces.push({ size: [17.6, 3.1, 0.08], pos: [0.6, 2.2, 5.55], finish: "glass", motion: "fade", win: [0.63, 0.72], noEdges: false, glow: true });
  pieces.push({ size: [16.6, 2.9, 0.08], pos: [3.4, 5.86, 4.75], finish: "glass", motion: "fade", win: [0.65, 0.74], glow: true });
  pieces.push({ size: [0.08, 2.9, 8.8], pos: [12.4, 5.86, 0], finish: "glass", motion: "fade", win: [0.66, 0.75], glow: true });
  // Balcony glass balustrade.
  pieces.push({ size: [7, 1.05, 0.06], pos: [8.5, 4.84, 7.35], finish: "glass", motion: "fade", win: [0.68, 0.76] });

  // Teak fins on the upper façade.
  for (let k = 0; k < 22; k += 1) {
    const x = -5.6 + k * 0.62;
    if (x > 5.2) break;
    pieces.push({
      size: [0.12, 3.1, 0.5],
      pos: [x, 5.86, 5.05],
      finish: "teak",
      motion: "drop",
      win: [0.69 + k * 0.004, 0.76 + k * 0.004],
      noEdges: true,
    });
  }

  // Pitched tropical roof: two planes meeting at a ridge along X.
  const pitch = 0.32;
  const halfDepth = 6.4;
  const ridgeY = 7.8 + Math.sin(pitch) * halfDepth * 0.5 + 0.2;
  pieces.push({
    size: [21, 0.22, halfDepth],
    pos: [3.4, ridgeY - Math.sin(pitch) * halfDepth * 0.5, -Math.cos(pitch) * halfDepth * 0.5],
    rot: [pitch, 0, 0],
    finish: "teak",
    motion: "drop",
    win: [0.79, 0.87],
  });
  pieces.push({
    size: [21, 0.22, halfDepth],
    pos: [3.4, ridgeY - Math.sin(pitch) * halfDepth * 0.5, Math.cos(pitch) * halfDepth * 0.5],
    rot: [-pitch, 0, 0],
    finish: "teak",
    motion: "drop",
    win: [0.8, 0.88],
  });
  // Single-storey wing roof (flat, deep overhang).
  pieces.push({ size: [8.4, 0.26, 14.6], pos: [-6.6, 4.4, 0], finish: "sand", motion: "drop", win: [0.8, 0.88] });

  // Pool, deck and landscape.
  pieces.push({ size: [16, 0.2, 4.6], pos: [1, 0.12, 10.2], finish: "sand", motion: "scale", win: [0.86, 0.92] });
  pieces.push({ size: [14.8, 0.08, 3.6], pos: [1, 0.25, 10.2], finish: "water", motion: "fade", win: [0.88, 0.94], noEdges: true });
  const trees: [number, number, number][] = [
    [-13, 0, 6],
    [-13.5, 0, -3],
    [12.5, 0, 10],
    [15, 0, 3],
    [-8, 0, 11],
    [14, 0, -6],
  ];
  trees.forEach(([x, , z], k) => {
    const h = 3.4 + (k % 3) * 0.8;
    pieces.push({
      size: [0.14, h, 0.14],
      pos: [x, h / 2, z],
      finish: "teak",
      motion: "grow",
      shape: "cylinder",
      win: [0.88 + k * 0.008, 0.95 + k * 0.006],
      noEdges: true,
    });
    pieces.push({
      size: [1.5 + (k % 2) * 0.4, 1.5, 1.5],
      pos: [x, h + 0.6, z],
      finish: "olive",
      motion: "scale",
      shape: "sphere",
      win: [0.9 + k * 0.008, 0.97],
      noEdges: true,
    });
  });

  return pieces;
}

/* ------------------------------------------------------------------------ */
/* One assembling piece                                                      */
/* ------------------------------------------------------------------------ */

function makeMaterial(finish: Finish): THREE.Material {
  switch (finish) {
    case "glass":
      return new THREE.MeshPhysicalMaterial({
        color: "#9FB3B0",
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0,
        transparent: true,
        opacity: 0,
        emissive: new THREE.Color("#FFB868"),
        emissiveIntensity: 0,
      });
    case "water":
      return new THREE.MeshStandardMaterial({ color: "#4F8C8E", roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0 });
    case "teak":
      return new THREE.MeshStandardMaterial({ color: TEAK, roughness: 0.65, transparent: true, opacity: 0 });
    case "olive":
      return new THREE.MeshStandardMaterial({ color: OLIVE, roughness: 0.9, transparent: true, opacity: 0 });
    case "concrete":
      return new THREE.MeshStandardMaterial({ color: CONCRETE, roughness: 0.85, transparent: true, opacity: 0 });
    case "sand":
      return new THREE.MeshStandardMaterial({ color: SAND, roughness: 0.9, transparent: true, opacity: 0 });
    case "gold":
      return new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.4, metalness: 0.6, transparent: true, opacity: 0 });
    default:
      return new THREE.MeshStandardMaterial({ color: IVORY, roughness: 0.8, transparent: true, opacity: 0 });
  }
}

function Piece({ def, seed, state, shadows }: { def: PieceDef; seed: number; state: MutableRefObject<SceneState>; shadows: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { geometry, material, edges, edgeMat } = useMemo(() => {
    let geo: THREE.BufferGeometry;
    if (def.shape === "cylinder") geo = new THREE.CylinderGeometry(def.size[0], def.size[0] * 1.4, def.size[1], 8);
    else if (def.shape === "sphere") geo = new THREE.IcosahedronGeometry(def.size[0] * 0.75, 1);
    else geo = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
    if (def.motion === "grow") geo.translate(0, def.size[1] / 2, 0);
    const mat = makeMaterial(def.finish);
    const edgeGeo = def.noEdges ? null : new THREE.EdgesGeometry(geo, 25);
    const eMat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0 });
    return { geometry: geo, material: mat, edges: edgeGeo, edgeMat: eMat };
  }, [def]);

  const basePos = useMemo(() => {
    const [x, y, z] = def.pos;
    return def.motion === "grow" ? new THREE.Vector3(x, y - def.size[1] / 2, z) : new THREE.Vector3(x, y, z);
  }, [def]);

  // Inverted gravity: every structural element is launched up out of the
  // ground, tumbling, then snaps into its exact position and locks.
  const launch = useMemo(() => {
    const r = (n: number) => {
      const x = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const launches = def.motion !== "scale" && def.motion !== "fade" && def.shape !== "cylinder";
    return {
      launches,
      depth: 10 + r(1) * 16,
      dx: (r(2) - 0.5) * 10,
      dz: (r(3) - 0.5) * 10,
      rx: (r(4) - 0.5) * Math.PI * 1.6,
      ry: (r(5) - 0.5) * Math.PI * 1.2,
      rz: (r(6) - 0.5) * Math.PI * 1.6,
      rot: new THREE.Euler(...(def.rot ?? [0, 0, 0])),
    };
  }, [def, seed]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = state.current.value;
    const t = span(p, def.win[0], def.win[1]);
    g.visible = t > 0.001;
    if (!g.visible) return;

    g.position.copy(basePos);
    g.scale.set(1, 1, 1);
    g.rotation.copy(launch.rot);

    if (launch.launches) {
      // Fast upward acceleration, slight overshoot, mechanical lock.
      const e = easeOutBack(t);
      const inv = 1 - e;
      const tumble = 1 - easeOut(span(t, 0, 0.82));
      g.position.y -= inv * launch.depth;
      g.position.x += inv * launch.dx;
      g.position.z += inv * launch.dz;
      g.rotation.set(
        launch.rot.x + tumble * launch.rx,
        launch.rot.y + tumble * launch.ry,
        launch.rot.z + tumble * launch.rz,
      );
    } else if (def.motion === "grow") {
      g.scale.y = Math.max(0.001, easeOut(t));
    } else if (def.motion === "scale") {
      g.scale.setScalar(Math.max(0.001, easeOutBack(t)));
    }

    // Drawn, then built: edges lead, faces follow; a gold flash on lock.
    const flash = launch.launches ? smooth(0.78, 0.9, t) * (1 - smooth(0.9, 1, t)) : 0;
    const edgeOpacity = smooth(0, 0.3, t) * (1 - 0.6 * smooth(0.9, 1, t)) + flash * 0.6;
    edgeMat.opacity = Math.min(1, edgeOpacity * 0.95);
    edgeMat.color.copy(GOLD).lerp(LOCK_FLASH, flash);
    const solid = smooth(0.35, 1, t);
    const m = material as THREE.MeshStandardMaterial;
    if (def.finish === "glass") {
      m.opacity = solid * 0.42;
      const lights = smooth(0.955, 0.99, p);
      (m as THREE.MeshPhysicalMaterial).emissiveIntensity = def.glow ? lights * 0.9 : 0;
    } else if (def.finish === "water") {
      m.opacity = solid * 0.92;
    } else {
      m.opacity = solid;
      m.transparent = solid < 0.999;
      m.depthWrite = solid > 0.5;
    }
  });

  return (
    <group ref={group} rotation={def.rot ?? [0, 0, 0]} visible={false}>
      <mesh geometry={geometry} material={material} castShadow={shadows && def.finish !== "glass"} receiveShadow={shadows} />
      {edges ? <lineSegments geometry={edges} material={edgeMat} /> : null}
    </group>
  );
}

/* ------------------------------------------------------------------------ */
/* Blueprint hologram: the finished villa drawn in gold before anything rises */
/* ------------------------------------------------------------------------ */

function Blueprint({ pieces, state }: { pieces: PieceDef[]; state: MutableRefObject<SceneState> }) {
  const { geometry, material } = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (const def of pieces) {
      if (def.noEdges || def.shape === "sphere") continue;
      let geo: THREE.BufferGeometry;
      if (def.shape === "cylinder") geo = new THREE.CylinderGeometry(def.size[0], def.size[0] * 1.4, def.size[1], 8);
      else geo = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
      const edges = new THREE.EdgesGeometry(geo, 25);
      q.setFromEuler(new THREE.Euler(...(def.rot ?? [0, 0, 0])));
      m.compose(new THREE.Vector3(...def.pos), q, new THREE.Vector3(1, 1, 1));
      edges.applyMatrix4(m);
      parts.push(edges);
      geo.dispose();
    }
    const merged = mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
    const mat = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    return { geometry: merged, material: mat };
  }, [pieces]);

  useFrame(({ clock }) => {
    const p = state.current.value;
    const pulse = 0.82 + Math.sin(clock.elapsedTime * 1.6) * 0.18;
    material.opacity = (0.55 * (1 - smooth(0.04, 0.5, p)) + 0.05) * pulse;
  });

  return <lineSegments geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------------ */
/* Particle cloud that converges into the massing                            */
/* ------------------------------------------------------------------------ */

function Particles({ pieces, state, count }: { pieces: PieceDef[]; state: MutableRefObject<SceneState>; count: number }) {
  const points = useRef<THREE.Points>(null);
  const { geometry, from, to, material } = useMemo(() => {
    const solids = pieces.filter((d) => d.finish !== "olive" && d.shape !== "cylinder");
    const volumes = solids.map((d) => d.size[0] * d.size[1] + d.size[1] * d.size[2] + d.size[0] * d.size[2]);
    const total = volumes.reduce((a, b) => a + b, 0);
    const fromArr = new Float32Array(count * 3);
    const toArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      // Pick a piece weighted by surface area, then a point on its surface.
      let r = Math.random() * total;
      let k = 0;
      while (k < solids.length - 1 && r > volumes[k]) {
        r -= volumes[k];
        k += 1;
      }
      const d = solids[k];
      const [sx, sy, sz] = d.size;
      const face = Math.floor(Math.random() * 3);
      const sign = Math.random() < 0.5 ? -0.5 : 0.5;
      const local = new THREE.Vector3(
        face === 0 ? sign * sx : (Math.random() - 0.5) * sx,
        face === 1 ? sign * sy : (Math.random() - 0.5) * sy,
        face === 2 ? sign * sz : (Math.random() - 0.5) * sz,
      );
      if (d.rot) local.applyEuler(new THREE.Euler(...d.rot));
      toArr[i * 3] = d.pos[0] + local.x;
      toArr[i * 3 + 1] = d.pos[1] + local.y;
      toArr[i * 3 + 2] = d.pos[2] + local.z;
      // Start: a loose galaxy around the site.
      // Start: scattered below grade — gravity inverted, everything rises into form.
      fromArr[i * 3] = toArr[i * 3] + (Math.random() - 0.5) * 18;
      fromArr[i * 3 + 1] = -4 - Math.random() * 26;
      fromArr[i * 3 + 2] = toArr[i * 3 + 2] + (Math.random() - 0.5) * 18;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(fromArr.slice(), 3));
    const mat = new THREE.PointsMaterial({
      color: GOLD,
      size: 0.09,
      sizeAttenuation: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, from: fromArr, to: toArr, material: mat };
  }, [pieces, count]);

  useFrame(({ clock }) => {
    const pts = points.current;
    if (!pts) return;
    const p = state.current.value;
    const t = easeOut(span(p, 0, 0.16));
    const fade = 1 - smooth(0.2, 0.42, p);
    pts.visible = fade > 0.01;
    if (!pts.visible) return;
    material.opacity = fade;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const time = clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3;
      const wobble = (1 - t) * 0.6;
      arr[i3] = from[i3] + (to[i3] - from[i3]) * t + Math.sin(time * 0.6 + i) * wobble;
      arr[i3 + 1] = from[i3 + 1] + (to[i3 + 1] - from[i3 + 1]) * t + Math.cos(time * 0.5 + i * 0.7) * wobble;
      arr[i3 + 2] = from[i3 + 2] + (to[i3 + 2] - from[i3 + 2]) * t;
    }
    pos.needsUpdate = true;
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------------ */
/* Rising debris: dust, grit and fragments streaming upward past the lens    */
/* ------------------------------------------------------------------------ */

function RisingDebris({ state, count }: { state: MutableRefObject<SceneState>; count: number }) {
  const points = useRef<THREE.Points>(null);
  const { geometry, material, speeds } = useMemo(() => {
    const arr = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.pow(Math.random(), 0.7) * 30;
      arr[i * 3] = Math.cos(a) * r + 1.5;
      arr[i * 3 + 1] = -8 + Math.random() * 40;
      arr[i * 3 + 2] = Math.sin(a) * r;
      spd[i] = 4 + Math.random() * 14;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    const mat = new THREE.PointsMaterial({
      color: "#C9A27A",
      size: 0.13,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return { geometry: geo, material: mat, speeds: spd };
  }, [count]);

  useFrame((_, delta) => {
    const pts = points.current;
    if (!pts) return;
    const s = state.current;
    const p = s.value;
    const storm = smooth(0.04, 0.16, p) * (1 - smooth(0.84, 0.96, p));
    const energy = 0.35 + Math.min(1.6, Math.abs(s.target - s.value) * 60);
    material.opacity = storm * 0.75;
    pts.visible = storm > 0.01;
    if (!pts.visible) return;
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3 + 1;
      arr[i3] += speeds[i] * dt * energy;
      if (arr[i3] > 34) arr[i3] = -8;
    }
    pos.needsUpdate = true;
  });

  return <points ref={points} geometry={geometry} material={material} />;
}

/* ------------------------------------------------------------------------ */
/* Camera rig + progress easing                                              */
/* ------------------------------------------------------------------------ */

function Rig({ state, interactive }: { state: MutableRefObject<SceneState>; interactive: boolean }) {
  const { camera, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const pointer = useRef({ x: 0, y: 0 });

  useFrame((_, delta) => {
    const s = state.current;
    const k = 1 - Math.pow(0.0015, delta); // frame-rate independent easing
    s.value += (s.target - s.value) * k;
    if (Math.abs(s.target - s.value) < 0.00005) s.value = s.target;
    pointer.current.x += ((interactive ? s.px : 0) - pointer.current.x) * 0.05;
    pointer.current.y += ((interactive ? s.py : 0) - pointer.current.y) * 0.05;

    const p = s.value;
    const speed = Math.min(1, Math.abs(s.target - s.value) * 40); // scroll energy
    const wide = size.width / size.height > 1.1;
    // FPV path: start skimming the ground looking up at the rising structure,
    // climb alongside it while orbiting, then pull out to the hero view.
    const climb = smooth(0, 0.55, p);
    const settle = smooth(0.7, 1, p);
    const theta = -1.25 + p * 1.95 + pointer.current.x * 0.12;
    const radius = (wide ? 44 : 60) + climb * 10 + settle * (wide ? 6 : 14);
    const height = 2.2 + climb * 22 - settle * 8 + pointer.current.y * 2;
    const bob = Math.sin(p * Math.PI * 6) * 0.6 * (1 - settle);
    camera.position.set(Math.sin(theta) * radius + 2, height + bob, Math.cos(theta) * radius);
    // Desktop: model sits right of centre (copy lives on the left).
    // Phones: model sits in the upper half (copy lives at the bottom).
    look.set(1.5, (wide ? 6 - climb * 3 : 1 - climb * 5) + p * 1.2, 1);
    camera.lookAt(look);
    // A touch of FPV roll that eases off as the building completes.
    camera.rotateZ(Math.sin(p * Math.PI * 4) * 0.035 * (1 - settle) + speed * 0.01);
    const cam = camera as THREE.PerspectiveCamera;
    const offset = wide ? -6.5 : 0;
    if (cam.filmOffset !== offset) {
      cam.filmOffset = offset;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}

function Ground({ shadows }: { shadows: boolean }) {
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(80, 40, GOLD, GOLD);
    const mat = g.material as THREE.LineBasicMaterial;
    mat.transparent = true;
    mat.opacity = 0.14;
    return g;
  }, []);
  return (
    <group>
      <primitive object={grid} position={[0, -0.71, 0]} />
      {shadows ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <shadowMaterial opacity={0.35} />
        </mesh>
      ) : null}
    </group>
  );
}

function Lights({ shadows, state }: { shadows: boolean; state: MutableRefObject<SceneState> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const p = state.current.value;
    if (warm.current) warm.current.intensity = smooth(0.95, 1, p) * 60;
    if (sun.current) sun.current.intensity = 2.2 - smooth(0.92, 1, p) * 0.9;
  });
  return (
    <>
      <hemisphereLight args={["#FFF4E2", "#402220", 0.9]} />
      <directionalLight
        ref={sun}
        position={[-18, 30, 22]}
        intensity={2.2}
        color="#FFE6C2"
        castShadow={shadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0004}
      />
      <pointLight ref={warm} position={[2, 3.4, 2]} color="#FFB45E" intensity={0} distance={30} decay={1.6} />
    </>
  );
}

export default function BuildingScene({
  state,
  quality = "high",
  interactive = true,
  onReady,
}: {
  state: MutableRefObject<SceneState>;
  quality?: "high" | "low";
  interactive?: boolean;
  onReady?: () => void;
}) {
  const pieces = useMemo(buildModel, []);
  const high = quality === "high";

  return (
    <Canvas
      shadows={high}
      dpr={high ? [1, 2] : [1, 1.5]}
      gl={{ antialias: !high, alpha: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 30, near: 0.5, far: 300, position: [-40, 26, 34] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        // Two frames in, the first real image is on screen.
        requestAnimationFrame(() => requestAnimationFrame(() => onReady?.()));
      }}
    >
      <color attach="background" args={["#24120F"]} />
      <fog attach="fog" args={["#24120F", 60, 130]} />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.4} color="#FFE6C2" position={[0, 12, -12]} scale={[30, 8, 1]} />
        <Lightformer intensity={1.2} color="#CD924A" position={[-16, 4, 6]} rotation-y={Math.PI / 2} scale={[20, 6, 1]} />
        <Lightformer intensity={0.8} color="#F5EFE6" position={[16, 6, 6]} rotation-y={-Math.PI / 2} scale={[20, 6, 1]} />
      </Environment>
      <Blueprint pieces={pieces} state={state} />
      <Rig state={state} interactive={interactive} />
      <Lights shadows={high} state={state} />
      <Ground shadows={high} />
      <Particles pieces={pieces} state={state} count={high ? 5200 : 2600} />
      <RisingDebris state={state} count={high ? 2400 : 1000} />
      {pieces.map((def, index) => (
        <Piece key={index} def={def} seed={index} state={state} shadows={high} />
      ))}
      {high ? (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={0.78} luminanceSmoothing={0.2} intensity={0.85} radius={0.7} />
          <Noise premultiply opacity={0.35} />
          <Vignette offset={0.28} darkness={0.72} />
        </EffectComposer>
      ) : null}
    </Canvas>
  );
}
