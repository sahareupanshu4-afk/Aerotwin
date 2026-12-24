import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import { fetchTemperatures } from './api';
import TempOverTimeChart from './TempOverTimeChart';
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

function buildFallbackTemps(basePoints, vertexMap, tNorm) {
  const out = new Float32Array(vertexMap.length);
  for (let i = 0; i < vertexMap.length; i++) {
    const [nx, ny, nz] = basePoints[vertexMap[i]];
    const spatial = 0.65 * nz + 0.35 * ny;
    const wave = 0.25 * Math.sin(tNorm * Math.PI + nx * 1.4);
    out[i] = 300 + 900 * THREE.MathUtils.clamp(spatial * (0.45 + 0.55 * tNorm) + wave, 0, 1);
  }
  return out;
}

function SculptedTurbineBlade({
  time,
  retryCount,
  onLoadingChange,
  onErrorChange,
  onRangeChange,
}) {
  const meshRef = useRef();
  const cacheRef = useRef(new Map());
  const globalRangeRef = useRef({ min: Infinity, max: -Infinity });

  useEffect(() => {
    if (retryCount > 0) {
      cacheRef.current.clear();
      globalRangeRef.current = { min: Infinity, max: -Infinity };
    }
  }, [retryCount]);

  const {
    bladeGeometry,
    uniqueBasePoints,
    vertexToUniqueIndex,
  } = useMemo(() => {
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
    }

    geom.computeBoundingBox();
    const { min, max } = geom.boundingBox;
    const sizeX = max.x - min.x || 1;
    const sizeY = max.y - min.y || 1;
    const sizeZ = max.z - min.z || 1;

    const uniquePoints = [];
    const pointIndexByKey = new Map();
    const indexMap = new Int32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      const nx = THREE.MathUtils.clamp((pos.getX(i) - min.x) / sizeX, 0, 1);
      const ny = THREE.MathUtils.clamp((pos.getY(i) - min.y) / sizeY, 0, 1);
      const nz = THREE.MathUtils.clamp((pos.getZ(i) - min.z) / sizeZ, 0, 1);
      const key = `${nx.toFixed(3)},${ny.toFixed(3)},${nz.toFixed(3)}`;

      let uniqueIdx = pointIndexByKey.get(key);
      if (uniqueIdx === undefined) {
        uniqueIdx = uniquePoints.length;
        pointIndexByKey.set(key, uniqueIdx);
        uniquePoints.push([nx, ny, nz]);
      }
      indexMap[i] = uniqueIdx;
    }

    const initialTemps = buildFallbackTemps(uniquePoints, indexMap, 0);
    applyThermalColors(geom, initialTemps, 300, 1200);
    geom.computeVertexNormals();

    return {
      bladeGeometry: geom,
      uniqueBasePoints: uniquePoints,
      vertexToUniqueIndex: indexMap,
    };
  }, []);
  useEffect(() => {
    let isCancelled = false;

    async function loadLivePredictions() {
      const tNorm = THREE.MathUtils.clamp(Number(time.toFixed(2)), 0, 1);
      const cached = cacheRef.current.get(tNorm);

      if (cached) {
        const scaleMin = Math.min(globalRangeRef.current.min, cached.minT);
        const scaleMax = Math.max(globalRangeRef.current.max, cached.maxT);
        applyThermalColors(bladeGeometry, cached.vertexTemps, scaleMin, scaleMax);
        onRangeChange({ min: cached.minT, max: cached.maxT });
        onErrorChange(null);
        onLoadingChange(false);
        return;
      }

      const points = uniqueBasePoints.map(([nx, ny, nz]) => [nx, ny, nz, tNorm]);

      try {
        onLoadingChange(true);
        onErrorChange(null);

        const uniqueTemps = await fetchTemperatures(points);

        if (isCancelled || !Array.isArray(uniqueTemps) || uniqueTemps.length === 0) {
          return;
        }

        const vertexTemps = new Float32Array(vertexToUniqueIndex.length);
        for (let i = 0; i < vertexToUniqueIndex.length; i++) {
          vertexTemps[i] = uniqueTemps[vertexToUniqueIndex[i]] ?? uniqueTemps[0];
        }

        const { min: minT, max: maxT } = getMinMax(vertexTemps);
        if (minT < globalRangeRef.current.min) globalRangeRef.current.min = minT;
        if (maxT > globalRangeRef.current.max) globalRangeRef.current.max = maxT;

        cacheRef.current.set(tNorm, { vertexTemps, minT, maxT });
        applyThermalColors(
          bladeGeometry,
          vertexTemps,
          globalRangeRef.current.min,
          globalRangeRef.current.max
        );
        onRangeChange({ min: minT, max: maxT });
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch /predict:', err);
          const fallback = buildFallbackTemps(uniqueBasePoints, vertexToUniqueIndex, tNorm);
          const { min: minT, max: maxT } = getMinMax(fallback);
          applyThermalColors(bladeGeometry, fallback, 300, 1200);
          onRangeChange({ min: minT, max: maxT });
          onErrorChange(err.message || 'API Offline (Dummy Fallback)');
        }
      } finally {
        if (!isCancelled) {
          onLoadingChange(false);
        }
      }
    }

    const timer = setTimeout(loadLivePredictions, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    bladeGeometry,
    uniqueBasePoints,
    vertexToUniqueIndex,
    time,
    retryCount,
    onLoadingChange,
    onErrorChange,
    onRangeChange,
  ]);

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [tempRange, setTempRange] = useState({ min: 300, max: 1200 });

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setTime((prev) => {
        const next = Number((prev + 0.05).toFixed(2));
        return next > 1 ? 0 : next;
      });
    }, 550);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const statusText = loading
    ? `Fetching PINN (t = ${time.toFixed(2)}s)...`
    : error
    ? 'API Error (Dummy Fallback)'
    : `Live PINN Field • t = ${time.toFixed(2)}s`;

  return (
    <div className="app-container">
      <header className="top-bar">
        <div className="title-stack">
          <span className="eyebrow">Thermal Digital Twin • Week 03</span>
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

      <div className="bottom-dock">
        <div className="time-control-pill">
          <div className="time-header">
            <label htmlFor="time-slider" className="time-label">
              Simulation Time (t)
            </label>
            <div className="time-actions">
              <button
                type="button"
                className="play-btn"
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <span className="time-value">{time.toFixed(2)} s</span>
            </div>
          </div>
          <input
            id="time-slider"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={time}
            onChange={(e) => {
              setIsPlaying(false);
              setTime(parseFloat(e.target.value));
            }}
            className="time-slider"
          />
          <div className="legend-scale">
            <span>0.00 s</span>
            <span>0.50 s</span>
            <span>1.00 s</span>
          </div>
          <span className="hint-text">Drag to orbit • Scroll to zoom</span>
        </div>

        <TempOverTimeChart
          time={time}
          retryCount={retryCount}
          onSelectTime={(nextT) => {
            setIsPlaying(false);
            setTime(nextT);
          }}
        />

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