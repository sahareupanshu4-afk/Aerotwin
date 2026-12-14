import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import './App.css';
function PlaceholderBlade() {
  return (
    <mesh position={[0, 0, 0]} rotation={[0, 0, 0.1]}>
      <cylinderGeometry args={[0.25, 0.6, 3.5, 16]} />
      <meshStandardMaterial color="#cc6386" wireframe />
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
          <PlaceholderBlade />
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