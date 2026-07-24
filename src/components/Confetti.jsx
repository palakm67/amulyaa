import { useRef, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useExperienceStore from '../store/useExperienceStore'
import { playSfx } from '../audio/AudioManager'
import roomConfig from '../config/room.json'

const COUNT = 260
const COLORS = roomConfig.ceiling.balloonColors

const dummy = new THREE.Object3D()

export default function Confetti({ origin = [0, 1.4, 0] }) {
  const confettiActive = useExperienceStore((s) => s.confettiActive)
  const settleConfetti = useExperienceStore((s) => s.settleConfetti)

  const meshRef = useRef()
  const particles = useRef([]) // { pos, vel, rot, rotVel, alive }
  const elapsed = useRef(0)
  const finishedRef = useRef(false)

  const colorArray = useMemo(() => {
    const arr = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      const c = new THREE.Color(COLORS[i % COLORS.length])
      arr[i * 3] = c.r
      arr[i * 3 + 1] = c.g
      arr[i * 3 + 2] = c.b
    }
    return arr
  }, [])

  useEffect(() => {
    if (!confettiActive) return
    playSfx('confettiPop')
    elapsed.current = 0
    finishedRef.current = false

    particles.current = new Array(COUNT).fill(0).map(() => {
      // Dense initial burst: outward + upward with randomized spread
      const angle = Math.random() * Math.PI * 2
      const speed = 1.5 + Math.random() * 2.5
      return {
        pos: new THREE.Vector3(...origin),
        vel: new THREE.Vector3(
          Math.cos(angle) * speed * (0.3 + Math.random() * 0.7),
          2 + Math.random() * 2.5,
          Math.sin(angle) * speed * (0.3 + Math.random() * 0.7)
        ),
        rot: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        rotVel: (Math.random() - 0.5) * 6,
        alive: true,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confettiActive])

  useFrame((_, delta) => {
    if (!confettiActive || !meshRef.current) return
    elapsed.current += delta
    const dt = Math.min(delta, 0.05)

    let aliveCount = 0
    particles.current.forEach((p, i) => {
      if (!p.alive) {
        dummy.position.set(0, -100, 0)
        dummy.updateMatrix()
        meshRef.current.setMatrixAt(i, dummy.matrix)
        return
      }
      aliveCount++

      // gravity + gentle air drag; after the initial burst (t>0.6s) thin
      // things out into a slow drift rather than hard-stopping everyone
      const isDriftPhase = elapsed.current > 0.6
      p.vel.y -= (isDriftPhase ? 1.2 : 4.5) * dt
      p.vel.multiplyScalar(isDriftPhase ? 0.985 : 0.995)
      p.pos.addScaledVector(p.vel, dt)
      p.rot.x += p.rotVel * dt
      p.rot.z += p.rotVel * 0.7 * dt

      if (p.pos.y < -0.5 || elapsed.current > 4.5) {
        p.alive = false
      }

      dummy.position.copy(p.pos)
      dummy.rotation.copy(p.rot)
      dummy.scale.setScalar(0.05)
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    })
    meshRef.current.instanceMatrix.needsUpdate = true

    if (aliveCount === 0 && !finishedRef.current && elapsed.current > 1) {
      finishedRef.current = true
      settleConfetti()
    }
  })

  if (!confettiActive) return null

  return (
    <instancedMesh ref={meshRef} args={[null, null, COUNT]} frustumCulled={false}>
      <planeGeometry args={[1, 1]}>
        <instancedBufferAttribute attach="attributes-color" args={[colorArray, 3]} />
      </planeGeometry>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.6} />
    </instancedMesh>
  )
}
