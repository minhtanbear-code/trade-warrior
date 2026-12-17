import { ContactShadows, Environment, useAnimations, useGLTF } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Component, type ReactNode, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroCanvas3DProps {
  isMobile: boolean;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

const WARRIOR_GLB_PATH = '/models/warrior.glb';

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function WarriorGLBModel() {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(WARRIOR_GLB_PATH, true);
  const { actions, names } = useAnimations(animations, groupRef);

  const { clonedScene, scaleFactor, offset } = useMemo(() => {
    const clone = scene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxHeight = 3.2;
    const scale = size.y > 0 ? maxHeight / size.y : 1;

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return {
      clonedScene: clone,
      scaleFactor: scale,
      offset: [-center.x * scale, -box.min.y * scale, -center.z * scale] as [
        number,
        number,
        number,
      ],
    };
  }, [scene]);

  useEffect(() => {
    if (names.length > 0) {
      const idleName =
        names.find((n) => /idle|breath|stand/i.test(n)) ?? names[0];
      const action = actions[idleName];
      action?.reset().fadeIn(0.4).play();
      return () => {
        action?.fadeOut(0.3);
      };
    }
  }, [actions, names]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetRotY = state.pointer.x * 0.45 + Math.sin(state.clock.elapsedTime * 0.5) * 0.15;
    const targetRotX = -state.pointer.y * 0.1;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(delta * 4, 1)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(delta * 4, 1)
    );
  });

  return (
    <group ref={groupRef} position={[0, -1.65, 0]}>
      <primitive object={clonedScene} scale={scaleFactor} position={offset} />
    </group>
  );
}

function SubtleStudioRing() {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.25;
  });
  return (
    <mesh ref={ringRef} position={[0, 0, -0.4]} rotation={[Math.PI * 0.35, 0.2, 0]}>
      <torusGeometry args={[2.0, 0.015, 16, 96]} />
      <meshStandardMaterial color="#E10600" roughness={0.25} metalness={0.8} />
    </mesh>
  );
}

function CameraRig({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  useFrame((state, delta) => {
    const cam = state.camera;
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const targetZ = THREE.MathUtils.lerp(5.4, 3.8, p);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, targetZ, Math.min(delta * 5, 1));
    cam.lookAt(0, 0, 0);
  });
  return null;
}

function StaticStudioFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white via-[#F5F5F7] to-[#FFE8E7]">
      <div className="h-44 w-44 rounded-full bg-gradient-to-tr from-[#E10600]/20 to-transparent blur-2xl" />
    </div>
  );
}

/**
 * Sân khấu 3D nhẹ nhàng phong cách studio sáng (giống Apple/editorial):
 * - Nền trong suốt hòa vào thẻ 2D trắng-đỏ
 * - Hiển thị nhân vật chiến binh 3D từ Blender (public/models/warrior.glb)
 */
export function HeroCanvas3D({
  isMobile,
  reducedMotion,
  scrollProgressRef,
}: HeroCanvas3DProps) {
  const [hasGlb, setHasGlb] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(WARRIOR_GLB_PATH, { method: 'HEAD' })
      .then((res) => {
        const contentType = res.headers.get('content-type') ?? '';
        if (active && res.ok && !contentType.includes('text/html')) {
          setHasGlb(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (reducedMotion || !hasGlb) {
    return <StaticStudioFallback />;
  }

  return (
    <div className="h-full w-full">
      <WebGLErrorBoundary fallback={<StaticStudioFallback />}>
        <Canvas
          shadows
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.2, 5.4], fov: 38 }}
          gl={{ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <Environment preset="studio" environmentIntensity={0.9} />
            <ambientLight intensity={0.6} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow color="#FFFFFF" />
            <pointLight position={[-4, 2, -2]} intensity={6} color="#E10600" />

            <WarriorGLBModel />
            <SubtleStudioRing />

            <ContactShadows
              position={[0, -1.66, 0]}
              opacity={0.35}
              scale={7}
              blur={2.2}
              far={4}
              color="#1A0505"
            />
            <CameraRig scrollProgressRef={scrollProgressRef} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
