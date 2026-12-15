import { useMemo } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import bladeData from './assets/blade_mesh.json';
import './App.css';

function RealBlade() {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();

    const vertices = new Float32Array(bladeData.vertices.flat());
    const indices = new Uint32Array(bladeData.faces.flat());

    geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));

    geo.computeVertexNormals();
    geo.center();

    geo.computeBoundingSphere();
    if (geo.boundingSphere && geo.boundingSphere.radius > 0) {
      const scale = 2.0 / geo.boundingSphere.radius;
      geo.scale(scale, scale, scale);
    }

    return geo;
  }, []);

  return (
    <mesh geometry={geometry} rotation={[0, 0, 0.1]}>
      <meshStandardMaterial
        color="#60a5fa"
        roughness={0.35}
        metalness={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function App() {
  return (
    <div className="dashboard-container">
      {/* Minimal Floating Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <span className="brand-mark" />
          <h1>AeroTwin</h1>
          <span className="subtitle">Thermal Stress Simulation</span>
        </div>
        <div className="status-badge">Ready</div>
      </header>

      {/* Clean Full-Bleed Viewport */}
      <main className="viewport-wrapper">
        <Canvas>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 5, 5]} intensity={1} />
          <RealBlade />
          <OrbitControls />
        </Canvas>

        {/* Sleek Floating Color Legend */}
        <aside className="color-legend">
          <div className="legend-title">Temp</div>
          <div className="legend-body">
            <div className="gradient-bar" />
            <div className="legend-labels">
              <span>High</span>
              <span>Mid</span>
              <span>Low</span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}