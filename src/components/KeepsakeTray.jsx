import useExperienceStore from '../store/useExperienceStore'

/**
 * Small, unobtrusive UI element (plain HTML overlay, not in the 3D scene)
 * that appears once the cake slice is collected. Sits quietly in a corner
 * as a permanent memory rather than a HUD/game-score element.
 */
export default function KeepsakeTray() {
  const sliceCollected = useExperienceStore((s) => s.sliceCollected)

  if (!sliceCollected) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        borderRadius: '999px',
        background: 'rgba(58, 42, 47, 0.55)',
        backdropFilter: 'blur(6px)',
        color: '#fff8f0',
        fontFamily: 'var(--font-hand)',
        fontSize: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.25)',
        animation: 'keepsake-in 0.6s ease',
        zIndex: 10,
        pointerEvents: 'none',
      }}
    >
      <span role="img" aria-label="cake slice">🍰</span>
      <span>Collected with love ❤️</span>
      <style>{`
        @keyframes keepsake-in {
          from { opacity: 0; transform: translateY(10px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  )
}
