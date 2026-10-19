import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import * as THREE from 'three';

interface CandlestickData {
  x: number;
  open: number;
  high: number;
  low: number;
  close: number;
  isBull: boolean;
}

const CANDLES: CandlestickData[] = [
  { x: -5.0, open: 1.0, high: 2.2, low: 0.6, close: 1.8, isBull: true },
  { x: -3.8, open: 1.8, high: 2.5, low: 1.4, close: 1.6, isBull: false },
  { x: -2.6, open: 1.6, high: 3.2, low: 1.5, close: 3.0, isBull: true },
  { x: -1.4, open: 3.0, high: 3.4, low: 2.4, close: 2.7, isBull: false },
  { x: -0.2, open: 2.7, high: 4.2, low: 2.5, close: 4.0, isBull: true },
  { x: 1.0, open: 4.0, high: 4.8, low: 3.6, close: 4.6, isBull: true },
  { x: 2.2, open: 4.6, high: 4.9, low: 3.9, close: 4.2, isBull: false },
  { x: 3.4, open: 4.2, high: 5.6, low: 4.0, close: 5.4, isBull: true },
  { x: 4.6, open: 5.4, high: 6.2, low: 5.1, close: 6.0, isBull: true },
];

const AnimatedCandle: React.FC<{ data: CandlestickData; index: number }> = ({ data, index }) => {
  const bodyRef = useRef<THREE.Mesh>(null);
  const wickRef = useRef<THREE.Mesh>(null);

  const candleHeight = Math.max(0.2, Math.abs(data.close - data.open));
  const candleCenterY = (data.open + data.close) / 2;
  const wickHeight = Math.max(0.4, data.high - data.low);
  const wickCenterY = (data.high + data.low) / 2;

  const color = data.isBull ? '#10B981' : '#EF4444';
  const emissiveColor = data.isBull ? '#065F46' : '#7F1D1D';

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const delay = index * 0.1;
    const progress = Math.min(1, Math.max(0, (elapsed - delay) / 0.5));

    // Phase 1: Grow upwards from bottom
    if (elapsed < 1.5) {
      if (bodyRef.current) {
        bodyRef.current.scale.set(1, progress, 1);
        bodyRef.current.position.y = (candleCenterY - 3) * progress;
        bodyRef.current.position.x = data.x;
      }
      if (wickRef.current) {
        wickRef.current.scale.set(1, progress, 1);
        wickRef.current.position.y = (wickCenterY - 3) * progress;
        wickRef.current.position.x = data.x;
      }
    } else {
      // Phase 2: Morph/Converge towards center logo
      const convergeProgress = Math.min(1, (elapsed - 1.5) / 0.8);
      const ease = convergeProgress * convergeProgress * (3 - 2 * convergeProgress);

      if (bodyRef.current) {
        bodyRef.current.position.x = THREE.MathUtils.lerp(data.x, 0, ease);
        bodyRef.current.position.y = THREE.MathUtils.lerp(candleCenterY - 3, 0.5, ease);
        bodyRef.current.position.z = THREE.MathUtils.lerp(0, Math.sin(index) * 0.5, ease);
        bodyRef.current.scale.set(
          THREE.MathUtils.lerp(1, 0.1, ease),
          THREE.MathUtils.lerp(1, 0.1, ease),
          THREE.MathUtils.lerp(1, 0.1, ease)
        );
      }
      if (wickRef.current) {
        wickRef.current.scale.set(
          THREE.MathUtils.lerp(1, 0, ease),
          THREE.MathUtils.lerp(1, 0, ease),
          THREE.MathUtils.lerp(1, 0, ease)
        );
      }
    }
  });

  return (
    <group>
      {/* Wick */}
      <mesh ref={wickRef} position={[data.x, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, wickHeight, 8]} />
        <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={0.6} />
      </mesh>
      {/* Body */}
      <mesh ref={bodyRef} position={[data.x, 0, 0]}>
        <boxGeometry args={[0.7, candleHeight, 0.5]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={0.8}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
    </group>
  );
};

const CenterLogoCore: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (elapsed >= 1.4) {
      const reveal = Math.min(1, (elapsed - 1.4) / 0.6);
      const scale = reveal * (1 + 0.1 * Math.sin(elapsed * 4));

      if (meshRef.current) {
        meshRef.current.scale.set(scale, scale, scale);
        meshRef.current.rotation.y = elapsed * 1.5;
        meshRef.current.rotation.x = Math.sin(elapsed) * 0.3;
      }
      if (ringRef.current) {
        ringRef.current.scale.set(scale * 1.4, scale * 1.4, scale * 1.4);
        ringRef.current.rotation.z = -elapsed * 2;
      }
    }
  });

  return (
    <group position={[0, 0.5, 0]}>
      {/* Central Faceted Quant Crystal */}
      <mesh ref={meshRef} scale={[0, 0, 0]}>
        <octahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={1.2}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>

      {/* Orbiting Quantum Ring */}
      <mesh ref={ringRef} scale={[0, 0, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.6, 0.04, 16, 64]} />
        <meshStandardMaterial
          color="#34D399"
          emissive="#10B981"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
};

const SceneCameraRig: React.FC = () => {
  useFrame(({ camera, clock }) => {
    const elapsed = clock.getElapsedTime();
    // Smooth camera dolly
    if (elapsed < 1.5) {
      camera.position.x = Math.sin(elapsed * 0.4) * 2;
      camera.position.y = 1.5 + Math.cos(elapsed * 0.3) * 0.5;
      camera.position.z = 11 - elapsed * 1.5;
      camera.lookAt(0, 0, 0);
    } else {
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 7, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.8, 0.05);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.05);
      camera.lookAt(0, 0.4, 0);
    }
  });
  return null;
};

export const CandlestickScene3D: React.FC = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 2, 11], fov: 45 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ background: '#0B0E14' }}
      >
        <SceneCameraRig />

        {/* Ambient & Spotlight Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} color="#E0F2FE" />
        <pointLight position={[0, 2, 0]} intensity={3} color="#38BDF8" distance={8} />
        <pointLight position={[-4, 1, 2]} intensity={2} color="#10B981" distance={6} />
        <pointLight position={[4, 1, 2]} intensity={2} color="#EF4444" distance={6} />

        {/* Grid Floor */}
        <group position={[0, -2.8, 0]}>
          <Grid
            args={[30, 30]}
            cellSize={0.8}
            cellThickness={0.8}
            cellColor="#1E293B"
            sectionSize={2.4}
            sectionThickness={1.2}
            sectionColor="#38BDF8"
            fadeDistance={25}
            fadeStrength={1.5}
          />
        </group>

        {/* Dynamic Candlesticks */}
        {CANDLES.map((c, idx) => (
          <AnimatedCandle key={idx} data={c} index={idx} />
        ))}

        {/* Converged Center Logo */}
        <CenterLogoCore />
      </Canvas>
    </div>
  );
};

export default CandlestickScene3D;
