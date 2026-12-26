"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, ContactShadows, Environment, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SSMonogram } from "@/components/ss-monogram";

function DigitalSculpture({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const orbsRef = useRef<THREE.Group>(null);

  const orbPositions = useMemo(
    () => [
      { pos: [2.15, 0.7, -0.3] as [number, number, number], color: "#8B5CF6", scale: 0.16 },
      { pos: [-2.05, 0.9, 0.25] as [number, number, number], color: "#22D3EE", scale: 0.13 },
      { pos: [1.55, -1.25, 0.65] as [number, number, number], color: "#A78BFA", scale: 0.11 },
      { pos: [-1.7, -0.95, -0.4] as [number, number, number], color: "#38BDF8", scale: 0.14 },
      { pos: [0.35, 1.95, -0.25] as [number, number, number], color: "#22D3EE", scale: 0.1 },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouse.current.x * 0.35 + Math.sin(t * 0.35) * 0.14,
        delta * 3
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -mouse.current.y * 0.18 + Math.cos(t * 0.28) * 0.06,
        delta * 3
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.22;
      ring1Ref.current.rotation.x = 1.15 + Math.sin(t * 0.4) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.16;
      ring2Ref.current.rotation.y = 0.6 + Math.cos(t * 0.3) * 0.12;
    }
    if (orbsRef.current) {
      orbsRef.current.rotation.y = t * 0.18;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.1, 0]}>
      <Float speed={1.8} rotationIntensity={0.22} floatIntensity={0.45}>
        {/* Sleek abstract 3D laptop */}
        <group position={[0, -0.55, 0]} rotation={[0.14, -0.22, 0]}>
          {/* Laptop base */}
          <RoundedBox args={[2.55, 0.09, 1.65]} radius={0.04} smoothness={4} position={[0, 0, 0]}>
            <meshStandardMaterial color="#171728" metalness={0.85} roughness={0.24} />
          </RoundedBox>
          {/* Keyboard recess */}
          <mesh position={[0, 0.05, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.1, 0.85]} />
            <meshStandardMaterial color="#0b0b14" roughness={0.7} metalness={0.2} />
          </mesh>
          {/* Trackpad */}
          <mesh position={[0, 0.051, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.72, 0.42]} />
            <meshStandardMaterial color="#23233b" roughness={0.3} metalness={0.6} />
          </mesh>

          {/* Laptop screen hinge */}
          <group position={[0, 0.04, -0.78]} rotation={[-0.24, 0, 0]}>
            <RoundedBox args={[2.55, 1.56, 0.07]} radius={0.035} smoothness={4} position={[0, 0.78, 0]}>
              <meshStandardMaterial color="#18182b" metalness={0.88} roughness={0.22} />
            </RoundedBox>
            {/* Glowing abstract code display */}
            <mesh position={[0, 0.78, 0.038]}>
              <planeGeometry args={[2.32, 1.34]} />
              <meshStandardMaterial
                color="#090915"
                emissive="#1e1b4b"
                emissiveIntensity={0.65}
                roughness={0.18}
              />
            </mesh>
            {/* Abstract code lines on screen */}
            {[-0.4, -0.22, -0.04, 0.14, 0.32].map((yPos, idx) => (
              <mesh
                key={yPos}
                position={[
                  -0.55 + (idx % 2) * 0.18,
                  0.78 + yPos,
                  0.043,
                ]}
              >
                <planeGeometry args={[0.75 + (idx % 3) * 0.32, 0.055]} />
                <meshBasicMaterial color={idx % 2 === 0 ? "#8B5CF6" : "#22D3EE"} transparent opacity={0.85} />
              </mesh>
            ))}
            {/* Code editor window header dot accents */}
            <mesh position={[-0.95, 1.32, 0.044]}>
              <circleGeometry args={[0.032, 16]} />
              <meshBasicMaterial color="#8B5CF6" />
            </mesh>
            <mesh position={[-0.84, 1.32, 0.044]}>
              <circleGeometry args={[0.032, 16]} />
              <meshBasicMaterial color="#22D3EE" />
            </mesh>
            <mesh position={[-0.73, 1.32, 0.044]}>
              <circleGeometry args={[0.032, 16]} />
              <meshBasicMaterial color="#A78BFA" />
            </mesh>
          </group>
        </group>

        {/* Floating metallic geometric SS emblem centerpiece */}
        <group position={[0.05, 1.05, 0.65]}>
          <RoundedBox args={[0.72, 0.72, 0.16]} radius={0.16} smoothness={4} rotation={[0.15, 0.25, 0.1]}>
            <meshStandardMaterial
              color="#7C3AED"
              metalness={0.92}
              roughness={0.15}
              emissive="#4C1D95"
              emissiveIntensity={0.45}
            />
          </RoundedBox>
          <mesh position={[0, 0, 0.1]} rotation={[0.15, 0.25, 0.1]}>
            <torusGeometry args={[0.42, 0.024, 16, 48]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={0.75}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        </group>
      </Float>

      {/* Orbital rings */}
      <mesh ref={ring1Ref} position={[0, 0.25, 0]}>
        <torusGeometry args={[2.35, 0.018, 16, 96]} />
        <meshStandardMaterial
          color="#8B5CF6"
          emissive="#8B5CF6"
          emissiveIntensity={0.65}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.25, 0]}>
        <torusGeometry args={[2.75, 0.012, 16, 96]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#22D3EE"
          emissiveIntensity={0.55}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Orbiting translucent polyhedra */}
      <group ref={orbsRef}>
        {orbPositions.map((item, i) => (
          <Float key={i} speed={2 + i * 0.2} floatIntensity={0.6} rotationIntensity={0.8}>
            <mesh position={item.pos} scale={item.scale}>
              {i % 2 === 0 ? <octahedronGeometry args={[1, 0]} /> : <icosahedronGeometry args={[1, 0]} />}
              <meshStandardMaterial
                color={item.color}
                emissive={item.color}
                emissiveIntensity={0.5}
                metalness={0.7}
                roughness={0.2}
                transparent
                opacity={0.88}
              />
            </mesh>
          </Float>
        ))}
      </group>

      <Sparkles count={48} scale={5.8} size={1.8} speed={0.25} color="#A78BFA" opacity={0.55} />
    </group>
  );
}

