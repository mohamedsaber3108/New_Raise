import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Procedural premium boat — black hull + warm orange/coral lights */
const NileBoat3D = ({ position = [0, 0, 0] }: { position?: [number, number, number] }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const hullShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.5, 0);
    shape.quadraticCurveTo(-1.8, 0.3, -1.2, 0.4);
    shape.lineTo(1.2, 0.4);
    shape.quadraticCurveTo(1.8, 0.3, 1.5, 0);
    shape.lineTo(-1.5, 0);
    return shape;
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.8) * 0.015;
      groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.5) * 0.01;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 0.8 + Math.sin(clock.getElapsedTime() * 2) * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={[0.4, 0.4, 0.4]}>
      {/* Hull — dark black */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <extrudeGeometry
          args={[
            hullShape,
            { depth: 0.8, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 },
          ]}
        />
        <meshStandardMaterial color="hsl(0, 0%, 8%)" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Cabin */}
      <mesh position={[0, 0.35, 0.4]}>
        <boxGeometry args={[1.4, 0.35, 0.5]} />
        <meshStandardMaterial color="hsl(0, 0%, 6%)" metalness={0.4} roughness={0.5} />
      </mesh>

      {/* Cabin windows — warm coral/orange */}
      {[-0.4, -0.1, 0.2, 0.5].map((x, i) => (
        <mesh key={i} position={[x, 0.35, 0.66]}>
          <planeGeometry args={[0.12, 0.1]} />
          <meshStandardMaterial
            emissive={i % 2 === 0 ? "hsl(8, 100%, 68%)" : "hsl(30, 100%, 55%)"}
            emissiveIntensity={1.5}
            color="black"
          />
        </mesh>
      ))}

      {/* Mast */}
      <mesh position={[0, 0.7, 0.4]}>
        <cylinderGeometry args={[0.01, 0.01, 0.5, 8]} />
        <meshStandardMaterial color="hsl(0, 0%, 75%)" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Navigation light — coral */}
      <mesh position={[0, 0.95, 0.4]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial
          emissive="hsl(8, 100%, 68%)"
          emissiveIntensity={3}
          color="black"
        />
      </mesh>

      {/* Point light — warm coral */}
      <pointLight
        ref={lightRef}
        position={[0, 0.3, 0.4]}
        color="hsl(8, 100%, 68%)"
        intensity={0.8}
        distance={4}
        decay={2}
      />
    </group>
  );
};

export default NileBoat3D;
