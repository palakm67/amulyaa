import Friend from './Friend'
import friendsData from '../config/friends.json'

/**
 * Reads friends.json and auto-arranges any number of friends in a gentle
 * arc. Mounts inside Table's "FriendGroupMount" group, so position [0,0,0]
 * here is already roughly "behind the table, room-center-ish".
 */
export default function FriendGroup() {
  const friends = friendsData.friends || []
  const count = friends.length
  if (count === 0) return null

  // Spread evenly across a ~150 degree arc, single friend goes dead center
  const arcDegrees = 150
  const radius = Math.min(2.6, 1.1 + count * 0.18)

  return (
    <group>
      {friends.map((friend, i) => {
        const t = count === 1 ? 0.5 : i / (count - 1)
        const angleDeg = -arcDegrees / 2 + t * arcDegrees
        const angle = (angleDeg * Math.PI) / 180
        const x = Math.sin(angle) * radius
        const z = Math.cos(angle) * radius * 0.35 // slight depth curve, not a full circle

        return (
          <group
            key={friend.id}
            position={[x, 0, z]}
            rotation={[0, 0, 0]}
          >
            <Friend friend={friend} index={i} />
          </group>
        )
      })}
    </group>
  )
}
