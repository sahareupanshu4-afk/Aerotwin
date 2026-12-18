import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import './App.css';

const MIN_TEMP = 300;
const MAX_TEMP = 1200;

function SculptedTurbineBlade({ minTemp = MIN_TEMP, maxTemp = MAX_TEMP }) {
  const meshRef = useRef();

  // Build curved, twisted airfoil blade geometry + vertex temperature colors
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

    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    // Blue -> Cyan -> Yellow -> Red thermal ramp
    const cold = new THREE.Color('#2563eb');
    const coolMid = new THREE.Color('#06b6d4');
    const warmMid = new THREE.Color('#facc15');
    const hot = new THREE.Color('#ef4444');
    const tmpColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      // Normalize span z from [-1.54, 1.54] -> [0, 1] (0 = root, 1 = tip)
      const spanNorm = THREE.MathUtils.clamp((z + 1.54) / 3.08, 0, 1);

      // Aerodynamic twist and subtle taper along the blade span
      const angle = spanNorm * 0.55;
      const taper = 1 - spanNorm * 0.28;

      const nx = (x * Math.cos(angle) - y * Math.sin(angle)) * taper;
      const ny = (x * Math.sin(angle) + y * Math.cos(angle)) * taper;

      pos.setXYZ(i, nx, ny, z);

      // Dummy temperature field: hotter toward tip (z) & leading edge (+y)
      const leadingEdgeNorm = THREE.MathUtils.clamp((y + 0.45) / 1.07, 0, 1);
      const dummyTemp =
        minTemp +
        (maxTemp - minTemp) * (0.65 * spanNorm + 0.35 * leadingEdgeNorm);

      const t = THREE.MathUtils.clamp(
        (dummyTemp - minTemp) / (maxTemp - minTemp),
        0,
        1
      );

      // Smooth 4-stop gradient so mid-temperatures stay vibrant instead of muddy
      if (t < 0.33) {
        tmpColor.lerpColors(cold, coolMid, t / 0.33);
      } else if (t < 0.66) {
        tmpColor.lerpColors(coolMid, warmMid, (t - 0.33) / 0.33);
      } else {
        tmpColor.lerpColors(warmMid, hot, (t - 0.66) / 0.34);
      }

      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, [minTemp, maxTemp]);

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
          vertexColors
          metalness={0.18}
          roughness={0.28}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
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
          <span className="eyebrow">Thermal Digital Twin • Week 02</span>
          <h1 className="main-title">AeroTwin Studio</h1>
        </div>
        <div className="badge-pill">
          <span className="pulse-dot" />
          <span>Dummy Thermal Field</span>
        </div>
      </header>

      {/* Sunlit Studio 3D Canvas */}
      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0, 0.9, 4.8], fov: 40 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[6, 10, 6]} intensity={1.4} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#bae6fd" />
          <directionalLight position={[0, -5, 4]} intensity={0.4} color="#fed7aa" />

          <SculptedTurbineBlade minTemp={MIN_TEMP} maxTemp={MAX_TEMP} />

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
            <span>{MIN_TEMP} K</span>
            <span>{Math.round((MIN_TEMP + MAX_TEMP) / 2)} K</span>
            <span>{MAX_TEMP} K</span>
          </div>
        </div>
      </div>
    </div>
  );
}