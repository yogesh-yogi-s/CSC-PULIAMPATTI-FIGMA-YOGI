import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import type { Course, CourseCategory } from '../../data/courses';
import { categories, hoursOf } from '../../data/site';

const FONT = '/fonts/manrope-800.woff';
const FONT_REG = '/fonts/manrope-600.woff';
const damp = THREE.MathUtils.damp;
const DIM_TINT = new THREE.Color('#2a1d16');

const SHELF_W = 4.6;
const SHELF_GAP = 1.42;
const DEPTH = 0.78;

export type ShelfRow = { label: string; courses: Course[] };

type Slot = { course: Course; x: number; y: number; w: number; h: number; tilt: number; index: number };

function layout(rows: ShelfRow[]) {
  const slots: Slot[] = [];
  let index = 0;
  rows.forEach((row, r) => {
    const baseY = ((rows.length - 1) / 2 - r) * SHELF_GAP - 0.55;
    const widths = row.courses.map((c) => 0.26 + ((hoursOf(c) - 75) / 375) * 0.2);
    const gap = 0.025;
    const total = widths.reduce((s, w) => s + w + gap, 0);
    let x = -total / 2;
    row.courses.forEach((course, i) => {
      const w = widths[i];
      const h = 0.92 + ((hoursOf(course) % 7) / 7) * 0.2 + (hoursOf(course) >= 225 ? 0.06 : 0);
      // lean the last book on each shelf against its neighbour for a lived-in look
      const tilt = i === row.courses.length - 1 && row.courses.length > 2 ? -0.16 : 0;
      slots.push({ course, x: x + w / 2 + (tilt ? 0.08 : 0), y: baseY + h / 2, w, h, tilt, index: index++ });
      x += w + gap;
    });
  });
  return slots;
}

