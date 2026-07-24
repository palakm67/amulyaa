import roomConfig from '../config/room.json'

export default function Floor() {
  const { dimensions, floor } = roomConfig

  const floorY = -dimensions.height / 2

  return (
    <group>
      {/* Wood floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, floorY, 0]}
        receiveShadow
        userData={{ textureKey: floor.textureKey }}
      >
        <planeGeometry args={[dimensions.width, dimensions.depth]} />
        <meshStandardMaterial
          color={floor.color}
          roughness={0.82}
          metalness={0.03}
        />
      </mesh>

      {/* Center rug */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, floorY + 0.005, 0]}
        receiveShadow
      >
        <circleGeometry args={[floor.rug.radius, 64]} />
        <meshStandardMaterial
          color={floor.rug.color}
          roughness={0.95}
          metalness={0}
        />
      </mesh>
    </group>
  )
}