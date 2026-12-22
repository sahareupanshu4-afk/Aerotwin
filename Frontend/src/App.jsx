<<<<<< safura
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { fetchTemperatures } from './api';
import './App.css';

function applyThermalColors(geom, temperatures, minTemp, maxTemp) {
  const pos = geom.attributes.position;
  let colorAttr = geom.attributes.color;

  if (!colorAttr) {
    colorAttr = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
    geom.setAttribute('color', colorAttr);
  }

  const colors = colorAttr.array;

  const cold = new THREE.Color('#2563eb');
  const coolMid = new THREE.Color('#06b6d4');
  const warmMid = new THREE.Color('#facc15');
  const hot = new THREE.Color('#ef4444');
  const tmpColor = new THREE.Color();

  const range = maxTemp - minTemp;

  for (let i = 0; i < pos.count; i++) {
    const temp = temperatures[i] ?? minTemp;
    const t = range > 1e-6 ? THREE.MathUtils.clamp((temp - minTemp) / range, 0, 1) : 0;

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

  colorAttr.needsUpdate = true;
}

function getMinMax(values) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}

function SculptedTurbineBlade({
  time,
  retryCount,
  onLoadingChange,
  onErrorChange,
  onRangeChange,
}) {
  const meshRef = useRef();

  const { bladeGeometry, normalizedBasePoints, dummyTemps } = useMemo(() => {
=======
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import './App.css';

function SculptedTurbineBlade() {
  const meshRef = useRef();

  // Build an actual curved, twisted airfoil blade geometry
  const bladeGeometry = useMemo(() => {
 main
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

 safura
    const pos = geom.attributes.position;
    const fallback = new Float32Array(pos.count);

=======
    // Apply aerodynamic twist and subtle taper along the blade span
    const pos = geom.attributes.position;
 main
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

 safura
      const spanNorm = THREE.MathUtils.clamp((z + 1.54) / 3.08, 0, 1);
      const angle = spanNorm * 0.55;
      const taper = 1 - spanNorm * 0.28;
=======
      const t = (z + 1.5) / 3.0; // 0 at root, 1 at tip
      const angle = t * 0.55; // graceful aerodynamic twist
      const taper = 1 - t * 0.28; // slight taper toward tip
 main

      const nx = (x * Math.cos(angle) - y * Math.sin(angle)) * taper;
      const ny = (x * Math.sin(angle) + y * Math.cos(angle)) * taper;

      pos.setXYZ(i, nx, ny, z);
 safura

      const leadingEdgeNorm = THREE.MathUtils.clamp((y + 0.45) / 1.07, 0, 1);
      fallback[i] = 300 + 900 * (0.65 * spanNorm + 0.35 * leadingEdgeNorm);
    }

    geom.computeBoundingBox();
    const { min, max } = geom.boundingBox;
    const sizeX = max.x - min.x || 1;
    const sizeY = max.y - min.y || 1;
    const sizeZ = max.z - min.z || 1;

    const normPoints = [];
    for (let i = 0; i < pos.count; i++) {
      normPoints.push([
        THREE.MathUtils.clamp((pos.getX(i) - min.x) / sizeX, 0, 1),
        THREE.MathUtils.clamp((pos.getY(i) - min.y) / sizeY, 0, 1),
        THREE.MathUtils.clamp((pos.getZ(i) - min.z) / sizeZ, 0, 1),
      ]);
    }

    applyThermalColors(geom, fallback, 300, 1200);
    geom.computeVertexNormals();

    return {
      bladeGeometry: geom,
      normalizedBasePoints: normPoints,
      dummyTemps: fallback,
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function loadLivePredictions() {
      const tNorm = THREE.MathUtils.clamp(time, 0, 1);
      const points = normalizedBasePoints.map(([nx, ny, nz]) => [nx, ny, nz, tNorm]);

      try {
        onLoadingChange(true);
        onErrorChange(null);

        const temperatures = await fetchTemperatures(points);

        if (isCancelled || !Array.isArray(temperatures) || temperatures.length === 0) {
          return;
        }

        const { min: minT, max: maxT } = getMinMax(temperatures);
        applyThermalColors(bladeGeometry, temperatures, minT, maxT);
        onRangeChange({ min: minT, max: maxT });
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch /predict:', err);
          applyThermalColors(bladeGeometry, dummyTemps, 300, 1200);
          onRangeChange({ min: 300, max: 1200 });
          onErrorChange(err.message || 'API Offline (Dummy Fallback)');
        }
      } finally {
        if (!isCancelled) {
          onLoadingChange(false);
        }
      }
    }

    const timer = setTimeout(loadLivePredictions, 150);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    bladeGeometry,
    normalizedBasePoints,
    dummyTemps,
    time,
    retryCount,
    onLoadingChange,
    onErrorChange,
    onRangeChange,
  ]);

=======
    }

    geom.computeVertexNormals();
    return geom;
  }, []);

  // Gentle studio float
 main
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
    }
  });

  return (
    <group ref={meshRef} rotation={[Math.PI / 2 - 0.18, 0.2, 0.35]}>
      <mesh geometry={bladeGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
 safura
          vertexColors
          metalness={0.18}
          roughness={0.28}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
=======
          color="#cbd5e1"
          metalness={0.35}
          roughness={0.22}
          clearcoat={0.8}
          clearcoatRoughness={0.15}
 main
        />
      </mesh>
    </group>
  );
}

