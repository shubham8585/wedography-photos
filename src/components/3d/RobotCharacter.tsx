"use client"
import { useRef, useEffect } from "react"
import { useGLTF, useAnimations } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

const ANIMATIONS: Record<number, string> = {
  0: "Wave",
  1: "ThumbsUp",
  2: "Dance",
  3: "Yes",
}

interface Props {
  scrollPhase: number
}

export default function RobotCharacter({ scrollPhase }: Props) {
  const group = useRef<THREE.Group>(null)
  const { scene, animations } = useGLTF("/models/robot.glb")
  const { actions, mixer } = useAnimations(animations, group)
  const currentAnim = useRef("")

  useEffect(() => {
    const name = ANIMATIONS[scrollPhase] ?? "Wave"
    if (currentAnim.current === name) return
    if (currentAnim.current && actions[currentAnim.current]) {
      actions[currentAnim.current]!.fadeOut(0.5)
    }
    if (actions[name]) {
      actions[name]!.reset().fadeIn(0.5).play()
    }
    currentAnim.current = name
  }, [scrollPhase, actions])

  useFrame((_, delta) => {
    mixer.update(delta)
    if (group.current) {
      // Gentle float
      group.current.position.y = Math.sin(Date.now() * 0.001) * 0.05 - 0.5
      // Slowly rotate toward camera
      group.current.rotation.y += (0 - group.current.rotation.y) * 0.02
    }
  })

  return (
    <group ref={group} scale={1.4} position={[0, -0.5, 0]}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload("/models/robot.glb")
