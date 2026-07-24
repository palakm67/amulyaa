import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import roomConfig from '../config/room.json'

export default function Ceiling() {
  const { dimensions, ceiling } = roomConfig

  const ceilingY = dimensions.height / 2

  const balloonRefs = useRef([])

  const balloons = useMemo(() => {
    const colors = ceiling.balloonColors

    return [
      { x: -2.8, z: -2.2, color: colors[0 % colors.length], phase: 0.0 },
      { x: -1.2, z: 2.0, color: colors[1 % colors.length], phase: 0.8 },
      { x: 1.8, z: -1.8, color: colors[2 % colors.length], phase: 1.5 },
      { x: 3.0, z: 1.6, color: colors[3 % colors.length], phase: 2.1 },
      { x: -3.1, z: 0.2, color: colors[0 % colors.length], phase: 2.8 },
      { x: 0.0, z: 2.7, color: colors[1 % colors.length], phase: 3.4 },
      { x: 2.6, z: 0.4, color: colors[2 % colors.length], phase: 4.0 },
      { x: -0.6, z: -2.7, color: colors[3 % colors.length], phase: 4.7 },
    ]
  }, [ceiling.balloonColors])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const baseY = ceilingY - 0.45 // matches the initial position set on the group below

    balloonRefs.current.forEach((group, index) => {
      if (!group) return

      group.position.y = baseY + Math.sin(t * 0.7 + index * 1.15) * 0.06
      group.rotation.z = Math.sin(t * 0.5 + index) * 0.04
      group.rotation.x = Math.cos(t * 0.4 + index) * 0.02
    })
  })

  return (
    <group>
      {/* Ceiling */}
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, ceilingY, 0]}
        receiveShadow
      >
        <planeGeometry args={[dimensions.width, dimensions.depth]} />
        <meshStandardMaterial
          color={ceiling.color}
          roughness={0.95}
        />
      </mesh>

      {/* Streamers */}
      {ceiling.decorations.includes('streamers') && (
        <>
          <mesh
            position={[0, ceilingY - 0.03, 0]}
            rotation={[Math.PI / 2, 0.15, 0.2]}
          >
            <cylinderGeometry args={[0.02, 0.02, 8.5, 12]} />
            <meshStandardMaterial color="#f7d8a5" />
          </mesh>

          <mesh
            position={[0, ceilingY - 0.04, 0]}
            rotation={[Math.PI / 2, -0.25, -0.15]}
          >
            <cylinderGeometry args={[0.02, 0.02, 8.8, 12]} />
            <meshStandardMaterial color="#f6b9c9" />
          </mesh>

          <mesh
            position={[0, ceilingY - 0.05, 0]}
            rotation={[Math.PI / 2, 0.45, -0.35]}
          >
            <cylinderGeometry args={[0.02, 0.02, 8.2, 12]} />
            <meshStandardMaterial color="#c9e4de" />
          </mesh>
        </>
      )}

      {/* Hanging stars */}
      {ceiling.decorations.includes('hangingStars') &&
        [-2.5, -1.2, 0, 1.5, 2.7].map((x, i) => (
          <group key={i} position={[x, ceilingY - 0.05, -0.8 + i * 0.4]}>
            <mesh position={[0, -0.28 - i * 0.05, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.55 + i * 0.1, 6]} />
              <meshStandardMaterial color="#f8f4ee" />
            </mesh>

            <mesh position={[0, -0.6 - i * 0.05, 0]}>
              <octahedronGeometry args={[0.09]} />
              <meshStandardMaterial
                color="#ffe7a5"
                emissive="#ffd87b"
                emissiveIntensity={0.25}
              />
            </mesh>
          </group>
        ))}

      {/* Balloons */}
      {ceiling.decorations.includes('balloons') &&
        balloons.map((balloon, index) => (
          <group
            key={index}
            ref={(el) => (balloonRefs.current[index] = el)}
            position={[
              balloon.x,
              ceilingY - 0.45,
              balloon.z,
            ]}
          >
            <mesh>
              <sphereGeometry args={[0.18, 24, 24]} />
              <meshStandardMaterial
                color={balloon.color}
                roughness={0.45}
              />
            </mesh>

            <mesh position={[0, -0.28, 0]}>
              <cylinderGeometry args={[0.003, 0.003, 0.5, 6]} />
              <meshStandardMaterial color="#f2ece7" />
            </mesh>
          </group>
        ))}
    </group>
  )
}