export default function App() {
 safura
  const [time, setTime] = useState(0.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [tempRange, setTempRange] = useState({ min: 300, max: 1200 });

  const statusText = loading
    ? `Fetching PINN (t = ${time.toFixed(2)}s)...`
    : error
    ? 'API Error (Dummy Fallback)'
    : `Live PINN Field • t = ${time.toFixed(2)}s`;

  return (
    <div className="app-container">
      <header className="top-bar">
        <div className="title-stack">
          <span className="eyebrow">Thermal Digital Twin • Week 02</span>
          <h1 className="main-title">AeroTwin Studio</h1>
        </div>

        <div className={`badge-pill ${error ? 'badge-error' : loading ? 'badge-loading' : ''}`}>
          <span className="pulse-dot" />
          <span>{statusText}</span>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>⚠️ {error}</span>
          <button
            type="button"
            className="retry-btn"
            onClick={() => setRetryCount((c) => c + 1)}
          >
            Retry
          </button>
        </div>
      )}

      <div className="canvas-wrapper">
        <Canvas camera={{ position: [0, 0.9, 4.8], fov: 40 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[6, 10, 6]} intensity={1.4} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#bae6fd" />
          <directionalLight position={[0, -5, 4]} intensity={0.4} color="#fed7aa" />

          <SculptedTurbineBlade
            time={time}
            retryCount={retryCount}
            onLoadingChange={setLoading}
            onErrorChange={setError}
            onRangeChange={setTempRange}
          />
=======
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
 main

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

 safura
      <div className="bottom-dock">
        <div className="time-control-pill">
          <div className="time-header">
            <label htmlFor="time-slider" className="time-label">
              Simulation Time (t)
            </label>
            <span className="time-value">{time.toFixed(2)} s</span>
          </div>
          <input
            id="time-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={time}
            onChange={(e) => setTime(parseFloat(e.target.value))}
            className="time-slider"
          />
          <span className="hint-text">Drag to orbit • Scroll to zoom</span>
        </div>
=======
      {/* Bottom Floating Dock */}
      <div className="bottom-dock">
        <span className="hint-text">Drag to orbit &nbsp;•&nbsp; Scroll to zoom</span>
 main

        <div className="legend-pill">
          <div className="legend-top">
            <span className="legend-title">Thermal Gradient</span>
            <span className="legend-sub">Kelvin (K)</span>
          </div>
          <div className="legend-bar" />
          <div className="legend-scale">
 safura
            <span>{tempRange.min.toFixed(1)} K</span>
            <span>{((tempRange.min + tempRange.max) / 2).toFixed(1)} K</span>
            <span>{tempRange.max.toFixed(1)} K</span>
=======
            <span>300 K</span>
            <span>750 K</span>
            <span>1200 K</span>
 main
          </div>
        </div>
      </div>
    </div>
  );
}