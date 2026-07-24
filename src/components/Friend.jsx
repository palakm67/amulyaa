import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture, Html } from '@react-three/drei'
import gsap from 'gsap'
import useExperienceStore from '../store/useExperienceStore'
import { playSfx } from '../audio/AudioManager'

// Eagerly import every friend photo so Vite bundles them with hashed URLs
// that actually exist in production (a plain '/src/assets/...' string only
// resolves during `vite dev`; it 404s once deployed).
const friendPhotoModules = import.meta.glob('../assets/photos/friends/*', {
  eager: true,
  query: '?url',
  import: 'default',
})
const friendPhotoUrls = Object.fromEntries(
  Object.entries(friendPhotoModules).map(([path, url]) => [path.split('/').pop(), url])
)

/**
 * One friend: simple stick-figure body topped with a circular photo.
 * `index` is used purely to offset idle animation phase and entrance
 * delay so a group of friends never moves in unison.
 */
export default function Friend({ friend, index = 0 }) {
  const hoveredFriendId = useExperienceStore((s) => s.hoveredFriendId)
  const setHoveredFriend = useExperienceStore((s) => s.setHoveredFriend)
  const cakeClicked = useExperienceStore((s) => s.cakeClicked)

  const groupRef = useRef()
  const cheeredRef = useRef(false)
  const [entered, setEntered] = useState(false)

  const texture = useTexture(friendPhotoUrls[friend.photo])
  const hovered = hoveredFriendId === friend.id

  // Staggered entrance once mounted (Room only mounts after doorOpened)
  useEffect(() => {
    if (!groupRef.current) return
    gsap.set(groupRef.current.scale, { x: 0.001, y: 0.001, z: 0.001 })
    gsap.to(groupRef.current.scale, {
      x: 1, y: 1, z: 1,
      duration: 0.6,
      delay: 0.15 + index * 0.09,
      ease: 'back.out(1.7)',
      onStart: () => setEntered(true),
    })
  }, [index])

  // Cheer pose once when the cake is clicked, staggered slightly per friend
  useEffect(() => {
    if (!cakeClicked || cheeredRef.current || !groupRef.current) return
    cheeredRef.current = true
    gsap.timeline({ delay: index * 0.06 })
      .to(groupRef.current.position, { y: '+=0.12', duration: 0.22, ease: 'power2.out' }, 0)
      .to(groupRef.current.position, { y: '-=0.12', duration: 0.35, ease: 'bounce.out' }, 0.22)
  }, [cakeClicked, index])

  // Gentle idle sway, phase-offset per friend so the group breathes naturally
  useFrame(({ clock }) => {
    if (!groupRef.current || !entered) return
    const t = clock.getElapsedTime() + index * 1.7
    groupRef.current.rotation.z = Math.sin(t * 0.6) * 0.03
  })

  const handleClick = () => {
    playSfx('friendHonk')
    window.open(friend.driveUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <group
      ref={groupRef}
      rotation={[0, Math.PI, 0]}
      onPointerOver={() => setHoveredFriend(friend.id)}
      onPointerOut={() => setHoveredFriend(null)}
      onPointerDown={() => setHoveredFriend(friend.id)}
      onClick={handleClick}
    >
      {/* stick-figure body */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 8]} />
        <meshStandardMaterial color="#5a4a52" />
      </mesh>
      {/* arms */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[0.16 * side, 0.75, 0]}
          rotation={[0, 0, side * 0.5]}
          castShadow
        >
          <cylinderGeometry args={[0.015, 0.015, 0.32, 6]} />
          <meshStandardMaterial color="#5a4a52" />
        </mesh>
      ))}
      {/* legs */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[0.08 * side, 0.21, 0]}
          rotation={[0, 0, side * 0.15]}
          castShadow
        >
          <cylinderGeometry args={[0.018, 0.018, 0.42, 6]} />
          <meshStandardMaterial color="#5a4a52" />
        </mesh>
      ))}

      {/* circular photo head */}
      <mesh position={[0, 1.02, 0]} scale={hovered ? 1.12 : 1}>
        <circleGeometry args={[0.22, 32]} />
        <meshStandardMaterial map={texture} roughness={0.7} />
      </mesh>
      {/* head rim */}
      <mesh position={[0, 1.02, -0.005]}>
        <ringGeometry args={[0.21, 0.24, 32]} />
        <meshStandardMaterial color="#fff8f0" />
      </mesh>

      {hovered && (
        <Html
          position={[0, 1.6, 0]}
          center
          transform={false}
          occlude={false}
        >
          <div
            style={{
              background: 'rgba(58,42,47,0.75)',
              backdropFilter: 'blur(4px)',
              borderRadius: '10px',
              padding: '8px 14px',
              maxWidth: '180px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, color: '#fff8f0', fontSize: '14px' }}>
              {friend.name}
            </div>
            <div style={{ fontFamily: 'var(--font-hand)', color: '#f7c9d2', fontSize: '16px', marginTop: '2px' }}>
              {friend.message}
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}
