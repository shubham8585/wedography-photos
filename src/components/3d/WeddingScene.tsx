"use client"
import { useRef, Suspense } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Stars, Float, Sparkles, Environment } from "@react-three/drei"
import * as THREE from "three"
import RobotCharacter from "./RobotCharacter"

function FloatingRing({ radius = 1.2, color = "#C9A84C", speed = 0.3, tilt = 0 }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.z = clock.getElapsedTime() * speed
  })
  return (
    <mesh ref={ref} rotation={[tilt, 0, 0]}>
      <torusGeometry args={[radius, 0.015, 16, 120]} />
      <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  )
}

function GoldParticles() {
  return (
    <Sparkles count={120} scale={6} size={1.5} speed={0.3} color="#C9A84C" opacity={0.6} />
  )
}

interface Props { scrollPhase: number }

function SceneContents({ scrollPhase }: Props) {
  const camRef = useRef<THREE.PerspectiveCamera>(null)

  useFrame(({ camera }) => {
    const targets = [
      new THREE.Vector3(0, 0.5, 4.5),
      new THREE.Vector3(1.5, 0.3, 4),
      new THREE.Vector3(-1, 0.1, 4.2),
      new THREE.Vector3(0, -0.2, 4),
    ]
    const t = targets[scrollPhase] ?? targets[0]
    camera.position.lerp(t, 0.03)
    camera.lookAt(0, 0.2, 0)
  })

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} color="#fff" />
      <pointLight position={[-3, 2, 2]} intensity={1.5} color="#C9A84C" />
      <pointLight position={[3, -1, -2]} intensity={0.8} color="#8B6914" />

      <Stars radius={80} depth={50} count={3000} factor={3} fade speed={0.5} />
      <GoldParticles />

      <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.3}>
        <FloatingRing radius={1.6} tilt={Math.PI / 6} speed={0.2} />
      </Float>
      <Float speed={0.8} rotationIntensity={0.2} floatIntensity={0.2}>
        <FloatingRing radius={2.1} tilt={-Math.PI / 5} speed={-0.15} color="#888" />
      </Float>
      <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.5}>
        <FloatingRing radius={1.0} tilt={Math.PI / 3} speed={0.4} />
      </Float>

      <Suspense fallback={null}>
        <RobotCharacter scrollPhase={scrollPhase} />
      </Suspense>

      <Environment preset="night" />
    </>
  )
}

export default function WeddingScene({ scrollPhase }: Props) {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4.5], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      style={{ background: "transparent" }}
    >
      <Suspense fallback={null}>
        <SceneContents scrollPhase={scrollPhase} />
      </Suspense>
    </Canvas>
  )
}
