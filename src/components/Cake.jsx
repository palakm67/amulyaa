import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import useExperienceStore from '../store/useExperienceStore'
import { playSfx } from '../audio/AudioManager'

const CANDLE_POSITIONS = [
  [-0.12, 0.1],
  [-0.04, 0.13],
  [0.04, 0.13],
  [0.12, 0.1],
  [0, 0.16],
]

function Candle({ x, z, lit, index }) {
  const flameRef = useRef()

  useEffect(() => {
    if (!flameRef.current) return
    if (!lit) {
      // small puff/scale-out over ~0.4s instead of vanishing instantly
      gsap.to(flameRef.current.scale, { x: 0, y: 0, z: 0, duration: 0.4, delay: index * 0.03, ease: 'power2.in' })
    }
  }, [lit, index])

  useFrame(({ clock }) => {
    if (!flameRef.current || !lit) return
    const flicker = 0.85 + Math.sin(clock.getElapsedTime() * 12 + index * 3) * 0.15
    flameRef.current.scale.setScalar(flicker)
  })

  return (
    <group position={[x, 0.18, z]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
        <meshStandardMaterial color="#fef6e4" />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.11, 0]}>
        <coneGeometry args={[0.014, 0.04, 8]} />
        <meshStandardMaterial
          color="#ffb347"
          emissive="#ff9500"
          emissiveIntensity={lit ? 1.4 : 0}
        />
      </mesh>
      {lit && (
        <pointLight color="#ffb347" intensity={0.25} distance={0.5} position={[0, 0.13, 0]} />
      )}
    </group>
  )
}

function HeartShape({ children, ...props }) {
  // Classic two-sphere + rotated-box heart approximation
  return (
    <group {...props}>
      <mesh castShadow receiveShadow position={[-0.12, 0.06, 0]}>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshStandardMaterial color="#f2a4c1" roughness={0.55} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.12, 0.06, 0]}>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshStandardMaterial color="#f2a4c1" roughness={0.55} />
      </mesh>
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 4]} position={[0, -0.06, 0]}>
        <boxGeometry args={[0.21, 0.21, 0.28]} />
        <meshStandardMaterial color="#f2a4c1" roughness={0.55} />
      </mesh>
      {children}
    </group>
  )
}

export default function Cake() {
  const cakeClicked = useExperienceStore((s) => s.cakeClicked)
  const candlesLit = useExperienceStore((s) => s.candlesLit)
  const sliceRisen = useExperienceStore((s) => s.sliceRisen)
  const sliceCollected = useExperienceStore((s) => s.sliceCollected)
  const triggerCake = useExperienceStore((s) => s.triggerCake)
  const raiseSlice = useExperienceStore((s) => s.raiseSlice)
  const collectSlice = useExperienceStore((s) => s.collectSlice)

  const sliceRef = useRef()
  const sliceGroupRef = useRef()

  const handleCakeClick = () => {
    if (cakeClicked) return
    triggerCake()
    playSfx('cheer')
    setTimeout(() => raiseSlice(), 1500)
  }

  // Animate the slice rising once sliceRisen flips true
  useEffect(() => {
    if (!sliceRisen || !sliceGroupRef.current) return
    gsap.fromTo(
      sliceGroupRef.current.position,
      { y: 0.2 },
      { y: 0.55, duration: 2, ease: 'power1.out' }
    )
    gsap.to(sliceGroupRef.current.rotation, {
      y: Math.PI * 2,
      duration: 4,
      repeat: -1,
      ease: 'none',
    })
  }, [sliceRisen])

  // Gentle bob once risen and waiting to be collected
  useFrame(({ clock }) => {
    if (!sliceRisen || sliceCollected || !sliceGroupRef.current) return
    sliceGroupRef.current.position.y = 0.55 + Math.sin(clock.getElapsedTime() * 1.5) * 0.03
  })

  const handleCollect = () => {
    if (sliceCollected || !sliceRisen) return
    playSfx('sliceCollect')
    gsap.timeline()
      .to(sliceGroupRef.current.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.2, ease: 'power2.out' })
      .to(sliceGroupRef.current.scale, {
        x: 0.001, y: 0.001, z: 0.001,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => collectSlice(),
      })
  }

  return (
    <group>
      <group onClick={handleCakeClick} onPointerDown={handleCakeClick}>
        <HeartShape>
          {CANDLE_POSITIONS.map(([x, z], i) => (
            <Candle key={i} x={x} z={z} lit={candlesLit} index={i} />
          ))}
        </HeartShape>
      </group>

      {sliceRisen && !sliceCollected && (
        <group ref={sliceGroupRef} position={[0, 0.55, 0]} onClick={handleCollect} onPointerDown={handleCollect}>
          <mesh ref={sliceRef} castShadow>
            <coneGeometry args={[0.09, 0.14, 3]} />
            <meshStandardMaterial color="#f7c9d2" roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  )
}
