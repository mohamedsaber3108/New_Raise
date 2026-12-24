import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const waterVertexShader = `
  uniform float uTime;
  uniform float uWaveAmplitude;
  uniform float uWaveFrequency;
  uniform float uFlowSpeed;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float flow = uTime * uFlowSpeed;
    float flowX = pos.x + flow * 0.6;
    float flowZ = pos.z + flow * 0.3;

    float wave1 = sin(flowX * uWaveFrequency + uTime * 0.6) * uWaveAmplitude;
    float wave2 = sin(flowZ * uWaveFrequency * 0.8 + uTime * 0.4) * uWaveAmplitude * 0.6;
    float wave3 = sin((flowX * 0.7 - flowZ * 0.5) * uWaveFrequency * 1.5 + uTime * 0.9) * uWaveAmplitude * 0.25;
    float wave4 = sin(flowX * uWaveFrequency * 4.0 + uTime * 2.0) * uWaveAmplitude * 0.05;

    pos.y += wave1 + wave2 + wave3 + wave4;
    vElevation = pos.y;
    vWorldPos = (modelMatrix * vec4(pos, 1.0)).xyz;

    float dx = cos(flowX * uWaveFrequency + uTime * 0.6) * uWaveAmplitude * uWaveFrequency;
    float dz = cos(flowZ * uWaveFrequency * 0.8 + uTime * 0.4) * uWaveAmplitude * 0.6 * uWaveFrequency * 0.8;
    vNormal = normalize(vec3(-dx, 1.0, -dz));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const waterFragmentShader = `
  uniform float uTime;
  uniform float uFlowSpeed;
  uniform vec3 uDeepColor;
  uniform vec3 uSurfaceColor;
  uniform vec3 uCoralGlow;
  uniform vec3 uOrangeAccent;
  uniform float uBoatX;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec3 vNormal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float flow = uTime * uFlowSpeed;

    float depth = smoothstep(-0.15, 0.15, vElevation);
    vec3 waterColor = mix(uDeepColor, uSurfaceColor, depth);

    vec2 flowUv = vUv * 8.0 + vec2(flow * 0.4, flow * 0.15);
    float n = noise(flowUv) * 0.5 + noise(flowUv * 2.3 + 1.7) * 0.3;
    waterColor += uSurfaceColor * n * 0.08;

    // Coral city light reflections
    float streakBase = vUv.x * 25.0 + flow * 0.2;
    float streak1 = smoothstep(0.42, 0.5, sin(streakBase) * 0.5 + 0.5);
    float streak1Fade = smoothstep(0.2, 0.6, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
    streak1 *= streak1Fade * 0.25;
    streak1 *= 0.6 + 0.4 * noise(vUv * 12.0 + vec2(flow * 0.3, 0.0));
    waterColor += uCoralGlow * streak1;

    // Orange warm streaks
    float streak2 = smoothstep(0.45, 0.5, sin(streakBase * 0.6 + 3.0) * 0.5 + 0.5);
    streak2 *= streak1Fade * 0.15;
    streak2 *= 0.5 + 0.5 * noise(vUv * 8.0 + vec2(0.0, flow * 0.2));
    waterColor += uOrangeAccent * streak2;

    // Subtle warm accent reflections
    float warmStreak = smoothstep(0.47, 0.5, sin(vUv.x * 18.0 - flow * 0.15 + 5.0) * 0.5 + 0.5);
    warmStreak *= smoothstep(0.35, 0.75, vUv.y) * 0.12;
    waterColor += uOrangeAccent * warmStreak * 0.6;

    // Boat wake
    float boatDist = abs(vWorldPos.x - uBoatX);
    float wake = smoothstep(2.5, 0.0, boatDist) * 0.2;
    float wakeRipple = sin(uTime * 3.0 + vWorldPos.z * 6.0) * 0.5 + 0.5;
    float wakeFlow = sin(vWorldPos.z * 3.0 - uTime * 2.0) * 0.5 + 0.5;
    waterColor += uCoralGlow * wake * wakeRipple * 0.8;
    waterColor += uOrangeAccent * wake * wakeFlow * 0.4;

    // Specular shimmer
    float spec = pow(max(dot(vNormal, normalize(vec3(0.3, 1.0, 0.2))), 0.0), 32.0);
    waterColor += vec3(spec * 0.06);

    // Scattered highlights
    float shimmer = noise(vUv * 60.0 + vec2(uTime * 0.8, uTime * 0.3));
    shimmer = smoothstep(0.85, 1.0, shimmer) * 0.1;
    waterColor += vec3(shimmer * 0.8, shimmer * 0.4, shimmer * 0.2);

    // Fresnel warm edge glow
    float fresnel = pow(1.0 - abs(vElevation) * 3.0, 3.0) * 0.05;
    waterColor += uCoralGlow * fresnel * 0.5;

    gl_FragColor = vec4(waterColor, 0.88);
  }
`;

interface NileWaterMeshProps {
  boatX?: number;
}

const NileWaterMesh = ({ boatX = 0 }: NileWaterMeshProps) => {
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWaveAmplitude: { value: 0.025 },
      uWaveFrequency: { value: 2.2 },
      uFlowSpeed: { value: 0.15 },
      uDeepColor: { value: new THREE.Color(0x030303) },
      uSurfaceColor: { value: new THREE.Color(0x0a0806) },
      uCoralGlow: { value: new THREE.Color(0xff715b) },
      uOrangeAccent: { value: new THREE.Color(0xe68a00) },
      uBoatX: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uBoatX.value = boatX;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]}>
      <planeGeometry args={[30, 15, 128, 64]} />
      <shaderMaterial
        vertexShader={waterVertexShader}
        fragmentShader={waterFragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export default NileWaterMesh;
