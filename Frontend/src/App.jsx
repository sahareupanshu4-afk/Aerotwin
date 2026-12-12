import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function PlaceholderBlade() {
  return (
    <mesh position={[0, 0, 0]} rotation={[0, 0, 0.1]}>
      <cylinderGeometry args={[0.25, 0.6, 3.5, 16]} />
      <meshStandardMaterial color="#38bdf8" wireframe />
    </mesh>
  );
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0f172a' }}>
      <Canvas>
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        
        <PlaceholderBlade />
        
        <OrbitControls />
      </Canvas>
    </div>
  );
}