class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center rounded-full border border-violet-500/25 bg-gradient-to-br from-violet-600/15 via-transparent to-cyan-500/15 backdrop-blur-xl">
        <div className="absolute inset-6 rounded-full border border-cyan-400/20" />
        <SSMonogram className="h-24 w-24 sm:h-28 sm:w-28" showGlow />
      </div>
    </div>
  );
}

export function Hero3DScene() {
  const mouse = useRef({ x: 0, y: 0 });
  const [canRenderWebGL, setCanRenderWebGL] = useState(true);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isTiny = window.innerWidth < 480;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (reduced || isTiny || !gl) {
        setCanRenderWebGL(false);
      }
    } catch {
      setCanRenderWebGL(false);
    }
  }, []);

  if (!canRenderWebGL) {
    return <StaticFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<StaticFallback />}>
      <div
        className="h-full w-full min-h-[340px] sm:min-h-[460px] lg:min-h-[540px]"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          mouse.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        }}
        onMouseLeave={() => {
          mouse.current.x = 0;
          mouse.current.y = 0;
        }}
        aria-label="Interactive 3D Digital Sculpture"
      >
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.85, 6.2], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} color="#E2E8F0" />
          <pointLight position={[-4, 2, 3]} intensity={2.2} color="#8B5CF6" />
          <pointLight position={[4, -2, 2]} intensity={2.0} color="#22D3EE" />
          <DigitalSculpture mouse={mouse} />
          <ContactShadows
            position={[0, -2.05, 0]}
            opacity={0.35}
            scale={8}
            blur={2.4}
            far={4}
            color="#050509"
          />
          <Environment preset="city" />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
