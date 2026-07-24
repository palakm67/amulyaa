import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

import polaroidConfig from '../config/polaroids.json'

// Eagerly import every polaroid so Vite bundles them with hashed URLs that
// actually exist in production (a plain '/src/assets/...' string only
// resolves during `vite dev`; it 404s once deployed).
const polaroidModules = import.meta.glob('../assets/photos/polaroids/*', {
  eager: true,
  query: '?url',
  import: 'default',
})
const polaroidUrls = Object.fromEntries(
  Object.entries(polaroidModules).map(([path, url]) => [path.split('/').pop(), url])
)

const STRING_Z = 0.03

function Polaroid({
  photo,
  position,
  rotation,
}) {
  const texture = useTexture(polaroidUrls[photo.file])

  const featured = !!photo.featured
  const scale = featured ? 1.18 : 1

  return (
    <group
      position={position}
      rotation={[0, 0, rotation]}
      scale={scale}
    >
      {/* white border */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.9, 0.03]} />
        <meshStandardMaterial
          color="#faf8f5"
          roughness={0.92}
        />
      </mesh>

      {/* photo */}
      <mesh position={[0, 0.07, 0.017]}>
        <planeGeometry args={[0.58, 0.56]} />
        <meshBasicMaterial
          map={texture}
          toneMapped={false}
        />
      </mesh>

      {/* caption strip */}
      <mesh position={[0, -0.29, 0.017]}>
        <planeGeometry args={[0.52, 0.09]} />
        <meshStandardMaterial color="#f7f4ef" />
      </mesh>

      {/* clothespin */}
      <mesh position={[0, 0.48, 0.04]}>
        <boxGeometry args={[0.08, 0.1, 0.05]} />
        <meshStandardMaterial
          color="#b78b63"
          roughness={1}
        />
      </mesh>
    </group>
  )
}

function FairyLights({ points }) {
  const refs = useRef([])

  const phases = useMemo(
    () =>
      points.map(() => ({
        phase: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 0.7,
        strength: 0.25 + Math.random() * 0.35,
      })),
    [points]
  )

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()

    refs.current.forEach((mat, index) => {
      if (!mat) return

      const p = phases[index]

      const glow =
        0.75 +
        Math.sin(
          t * p.speed + p.phase
        ) *
          p.strength

      mat.emissiveIntensity = glow
    })
  })

  return (
    <group>
      {points.map((point, index) => (
        <mesh
          key={index}
          position={point}
        >
          <sphereGeometry
            args={[0.03, 12, 12]}
          />

          <meshStandardMaterial
            ref={(mat) =>
              (refs.current[index] = mat)
            }
            color="#fff4bf"
            emissive="#ffe7a6"
            emissiveIntensity={0.8}
          />
        </mesh>
      ))}
    </group>
  )
}

