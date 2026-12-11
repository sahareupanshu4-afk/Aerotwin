import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0f172a' }}>
      <Canvas>
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />

        {/* Static 3D Cylinder (tilted slightly so you can see its 3D shape) */}
        <mesh rotation={[0.3, 0.5, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 3, 32]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>

        {/* Mouse Controls: Left-click drag to rotate, right-click drag to pan, scroll to zoom */}
        <OrbitControls enableDamping />
      </Canvas>
    </div>
  );
}