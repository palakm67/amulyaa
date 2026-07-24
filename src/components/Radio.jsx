import { useState, useEffect, useRef } from 'react'
import { Html } from '@react-three/drei'
import useExperienceStore from '../store/useExperienceStore'
import audioConfig from '../config/audio.json'

/**
 * Vintage radio. Mounts inside WindowWall's "RadioMount" group.
 * Purely dumb about audio playback — it only ever updates the store's
 * currentSongIndex. AudioManager.jsx (mounted once in App.jsx) is what
 * actually crossfades the audio when that index changes.
 */
export default function Radio() {
  const currentSongIndex = useExperienceStore((s) => s.currentSongIndex)
  const nextSong = useExperienceStore((s) => s.nextSong)
  const audioUnlocked = useExperienceStore((s) => s.audioUnlocked)

  const [labelVisible, setLabelVisible] = useState(false)
  const hideTimer = useRef()

  const song = audioConfig.songs[currentSongIndex]

  const showLabelBriefly = () => {
    setLabelVisible(true)
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setLabelVisible(false), 2600)
  }

  // Show the label once when audio first unlocks (radio "turns on")
  useEffect(() => {
    if (audioUnlocked) showLabelBriefly()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUnlocked])

  const handleClick = () => {
    nextSong(audioConfig.songs.length)
    showLabelBriefly()
  }

  return (
    <group onClick={handleClick} onPointerDown={handleClick}>
      {/* radio body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.22, 0.18]} />
        <meshStandardMaterial color="#6d5647" roughness={0.85} />
      </mesh>

      {/* speaker grille dots */}
      {[-0.1, -0.03, 0.04, 0.11].map((x, i) => (
        <mesh key={i} position={[x, 0, 0.091]}>
          <cylinderGeometry args={[0.012, 0.012, 0.005, 8]} />
          <meshStandardMaterial color="#2b201a" />
        </mesh>
      ))}

      {/* dial */}
      <mesh position={[0.15, 0, 0.091]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.01, 16]} />
        <meshStandardMaterial color="#e8c07a" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* antenna */}
      <mesh position={[0.18, 0.18, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.004, 0.004, 0.22, 6]} />
        <meshStandardMaterial color="#c9c9c9" metalness={0.7} />
      </mesh>

      {labelVisible && song && (
        <Html position={[0, 0.24, 0]} center transform occlude={false}>
          <div
            style={{
              fontFamily: 'var(--font-hand)',
              fontSize: '20px',
              color: '#fff3e0',
              opacity: 0.95,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              textShadow: '0 2px 6px rgba(0,0,0,0.4)',
              transition: 'opacity 0.4s ease',
            }}
          >
            ♪ {song.label}
          </div>
        </Html>
      )}
    </group>
  )
}
