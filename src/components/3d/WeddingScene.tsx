"use client"
import { useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Sparkles } from "@react-three/drei"
import * as THREE from "three"

function FloatingRing({ radius = 1.4, speed = 0.18, tilt = 0, color = "#C9A84C", opacity = 0.6 }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.z = clock.getElapsedTime() * speed
    ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.3) * 0.05 + tilt
  })
  return (
    <mesh ref={ref}>
      <torusGeometry args={[radius, 0.012, 16, 100]} />
      <meshStandardMaterial color={color} metalness={1} roughness={0.1}
        emissive={color} emissiveIntensity={0.4} transparent opacity={opacity} />
    </mesh>
  )
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 0, 3]} intensity={2} color="#C9A84C" />
      <Sparkles count={80} scale={5} size={1.2} speed={0.2} color="#C9A84C" opacity={0.5} />
      <Sparkles count={40} scale={8} size={0.8} speed={0.1} color="#ffffff" opacity={0.2} />
      <FloatingRing radius={1.6} tilt={0.4} speed={0.15} />
      <FloatingRing radius={2.2} tilt={-0.3} speed={-0.1} opacity={0.35} />
      <FloatingRing radius={1.0} tilt={0.9} speed={0.25} opacity={0.5} />
    </>
  )
}

export default function WeddingScene() {
  return (
    <Canvas camera={{ position: [0, 0, 4], fov: 45 }} gl={{ antialias: true, alpha: true }} dpr={[1, 1.5]}>
      <Scene />
    </Canvas>
  )
}