function Plant() {
  return (
    <group
      position={[-3.25, -1.55, 0.35]}
      rotation={[0, 0.25, 0]}
    >
      {/* pot */}

      <mesh>
        <cylinderGeometry
          args={[0.24, 0.28, 0.42, 18]}
        />
        <meshStandardMaterial
          color="#b78663"
        />
      </mesh>

      {/* soil */}

      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry
          args={[0.22, 0.22, 0.03, 18]}
        />
        <meshStandardMaterial
          color="#5a3b28"
        />
      </mesh>

      {/* trunk */}

      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry
          args={[0.045, 0.055, 0.7, 10]}
        />
        <meshStandardMaterial
          color="#7d5334"
        />
      </mesh>
      {/* leaves */}
      {[
        [-0.18, 0.95, 0.02],
        [0.16, 0.96, -0.05],
        [-0.26, 1.22, -0.04],
        [0.28, 1.18, 0.06],
        [0, 1.35, 0],
        [-0.12, 1.55, 0.03],
        [0.18, 1.52, -0.02],
      ].map((p, i) => (
        <mesh
          key={i}
          position={p}
          rotation={[
            0,
            (i % 2 ? 0.4 : -0.4),
            (i % 3) * 0.2,
          ]}
        >
          <coneGeometry args={[0.18, 0.38, 8]} />
          <meshStandardMaterial
            color={i % 2 ? '#7fb47b' : '#6aa56b'}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  )
}

export default function GalleryWall() {
  const photos = polaroidConfig.polaroids
  const count = photos.length

  // Wall is ~7 units long (dimensions.depth) — keep photos within a safe
  // 6.2-unit span so nothing overhangs past the corners, no matter how
  // many photos are added. Cap photos-per-row at 7 so spacing never gets
  // so tight that polaroids overlap; add more rows instead.
  const MAX_ROW_WIDTH = 6.2
  const MAX_PER_ROW = 7
  const numRows = Math.max(2, Math.ceil(count / MAX_PER_ROW))

  const rows = useMemo(() => {
    const buckets = Array.from({ length: numRows }, () => [])
    photos.forEach((photo, index) => {
      buckets[index % numRows].push(photo)
    })
    return buckets
  }, [photos, numRows])

  // Vertical spread — evenly spaced rows across a comfortable eye-level band
  const rowY = useMemo(() => {
    const top = 1.5
    const bottom = numRows > 2 ? -0.5 : 0.2
    if (numRows === 1) return [top]
    return Array.from({ length: numRows }, (_, i) => top - (i * (top - bottom)) / (numRows - 1))
  }, [numRows])

  const rotations = useMemo(
    () => [-0.08, 0.05, -0.04, 0.09, -0.06, 0.03, -0.05, 0.07, -0.03, 0.06],
    []
  )

  const spacingForRow = (rowCount) => {
    if (rowCount <= 1) return 1.15
    const raw = MAX_ROW_WIDTH / (rowCount - 1)
    return Math.min(1.15, Math.max(0.78, raw))
  }

  const stringLength = Math.min(6.6, MAX_ROW_WIDTH + 1.2)

  const fairyLights = useMemo(() => {
    const lights = []
    rows.forEach((row, rowIndex) => {
      const count = row.length
      const spacing = spacingForRow(count)
      row.forEach((_, index) => {
        const x = (index - (count - 1) / 2) * spacing
        lights.push([x - 0.22, rowY[rowIndex] + 0.04, STRING_Z + 0.02])
        lights.push([x + 0.22, rowY[rowIndex] + 0.04, STRING_Z + 0.02])
      })
    })
    return lights
  }, [rows, rowY])

  return (
    <group
      position={[-3.98, 0, 0]}
      rotation={[0, Math.PI / 2, 0]}
    >
      {/* wooden strings — one per row */}
      {rowY.map((y, i) => (
        <mesh
          key={i}
          position={[0, y + 0.18, 0]}
          rotation={[0, 0, i % 2 ? -0.03 : 0.02]}
        >
          <cylinderGeometry args={[0.015, 0.015, stringLength, 12]} />
          <meshStandardMaterial color="#ceb28d" />
        </mesh>
      ))}

      <FairyLights points={fairyLights} />

      {rows.map((row, rowIndex) => {
        const spacing = spacingForRow(row.length)
        const count = row.length

        return row.map((photo, index) => {
          const x = (index - (count - 1) / 2) * spacing
          const rot = rotations[(index + rowIndex * 3) % rotations.length]
          const extraRotation = photo.featured ? -0.09 : 0

          return (
            <group key={photo.id}>
              <Polaroid
                photo={photo}
                position={[x, rowY[rowIndex] - (photo.featured ? 0.08 : 0), STRING_Z]}
                rotation={rot + extraRotation}
              />

              {photo.caption && (
                <mesh position={[x, rowY[rowIndex] - 0.36, STRING_Z + 0.025]}>
                  <planeGeometry args={[0.44, 0.05]} />
                  <meshBasicMaterial color="#ece6dc" transparent opacity={0.75} />
                </mesh>
              )}
            </group>
          )
        })
      })}

      <Plant />
    </group>
  )
}