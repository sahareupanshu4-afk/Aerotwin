import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { fetchTemperatures } from './api';
import './App.css';

// Helper to apply a temperature array onto the mesh's vertex color buffer
function applyThermalColors(geom, temperatures, minTemp, maxTemp) {
  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cold = new THREE.Color('#2563eb');
  const coolMid = new THREE.Color('#06b6d4');
  const warmMid = new THREE.Color('#facc15');
  const hot = new THREE.Color('#ef4444');
  const tmpColor = new THREE.Color();

  const range = maxTemp - minTemp || 1;

  for (let i = 0; i < pos.count; i++) {
    const temp = temperatures[i] ?? minTemp;
    const t = THREE.MathUtils.clamp((temp - minTemp) / range, 0, 1);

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
  geom.attributes.color.needsUpdate = true;
}

function SculptedTurbineBlade({ time = 0.2, onStatusChange, onRangeChange }) {
  const meshRef = useRef();

  // 1. Build curved, twisted airfoil geometry + initial dummy fallback colors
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
    const dummyTemps = new Float32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const spanNorm = THREE.MathUtils.clamp((z + 1.54) / 3.08, 0, 1);
      const angle = spanNorm * 0.55;
      const taper = 1 - spanNorm * 0.28;

      const nx = (x * Math.cos(angle) - y * Math.sin(angle)) * taper;
      const ny = (x * Math.sin(angle) + y * Math.cos(angle)) * taper;

      pos.setXYZ(i, nx, ny, z);

      const leadingEdgeNorm = THREE.MathUtils.clamp((y + 0.45) / 1.07, 0, 1);
      dummyTemps[i] = 300 + 900 * (0.65 * spanNorm + 0.35 * leadingEdgeNorm);
    }

    applyThermalColors(geom, dummyTemps, 300, 1200);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // 2. Fetch live temperatures from Kaveri's /predict endpoint
  useEffect(() => {
    let isCancelled = false;

    async function loadLivePredictions() {
      const pos = bladeGeometry.attributes.position;
      const points = [];

      for (let i = 0; i < pos.count; i++) {
        points.push([pos.getX(i), pos.getY(i), pos.getZ(i), time]);
      }

      try {
        onStatusChange('Fetching PINN Predictions...');
        const temperatures = await fetchTemperatures(points);

        if (isCancelled || !Array.isArray(temperatures) || temperatures.length === 0) {
          return;
        }

        const minT = Math.min(...temperatures);
        const maxT = Math.max(...temperatures);

        applyThermalColors(bladeGeometry, temperatures, minT, maxT);
        onRangeChange({ min: minT, max: maxT });
        onStatusChange('Live PINN Thermal Field');
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch /predict:', err);
          onStatusChange('API Offline (Dummy Fallback)');
        }
      }
    }

    loadLivePredictions();

    return () => {
      isCancelled = true;
    };
  }, [bladeGeometry, time, onStatusChange, onRangeChange]);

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
  const [status, setStatus] = useState('Fetching PINN Predictions...');
  const [tempRange, setTempRange] = useState({ min: 300, max: 1200 });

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
          <span>{status}</span>
        </div>
      </header>

      {/* Sunlit Studio 3D Canvas */}
      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0, 0.9, 4.8], fov: 40 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[6, 10, 6]} intensity={1.4} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#bae6fd" />
          <directionalLight position={[0, -5, 4]} intensity={0.4} color="#fed7aa" />

          <SculptedTurbineBlade
            time={0.2}
            onStatusChange={setStatus}
            onRangeChange={setTempRange}
          />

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
            <span>{tempRange.min.toFixed(1)} K</span>
            <span>{((tempRange.min + tempRange.max) / 2).toFixed(1)} K</span>
            <span>{tempRange.max.toFixed(1)} K</span>
          </div>
        </div>
      </div>
    </div>
  );
}