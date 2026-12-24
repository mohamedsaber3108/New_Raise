import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** City skyline silhouettes — pure black with warm orange/coral window lights */
const NileSkyline = () => {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const buildings = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: -12 + i * 1.1 + (Math.random() - 0.5) * 0.4,
        height: 0.5 + Math.random() * 2.5,
        width: 0.3 + Math.random() * 0.5,
        depth: 0.3 + Math.random() * 0.3,
      })),
    []
  );

  const lights = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: -8 + i * 1.1,
        z: -2.5,
      })),
    []
  );

  const particlePositions = useMemo(() => {
    const positions = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 3 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 3;
    }
    return positions;
  }, []);

  useFrame(({ clock }) => {
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < 60; i++) {
        positions[i * 3 + 1] += Math.sin(clock.getElapsedTime() * 0.3 + i) * 0.001;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -6]}>
      {/* Skyline buildings — dark black/charcoal */}
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.height / 2 + 0.2, -1 - Math.random() * 2]}>
          <boxGeometry args={[b.width, b.height, b.depth]} />
          <meshStandardMaterial
            color="hsl(0, 0%, 6%)"
            emissive="hsl(0, 0%, 4%)"
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}

      {/* Building windows — warm orange/coral */}
      {buildings.slice(0, 12).map((b, i) => {
        const windowCount = Math.floor(b.height * 3);
        return Array.from({ length: windowCount }, (_, j) => (
          <mesh
            key={`w-${i}-${j}`}
            position={[
              b.x + (Math.random() - 0.5) * b.width * 0.6,
              0.3 + j * 0.25,
              -1 - Math.random() * 1.5 + b.depth / 2 + 0.01,
            ]}
          >
            <planeGeometry args={[0.05, 0.04]} />
            <meshStandardMaterial
              emissive={j % 3 === 0 ? "hsl(8, 100%, 68%)" : "hsl(30, 100%, 55%)"}
              emissiveIntensity={0.5 + Math.random() * 1.5}
              color="black"
              transparent
              opacity={0.6 + Math.random() * 0.4}
            />
          </mesh>
        ));
      })}

      {/* Promenade railing */}
      {lights.map((l, i) => (
        <group key={`railing-${i}`}>
          <mesh position={[l.x, 0.15, l.z]}>
            <cylinderGeometry args={[0.015, 0.015, 0.3, 6]} />
            <meshStandardMaterial color="hsl(0, 0%, 15%)" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[l.x, 0.35, l.z]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshStandardMaterial
              emissive="hsl(30, 100%, 55%)"
              emissiveIntensity={2}
              color="black"
            />
          </mesh>
          <pointLight
            position={[l.x, 0.4, l.z]}
            color={0xe68a00}
            intensity={0.08}
            distance={1}
            decay={2}
          />
        </group>
      ))}

      {/* Rail bar */}
      <mesh position={[0, 0.28, -2.5]}>
        <boxGeometry args={[18, 0.01, 0.01]} />
        <meshStandardMaterial color="hsl(0, 0%, 12%)" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Ambient particles — warm */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={60}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          color="hsl(30, 100%, 65%)"
          transparent
          opacity={0.3}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

export default NileSkyline;
