import { create } from 'zustand'

/**
 * Single source of truth for the experience's "story state".
 * Any component can read/react to these instead of passing props
 * down through the whole tree. Keep this small and story-shaped —
 * it should read like a table of contents for the experience.
 */
const useExperienceStore = create((set, get) => ({
  // --- Entrance ---
  doorOpened: false,
  cameraInsideRoom: false, // true once the glide-through-doorway animation completes
  openDoor: () => set({ doorOpened: true }),
  setCameraInsideRoom: (value) => set({ cameraInsideRoom: value }),

  // --- Audio ---
  audioUnlocked: false, // browsers block autoplay pre-gesture; door click unlocks this
  currentSongIndex: 0,
  isMuted: false,
  unlockAudio: () => set({ audioUnlocked: true }),
  nextSong: (songCount) =>
    set((state) => ({
      currentSongIndex: (state.currentSongIndex + 1) % songCount,
    })),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  // --- Cat ---
  catPetCount: 0,
  petCat: () => set((state) => ({ catPetCount: state.catPetCount + 1 })),

  // --- Cake / celebration sequence ---
  cakeClicked: false,
  candlesLit: true,
  confettiActive: false,
  sliceRisen: false,
  sliceCollected: false,
  triggerCake: () =>
    set({ cakeClicked: true, candlesLit: false, confettiActive: true }),
  raiseSlice: () => set({ sliceRisen: true }),
  collectSlice: () => set({ sliceCollected: true, sliceRisen: false }),
  settleConfetti: () => set({ confettiActive: false }),

  // --- Friends ---
  hoveredFriendId: null,
  setHoveredFriend: (id) => set({ hoveredFriendId: id }),
}))

export default useExperienceStore
