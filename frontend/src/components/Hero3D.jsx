import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Sphere, MeshDistortMaterial, Float, Stars } from '@react-three/drei'
import * as THREE from 'three'

function MoroccanStar({ position, scale = 1, color = '#c9960c', speed = 1 }) {
  const mesh = useRef()
  useFrame((state) => {
    mesh.current.rotation.y = state.clock.getElapsedTime() * speed * 0.3
    mesh.current.rotation.x = Math.sin(state.clock.getElapsedTime() * speed * 0.2) * 0.1
  })

  // Create an 8-pointed star shape
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    const outerR = 0.5, innerR = 0.2, points = 8
    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points - Math.PI / 2
      const r = i % 2 === 0 ? outerR : innerR
      if (i === 0) s.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
      else s.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    }
    s.closePath()
    return s
  }, [])

  const geo = useMemo(() => new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), [shape])

  return (
    <mesh ref={mesh} position={position} scale={scale} geometry={geo}>
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
    </mesh>
  )
}

function FloatingOrb({ position, color }) {
  const mesh = useRef()
  useFrame(({ clock }) => {
    mesh.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.5) * 0.3
  })
  return (
    <Sphere ref={mesh} args={[0.4, 32, 32]} position={position}>
      <MeshDistortMaterial color={color} distort={0.4} speed={2} transparent opacity={0.6} />
    </Sphere>
  )
}

function ZelligeTile({ position }) {
  const mesh = useRef()
  useFrame(({ clock }) => {
    mesh.current.rotation.z = clock.getElapsedTime() * 0.2
  })
  return (
    <mesh ref={mesh} position={position}>
      <octahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial color="#0ea5a0" metalness={0.5} roughness={0.2} transparent opacity={0.7} />
    </mesh>
  )
}

export default function Hero3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 50 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1} color="#ffffff" />
      <pointLight position={[-5, 3, 2]} intensity={0.8} color="#c9960c" />
      <pointLight position={[4, -2, 1]} intensity={0.6} color="#0ea5a0" />

      <Stars radius={80} depth={50} count={3000} factor={3} saturation={0.5} fade speed={0.5} />

      {/* Moroccan stars */}
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
        <MoroccanStar position={[-4, 2, -2]} scale={1.4} color="#c9960c" speed={0.8} />
      </Float>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.4}>
        <MoroccanStar position={[4.5, -1, -3]} scale={1} color="#f0c842" speed={1.2} />
      </Float>
      <Float speed={2} rotationIntensity={0.4} floatIntensity={0.6}>
        <MoroccanStar position={[3, 2.5, -1]} scale={0.7} color="#2f4ed8" speed={0.6} />
      </Float>
      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.5}>
        <MoroccanStar position={[-3.5, -2, -2]} scale={0.9} color="#0ea5a0" speed={1} />
      </Float>

      {/* Floating orbs */}
      <FloatingOrb position={[-2, 1, 0]} color="#2f4ed8" />
      <FloatingOrb position={[2.5, -0.5, -1]} color="#0ea5a0" />

      {/* Zellige tiles */}
      <ZelligeTile position={[0, 2.5, -2]} />
      <ZelligeTile position={[-1.5, -2, -1]} />
      <ZelligeTile position={[1.5, 1.5, -3]} />
    </Canvas>
  )
}
