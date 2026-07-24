import { useRef, useEffect, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import useExperienceStore from '../store/useExperienceStore'
import roomConfig from '../config/room.json'

/**
 * Owns all camera movement so no other component ever has to touch
 * camera.position directly. Two jobs:
 *   1. On door-open: glide from "standing outside" to "standing inside",
 *      as if Bunny is walking through the doorway herself.
 *   2. Afterwards: hand control to a gently-limited OrbitControls so she
 *      can look around the room herself, without spinning through walls
 *      or the floor.
 *
 * All positions are derived from room.json instead of hardcoded, so the
 * door position, floor height, and camera path can never drift out of
 * sync with each other again.
 */

const { dimensions } = roomConfig
const FLOOR_Y = -dimensions.height / 2
const EYE_HEIGHT = 1.55 // roughly natural standing eye-height above the floor
const CAMERA_Y = FLOOR_Y + EYE_HEIGHT

// Same DOOR_Z formula as Door.jsx — the door wall is at -depth/2
const DOOR_Z = -dimensions.depth / 2 + 0.1
const HALF_W = dimensions.width / 2
const HALF_D = dimensions.depth / 2

// Standing outside, facing the door. At 1.9 units back (the old value), a
// 2.6-tall door doesn't fit within a 50°-vertical-FOV camera — the visible
// height at that distance is only ~1.77m, so the door was cropped top and
// bottom ("zoomed in"). 3.6 units gives it comfortable room to breathe.
const OUTSIDE_POSITION = { x: 0, y: CAMERA_Y, z: DOOR_Z - 3.6 }
const OUTSIDE_LOOK_AT = { x: 0, y: CAMERA_Y - 0.05, z: DOOR_Z }

// Just stepped through the doorway (door swings inward, toward +z)
const THRESHOLD_POSITION = { x: 0, y: CAMERA_Y, z: DOOR_Z + 0.4 }
const THRESHOLD_LOOK_AT = { x: 0, y: CAMERA_Y - 0.1, z: 0 }

// A few natural steps further into the room, settled toward the table
const INSIDE_POSITION = { x: 0.15, y: CAMERA_Y, z: DOOR_Z + 2.1 }
const INSIDE_LOOK_AT = { x: 0.2, y: CAMERA_Y - 0.15, z: dimensions.depth / 2 - 1.5 }

export default function CameraRig() {
  const { camera } = useThree()
  const doorOpened = useExperienceStore((s) => s.doorOpened)
  const cameraInsideRoom = useExperienceStore((s) => s.cameraInsideRoom)
  const setCameraInsideRoom = useExperienceStore((s) => s.setCameraInsideRoom)

  const controlsRef = useRef()
  const lookTarget = useRef({ ...OUTSIDE_LOOK_AT })
  const [controlsReady, setControlsReady] = useState(false)
  const keysRef = useRef({})

  // Track WASD + arrow keys for walking. Listens on window so it works
  // no matter what has focus, and only cares about a small key set.
  useEffect(() => {
    const MOVE_KEYS = new Set([
      'w', 'a', 's', 'd',
      'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
    ])
    const handleDown = (e) => {
      const k = e.key.toLowerCase()
      if (MOVE_KEYS.has(k)) {
        keysRef.current[k] = true
        e.preventDefault()
      }
    }
    const handleUp = (e) => {
      const k = e.key.toLowerCase()
      if (MOVE_KEYS.has(k)) keysRef.current[k] = false
    }
    window.addEventListener('keydown', handleDown)
    window.addEventListener('keyup', handleUp)
    return () => {
      window.removeEventListener('keydown', handleDown)
      window.removeEventListener('keyup', handleUp)
    }
  }, [])

  // Initialize camera at the "standing outside the door" pose
  useEffect(() => {
    camera.position.set(OUTSIDE_POSITION.x, OUTSIDE_POSITION.y, OUTSIDE_POSITION.z)
    camera.lookAt(OUTSIDE_LOOK_AT.x, OUTSIDE_LOOK_AT.y, OUTSIDE_LOOK_AT.z)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!doorOpened) return

    const tl = gsap.timeline({
      onComplete: () => {
        setCameraInsideRoom(true)
        // slight held beat before handing off to OrbitControls, so the
        // arrival has room to breathe instead of snapping into "free-look"
        setTimeout(() => setControlsReady(true), 500)
      },
    })

    // Beat 1: ease toward the threshold as the door swings — unhurried, like a real step
    tl.to(camera.position, {
      x: THRESHOLD_POSITION.x,
      y: THRESHOLD_POSITION.y,
      z: THRESHOLD_POSITION.z,
      duration: 1.6,
      ease: 'power2.inOut',
    }, 0.3) // small delay so the door visibly starts opening first
      .to(lookTarget.current, {
        x: THRESHOLD_LOOK_AT.x,
        y: THRESHOLD_LOOK_AT.y,
        z: THRESHOLD_LOOK_AT.z,
        duration: 1.6,
        ease: 'power2.inOut',
      }, 0.3)
      // Beat 2: continue gliding into the room proper, slower — the "arriving" feeling
      .to(camera.position, {
        x: INSIDE_POSITION.x,
        y: INSIDE_POSITION.y,
        z: INSIDE_POSITION.z,
        duration: 2.2,
        ease: 'power1.out',
      })
      .to(lookTarget.current, {
        x: INSIDE_LOOK_AT.x,
        y: INSIDE_LOOK_AT.y,
        z: INSIDE_LOOK_AT.z,
        duration: 2.2,
        ease: 'power1.out',
      }, '<')

    return () => tl.kill()
  }, [doorOpened, camera, setCameraInsideRoom])

  // Manual lookAt drives the camera only during the scripted glide-in.
  // Once OrbitControls mounts, it owns camera.lookAt itself — running both
  // at once is what causes "weird" fighting/frozen-feeling camera angles.
  useFrame(() => {
    if (!controlsReady) {
      camera.lookAt(lookTarget.current.x, lookTarget.current.y, lookTarget.current.z)
    }
  })

  // Walking: move the OrbitControls TARGET, not the camera directly.
  // OrbitControls repositions the camera from (target + stored spherical
  // offset) every update(), so nudging the target and calling update()
  // moves the camera along with it while keeping whatever look direction
  // she's currently orbited to — this is what makes it feel like walking
  // rather than fighting the mouse-look.
  //
  // Separately: a hard clamp on camera.position itself runs every frame,
  // not just while a movement key is held. OrbitControls recalculates the
  // camera from the target plus its own stored zoom/orbit distance on
  // every internal update — so bounds-checking only the target (as before)
  // still let scrolling to max zoom, or orbiting near a wall, place the
  // actual eye position outside the room. This is what "walking through
  // walls" actually was.
  const WALL_MARGIN = 0.6
  useFrame((_, delta) => {
    if (!controlsReady || !controlsRef.current) return
    const controls = controlsRef.current
    const target = controls.target

    const k = keysRef.current
    const forwardIn = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0)
    const rightIn = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0)

    if (forwardIn || rightIn) {
      const forward = new THREE.Vector3()
      camera.getWorldDirection(forward)
      forward.y = 0
      forward.normalize()
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize()

      const move = new THREE.Vector3()
      move.addScaledVector(forward, forwardIn)
      move.addScaledVector(right, rightIn)
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(2.2 * delta)
        target.x += move.x
        target.z += move.z
        camera.position.x += move.x
        camera.position.z += move.z
      }
    }

    // Hard bounds clamp on the real camera position — the actual fix for
    // walking/zooming/orbiting through a wall.
    const clampedX = THREE.MathUtils.clamp(camera.position.x, -HALF_W + WALL_MARGIN, HALF_W - WALL_MARGIN)
    const clampedZ = THREE.MathUtils.clamp(camera.position.z, DOOR_Z + WALL_MARGIN, HALF_D - WALL_MARGIN)
    const dx = clampedX - camera.position.x
    const dz = clampedZ - camera.position.z
    if (dx !== 0 || dz !== 0) {
      camera.position.x = clampedX
      camera.position.z = clampedZ
      target.x += dx
      target.z += dz
    }

    controls.update()
  })

  // Set the OrbitControls target ONCE when it mounts, imperatively.
  // Passing `target={[...]}` as a prop looks harmless but recreates a new
  // array every render — drei re-applies that on every re-render (a
  // Zustand update anywhere, React re-rendering the tree, etc.), which
  // silently snapped the camera back to its starting spot a moment after
  // any WASD movement. This was the actual cause of "can't move."
  useEffect(() => {
    if (controlsReady && controlsRef.current) {
      controlsRef.current.target.set(INSIDE_LOOK_AT.x, INSIDE_LOOK_AT.y, INSIDE_LOOK_AT.z)
      controlsRef.current.update()
    }
  }, [controlsReady])

  if (!controlsReady) return null

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableZoom={true}
      minDistance={1.5}
      maxDistance={6.5}
      // Keep her looking roughly at room-height — not straight down through
      // the floor, not straight up through the ceiling.
      minPolarAngle={Math.PI / 3.2}
      maxPolarAngle={Math.PI / 1.7}
      // Free horizontal look — walking to different parts of the room
      // means she needs to be able to look toward whatever wall is
      // nearest, not just the direction she started facing.
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.5}
    />
  )
}
