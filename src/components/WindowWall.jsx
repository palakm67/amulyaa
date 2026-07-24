import roomConfig from '../config/room.json'
import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import Radio from './Radio'
import Cat from './Cat'
import cityTextureImage from '../assets/textures/cityscape.jpg'

// The cabinet (and everything sitting on it — books, lamp, radio, cat, vase,
// photo) was hand-placed assuming the floor was at y=0. The real floor sits
// at -height/2 (see Floor.jsx), so the whole cluster was floating ~0.44
// units above it — hence the "floating drawer table" and "half-submerged
// cat" (the cat mount just happened to land a hair below the tabletop).
// Computed from the cabinet's own geometry so it always lands flush:
//   legs bottom (local, relative to the cabinet group) = -0.42 - 0.18/2 = -0.51
const FLOOR_Y = -roomConfig.dimensions.height / 2
const CABINET_ORIGINAL_Y = -1.15
const CABINET_LOCAL_BOTTOM = -0.51
const CABINET_Y = FLOOR_Y - CABINET_LOCAL_BOTTOM
const SURFACE_DROP = CABINET_Y - CABINET_ORIGINAL_Y // shift to apply to everything sitting on the cabinet

function DrawerCabinet() {
  return (
    <group position={[0, CABINET_Y, 0]}>
      {/* cabinet */}

      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.9, 0.65]} />
        <meshStandardMaterial
          color="#9b6c47"
          roughness={0.9}
        />
      </mesh>

      {/* tabletop */}

      <mesh position={[0, 0.47, 0]}>
        <boxGeometry args={[2.5, 0.06, 0.72]} />
        <meshStandardMaterial
          color="#a87853"
        />
      </mesh>

      {/* drawers */}

      {[-0.7, 0, 0.7].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.05, 0.33]}>
            <boxGeometry args={[0.55, 0.28, 0.05]} />
            <meshStandardMaterial
              color="#8f6140"
            />
          </mesh>

          <mesh position={[x, 0.05, 0.37]}>
            <sphereGeometry args={[0.03, 16, 16]} />
            <meshStandardMaterial
              color="#d8c08e"
              metalness={0.4}
            />
          </mesh>
        </group>
      ))}

      {/* legs */}

      {[
        [-1.05, -0.42],
        [1.05, -0.42],
      ].map(([x, y], i) => (
        <mesh
          key={i}
          position={[x, y, 0]}
        >
          <boxGeometry args={[0.08, 0.18, 0.08]} />
          <meshStandardMaterial
            color="#7b5637"
          />
        </mesh>
      ))}
    </group>
  )
}

function Books() {
  // Stacked flat, one on top of the next — same x/z, increasing y only.
  // (They were previously offset in x AND y together, which is what drew
  // them as a staircase instead of a pile.)
  const BOOK_X = -0.6
  const BOOK_Z = 0.35
  const BOOK_HEIGHT = 0.055 // slightly taller than the box geometry for a visible gap
  const TABLETOP_Y = CABINET_Y + 0.47 + 0.03 // cabinet tabletop surface, plus half the book height

  const books = useMemo(
    () => [
      { color: '#e7b2ba' },
      { color: '#d6d1aa' },
      { color: '#9ab4c8' },
      { color: '#8aa584' },
    ],
    []
  )

  return (
    <group>
      {books.map((book, index) => (
        <mesh
          key={index}
          position={[
            BOOK_X,
            TABLETOP_Y + index * BOOK_HEIGHT,
            BOOK_Z,
          ]}
          rotation={[
            0,
            (Math.random() - 0.5) * 0.06, // a whisper of imperfection, not a staircase
            0,
          ]}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[0.14, 0.04, 0.22]}
          />
          <meshStandardMaterial
            color={book.color}
          />
        </mesh>
      ))}
    </group>
  )
}

