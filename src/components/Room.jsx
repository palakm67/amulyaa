import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

import roomConfig from '../config/room.json'

import Floor from './Floor'
import Ceiling from './Ceiling'
import GalleryWall from './GalleryWall'
import WindowWall from './WindowWall'
import FrontWall from './FrontWall'
import Table from './Table'

function DustParticles() {
  const pointsRef = useRef()

  const { dimensions } = roomConfig

  const positions = useMemo(() => {
    const count = 180
    const data = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      data[i * 3] =
        (Math.random() - 0.5) * (dimensions.width - 0.4)

      data[i * 3 + 1] =
        (Math.random() - 0.5) * (dimensions.height - 0.5)

      data[i * 3 + 2] =
        (Math.random() - 0.5) * (dimensions.depth - 0.4)
    }

    return data
  }, [dimensions])

  useFrame(({ clock }) => {
    if (!pointsRef.current) return

    const array = pointsRef.current.geometry.attributes.position.array
    const t = clock.getElapsedTime()

    for (let i = 0; i < array.length; i += 3) {

      // gentle left/right drift
      array[i] +=
        Math.sin(t * 0.12 + i) * 0.00015

      // slowly rise
      array[i + 1] +=
        0.00022 +
        Math.sin(t * 0.18 + i) * 0.00025

      // tiny forward/back movement
      array[i + 2] +=
        Math.cos(t * 0.10 + i) * 0.00012

      // recycle when reaching the ceiling
      if (array[i + 1] > dimensions.height / 2 - 0.2) {

        array[i] =
          (Math.random() - 0.5) *
          (dimensions.width - 0.4)

        array[i + 1] =
          -dimensions.height / 2 + 0.2

        array[i + 2] =
          (Math.random() - 0.5) *
          (dimensions.depth - 0.4)
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        color="#fff6df"
        size={0.03}
        transparent
        opacity={0.25}
        depthWrite={false}
      />
    </points>
  )
}

function Walls() {
  const { dimensions, walls } = roomConfig

  const halfW = dimensions.width / 2
  const halfD = dimensions.depth / 2

  return (
    <>
      {/* Door wall */}
      <mesh position={[0, 0, -halfD]}>
        <planeGeometry args={[dimensions.width, dimensions.height]} />
        <meshStandardMaterial
          color={walls.doorWall.color}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Front wall */}
      <mesh
        position={[0, 0, halfD]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[dimensions.width, dimensions.height]} />
        <meshStandardMaterial
          color={walls.frontWall.color}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Left wall */}
      <mesh
        position={[-halfW, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[dimensions.depth, dimensions.height]} />
        <meshStandardMaterial
          color={walls.leftWall.color}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Right wall */}
      <mesh
        position={[halfW, 0, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[dimensions.depth, dimensions.height]} />
        <meshStandardMaterial
          color={walls.rightWall.color}
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  )
}

export default function Room() {
  const keyLight = useRef()

  const { lighting, dimensions } = roomConfig

  useFrame(({ clock }) => {
    if (
      !lighting.enableBreathing ||
      !keyLight.current
    )
      return

    const pulse =
      1 +
      Math.sin(
        clock.getElapsedTime() * lighting.breathingSpeed
      ) *
        lighting.breathingStrength

    keyLight.current.intensity =
      lighting.keyLightIntensity * pulse
  })

  return (
    <group name="Room">
      {/* Lighting */}
      <ambientLight
        color={lighting.ambientColor}
        intensity={lighting.ambientIntensity}
      />

      {/* Soft sky/ground gradient — this is what actually keeps corners and
          the undersides of furniture from ever going fully black, without
          flattening the shadows the way just cranking up ambient would. */}
      <hemisphereLight
        color={lighting.hemiSkyColorTop}
        groundColor={lighting.hemiGroundColor}
        intensity={lighting.hemiIntensity}
      />

      <directionalLight
        ref={keyLight}
        position={[1.8, 3.8, 1.5]}
        intensity={lighting.keyLightIntensity}
        color={lighting.keyLightColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Fill light from the opposite corner — a single directional light
          only ever lit one side of the room, leaving the far gallery/front
          walls almost entirely dark. This doesn't cast shadows (kept cheap
          and non-competing with the key light's shadows). */}
      <directionalLight
        position={[-2, 2.6, -2]}
        intensity={lighting.fillLightIntensity}
        color={lighting.fillLightColor}
      />

      {/* Small warm pools of light near each wall so nothing reads as a
          flat, dim backdrop even where the two directional lights graze it. */}
      <pointLight position={[-dimensions.width / 2 + 1, 1.2, 0]} intensity={0.5} color="#ffd9a0" distance={5} />
      <pointLight position={[dimensions.width / 2 - 1, 1.2, 0]} intensity={0.5} color="#ffd9a0" distance={5} />
      <pointLight position={[0, 1.2, dimensions.depth / 2 - 1]} intensity={0.45} color="#ffcfa0" distance={5} />

      {/* Architecture */}
      <Floor />
      <Ceiling />
      <Walls />

      {/* Atmosphere */}
      <DustParticles />

      {/* Phase B mount points */}
      <GalleryWall />

      <WindowWall />

      <FrontWall />

      <Table />
    </group>
  )
}