import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { fetchTemperatures } from "./api";
import TempOverTimeChart from "./TempOverTimeChart";
import InverseResultPanel from "./InverseResultPanel";
import "./App.css";
import BenchmarkChart from "./components/BenchmarkChart";


export const TIME_STEPS = Array.from({ length: 21 }, (_, i) =>
  Number((i * 0.05).toFixed(2))
);

export function applyNeutralColors(geom) {
  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const neutral = new THREE.Color('#94a3b8');

  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = neutral.r;
    colors[i * 3 + 1] = neutral.g;
    colors[i * 3 + 2] = neutral.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.attributes.color.needsUpdate = true;
}

 export function applyThermalColors(geom, temperatures, minTemp, maxTemp, tNorm = 0) {
  const pos = geom.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const cold = new THREE.Color('#0f4cff');
  const coolMid = new THREE.Color('#00c2ff');
  const warmMid = new THREE.Color('#ffe600');
  const orange = new THREE.Color('#ff7300');
  const hot = new THREE.Color('#e11d2e');
  const tmpColor = new THREE.Color();

  const range = maxTemp - minTemp;
  const hasSpatialSpread = range > 1e-4;

  for (let i = 0; i < pos.count; i++) {
    const temp = temperatures[i] ?? minTemp;
    const t = hasSpatialSpread
      ? THREE.MathUtils.clamp((temp - minTemp) / range, 0, 1)
      : THREE.MathUtils.clamp(tNorm, 0, 1);

    if (t < 0.25) {
      tmpColor.lerpColors(cold, coolMid, t / 0.25);
    } else if (t < 0.5) {
      tmpColor.lerpColors(coolMid, warmMid, (t - 0.25) / 0.25);
    } else if (t < 0.75) {
      tmpColor.lerpColors(warmMid, orange, (t - 0.5) / 0.25);
    } else {
      tmpColor.lerpColors(orange, hot, (t - 0.75) / 0.25);
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geom.attributes.color.needsUpdate = true;
}

export function getMinMax(values) {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}

export function expandToVertexTemps(uniqueTemps, vertexToUniqueIndex) {
  const vertexTemps = new Float32Array(vertexToUniqueIndex.length);
  for (let i = 0; i < vertexToUniqueIndex.length; i++) {
    vertexTemps[i] = uniqueTemps[vertexToUniqueIndex[i]] ?? uniqueTemps[0];
  }
  const { min: minT, max: maxT } = getMinMax(vertexTemps);
  return { vertexTemps, minT, maxT };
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
  const inFlightRef = useRef(new Map());
  const simScaleRef = useRef(null);

  useEffect(() => {
    if (retryCount > 0) {
      cacheRef.current.clear();
      inFlightRef.current.clear();
      simScaleRef.current = null;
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

    applyNeutralColors(geom);
    geom.computeVertexNormals();

    return {
      bladeGeometry: geom,
      uniqueBasePoints: uniquePoints,
      vertexToUniqueIndex: indexMap,
    };
  }, []);

  const fetchAndCacheStep = useMemo(() => {
    return (tNorm) => {
      const cached = cacheRef.current.get(tNorm);
      if (cached) return Promise.resolve(cached);

      const pending = inFlightRef.current.get(tNorm);
      if (pending) return pending;

      const points = uniqueBasePoints.map(([nx, ny, nz]) => [nx, ny, nz, tNorm]);
      const request = fetchTemperatures(points)
        .then((uniqueTemps) => {
          if (!Array.isArray(uniqueTemps) || uniqueTemps.length === 0) {
            return null;
          }
          const entry = expandToVertexTemps(uniqueTemps, vertexToUniqueIndex);
          cacheRef.current.set(tNorm, entry);
          return entry;
        })
        .finally(() => {
          inFlightRef.current.delete(tNorm);
        });

      inFlightRef.current.set(tNorm, request);
      return request;
    };
  }, [uniqueBasePoints, vertexToUniqueIndex]);

  useEffect(() => {
    const tNorm = THREE.MathUtils.clamp(Number(time.toFixed(2)), 0, 1);
    const cached = cacheRef.current.get(tNorm);

    if (cached) {
      const scale = simScaleRef.current ?? { min: cached.minT, max: cached.maxT };
      applyThermalColors(bladeGeometry, cached.vertexTemps, scale.min, scale.max, tNorm);
      onRangeChange({ min: scale.min, max: scale.max });
      onErrorChange(null);
      onLoadingChange(false);
      return undefined;
    }

    let isCancelled = false;

    const timer = setTimeout(async () => {
      try {
        onLoadingChange(true);
        onErrorChange(null);

        const entry = await fetchAndCacheStep(tNorm);
        if (isCancelled || !entry) return;

        const scale = simScaleRef.current ?? { min: entry.minT, max: entry.maxT };
        applyThermalColors(bladeGeometry, entry.vertexTemps, scale.min, scale.max, tNorm);
        onRangeChange({ min: scale.min, max: scale.max });
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch /predict:', err);
          applyNeutralColors(bladeGeometry);
          onRangeChange(null);
          onErrorChange(err.message || 'API Offline');
        }
      } finally {
        if (!isCancelled) {
          onLoadingChange(false);
        }
      }
    }, 60);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [
    bladeGeometry,
    fetchAndCacheStep,
    time,
    retryCount,
    onLoadingChange,
    onErrorChange,
    onRangeChange,
  ]);

  useEffect(() => {
    let cancelled = false;

    async function initScaleAndCache() {
      for (const step of TIME_STEPS) {
        if (cancelled) return;
        try {
          const entry = await fetchAndCacheStep(step);
          if (!cancelled && entry) {
            const prev = simScaleRef.current;
            simScaleRef.current = prev
              ? {
                  min: Math.min(prev.min, entry.minT),
                  max: Math.max(prev.max, entry.maxT),
                }
              : { min: entry.minT, max: entry.maxT };
          }
        } catch (err) {
          console.warn(`Prefetch skipped t=${step}:`, err);
          return;
        }
      }
    }

    const startTimer = setTimeout(initScaleAndCache, 800);
    return () => {
      cancelled = true;
      clearTimeout(startTimer);
    };
  }, [fetchAndCacheStep, retryCount]);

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
  const [tempRange, setTempRange] = useState(null);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const interval = setInterval(() => {
      setTime((prev) => {
        const next = Number((prev + 0.05).toFixed(2));
        return next > 1 ? 0 : next;
      });
    }, 220);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const statusText = loading
    ? `Fetching PINN (t = ${time.toFixed(2)}s)...`
    : error
    ? 'API Offline'
    : `Live PINN Field â€¢ t = ${time.toFixed(2)}s`;

  return (
    <div className="app-container">
      <header className="top-bar">
        <div className="title-stack">
          <span className="eyebrow">Thermal Digital Twin â€¢ Week 03</span>
          <h1 className="main-title">AeroTwin Studio</h1>
        </div>

        <div className={`badge-pill ${error ? 'badge-error' : loading ? 'badge-loading' : ''}`}>
          <span className="pulse-dot" />
          <span>{statusText}</span>
        </div>
      </header>

      <InverseResultPanel retryCount={retryCount} />

      {error && (
        <div className="error-banner" role="alert">
          <span>âš ï¸ {error}</span>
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
          <span className="hint-text">Drag to orbit â€¢ Scroll to zoom</span>
        </div>

        <div className="analytics-grid">
  <TempOverTimeChart
    time={time}
    retryCount={retryCount}
    onSelectTime={(nextTime) => {
      setIsPlaying(false);
      setTime(nextTime);
    }}
  />
  <BenchmarkChart results={[]} />
</div>

        <div className="legend-pill">
          <div className="legend-top">
            <span className="legend-title">Thermal Gradient</span>
            <span className="legend-sub">Kelvin (K)</span>
          </div>
          <div className="legend-bar" />
          <div className="legend-scale">
            <span>{tempRange ? `${tempRange.min.toFixed(1)} K` : 'â€”'}</span>
            <span>
              {tempRange ? `${((tempRange.min + tempRange.max) / 2).toFixed(1)} K` : 'â€”'}
            </span>
            <span>{tempRange ? `${tempRange.max.toFixed(1)} K` : 'â€”'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
