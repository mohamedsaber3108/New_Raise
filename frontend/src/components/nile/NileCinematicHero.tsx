import { Suspense, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import NileWaterMesh from "./NileWaterMesh";
import NileBoat3D from "./NileBoat3D";
import NileSkyline from "./NileSkyline";

/** Pointer-driven camera sway for immersive feel */
const CameraSway = () => {
  const { camera } = useThree();
  const target = useRef({ x: 0, y: 1.8 });

  useFrame(({ pointer }) => {
    target.current.x = pointer.x * 0.4;
    target.current.y = 1.8 + pointer.y * 0.15;
    camera.position.x += (target.current.x - camera.position.x) * 0.02;
    camera.position.y += (target.current.y - camera.position.y) * 0.02;
    camera.lookAt(0, 0.2, -2);
  });

  return null;
};

/** Pointer-driven warm light sweep */
const PointerLight = () => {
  const lightRef = useRef<THREE.PointLight>(null);
  const { viewport } = useThree();

  useFrame(({ pointer }) => {
    if (lightRef.current) {
      lightRef.current.position.x = (pointer.x * viewport.width) / 2;
      lightRef.current.position.z = (pointer.y * viewport.height) / 4;
    }
  });

  return (
    <pointLight
      ref={lightRef}
      color={0xff715b}
      intensity={0.15}
      distance={8}
      decay={2}
      position={[0, 2, 0]}
    />
  );
};

/** Volumetric bokeh glow orbs — warm palette */
const BokehOrbs = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        child.position.y = 1.5 + Math.sin(clock.getElapsedTime() * 0.3 + i * 1.5) * 0.3;
        (child as THREE.Mesh).material &&
          ((child as any).material.opacity = 0.08 + Math.sin(clock.getElapsedTime() * 0.5 + i) * 0.04);
      });
    }
  });

  return (
    <group ref={groupRef}>
      {[
        { pos: [-4, 1.5, -4] as [number, number, number], color: 0xff715b, scale: 1.2 },
        { pos: [3, 2, -5] as [number, number, number], color: 0xcc6633, scale: 0.8 },
        { pos: [-1, 1, -3] as [number, number, number], color: 0xff8c42, scale: 0.6 },
        { pos: [6, 1.8, -4.5] as [number, number, number], color: 0xff715b, scale: 1 },
        { pos: [-6, 1.2, -3.5] as [number, number, number], color: 0xe65c00, scale: 0.7 },
      ].map((orb, i) => (
        <mesh key={i} position={orb.pos} scale={orb.scale}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial
            color={orb.color}
            emissive={orb.color}
            emissiveIntensity={0.3}
            transparent
            opacity={0.06}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Floating embers / particles that respond to mouse */
const FloatingEmbers = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useRef<Float32Array>();
  const velocities = useRef<Float32Array>();

  useEffect(() => {
    const count = 40;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = Math.random() * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      vel[i * 3] = (Math.random() - 0.5) * 0.002;
      vel[i * 3 + 1] = Math.random() * 0.003 + 0.001;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.001;
    }
    positions.current = pos;
    velocities.current = vel;
  }, []);

  useFrame(({ pointer }) => {
    if (!pointsRef.current || !positions.current || !velocities.current) return;
    const pos = positions.current;
    const vel = velocities.current;
    const count = pos.length / 3;
    for (let i = 0; i < count; i++) {
      pos[i * 3] += vel[i * 3] + pointer.x * 0.001;
      pos[i * 3 + 1] += vel[i * 3 + 1];
      pos[i * 3 + 2] += vel[i * 3 + 2];
      // Reset when too high
      if (pos[i * 3 + 1] > 5) {
        pos[i * 3 + 1] = -0.5;
        pos[i * 3] = (Math.random() - 0.5) * 20;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  if (!positions.current) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.current.length / 3}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color={0xff8c42}
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  );
};

interface NileCinematicHeroProps {
  scrollProgress?: number;
}

const NileCinematicHero = ({ scrollProgress = 0 }: NileCinematicHeroProps) => {
  const prefersReduced = useReducedMotion();
  const [isWebGLSupported, setIsWebGLSupported] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) setIsWebGLSupported(false);
    } catch {
      setIsWebGLSupported(false);
    }
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const boatX = -5 + scrollProgress * 12;

  if (prefersReduced || !isWebGLSupported) {
    return (
      <div className="absolute inset-0">
        <div className="absolute inset-0 hero-bg" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background/30 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`absolute inset-0 transition-opacity duration-1000 ${isLoaded ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        camera={{ position: [0, 1.8, 7], fov: 45, near: 0.1, far: 50 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        style={{ background: "hsl(0, 0%, 3%)" }}
      >
        {/* Ambient — warm black */}
        <ambientLight color={0x0a0604} intensity={0.5} />
        <directionalLight position={[5, 8, -3]} color={0x1a0e05} intensity={0.3} />

        {/* Subtle warm rim light from distance */}
        <pointLight position={[-8, 3, -8]} color={0xff715b} intensity={0.08} distance={20} decay={2} />
        <pointLight position={[10, 2, -6]} color={0xe65c00} intensity={0.06} distance={18} decay={2} />

        {/* Fog — pure black */}
        <fog attach="fog" args={[0x050505, 10, 28]} />

        <Suspense fallback={null}>
          <NileWaterMesh boatX={boatX} />
          <NileBoat3D position={[boatX, -0.35, 0]} />
          <NileSkyline />
          <BokehOrbs />
          <FloatingEmbers />
          <PointerLight />
          <CameraSway />
        </Suspense>
      </Canvas>

      {/* Gradient overlay — BLACK based */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(to bottom, hsl(0 0% 3% / 0.75) 0%, hsl(0 0% 3% / 0.3) 30%, hsl(0 0% 3% / 0.15) 50%, hsl(0 0% 3% / 0.5) 75%, hsl(0 0% 3% / 0.85) 100%)"
      }} />
    </div>
  );
};

export default NileCinematicHero;
