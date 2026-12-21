import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { fetchTemperatures } from './api';
import bladeMeshData from './assets/blade_mesh.json';
import './App.css';

// Helper to apply a temperature array onto the mesh's vertex color buffer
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

  colorAttr.needsUpdate = true;
}

function TurbineBladeMesh({
  time,
  retryCount,
  onLoadingChange,
  onErrorChange,
  onRangeChange,
}) {
  const meshRef = useRef();
  const baseRangeRef = useRef(null);

  // 1. Build BufferGeometry from Kaveri's blade_mesh.json + precompute [0, 1] normalized points
  const { bladeGeometry, normalizedBasePoints } = useMemo(() => {
    const geom = new THREE.BufferGeometry();

    const rawVertices = bladeMeshData.vertices;
    const flatPositions = new Float32Array(rawVertices.flat());
    geom.setAttribute('position', new THREE.BufferAttribute(flatPositions, 3));

    const flatIndices = bladeMeshData.faces.flat();
    geom.setIndex(flatIndices);

    // Compute [0, 1] normalized coordinates from original JSON vertices for /predict
    const xs = rawVertices.map((v) => v[0]);
    const ys = rawVertices.map((v) => v[1]);
    const zs = rawVertices.map((v) => v[2]);

    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const minZ = Math.min(...zs), maxZ = Math.max(...zs);

    const norm = (val, min, max) =>
      max === min ? 0 : THREE.MathUtils.clamp((val - min) / (max - min), 0, 1);

    const normPoints = rawVertices.map(([x, y, z]) => [
      norm(x, minX, maxX),
      norm(y, minY, maxY),
      norm(z, minZ, maxZ),
    ]);

    // Center visually in the 3D scene without changing the normalized API coordinates
    geom.center();
    geom.computeVertexNormals();

    // Initial dummy fallback gradient along Z (span)
    const dummyTemps = rawVertices.map(([, , z]) => 300 + 900 * norm(z, minZ, maxZ));
    applyThermalColors(geom, dummyTemps, 300, 1200);

    return { bladeGeometry: geom, normalizedBasePoints: normPoints };
  }, []);

  // 2. Fetch live temperatures whenever time (t) or retryCount changes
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

        const minT = Math.min(...temperatures);
        const maxT = Math.max(...temperatures);

        if (!baseRangeRef.current) {
          baseRangeRef.current = { min: minT, max: maxT };
        }

        const { min: scaleMin, max: scaleMax } = baseRangeRef.current;
        applyThermalColors(bladeGeometry, temperatures, scaleMin, scaleMax);
        onRangeChange({ min: minT, max: maxT });
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch /predict:', err);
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
  }, [bladeGeometry, normalizedBasePoints, time, retryCount, onLoadingChange, onErrorChange, onRangeChange]);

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
        <Canvas camera={{ position: [0, 0.9, 4.2], fov: 40 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[6, 10, 6]} intensity={1.4} color="#ffffff" />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} color="#bae6fd" />
          <directionalLight position={[0, -5, 4]} intensity={0.4} color="#fed7aa" />

          <TurbineBladeMesh
            time={time}
            retryCount={retryCount}
            onLoadingChange={setLoading}
            onErrorChange={setError}
            onRangeChange={setTempRange}
          />

          <ContactShadows
            position={[0, -1.65, 0]}
            opacity={0.28}
            scale={8}
            blur={2.4}
            far={4}
          />

          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            minDistance={1.8}
            maxDistance={8}
          />
        </Canvas>
      </div>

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