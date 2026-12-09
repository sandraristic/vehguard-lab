import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';

const LENGTH = 12;
const SEGMENTS = Array.from({ length: 10 }, (_, index) => index);
const WHEELS = [[-0.83, 0.36, -1.05], [0.83, 0.36, -1.05], [-0.83, 0.36, 1.05], [0.83, 0.36, 1.05]];

const Car = ({ steering, connected }) => {
  const vehicle = useRef(null);
  useFrame((_, delta) => {
    if (vehicle.current) {
      vehicle.current.rotation.y = MathUtils.damp(vehicle.current.rotation.y,
        connected ? -MathUtils.degToRad(MathUtils.clamp(steering || 0, -30, 30)) * 0.55 : 0, 8, delta);
    }
  });
  return (
    <group ref={vehicle}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.75, 0.48, 3.65]} />
        <meshStandardMaterial color={connected ? '#68b9d2' : '#64748b'} metalness={0.6} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.94, 0.12]}>
        <boxGeometry args={[1.36, 0.48, 1.87]} />
        <meshStandardMaterial color="#152d42" metalness={0.35} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.2, 0.12]}>
        <boxGeometry args={[1.22, 0.07, 1.48]} />
        <meshStandardMaterial color="#8fc6d9" metalness={0.5} roughness={0.3} />
      </mesh>
      {WHEELS.map(([x, y, z]) => (
        <group key={`${x}-${z}`} position={[x, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.34, 0.34, 0.23, 20]} />
            <meshStandardMaterial color="#101820" roughness={0.95} />
          </mesh>
          <mesh position={[Math.sign(x) * 0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.17, 0.17, 0.025, 16]} />
            <meshStandardMaterial color="#a1b4c4" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {[-0.57, 0.57].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.63, -1.83]}>
            <boxGeometry args={[0.45, 0.12, 0.04]} />
            <meshStandardMaterial color="#e9faff" emissive="#8edfff" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[x, 0.63, 1.83]}>
            <boxGeometry args={[0.45, 0.10, 0.04]} />
            <meshStandardMaterial color="#ff354b" emissive="#ff354b" emissiveIntensity={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Road = ({ speed, connected }) => {
  const markings = useRef(null);
  const offset = useRef(0);
  useFrame((_, delta) => {
    if (!connected) return;
    const metersPerSecond = MathUtils.clamp(Number(speed) || 0, 0, 150) / 3.6;
    offset.current = (offset.current + metersPerSecond * Math.min(delta, 0.1)) % LENGTH;
    if (markings.current) markings.current.position.z = offset.current;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, -15]}>
        <planeGeometry args={[100, 160]} />
        <meshStandardMaterial color="#294638" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -15]}>
        <planeGeometry args={[8.4, 160]} />
        <meshStandardMaterial color="#27323c" />
      </mesh>
      {[-3.9, 3.9].map((x) => (
        <mesh key={x} position={[x, 0, -15]}>
          <boxGeometry args={[0.10, 0.012, 160]} />
          <meshStandardMaterial color="#dbe6e8" />
        </mesh>
      ))}
      <group ref={markings}>
        {SEGMENTS.map((index) => (
          <group key={index} position={[0, 0, 24 - index * LENGTH]}>
            {[-1.95, 1.95].map((x) => (
              <mesh key={x} position={[x, 0.01, 0]}>
                <boxGeometry args={[0.10, 0.015, 4]} />
                <meshStandardMaterial color="#dbe6e8" />
              </mesh>
            ))}
            {[-5.1, 5.1].map((x) => (
              <group key={x} position={[x, 0, 0]}>
                <mesh position={[0, 0.45, 0]}>
                  <boxGeometry args={[0.13, 0.9, 0.13]} />
                  <meshStandardMaterial color="#e5e7eb" />
                </mesh>
                <mesh position={[0, 0.75, 0]}>
                  <boxGeometry args={[0.15, 0.18, 0.15]} />
                  <meshStandardMaterial color="#f5b953" />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

const CAMERA_VIEWS = {
  chase: { position: [5.7, 4.6, 8.8], target: [0, 0.5, -3] },
  driver: { position: [0, 1.55, -0.65], target: [0, 1.15, -25] },
  top: { position: [0, 15, 3], target: [0, 0, -4] },
};

const CameraRig = ({ view }) => {
  const target = useRef(new Vector3(0, 0.5, -3));
  const desired = useRef(new Vector3());
  const look = useRef(new Vector3());
  useFrame(({ camera }, delta) => {
    const preset = CAMERA_VIEWS[view] || CAMERA_VIEWS.chase;
    const blend = 1 - Math.exp(-7 * Math.min(delta, 0.1));
    camera.position.lerp(desired.current.set(...preset.position), blend);
    target.current.lerp(look.current.set(...preset.target), blend);
    camera.lookAt(target.current);
  });
  return null;
};

export default function VehicleScene3D({ connected, speed, steering, view = 'chase' }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [5.7, 4.6, 8.8], fov: 43, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'low-power' }}
      onCreated={({ camera }) => camera.lookAt(0, 0.5, -3)}
      fallback={<span>3D rendering is unavailable on this device.</span>}
    >
      <color attach="background" args={['#182b3c']} />
      <fog attach="fog" args={['#182b3c', 22, 82]} />
      <hemisphereLight args={['#dbeafe', '#526454', 2.1]} />
      <directionalLight position={[5, 9, 4]} intensity={2.2} />
      <CameraRig view={view} />
      <Road speed={speed} connected={connected} />
      {view !== 'driver' && <Car steering={steering} connected={connected} />}
    </Canvas>
  );
}
