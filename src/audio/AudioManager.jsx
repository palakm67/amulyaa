import { useEffect, useRef } from 'react'
import { Howl } from 'howler'
import useExperienceStore from '../store/useExperienceStore'
import audioConfig from '../config/audio.json'

// Eagerly import every audio file so Vite bundles them with hashed URLs
// that actually exist in production (a plain '/src/assets/...' string only
// resolves during `vite dev`; it 404s once deployed).
const audioModules = import.meta.glob('../assets/audio/**/*', {
  eager: true,
  query: '?url',
  import: 'default',
})
const audioUrls = Object.fromEntries(
  Object.entries(audioModules).map(([path, url]) => [
    path.replace('../assets/audio/', ''),
    url,
  ])
)

/**
 * Headless component — renders nothing, just owns Howler instances and
 * reacts to store state. Mount this once near the top of App.jsx.
 *
 * Usage from other components: they don't call Howler directly. Instead
 * they read/write useExperienceStore (e.g. call nextSong(), or import
 * playSfx from here) so all audio stays centrally mixed and never
 * overlaps chaotically.
 */

const sfxCache = {}
function playSfx(key, { volume } = {}) {
  const path = audioConfig.sfx[key]
  if (!path) return
  if (!sfxCache[key]) {
    sfxCache[key] = new Howl({
      src: [audioUrls[path]],
      volume: volume ?? audioConfig.volumes.sfx,
    })
  }
  sfxCache[key].play()
}

export { playSfx }

export default function AudioManager() {
  const audioUnlocked = useExperienceStore((s) => s.audioUnlocked)
  const cameraInsideRoom = useExperienceStore((s) => s.cameraInsideRoom)
  const currentSongIndex = useExperienceStore((s) => s.currentSongIndex)
  const isMuted = useExperienceStore((s) => s.isMuted)

  const musicRef = useRef(null)
  const ambienceRef = useRef(null)
  const prevMusicRef = useRef(null)

  // Room ambience fades in once the camera settles inside — after a
  // deliberate ~0.5s beat of silence so the reveal has room to breathe
  useEffect(() => {
    if (!audioUnlocked || !cameraInsideRoom) return
    const t = setTimeout(() => {
      const ambience = new Howl({
        src: [audioUrls[audioConfig.sfx.roomAmbience]],
        loop: true,
        volume: 0,
      })
      ambience.play()
      ambience.fade(0, audioConfig.volumes.ambience, 1500)
      ambienceRef.current = ambience
    }, 500)
    return () => clearTimeout(t)
  }, [audioUnlocked, cameraInsideRoom])

  // Crossfade whenever the current song changes (radio click / shuffle)
  useEffect(() => {
    if (!audioUnlocked) return
    const song = audioConfig.songs[currentSongIndex]
    if (!song) return

    const fadeMs = audioConfig.crossfadeDurationMs
    const incoming = new Howl({
      src: [audioUrls[song.file]],
      loop: true,
      volume: 0,
    })
    incoming.play()
    incoming.fade(0, isMuted ? 0 : audioConfig.volumes.music, fadeMs)

    if (musicRef.current) {
      prevMusicRef.current = musicRef.current
      prevMusicRef.current.fade(prevMusicRef.current.volume(), 0, fadeMs)
      setTimeout(() => prevMusicRef.current?.stop(), fadeMs + 50)
    }
    musicRef.current = incoming

    return () => {
      // do not stop on cleanup — only the crossfade-out above should stop old tracks
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSongIndex, audioUnlocked])

  useEffect(() => {
    musicRef.current?.volume(isMuted ? 0 : audioConfig.volumes.music)
    ambienceRef.current?.volume(isMuted ? 0 : audioConfig.volumes.ambience)
  }, [isMuted])

  return null
}
