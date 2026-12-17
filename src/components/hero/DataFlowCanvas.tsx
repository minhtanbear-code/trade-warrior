import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { type MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildEarthAndTextBuffers, type EarthTextBuffers } from './earthBuffers';

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aEarthPos;
  attribute vec3 aSwirlPos;
  attribute vec3 aTextPos;
  attribute vec3 aEarthColor;
  attribute vec3 aTextColor;
  attribute float aIsExtra;

  uniform float uProgress;
  uniform float uBaseSize;
  uniform float uPixelRatio;

  varying vec3 vColor;
  varying float vAlpha;

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    vec3 pos;
    float sizeScale = 1.0;
    float colorMix = 0.0;
    float extraVis = 1.0;

    if (uProgress <= 0.40) {
      float t = easeInOutCubic(clamp(uProgress / 0.40, 0.0, 1.0));
      pos = mix(aEarthPos, aSwirlPos, t);
      extraVis = mix(1.0 - aIsExtra, 1.0, smoothstep(0.05, 0.35, uProgress));
      sizeScale = 1.0 + 0.15 * t;
      colorMix = 0.0;
    } else if (uProgress <= 0.70) {
      float t = easeInOutCubic(clamp((uProgress - 0.40) / 0.30, 0.0, 1.0));
      pos = mix(aSwirlPos, aTextPos, t);
      extraVis = 1.0;
      sizeScale = mix(1.15, 1.5, t);
      colorMix = smoothstep(0.05, 0.95, t);
    } else {
      pos = aTextPos;
      extraVis = 1.0;
      sizeScale = 1.5;
      colorMix = 1.0;
    }

    vColor = mix(aEarthColor, aTextColor, colorMix);
    vAlpha = extraVis;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uBaseSize * sizeScale * extraVis * uPixelRatio * (5.2 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.02) discard;
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    float mask = smoothstep(0.5, 0.32, d);
    if (mask <= 0.01) discard;
    gl_FragColor = vec4(vColor, mask * vAlpha);
  }
`;

const FRESNEL_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRESNEL_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float rim = pow(1.0 - ndv, 4.5);
    gl_FragColor = vec4(0.557, 0.773, 1.0, rim * uOpacity);
  }
`;

interface EarthSceneProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

