import { useMemo } from 'react'
import FriendGroup from './FriendGroup'
import Cake from './Cake'
import Confetti from './Confetti'
import roomConfig from '../config/room.json'

// Legs are built with their base at local y=0, so this group must sit
// exactly on the real floor (-height/2, see Floor.jsx/CameraRig.jsx) —
// not a guessed constant, or the whole table+cake+friends float above
// or sink below the actual floor.
const FLOOR_Y = -roomConfig.dimensions.height / 2

function GiftBox({
  position,
  color,
  ribbon,
  rotation = [0, 0, 0],
  size = [0.45, 0.35, 0.45],
}) {
  return (
    <group
      position={position}
      rotation={rotation}
    >
      {/* Box */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={color}
          roughness={0.9}
        />
      </mesh>

      {/* Vertical ribbon */}
      <mesh position={[0, size[1] / 2 + 0.005, 0]}>
        <boxGeometry
          args={[0.06, 0.02, size[2] + 0.03]}
        />
        <meshStandardMaterial color={ribbon} />
      </mesh>

      {/* Horizontal ribbon */}
      <mesh position={[0, size[1] / 2 + 0.005, 0]}>
        <boxGeometry
          args={[size[0] + 0.03, 0.02, 0.06]}
        />
        <meshStandardMaterial color={ribbon} />
      </mesh>

      {/* Bow */}
      <mesh
        position={[0, size[1] / 2 + 0.04, 0]}
      >
        <torusGeometry
          args={[0.08, 0.025, 10, 24]}
        />
        <meshStandardMaterial
          color={ribbon}
        />
      </mesh>
    </group>
  )
}

function TableTop() {
  return (
    <>
      {/* Top */}
      <mesh
        castShadow
        receiveShadow
        position={[0, 0.75, 0]}
      >
        <boxGeometry args={[2.6, 0.12, 1.6]} />
        <meshStandardMaterial
          color="#a87955"
          roughness={0.9}
        />
      </mesh>

      {/* Apron */}
      <mesh position={[0, 0.58, 0]}>
        <boxGeometry args={[2.4, 0.16, 1.4]} />
        <meshStandardMaterial
          color="#946744"
        />
      </mesh>
    </>
  )
}

function Legs() {
  const positions = [
    [-1.12, 0.33, -0.62],
    [1.12, 0.33, -0.62],
    [-1.12, 0.33, 0.62],
    [1.12, 0.33, 0.62],
  ]

  return (
    <>
      {positions.map((p, i) => (
        <mesh
          key={i}
          position={p}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.1, 0.66, 0.1]} />
          <meshStandardMaterial
            color="#7b5437"
          />
        </mesh>
      ))}
    </>
  )
}
export default function Table() {
  const gifts = useMemo(
    () => [
      {
        position: [-0.78, 0.94, -0.22],
        color: '#f6b9c9',
        ribbon: '#ffe4a8',
        size: [0.46, 0.34, 0.46],
        rotation: [0, 0.22, 0],
      },
      {
        position: [0.72, 0.94, 0.18],
        color: '#c9e4de',
        ribbon: '#e8879a',
        size: [0.38, 0.28, 0.38],
        rotation: [0, -0.28, 0],
      },
      {
        position: [-0.15, 0.91, 0.38],
        color: '#ffe7b8',
        ribbon: '#d78ca1',
        size: [0.32, 0.24, 0.32],
        rotation: [0, 0.55, 0],
      },
    ],
    []
  )

  return (
    <group
      position={[0, FLOOR_Y, 0]}
      name="BirthdayTable"
    >
      <TableTop />

      <Legs />

      {/* Gift boxes */}

      {gifts.map((gift, index) => (
        <GiftBox
          key={index}
          {...gift}
        />
      ))}

      {/* Cake Mount */}
      {/* Phase E's Cake.jsx attaches here */}

      <group
        name="CakeMount"
        position={[0, 1.03, 0]}
      >
        <Cake />
        <Confetti origin={[0, 0.3, 0]} />
      </group>

      {/* Decorative plate */}

      <mesh
        position={[0, 0.81, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <cylinderGeometry
          args={[0.42, 0.42, 0.03, 40]}
        />
        <meshStandardMaterial
          color="#fff6ef"
          roughness={0.95}
        />
      </mesh>

      {/* Confetti sprinkles */}

      {[
        [-0.42, 0.815, -0.18],
        [0.48, 0.815, -0.32],
        [0.15, 0.815, 0.28],
        [-0.55, 0.815, 0.24],
        [0.61, 0.815, 0.06],
        [-0.12, 0.815, -0.42],
      ].map((p, i) => (
        <mesh
          key={i}
          position={p}
          rotation={[
            0,
            Math.random(),
            Math.random(),
          ]}
        >
          <boxGeometry
            args={[0.05, 0.005, 0.015]}
          />
          <meshStandardMaterial
            color={
              [
                '#f6b9c9',
                '#ffe1a8',
                '#c9e4de',
                '#e8879a',
              ][i % 4]
            }
          />
        </mesh>
      ))}
      {/* Fabric table runner */}
      <mesh
        position={[0, 0.813, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.55, 0.01, 1.45]} />
        <meshStandardMaterial
          color="#f4d5df"
          roughness={1}
        />
      </mesh>

      {/* Runner hanging ends */}
      <mesh
        position={[0, 0.64, -0.82]}
        receiveShadow
      >
        <boxGeometry args={[0.55, 0.34, 0.02]} />
        <meshStandardMaterial
          color="#f4d5df"
          roughness={1}
        />
      </mesh>

      <mesh
        position={[0, 0.64, 0.82]}
        receiveShadow
      >
        <boxGeometry args={[0.55, 0.34, 0.02]} />
        <meshStandardMaterial
          color="#f4d5df"
          roughness={1}
        />
      </mesh>

      {/* Decorative trim underneath */}
      <mesh position={[0, 0.69, 0.73]}>
        <boxGeometry args={[2.2, 0.03, 0.03]} />
        <meshStandardMaterial color="#cfa676" />
      </mesh>

      <mesh position={[0, 0.69, -0.73]}>
        <boxGeometry args={[2.2, 0.03, 0.03]} />
        <meshStandardMaterial color="#cfa676" />
      </mesh>

      {/* Small candle holders (decorative only) */}
      {[
        [-0.95, 0.84, 0.42],
        [0.95, 0.84, -0.42],
      ].map((p, i) => (
        <group key={i} position={p}>
          <mesh>
            <cylinderGeometry
              args={[0.03, 0.04, 0.06, 16]}
            />
            <meshStandardMaterial
              color="#d5b37c"
              metalness={0.35}
              roughness={0.5}
            />
          </mesh>

          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry
              args={[0.015, 0.015, 0.08, 12]}
            />
            <meshStandardMaterial
              color="#fff7ec"
            />
          </mesh>
        </group>
      ))}

      {/* FriendGroup mount point */}
      {/* Friends stand between the table and the front (celebration) wall —
          i.e. facing the door, on the opposite side of the table from where
          Bunny walks in — not clustered near the door itself. */}
      <group
        name="FriendGroupMount"
        position={[0, 0, 2.2]}
      >
        <FriendGroup />
      </group>
    </group>
  )
}