function Book({ slot, hovered, selected, dimmed, anySelected, onHover, onSelect }: {
  slot: Slot; hovered: boolean; selected: boolean; dimmed: boolean; anySelected: boolean;
  onHover: (id: string | null) => void; onSelect: (id: string) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const cat = categories[slot.course.category as CourseCategory];
  const color = useMemo(() => new THREE.Color(cat.color).offsetHSL(0, 0, ((slot.index % 3) - 1) * 0.035), [cat.color, slot.index]);
  const dimColor = useMemo(() => color.clone().lerp(DIM_TINT, 0.6), [color]);
  const { viewport } = useThree();

  useFrame((_, delta) => {
    const g = ref.current;
    if (!g) return;
    const pulled = selected;
    const tx = pulled ? (viewport.aspect > 1 ? -0.9 : 0) : slot.x;
    const ty = pulled ? (viewport.aspect > 1 ? 0.1 : 0.55) : slot.y + (hovered && !anySelected ? 0.14 : 0);
    const tz = pulled ? 1.9 : hovered && !anySelected ? 0.12 : 0;
    const ry = pulled ? -Math.PI / 2 + 0.35 : hovered && !anySelected ? -0.12 : 0;
    const rz = pulled ? 0.05 : slot.tilt;
    const speed = pulled ? 5 : 7;
    g.position.x = damp(g.position.x, tx, speed, delta);
    g.position.y = damp(g.position.y, ty, speed, delta);
    g.position.z = damp(g.position.z, tz, speed, delta);
    g.rotation.y = damp(g.rotation.y, ry, speed, delta);
    g.rotation.z = damp(g.rotation.z, rz, speed, delta);
    if (mat.current) mat.current.color.lerp(dimmed ? dimColor : color, 1 - Math.exp(-8 * delta));
  });

  const shortTitle = slot.course.title
    .replace(/^(Honours |Advanced |Certificate Course in |Diploma in )+/g, '')
    .replace(/Diploma in /, '')
    .replace(/ - Certified Computer Accountant \(CCA\)/, '');

  return (
    <group ref={ref} position={[slot.x, slot.y, 0]} rotation={[0, 0, slot.tilt]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onHover(slot.course.id); }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(slot.course.id); }}>
      <RoundedBox args={[slot.w, slot.h, DEPTH]} radius={0.018} smoothness={1}>
        <meshStandardMaterial ref={mat} color={color} roughness={0.55} />
      </RoundedBox>
      {/* spine bands */}
      {[slot.h / 2 - 0.09, -slot.h / 2 + 0.09].map((y) => (
        <mesh key={y} position={[0, y, DEPTH / 2 + 0.002]}>
          <planeGeometry args={[slot.w * 0.92, 0.018]} />
          <meshBasicMaterial color={cat.ink} transparent opacity={0.55} />
        </mesh>
      ))}
      <Text font={FONT} fontSize={Math.min(0.1, slot.w * 0.36)} color={cat.ink} rotation={[0, 0, Math.PI / 2]}
        position={[slot.w * 0.16, slot.h * 0.18, DEPTH / 2 + 0.003]} anchorX="center" anchorY="middle">
        {slot.course.code}
      </Text>
      <Text font={FONT_REG} fontSize={0.052} maxWidth={slot.h * 0.5} color={cat.ink} rotation={[0, 0, Math.PI / 2]}
        position={[-slot.w * 0.17, -slot.h * 0.12, DEPTH / 2 + 0.003]} anchorX="center" anchorY="middle" lineHeight={1.05}
        textAlign="center" fillOpacity={0.8}>
        {shortTitle}
      </Text>
      {/* front cover, mounted when selected to skip idle text mesh builds */}
      {selected && (
        <group position={[slot.w / 2 + 0.003, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <Text font={FONT} fontSize={0.075} maxWidth={DEPTH * 0.8} color={cat.ink} anchorX="left" anchorY="top"
            position={[-DEPTH * 0.4, slot.h * 0.4, 0]} lineHeight={1.1}>
            {slot.course.title}
          </Text>
          <Text font={FONT} fontSize={0.16} color={cat.ink} anchorX="left" anchorY="bottom" position={[-DEPTH * 0.4, -slot.h * 0.4, 0]}>
            {slot.course.code}
          </Text>
        </group>
      )}
    </group>
  );
}

function Case({ rows }: { rows: number }) {
  const wood = '#7a4f33';
  const boardY = (i: number) => ((rows - 1) / 2 - i) * SHELF_GAP - 0.55 - 0.04;
  const top = boardY(-1);
  const bottom = boardY(rows - 1);
  const height = top - bottom + 0.08;
  const centerY = (top + bottom) / 2;
  return (
    <group position={[0, 0, -0.02]}>
      <mesh position={[0, centerY, -DEPTH / 2 - 0.06]}>
        <boxGeometry args={[SHELF_W + 0.3, height, 0.06]} />
        <meshStandardMaterial color="#2b1d15" roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (SHELF_W / 2 + 0.1), centerY, 0]}>
          <boxGeometry args={[0.12, height, DEPTH + 0.12]} />
          <meshStandardMaterial color={wood} roughness={0.75} />
        </mesh>
      ))}
      {Array.from({ length: rows + 1 }, (_, i) => (
        <mesh key={i} position={[0, boardY(i - 1), 0]}>
          <boxGeometry args={[SHELF_W + 0.32, 0.08, DEPTH + 0.14]} />
          <meshStandardMaterial color={wood} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

function Rig({ fitHeight }: { fitHeight: number }) {
  const { camera, size } = useThree();
  useFrame((state, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const half = Math.tan(((cam.fov * Math.PI) / 180) / 2);
    const dist = Math.max(fitHeight / 2 / half, (SHELF_W + 0.7) / 2 / (half * aspect)) + 0.6;
    cam.position.x = damp(cam.position.x, state.pointer.x * 0.35, 3, delta);
    cam.position.y = damp(cam.position.y, 0.12 + state.pointer.y * 0.2, 3, delta);
    cam.position.z = damp(cam.position.z, dist, 3, delta);
    cam.lookAt(0, 0.12, 0);
  });
  return null;
}

export default function Bookshelf({ rows, hoveredId, selectedId, highlight, active, onHover, onSelect }: {
  rows: ShelfRow[]; hoveredId: string | null; selectedId: string | null; highlight: CourseCategory | 'all'; active: boolean;
  onHover: (id: string | null) => void; onSelect: (id: string | null) => void;
}) {
  const slots = useMemo(() => layout(rows), [rows]);
  const fitHeight = rows.length * SHELF_GAP + 0.6;

  return (
    <Canvas dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)]} camera={{ position: [0, 0.15, 7], fov: 32 }} frameloop={active ? 'always' : 'never'}
      onPointerMissed={() => onSelect(null)} gl={{ antialias: true, alpha: true }}
      style={{ cursor: hoveredId ? 'pointer' : 'grab' }}>
      <ambientLight intensity={0.7} />
      <spotLight position={[0, 5, 5]} angle={0.6} penumbra={0.8} intensity={60} color="#fff3df" />
      <pointLight position={[-3, 1, 3]} intensity={8} color="#9fb4ff" />
      <Rig fitHeight={fitHeight} />
      <Suspense fallback={null}>
        <Case rows={rows.length} />
        {slots.map((slot) => (
          <Book key={slot.course.id} slot={slot}
            hovered={hoveredId === slot.course.id}
            selected={selectedId === slot.course.id}
            anySelected={!!selectedId}
            dimmed={(highlight !== 'all' && slot.course.category !== highlight) || (!!selectedId && selectedId !== slot.course.id)}
            onHover={onHover} onSelect={(id) => onSelect(selectedId === id ? null : id)} />
        ))}
      </Suspense>
    </Canvas>
  );
}
