import { useRef, useState, useEffect, useMemo, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import useExperienceStore from '../store/useExperienceStore'
import roomConfig from '../config/room.json'
import doorTextureImage from '../assets/textures/door.jpg'

/**
 * The very first (and only, at first) thing Bunny sees.
 * Door is a simple hinged group so the open animation reads as a real
 * swing rather than a fade/scale trick.
 */
// The door must sit on the same wall Room.jsx builds as the "door wall"
// (z = -depth/2), not on a hardcoded value — otherwise the two drift out
// of sync any time the room is resized, which is exactly what happened.
const DOOR_Z = -roomConfig.dimensions.depth / 2 + 0.35

// Floor sits at -height/2 (see Floor.jsx / CameraRig.jsx) — the door's
// vertical position must be measured from there too, not from world
// origin, or it ends up floating near the ceiling, out of camera view.
const FLOOR_Y = -roomConfig.dimensions.height / 2
const DOOR_Y = FLOOR_Y + 1.4 // door center roughly chest/head height above the floor

// A small hand-drawn-feeling heart, built as a real vector shape (not an
// image) so it costs nothing to load and stays crisp at any size. Sits near
// the top of the door like a little cut-out window, backlit with a warm glow.
function heartShape(scale = 1) {
  const shape = new THREE.Shape()
  const s = scale
  shape.moveTo(0, 0.28 * s)
  shape.bezierCurveTo(0, 0.42 * s, -0.14 * s, 0.5 * s, -0.26 * s, 0.5 * s)
  shape.bezierCurveTo(-0.42 * s, 0.5 * s, -0.5 * s, 0.34 * s, -0.5 * s, 0.18 * s)
  shape.bezierCurveTo(-0.5 * s, -0.04 * s, -0.3 * s, -0.24 * s, 0, -0.5 * s)
  shape.bezierCurveTo(0.3 * s, -0.24 * s, 0.5 * s, -0.04 * s, 0.5 * s, 0.18 * s)
  shape.bezierCurveTo(0.5 * s, 0.34 * s, 0.42 * s, 0.5 * s, 0.26 * s, 0.5 * s)
  shape.bezierCurveTo(0.14 * s, 0.5 * s, 0, 0.42 * s, 0, 0.28 * s)
  return shape
}

function DoorHeartWindow({ x, y, z }) {
  const geometry = useMemo(() => new THREE.ShapeGeometry(heartShape(0.16)), [])
  return (
    <group position={[x, y, z]}>
      <mesh geometry={geometry} rotation={[0, 0, Math.PI]}>
        <meshStandardMaterial
          color="#ffd9a0"
          emissive="#ffb877"
          emissiveIntensity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight color="#ffcf9a" intensity={0.35} distance={0.8} />
    </group>
  )
}

// Optional: drop an image path into room.json -> door.imageTexture and it
// replaces the plain panel color with that photo/illustration. Kept as its
// own component + Suspense boundary so a missing/broken path only fails
// this one panel instead of the whole door.

export default function Door({ onOpenSound }) {
  const doorOpened = useExperienceStore((s) => s.doorOpened)
  const openDoor = useExperienceStore((s) => s.openDoor)
  const unlockAudio = useExperienceStore((s) => s.unlockAudio)

  const hingeRef = useRef()
  const handleGlowRef = useRef()
  const [ready, setReady] = useState(false) // the ~1-2s "settling" beat before it's clickable
  const [hovered, setHovered] = useState(false)
  const doorTexture = useTexture(doorTextureImage)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1400)
    return () => clearTimeout(t)
  }, [])

  const handleClick = () => {
    console.log("Door clicked");
    if (doorOpened || !ready) return
    unlockAudio() // first user gesture — safe to start audio context from here on
    onOpenSound?.()
    openDoor()
    gsap.to(hingeRef.current.rotation, {
      y: -Math.PI * 0.72,
      duration: 1.8,
      ease: 'power2.inOut',
    })
  }

  // Soft pulsing glow on the handle to invite the click, without a UI tooltip
  useFrame(({ clock }) => {
    if (!handleGlowRef.current || doorOpened) return
    const pulse = 0.5 + Math.sin(clock.getElapsedTime() * 1.8) * 0.5
    handleGlowRef.current.intensity = ready ? 0.4 + pulse * 0.5 : 0.05
  })

  return (
    <group>
      {/* Dedicated "porch light" for the door itself. The scene's key
          directional light points toward the origin from [2,4,2], so it
          only lights faces angled toward positive-x/y/z — the door's
          front face (pointing further into -z, toward the camera's
          starting spot) never catches it and was rendering as a flat
          black silhouette. This light exists purely so the door always
          reads as lit, independent of whatever the room's key light is
          doing before/after it opens. */}
      <pointLight
        position={[0, DOOR_Y + 0.8, DOOR_Z - 1.5]}
        color="#FFE4B8"
        intensity={2.8}
        distance={6}
        decay={2}
      />

      {/* Door frame (static) */}
      <mesh position={[0, DOOR_Y, DOOR_Z]} receiveShadow>
        <boxGeometry args={[1.3, 2.6, 0.15]} />
        <meshStandardMaterial
            color="#5a3d2b"
            roughness={0.8}
        />
      </mesh>

      {/* Hinged door leaf */}
      <group ref={hingeRef} position={[-0.55, DOOR_Y, DOOR_Z]}>
        <mesh
          position={[0.55, 0, 0.02]}
          rotation={[0, Math.PI, 0]}
          castShadow
          onClick={handleClick}
          onPointerOver={() => ready && !doorOpened && setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[1.1, 2.4, 0.08]} />
          <meshStandardMaterial
              map={doorTexture}
              roughness={0.7}
          />
        </mesh>

        {/* Recessed panel molding — a little visual richness beyond a flat
            plank, without needing any external asset */}
        <mesh position={[0.55, -0.35, 0.052]}>
          <boxGeometry args={[0.82, 1.15, 0.015]} />
          <meshStandardMaterial color="#6f4a30" roughness={0.75} />
        </mesh>
        <mesh position={[0.55, -0.35, 0.061]}>
          <boxGeometry args={[0.7, 1.0, 0.01]} />
          <meshStandardMaterial color="#93613d" roughness={0.6} />
        </mesh>

        {/* Vector heart window near the top — Bunny's little "cut-out" */}
        <DoorHeartWindow x={0.55} y={0.65} z={0.06} />

        {/* Clickable handle + its glow */}
        <mesh
          position={[1.0, 0, 0.08]}
          scale={hovered ? 1.15 : 1}
        >
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial
            color="#e8c07a"
            emissive="#e8c07a"
            emissiveIntensity={hovered ? 0.9 : 0.4}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
        <pointLight
          ref={handleGlowRef}
          position={[1.0, 0, 0.15]}
          color="#ffdca0"
          intensity={0.4}
          distance={1.2}
        />
      </group>

      {/* Handwritten note near the frame — content editable via room.json.
          Switched away from <Html transform> entirely: that mode renders
          the DOM element as a real oriented 3D plane, and it kept coming
          out mirrored no matter which rotation value was used (the "back
          of the plane" logic was fighting us both ways). Billboard mode
          (no `transform` prop) always faces the camera directly — there's
          no orientation left to get backwards. */}
      {!doorOpened && (
        <Html
          position={[0.9, DOOR_Y + 0.5, DOOR_Z - 0.05]}
          center
          occlude
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              fontFamily: 'var(--font-hand)',
              fontSize: '28px',
              color: '#fff3e0',
              opacity: ready ? 0.9 : 0,
              transition: 'opacity 1s ease',
              transform: 'rotate(-4deg)',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              textShadow: '0 2px 6px rgba(0,0,0,0.4)',
            }}
          >
            {roomConfig.doorNote.text}
          </div>
        </Html>
      )}
    </group>
  )
}