function Lamp() {
  return (
    <group position={[0.82, -0.53 + SURFACE_DROP, 0.2]}>
      <mesh>
        <cylinderGeometry
          args={[0.03, 0.03, 0.32, 12]}
        />
        <meshStandardMaterial
          color="#b28d5d"
        />
      </mesh>

      <mesh position={[0, 0.24, 0]}>
        <coneGeometry
          args={[0.18, 0.26, 20, 1, true]}
        />
        <meshStandardMaterial
          color="#efe2cb"
          side={2}
        />
      </mesh>

      <pointLight
        position={[0, 0.14, 0]}
        color="#ffd59d"
        intensity={0.65}
        distance={4}
      />
    </group>
  )
}
function WindowView() {
  const cityTexture = useTexture(cityTextureImage)

  return (
    <group position={[0, 0.55, 0]}>
      {/* outer frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.4, 2.2, 0.18]} />
        <meshStandardMaterial
          color="#8e6545"
          roughness={0.9}
        />
      </mesh>

      {/* glass — rendered unlit so the night skyline reads as its own light
          source (a backlit window) instead of depending on room lighting to
          reveal it. With meshStandardMaterial + high gloss + a tinted color
          multiply, the actual cityscape image was nearly invisible under
          the room's warm, dim lighting. */}
      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[3.05, 1.85]} />
        <meshBasicMaterial
          map={cityTexture}
          toneMapped={false}
        />
      </mesh>

      {/* faint glass tint/reflection layer on top, kept subtle so it adds
          atmosphere without hiding the view again */}
      <mesh position={[0, 0, 0.06]}>
        <planeGeometry args={[3.05, 1.85]} />
        <meshStandardMaterial
          color="#cfe4ff"
          transparent
          opacity={0.08}
          roughness={0.15}
          metalness={0.1}
        />
      </mesh>

      {/* window dividers */}
      <mesh position={[0, 0, 0.065]}>
        <boxGeometry args={[0.06, 1.85, 0.04]} />
        <meshStandardMaterial color="#9a7352" />
      </mesh>

      <mesh position={[0, 0, 0.065]}>
        <boxGeometry args={[3.05, 0.06, 0.04]} />
        <meshStandardMaterial color="#9a7352" />
      </mesh>

      {/* window sill */}
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[3.25, 0.12, 0.34]} />
        <meshStandardMaterial
          color="#a97a57"
          roughness={0.85}
        />
      </mesh>
    </group>
  )
}

export default function WindowWall() {
  const { dimensions } = roomConfig

  return (
    <group
      position={[dimensions.width / 2 - 0.01, 0, 0]}
      rotation={[0, -Math.PI / 2, 0]}
    >
      <WindowView />

      <DrawerCabinet />

      <Books />

      <Lamp />

      {/* ---------- Radio Mount ---------- */}

      <group
        name="RadioMount"
        position={[0.78, -0.56 + SURFACE_DROP, 0.34]}
      >
        <Radio />
      </group>

      {/* ---------- Cat Mount ---------- */}

      <group
        name="CatMount"
        position={[-0.92, -0.68 + SURFACE_DROP, 0.28]}
      >
        <Cat />
      </group>
      {/* Decorative vase */}
      <group position={[-0.15, -0.53 + SURFACE_DROP, 0.28]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.08, 0.22, 16]} />
          <meshStandardMaterial
            color="#d8c4b0"
            roughness={0.9}
          />
        </mesh>

        {[
          [-0.03, 0.16, 0],
          [0.02, 0.18, 0.01],
          [0.05, 0.14, -0.01],
        ].map((p, i) => (
          <mesh
            key={i}
            position={p}
          >
            <coneGeometry args={[0.04, 0.18, 8]} />
            <meshStandardMaterial
              color="#7ea97d"
              roughness={1}
            />
          </mesh>
        ))}
      </group>

      {/* Small framed photo */}
      <group position={[0.15, -0.48 + SURFACE_DROP, 0.3]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.18, 0.03]} />
          <meshStandardMaterial color="#8e6545" />
        </mesh>

        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.18, 0.12]} />
          <meshStandardMaterial
            color="#f5e7d4"
            roughness={1}
          />
        </mesh>
      </group>

      {/* Corner trim */}
      <mesh
        position={[-1.72, 0, -0.01]}
      >
        <boxGeometry args={[0.06, dimensions.height, 0.05]} />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      <mesh
        position={[1.72, 0, -0.01]}
      >
        <boxGeometry args={[0.06, dimensions.height, 0.05]} />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      <mesh
        position={[0, dimensions.height / 2 - 0.03, -0.01]}
      >
        <boxGeometry args={[3.5, 0.06, 0.05]} />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>

      <mesh
        position={[0, -dimensions.height / 2 + 0.03, -0.01]}
      >
        <boxGeometry args={[3.5, 0.06, 0.05]} />
        <meshStandardMaterial
          color="#d8b995"
        />
      </mesh>
    </group>
  )
}