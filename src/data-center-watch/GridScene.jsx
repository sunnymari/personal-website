import { useLayoutEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, RoundedBox } from "@react-three/drei";

const stations = [
  [-2.55, -1.12], [2.52, -1.05], [-2.40, .98], [2.44, 1.04],
  [-.9, -1.64], [1.2, 1.55],
];
const floorY = -.72;
const railCount = 32;

function Circuit({ load, color, animate }) {
  const signals = useRef([]);
  const energized = Math.round(load * railCount);
  const column = .24 + load * 1.22;

  useFrame(({ clock }) => {
    if (!animate) return;
    const seconds = clock.getElapsedTime();
    signals.current.forEach((mesh, index) => {
      if (!mesh) return;
      const [x, z] = stations[index];
      const progress = ((seconds * (.23 + load * .35) + index * .18) % 1);
      mesh.position.set(x * progress, floorY + .083, z * progress);
    });
  });

  return (
    <group rotation={[0, -.12, 0]}>
      <RoundedBox args={[6.45, .33, 3.97]} position={[0, floorY - .23, 0]} radius={.14} smoothness={4}>
        <meshStandardMaterial color="#163642" metalness={.66} roughness={.35} />
      </RoundedBox>
      <RoundedBox args={[6.35, .12, 3.88]} position={[0, floorY - .06, 0]} radius={.045} smoothness={4}>
        <meshStandardMaterial color="#193a3c" metalness={.26} roughness={.4} />
      </RoundedBox>
      <gridHelper args={[3.72, 14, "#598880", "#385b5b"]} position={[0, floorY + .018, 0]} scale={[1.62, 1, 1]} />
      {stations.map(([x, z], index) => (
        <group key={index}>
          <Line points={[[0, floorY + .055, 0], [x, floorY + .055, z]]} color={color} opacity={.68} transparent lineWidth={2} />
          <RoundedBox args={[.65, .28, .57]} radius={.07} smoothness={3} position={[x, floorY + .14, z]}>
            <meshStandardMaterial color="#31565e" roughness={.31} metalness={.62} />
          </RoundedBox>
          <mesh position={[x, floorY + .29, z]}>
            <boxGeometry args={[.36, .028, .24]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={.6} toneMapped={false} />
          </mesh>
          {animate && (
            <mesh ref={mesh => { signals.current[index] = mesh; }}>
              <sphereGeometry args={[.047, 10, 6]} />
              <meshBasicMaterial color="#ebfff4" toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[0, floorY + .08, 0]}>
        <cylinderGeometry args={[1.1, 1.2, .16, 48]} />
        <meshStandardMaterial color="#527c7a" metalness={.67} roughness={.29} />
      </mesh>
      <mesh position={[0, floorY + .33 + column * .5, 0]}>
        <cylinderGeometry args={[.51, .63, column, 40]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={.38} metalness={.4} roughness={.23} />
      </mesh>
      <mesh position={[0, floorY + .33 + column, 0]}>
        <cylinderGeometry args={[.55, .55, .07, 40]} />
        <meshStandardMaterial color="#d7f9e9" emissive={color} emissiveIntensity={.2} metalness={.3} roughness={.22} />
      </mesh>
      {Array.from({ length: railCount }, (_, index) => {
        const angle = index / railCount * Math.PI * 2;
        const active = index < energized;
        return (
          <mesh key={index} position={[Math.sin(angle) * 1.05, floorY + .2, Math.cos(angle) * 1.05]} rotation={[0, angle, 0]}>
            <boxGeometry args={[.125, .04, .17]} />
            <meshBasicMaterial color={active ? color : "#335d59"} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

function FitCamera() {
  const { camera, size, invalidate } = useThree();

  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / 8.2, size.height / 5.9, 73);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  return null;
}

export default function GridScene({ load, color, animate }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      orthographic
      camera={{ position: [7.5, 6.1, 9.4], near: .1, far: 40 }}
      frameloop={animate ? "always" : "demand"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      fallback={null}
      aria-hidden="true"
    >
      <FitCamera />
      <ambientLight intensity={1.3} />
      <directionalLight position={[1.5, 6, 8]} color="#d7ffec" intensity={2.7} />
      <directionalLight position={[-5, 2, -4]} color="#7398ff" intensity={1.8} />
      <Circuit load={load} color={color} animate={animate} />
    </Canvas>
  );
}
