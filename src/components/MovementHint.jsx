import { useEffect, useState } from 'react'
import useExperienceStore from '../store/useExperienceStore'

/**
 * Plain HTML overlay (not in the 3D scene) that briefly explains the
 * controls once Bunny is inside the room, then fades itself out.
 * Mount once near the top of App.jsx, alongside KeepsakeTray.
 */
export default function MovementHint() {
  const cameraInsideRoom = useExperienceStore((s) => s.cameraInsideRoom)
  const [visible, setVisible] = useState(false)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    if (!cameraInsideRoom) return
    const showTimer = setTimeout(() => setVisible(true), 900)
    const fadeTimer = setTimeout(() => setFading(true), 5500)
    const hideTimer = setTimeout(() => setVisible(false), 6300)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(fadeTimer)
      clearTimeout(hideTimer)
    }
  }, [cameraInsideRoom])

  if (!visible) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '8px 18px',
        borderRadius: '999px',
        background: 'rgba(58, 42, 47, 0.55)',
        backdropFilter: 'blur(6px)',
        color: '#fff8f0',
        fontFamily: 'var(--font-body)',
        fontSize: '13px',
        letterSpacing: '0.02em',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.8s ease',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      WASD / arrow keys to walk · drag to look around
    </div>
  )
}
