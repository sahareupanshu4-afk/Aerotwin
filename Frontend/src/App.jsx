import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import './App.css';

function SculptedTurbineBlade() {
  const meshRef = useRef();

  // Build an actual curved, twisted airfoil blade geometry
  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.45);
    shape.bezierCurveTo(0.22, -0.45, 0.26, 0.1, 0.04, 0.55);
    shape.quadraticCurveTo(0, 0.62, -0.04, 0.55);
    shape.bezierCurveTo(-0.14, 0.15, -0.18, -0.45, 0, -0.45);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 3.0,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 36,
      bevelSize: 0.03,
      bevelThickness: 0.04,
    });

    geom.center();

    // Apply aerodynamic twist and subtle taper along the blade span
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const t = (z + 1.5) / 3.0; // 0 at root, 1 at tip
      const angle = t * 0.55; // graceful aerodynamic twist
      const taper = 1 - t * 0.28; // slight taper toward tip

      const nx = (x * Math.cos(angle) - y * Math.sin(angle)) * taper;
      const ny = (x * Math.sin(angle) + y * Math.cos(angle)) * taper;

      pos.setXYZ(i, nx, ny, z);
    }

    geom.computeVertexNormals();
    return geom;
  }, []);

  // Gentle studio float
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
    }
  });

  return (
    <group ref={meshRef} rotation={[Math.PI / 2 - 0.18, 0.2, 0.35]}>
      <mesh geometry={bladeGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#cbd5e1"
          metalness={0.35}
          roughness={0.22}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
        />
      </mesh>
    </group>
  );
}

export default function App() {
  return (
    <div className="app-container">
      {/* Editorial Minimal Header */}
      <header className="top-bar">
        <div className="title-stack">
          <span className="eyebrow">Thermal Digital Twin • Week 01</span>
          <h1 className="main-title">AeroTwin Studio</h1>
        </div>
        <div className="badge-pill">
          <span className="pulse-dot" />
          <span>Turbine Airfoil Mesh</span>
        </div>
      </header>

      {/* Sunlit Studio 3D Canvas */}
      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0, 0.9, 4.8], fov: 40 }}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[6, 10, 6]} intensity={1.6} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={0.8} color="#bae6fd" />
          <directionalLight position={[0, -5, 4]} intensity={0.4} color="#fed7aa" />

          <SculptedTurbineBlade />

          <ContactShadows
            position={[0, -1.85, 0]}
            opacity={0.28}
            scale={8}
            blur={2.4}
            far={4}
          />

          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={2.2}
            maxDistance={9}
          />
        </Canvas>
      </div>

      {/* Bottom Floating Dock */}
      <div className="bottom-dock">
        <span className="hint-text">Drag to orbit &nbsp;•&nbsp; Scroll to zoom</span>

        <div className="legend-pill">
          <div className="legend-top">
            <span className="legend-title">Thermal Gradient</span>
            <span className="legend-sub">Kelvin (K)</span>
          </div>
          <div className="legend-bar" />
          <div className="legend-scale">
            <span>300 K</span>
            <span>750 K</span>
            <span>1200 K</span>
          </div>
        </div>
      </div>
    </div>
  );
}