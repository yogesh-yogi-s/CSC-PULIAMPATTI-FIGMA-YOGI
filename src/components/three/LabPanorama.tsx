import { Suspense, useEffect, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../lib/hooks';

export type PanoControl = {
  yaw: number; pitch: number; vYaw: number; vPitch: number;
  dragging: boolean; lastInput: number; swingBase: number; swingT: number; resumed: boolean;
};

const SWING_AMPLITUDE = THREE.MathUtils.degToRad(70);
const IDLE_MS = 3000;

function Sphere({ onReady }: { onReady: () => void }) {
  const texture = useTexture('/csc-lab.jpg');
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  useEffect(() => onReady(), []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 72, 48]} />
      <meshBasicMaterial map={texture} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
}

function CameraRig({ control, swinging }: { control: MutableRefObject<PanoControl>; swinging: boolean }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.rotation.order = 'YXZ';
  }, [camera]);
  useFrame((_, delta) => {
    const c = control.current;
    const idle = performance.now() - c.lastInput > IDLE_MS;
    if (!c.dragging) {
      if (swinging && idle) {
        // pendulum: re-centre on wherever the user left the view, then swing either side
        if (!c.resumed) {
          c.swingBase = c.yaw;
          c.swingT = 0;
          c.resumed = true;
        }
        c.swingT += delta;
        const ramp = Math.min(c.swingT / 2, 1);
        const target = c.swingBase + SWING_AMPLITUDE * ramp * Math.sin(c.swingT * 0.35);
        c.yaw = THREE.MathUtils.damp(c.yaw, target, 3, delta);
        c.pitch = THREE.MathUtils.damp(c.pitch, 0, 1.5, delta);
      } else {
        c.yaw += c.vYaw;
        c.pitch = THREE.MathUtils.clamp(c.pitch + c.vPitch, -0.44, 0.44);
        c.vYaw *= 0.92;
        c.vPitch *= 0.9;
      }
    }
    camera.rotation.y = c.yaw;
    camera.rotation.x = c.pitch;
  });
  return null;
}

export default function LabPanorama({ control, swinging, active, onReady }: {
  control: MutableRefObject<PanoControl>; swinging: boolean; active: boolean; onReady: () => void;
}) {
  const reduced = useReducedMotion();
  const ready = useRef(onReady);
  ready.current = onReady;
  return (
    <Canvas dpr={[1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)]} camera={{ position: [0, 0, 0.01], fov: 75 }} frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true }}>
      <Suspense fallback={null}>
        <Sphere onReady={() => ready.current()} />
      </Suspense>
      <CameraRig control={control} swinging={swinging && !reduced} />
    </Canvas>
  );
}
