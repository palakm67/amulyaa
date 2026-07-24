import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import gsap from 'gsap'
import useExperienceStore from '../store/useExperienceStore'
import { playSfx } from '../audio/AudioManager'

/**
 * Sleeping cat beside the drawer table. Mounts inside WindowWall's
 * "CatMount" group, so all positions here are LOCAL to that mount point
 * (i.e. roughly centered on the cat itself, not the room).
 */
export default function Cat() {
  const petCat = useExperienceStore((s) => s.petCat)
  const catPetCount = useExperienceStore((s) => s.catPetCount)

  const bodyRef = useRef()
  const tailRef = useRef()
  const [prrrrVisible, setPrrrrVisible] = useState(false)

  // Gentle idle tail flick, always running (even before petting)
  useFrame(({ clock }) => {
    if (!tailRef.current) return
    const t = clock.getElapsedTime()
    tailRef.current.rotation.z = Math.sin(t * 1.1) * 0.15 - 0.1
  })

  const handlePet = () => {
    petCat()
    playSfx('catPurr')
    setPrrrrVisible(true)
    setTimeout(() => setPrrrrVisible(false), 1200)

    // Sleepy stretch: brief squash-and-stretch on the body
    gsap.timeline()
      .to(bodyRef.current.scale, { x: 1.15, y: 0.85, duration: 0.25, ease: 'power1.out' })
      .to(bodyRef.current.scale, { x: 1, y: 1, duration: 0.45, ease: 'elastic.out(1, 0.5)' })
  }

  return (
    <group
      scale={1.15}
      onClick={handlePet}
      onPointerDown={handlePet}
    >
      {/* body - curled ellipsoid */}
      <mesh ref={bodyRef} castShadow receiveShadow position={[0, 0, 0]}>
        <sphereGeometry args={[0.16, 20, 16]} />
        <meshStandardMaterial color="#e8c9a3" roughness={0.9} />
      </mesh>

      {/* head, tucked in for the sleeping pose */}
      <mesh castShadow position={[0.15, 0.03, 0.05]} scale={[0.85, 0.75, 0.85]}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshStandardMaterial color="#ecd0ab" roughness={0.9} />
      </mesh>

      {/* ears */}
      {[-0.04, 0.04].map((x, i) => (
        <mesh key={i} position={[0.19 + x * 0.3, 0.1, 0.05 + x]} rotation={[0, 0, x > 0 ? -0.3 : 0.3]} castShadow>
          <coneGeometry args={[0.03, 0.06, 8]} />
          <meshStandardMaterial color="#d9b489" roughness={0.9} />
        </mesh>
      ))}

      {/* curled tail */}
      <mesh ref={tailRef} position={[-0.16, 0.02, -0.02]} castShadow>
        <cylinderGeometry args={[0.015, 0.025, 0.28, 8]} />
        <meshStandardMaterial color="#e8c9a3" roughness={0.9} />
      </mesh>

      {prrrrVisible && (
        <Html position={[0.1, 0.25, 0.1]} center transform occlude={false}>
          <div
            style={{
              fontFamily: 'var(--font-hand)',
              fontSize: '22px',
              color: '#fff3e0',
              opacity: 0.9,
              animation: 'float-up 1.2s ease forwards',
              pointerEvents: 'none',
              whiteSpace: 'nowrap',
              textShadow: '0 2px 6px rgba(0,0,0,0.4)',
            }}
          >
            prrrr~
            <style>{`
              @keyframes float-up {
                0% { transform: translateY(0); opacity: 0; }
                20% { opacity: 1; }
                100% { transform: translateY(-24px); opacity: 0; }
              }
            `}</style>
          </div>
        </Html>
      )}
    </group>
  )
}