function EarthToNdecScene({
  isMobile,
  reducedMotion,
  scrollProgressRef,
}: EarthSceneProps) {
  const { viewport, gl } = useThree();
  const [buffers, setBuffers] = useState<EarthTextBuffers | null>(null);

  const rootGroupRef = useRef<THREE.Group>(null);
  const tiltGroupRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Points>(null);
  const vietnamRef = useRef<THREE.Mesh>(null);
  const fresnelRef = useRef<THREE.ShaderMaterial>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);

  const smoothProgress = useRef(0);
  const earthSpinAngle = useRef(0.4); // Start showing Asia/Pacific side nicely
  const cloudSpinAngle = useRef(0.4);

  const earthRadius = isMobile ? 1.45 : 1.75;
  // 75% viewport width on desktop, 90% on mobile
  const targetTextWidth = viewport.width * (isMobile ? 0.9 : 0.75);

  useEffect(() => {
    let cancelled = false;
    buildEarthAndTextBuffers(isMobile, earthRadius, targetTextWidth).then((res) => {
      if (!cancelled) setBuffers(res);
    });
    return () => {
      cancelled = true;
    };
  }, [isMobile, earthRadius, targetTextWidth]);

  const particleUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uBaseSize: { value: isMobile ? 3.2 : 3.4 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
    }),
    [isMobile, gl]
  );

  const fresnelUniforms = useMemo(
    () => ({
      uOpacity: { value: 0.34 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (!buffers || !rootGroupRef.current || !tiltGroupRef.current || !spinGroupRef.current) {
      return;
    }

    const target = reducedMotion ? 0 : scrollProgressRef.current;
    smoothProgress.current += (target - smoothProgress.current) * Math.min(1, delta * 8);
    const p = smoothProgress.current;

    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uProgress.value = p;
    }

    // 1. Axial tilt 23.5 deg in Earth phase -> 0 deg in NDEC phase
    const tiltRad = (23.5 * Math.PI) / 180;
    const earthWeight = Math.max(0, 1 - THREE.MathUtils.smoothstep(p, 0.25, 0.55));
    tiltGroupRef.current.rotation.z = tiltRad * earthWeight;

    // 2. Earth spin: slow at 0, speeds up during 0-40% swirl, settles to 0 for NDEC
    if (!reducedMotion) {
      const swirlBoost = p < 0.4 ? 1 + (p / 0.4) * 4.5 : 1;
      earthSpinAngle.current += delta * 0.16 * swirlBoost * earthWeight;
      cloudSpinAngle.current += delta * 0.11 * swirlBoost * earthWeight;
    }

    const targetSpinY = earthWeight > 0.02 ? earthSpinAngle.current : 0;
    if (earthWeight > 0.02) {
      spinGroupRef.current.rotation.y = targetSpinY;
    } else {
      // Normalize angle cleanly to 0 for crisp front-facing NDEC
      spinGroupRef.current.rotation.y +=
        (0 - spinGroupRef.current.rotation.y) * Math.min(1, delta * 8);
    }

    if (cloudRef.current) {
      cloudRef.current.rotation.y = cloudSpinAngle.current;
      const cloudMat = cloudRef.current.material as THREE.PointsMaterial;
      cloudMat.opacity = 0.3 * Math.max(0, 1 - p * 3.5);
      cloudRef.current.visible = p < 0.3;
    }

    if (vietnamRef.current) {
      const pulse = reducedMotion ? 1 : 0.85 + Math.sin(state.clock.elapsedTime * 3.5) * 0.35;
      vietnamRef.current.scale.setScalar(pulse);
      const vMat = vietnamRef.current.material as THREE.MeshBasicMaterial;
      vMat.opacity = Math.max(0, 1 - p * 3.8);
      vietnamRef.current.visible = p < 0.28;
    }

    if (fresnelRef.current) {
      fresnelRef.current.uniforms.uOpacity.value = 0.34 * Math.max(0, 1 - p * 3.5);
    }

    // 3. Position: offset right on desktop during Earth phase -> centered for NDEC
    const desktopX = isMobile ? 0 : 1.55;
    const shiftT = THREE.MathUtils.smoothstep(p, 0.2, 0.55);
    rootGroupRef.current.position.x = desktopX * (1 - shiftT);

    // 4. Mouse parallax: subtle in Earth phase, ±8° (±0.14 rad) in NDEC phase
    if (!isMobile && !reducedMotion) {
      const maxAngle = p > 0.5 ? (8 * Math.PI) / 180 : 0.12;
      const targetRotY = state.pointer.x * maxAngle;
      const targetRotX = -state.pointer.y * maxAngle * 0.7;
      rootGroupRef.current.rotation.y +=
        (targetRotY - rootGroupRef.current.rotation.y) * Math.min(1, delta * 5);
      rootGroupRef.current.rotation.x +=
        (targetRotX - rootGroupRef.current.rotation.x) * Math.min(1, delta * 5);
    }
  });

  if (!buffers) return null;

  return (
    <group ref={rootGroupRef} position={[isMobile ? 0 : 1.55, 0, 0]}>
      <group ref={tiltGroupRef} rotation={[0, 0, (23.5 * Math.PI) / 180]}>
        <group ref={spinGroupRef}>
          {/* Main Earth -> Swirl -> NDEC Particle Cloud */}
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[buffers.earthPos, 3]}
              />
              <bufferAttribute
                attach="attributes-aEarthPos"
                args={[buffers.earthPos, 3]}
              />
              <bufferAttribute
                attach="attributes-aSwirlPos"
                args={[buffers.swirlPos, 3]}
              />
              <bufferAttribute
                attach="attributes-aTextPos"
                args={[buffers.textPos, 3]}
              />
              <bufferAttribute
                attach="attributes-aEarthColor"
                args={[buffers.earthColor, 3]}
              />
              <bufferAttribute
                attach="attributes-aTextColor"
                args={[buffers.textColor, 3]}
              />
              <bufferAttribute
                attach="attributes-aIsExtra"
                args={[buffers.isExtra, 1]}
              />
            </bufferGeometry>
            <shaderMaterial
              ref={particleMatRef}
              vertexShader={PARTICLE_VERT}
              fragmentShader={PARTICLE_FRAG}
              uniforms={particleUniforms}
              transparent
              depthWrite={false}
            />
          </points>

          {/* Vietnam Pulsing Marker (#FF4F1A) */}
          <mesh ref={vietnamRef} position={buffers.vietnamPos}>
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshBasicMaterial color="#FF4F1A" transparent opacity={1} />
          </mesh>
        </group>

        {/* Translucent Cloud Particle Layer (1.02x radius, slower spin, 30% opacity) */}
        <points ref={cloudRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[buffers.cloudPos, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color="#FFFFFF"
            size={isMobile ? 0.03 : 0.024}
            transparent
            opacity={0.3}
            sizeAttenuation
            depthWrite={false}
          />
        </points>

        {/* Subtle Fresnel Atmosphere Rim (#8EC5FF) */}
        <mesh>
          <sphereGeometry args={[earthRadius * 1.035, 48, 48]} />
          <shaderMaterial
            ref={fresnelRef}
            vertexShader={FRESNEL_VERT}
            fragmentShader={FRESNEL_FRAG}
            uniforms={fresnelUniforms}
            transparent
            depthWrite={false}
            side={THREE.FrontSide}
          />
        </mesh>
      </group>
    </group>
  );
}

interface DataFlowCanvasProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
}

export function DataFlowCanvas({
  isMobile,
  reducedMotion,
  scrollProgressRef,
}: DataFlowCanvasProps) {
  return (
    <div className="w-full h-full pointer-events-none select-none" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, isMobile ? 6.2 : 5.4], fov: 44 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <EarthToNdecScene
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          scrollProgressRef={scrollProgressRef}
        />
      </Canvas>
    </div>
  );
}
