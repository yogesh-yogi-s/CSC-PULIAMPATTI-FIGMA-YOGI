import { Suspense, useMemo, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';

const FONT = '/fonts/manrope-800.woff';
const MONO = '/fonts/dmmono-500.woff';
const damp = THREE.MathUtils.damp;

function CodeLines() {
  const caret = useRef<THREE.Mesh>(null);
  const lines = useMemo(
    () => [
      [0.18, 0.5, '#6e92ff'], [0.62, 0.28, '#e8eaf0'],
      [0.3, 0.42, '#f2b441'], [0.84, 0.22, '#e8eaf0'],
      [0.3, 0.7, '#e8eaf0'],
      [0.42, 0.36, '#6e92ff'], [0.86, 0.3, '#f2b441'],
      [0.42, 0.55, '#e8eaf0'],
      [0.18, 0.24, '#6e92ff'],
    ] as const,
    [],
  );
  const rows = [0, 0, 1, 1, 2, 3, 3, 4, 5];
  useFrame(({ clock }) => {
    if (caret.current) caret.current.visible = Math.sin(clock.elapsedTime * 6) > 0;
  });
  return (
    <group position={[-0.78, 0.36, 0.051]}>
      {lines.map(([x, w, color], i) => (
        <mesh key={i} position={[x + w / 2, -rows[i] * 0.13, 0]}>
          <planeGeometry args={[w, 0.045]} />
          <meshBasicMaterial color={color} transparent opacity={color === '#e8eaf0' ? 0.55 : 0.95} toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={caret} position={[0.18 + 0.27, -5 * 0.13 - 0.0, 0]}>
        <planeGeometry args={[0.035, 0.08]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <Text font={MONO} fontSize={0.055} color="#8b92a3" anchorX="left" position={[0.02, 0.17, 0]}>
        csc / puliampatti / learn.py
      </Text>
    </group>
  );
}

function Tile({ position, glyph, bg, ink, rotation = 0, speed = 1.6 }: {
  position: [number, number, number]; glyph: string; bg: string; ink: string; rotation?: number; speed?: number;
}) {
  return (
    <Float speed={speed} rotationIntensity={0.5} floatIntensity={1.1}>
      <group position={position} rotation={[0.1, rotation, 0.05]}>
        <RoundedBox args={[0.62, 0.62, 0.14]} radius={0.08} smoothness={4}>
          <meshStandardMaterial color={bg} roughness={0.45} />
        </RoundedBox>
        <Text font={FONT} fontSize={glyph.length > 2 ? 0.2 : 0.26} color={ink} position={[0, 0, 0.075]}>
          {glyph}
        </Text>
      </group>
    </Float>
  );
}

function Desk({ progress, reduced }: { progress: MutableRefObject<number>; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const wide = viewport.aspect > 1.15;

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const p = reduced ? 0 : progress.current;
    const scale = wide ? Math.min(1.05, viewport.width / 9.5) : Math.min(0.9, Math.max(0.52, viewport.width / 5.2));
    const targetX = wide ? viewport.width * 0.2 : 0;
    const targetY = (wide ? -0.35 : -viewport.height * 0.2) - p * 1.4;
    g.position.x = damp(g.position.x, targetX, 4, delta);
    g.position.y = damp(g.position.y, targetY, 4, delta);
    g.scale.setScalar(damp(g.scale.x, scale * (1 - p * 0.15), 4, delta));
    g.rotation.y = damp(g.rotation.y, -0.55 + state.pointer.x * 0.28 + p * 0.9, 3, delta);
    g.rotation.x = damp(g.rotation.x, 0.22 - state.pointer.y * 0.12 + p * 0.2, 3, delta);
  });

  const keys = useMemo(() => Array.from({ length: 33 }, (_, i) => [(i % 11) - 5, Math.floor(i / 11) - 1]), []);

  return (
    <group ref={group} rotation={[0.22, -0.55, 0]}>
      {/* desk */}
      <RoundedBox args={[3.6, 0.14, 1.8]} radius={0.05} position={[0, -0.62, 0]}>
        <meshStandardMaterial color="#e6dfd2" roughness={0.7} />
      </RoundedBox>
      {[[-1.65, -0.75], [1.65, -0.75], [-1.65, 0.75], [1.65, 0.75]].map(([x, z], i) => (
        <mesh key={i} position={[x, -1.25, z]}>
          <boxGeometry args={[0.08, 1.1, 0.08]} />
          <meshStandardMaterial color="#2a2d35" />
        </mesh>
      ))}
      {/* monitor */}
      <group position={[0.15, 0.32, -0.35]}>
        <RoundedBox args={[1.95, 1.22, 0.09]} radius={0.05}>
          <meshStandardMaterial color="#1b1e26" roughness={0.35} metalness={0.2} />
        </RoundedBox>
        <mesh position={[0, 0.02, 0.047]}>
          <planeGeometry args={[1.8, 1.04]} />
          <meshBasicMaterial color="#0e121c" toneMapped={false} />
        </mesh>
        <CodeLines />
        <mesh position={[0, -0.78, -0.02]}>
          <cylinderGeometry args={[0.05, 0.07, 0.42, 24]} />
          <meshStandardMaterial color="#3a404b" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.98, 0]}>
          <cylinderGeometry args={[0.36, 0.4, 0.04, 40]} />
          <meshStandardMaterial color="#2c313b" metalness={0.4} roughness={0.35} />
        </mesh>
      </group>
      {/* keyboard */}
      <group position={[0.15, -0.53, 0.42]} rotation={[0.04, 0, 0]}>
        <RoundedBox args={[1.25, 0.05, 0.42]} radius={0.02}>
          <meshStandardMaterial color="#d3d6dc" roughness={0.5} />
        </RoundedBox>
        {keys.map(([x, z], i) => (
          <mesh key={i} position={[x * 0.105, 0.035, z * 0.115]}>
            <boxGeometry args={[0.085, 0.025, 0.09]} />
            <meshStandardMaterial color={i === 16 ? '#2254f4' : '#3b414c'} roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* book stack */}
      <group position={[-1.3, -0.55, 0.15]} rotation={[0, 0.3, 0]}>
        {[['#2254f4', 0.16, 0], ['#f2b441', 0.13, 0.12], ['#efe9dc', 0.18, -0.08]].map(([color, h, r], i, arr) => {
          const y = arr.slice(0, i).reduce((s, b) => s + (b[1] as number), 0) + (h as number) / 2;
          return (
            <RoundedBox key={i} args={[0.9, h as number, 0.62]} radius={0.02} position={[0, y, 0]} rotation={[0, r as number, 0]}>
              <meshStandardMaterial color={color as string} roughness={0.6} />
            </RoundedBox>
          );
        })}
      </group>
      {/* mug */}
      <group position={[1.35, -0.4, 0.35]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.11, 0.3, 32]} />
          <meshStandardMaterial color="#15171c" roughness={0.4} />
        </mesh>
        <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.07, 0.02, 12, 24]} />
          <meshStandardMaterial color="#15171c" />
        </mesh>
      </group>
      {/* floating tiles */}
      <Tile position={[1.75, 1.2, 0.2]} glyph="</>" bg="#2254f4" ink="#ffffff" rotation={-0.3} />
      <Tile position={[-1.7, 0.95, -0.1]} glyph="fx" bg="#f2b441" ink="#15171c" rotation={0.4} speed={1.3} />
      <Tile position={[-0.6, 1.55, -0.7]} glyph="AI" bg="#15171c" ink="#ffffff" rotation={0.15} speed={1.9} />
      <Tile position={[2.15, 0.1, 0.8]} glyph="{ }" bg="#ffffff" ink="#2254f4" rotation={-0.5} speed={1.1} />
      <ContactShadows position={[0, -1.82, 0]} opacity={0.35} scale={9} blur={2.6} far={3} />
    </group>
  );
}

export default function HeroScene({ progress, reduced, active }: {
  progress: MutableRefObject<number>; reduced: boolean; active: boolean;
}) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.1, 7.2], fov: 34 }} frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true }} data-cursor="Look">
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#ffffff', '#c9c2b4', 0.6]} />
      <directionalLight position={[4, 6, 4]} intensity={1.6} />
      <directionalLight position={[-5, 2, -2]} intensity={0.5} color="#9fb4ff" />
      <Suspense fallback={null}>
        <Desk progress={progress} reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
