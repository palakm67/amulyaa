import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import CameraRig from './components/CameraRig'
import Door from './components/Door'
import KeepsakeTray from './components/KeepsakeTray'
import MovementHint from './components/MovementHint'
import AudioManager, { playSfx } from './audio/AudioManager'
import useExperienceStore from './store/useExperienceStore'
import roomConfig from './config/room.json'

import Room from './components/Room'

export default function App() {
  const doorOpened = useExperienceStore((s) => s.doorOpened)
  const [dustVisible] = useState(true)

  return (
    <>
      <Canvas
        shadows
        camera={{ fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#FFEAF4']} />
        <fog attach="fog" args={['#FFEAF4', 6, 18]} />
        <ambientLight intensity={0.6} color="#FFF1DD" />

        {/* Base lighting for the door itself, before the room exists.
            Once inside, Room.jsx owns lighting (including the breathing
            pulse) — rendering both at once was doubling the brightness
            and flattening everything out. */}
        {!doorOpened && (
          <>
            <ambientLight
              color={roomConfig.lighting.ambientColor}
              intensity={roomConfig.lighting.ambientIntensity}
            />
            <directionalLight
              color={roomConfig.lighting.keyLightColor}
              intensity={roomConfig.lighting.keyLightIntensity}
              position={[2, 4, 2]}
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
          </>
        )}

        <CameraRig />

        <Suspense fallback={null}>
          <Door onOpenSound={() => playSfx('doorOpen')} />
          {doorOpened && <Room />}
        </Suspense>
      </Canvas>

      <AudioManager />
      <KeepsakeTray />
      <MovementHint />
    </>
  )
}
