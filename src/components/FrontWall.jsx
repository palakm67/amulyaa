import { useMemo, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

import roomConfig from '../config/room.json'

function BannerFlag({ text, color, position, rotation }) {
  return (
    <group
      position={position}
      rotation={rotation}
    >
      {/* paper flag */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.34, 0.02]} />
        <meshStandardMaterial
          color={color}
          roughness={0.95}
        />
      </mesh>

      <Html
        center
        transform
        distanceFactor={7}
        position={[0, 0, 0.015]}
        style={{
          width: '120px',
          textAlign: 'center',
          fontFamily: 'cursive',
          fontWeight: '700',
          fontSize: '26px',
          color: '#5b4134',
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {text}
      </Html>
    </group>
  )
}

function BalloonCluster({ colors }) {
  const refs = useRef([])

  const balloons = useMemo(
    () => [
      { x: -2.3, y: 1.25, z: 0.18, c: colors[0 % colors.length], phase: 0.0 },
      { x: -2.0, y: 1.55, z: 0.10, c: colors[1 % colors.length], phase: 1.1 },
      { x: -1.7, y: 1.32, z: 0.14, c: colors[2 % colors.length], phase: 2.0 },

      { x: 2.3, y: 1.20, z: 0.18, c: colors[0 % colors.length], phase: 0.7 },
      { x: 2.0, y: 1.52, z: 0.10, c: colors[1 % colors.length], phase: 1.8 },
      { x: 1.7, y: 1.30, z: 0.15, c: colors[2 % colors.length], phase: 2.6 },
    ],
    [colors]
  )

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    refs.current.forEach((ref, i) => {
      if (!ref) return

      ref.position.y =
        balloons[i].y +
        Math.sin(t * 0.8 + balloons[i].phase) * 0.05

      ref.rotation.z =
        Math.sin(t * 0.6 + balloons[i].phase) * 0.05
    })
  })

  return (
    <>
      {balloons.map((balloon, index) => (
        <group
          key={index}
          ref={(el) => (refs.current[index] = el)}
          position={[
            balloon.x,
            balloon.y,
            balloon.z,
          ]}
        >
          <mesh castShadow>
            <sphereGeometry args={[0.18, 22, 22]} />
            <meshStandardMaterial
              color={balloon.c}
            />
          </mesh>

          <mesh position={[0, -0.28, 0]}>
            <cylinderGeometry
              args={[0.003, 0.003, 0.48, 6]}
            />
            <meshStandardMaterial
              color="#f4eee8"
            />
          </mesh>
        </group>
      ))}
    </>
  )
}
function Banner() {
  const { frontWall } = roomConfig

  const letters = frontWall.bannerText.split('')

  const colors = frontWall.bannerColors

  return (
    <group position={[0, 1.25, 0.08]}>
      {/* Hanging string */}
      <mesh
        position={[0, 0.18, 0]}
        rotation={[0, 0, -0.02]}
      >
        <cylinderGeometry
          args={[0.012, 0.012, 5.8, 12]}
        />
        <meshStandardMaterial
          color="#d9c6aa"
        />
      </mesh>

      {letters.map((letter, index) => {
        const spacing = 0.28
        const total =
          (letters.length - 1) * spacing

        const x =
          index * spacing - total / 2

        const color =
          colors[index % colors.length]

        return (
          <BannerFlag
            key={index}
            text={letter === ' ' ? '' : letter}
            color={color}
            position={[
              x,
              Math.sin(index * 0.55) * -0.08,
              0,
            ]}
            rotation={[
              0,
              0,
              Math.sin(index * 0.7) * 0.08,
            ]}
          />
        )
      })}
    </group>
  )
}

function Ribbons() {
  const ribbons = [
    [-2.75, 1.7],
    [2.75, 1.7],
  ]

  return (
    <>
      {ribbons.map(([x, y], index) => (
        <group
          key={index}
          position={[x, y, 0.06]}
        >
          {/* bow center */}
          <mesh>
            <sphereGeometry
              args={[0.06, 16, 16]}
            />
            <meshStandardMaterial
              color="#e8879a"
            />
          </mesh>

          {/* left loop */}
          <mesh
            position={[-0.08, 0, 0]}
            rotation={[0, 0, 0.55]}
          >
            <sphereGeometry
              args={[0.07, 16, 16]}
            />
            <meshStandardMaterial
              color="#f5b6c8"
            />
          </mesh>

          {/* right loop */}
          <mesh
            position={[0.08, 0, 0]}
            rotation={[0, 0, -0.55]}
          >
            <sphereGeometry
              args={[0.07, 16, 16]}
            />
            <meshStandardMaterial
              color="#f5b6c8"
            />
          </mesh>

          {/* ribbon tails */}
          <mesh position={[-0.03, -0.22, 0]}>
            <boxGeometry
              args={[0.04, 0.32, 0.02]}
            />
            <meshStandardMaterial
              color="#f5b6c8"
            />
          </mesh>

          <mesh position={[0.03, -0.22, 0]}>
            <boxGeometry
              args={[0.04, 0.32, 0.02]}
            />
            <meshStandardMaterial
              color="#f5b6c8"
            />
          </mesh>
        </group>
      ))}
    </>
  )
}

export default function FrontWall() {
  const { dimensions, frontWall } =
    roomConfig

  return (
    <group
      position={[
        0,
        0,
        dimensions.depth / 2 - 0.01,
      ]}
      rotation={[0, Math.PI, 0]}
    >
      <Banner />

      <BalloonCluster
        colors={frontWall.bannerColors}
      />

      <Ribbons />
      {/* Decorative stars */}
      {[
        [-2.15, 0.65],
        [-1.25, 1.05],
        [1.15, 0.72],
        [2.05, 1.00],
        [0, 0.55],
      ].map(([x, y], index) => (
        <mesh
          key={index}
          position={[x, y, 0.05]}
          castShadow
        >
          <octahedronGeometry args={[0.11]} />
          <meshStandardMaterial
            color="#ffe7a5"
            emissive="#ffd88f"
            emissiveIntensity={0.35}
            roughness={0.4}
          />
        </mesh>
      ))}

      {/* Side trim */}
      <mesh
        position={[
          -dimensions.width / 2 + 0.03,
          0,
          -0.01,
        ]}
      >
        <boxGeometry
          args={[0.06, dimensions.height, 0.05]}
        />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      <mesh
        position={[
          dimensions.width / 2 - 0.03,
          0,
          -0.01,
        ]}
      >
        <boxGeometry
          args={[0.06, dimensions.height, 0.05]}
        />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      {/* Top trim */}
      <mesh
        position={[
          0,
          dimensions.height / 2 - 0.03,
          -0.01,
        ]}
      >
        <boxGeometry
          args={[dimensions.width, 0.06, 0.05]}
        />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      {/* Bottom trim */}
      <mesh
        position={[
          0,
          -dimensions.height / 2 + 0.03,
          -0.01,
        ]}
      >
        <boxGeometry
          args={[dimensions.width, 0.06, 0.05]}
        />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      {/* Small wall accent dots */}
      {[
        [-2.7, -0.55],
        [-1.8, -0.9],
        [2.55, -0.65],
        [1.75, -1.0],
      ].map(([x, y], index) => (
        <mesh
          key={`accent-${index}`}
          position={[x, y, 0.04]}
        >
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshStandardMaterial
            color="#f4e4cb"
            emissive="#fff3d8"
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
    </group>
  )
}