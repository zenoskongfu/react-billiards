import { useEffect } from 'react'
import { useSphere } from '@react-three/cannon'
import type { Triplet } from '@react-three/cannon'
import { BALL_RADIUS, BALL_MASS, POCKET_RADIUS, POCKET_POSITIONS, TABLE_SURFACE_Y } from '../../game/constants3d'
import { playCollision, playPocket, playCushion } from '../../audio/soundManager'

const POCKETED_Y = -5

interface BallProps {
  id: string
  position: Triplet
  color: string
  isCueBall: boolean
  pocketed: boolean
  onPocket?: (id: string) => void
  onStrikeReady?: (api: CueBallApi) => void
}

interface CueBallApi {
  applyImpulse: (impulse: Triplet, worldPoint: Triplet) => void
  position: { set: (x: number, y: number, z: number) => void; subscribe: (fn: (p: Triplet) => void) => () => void }
  velocity: { set: (x: number, y: number, z: number) => void; subscribe: (fn: (v: Triplet) => void) => () => void }
}

export function Ball({ id, position, color, isCueBall, pocketed, onPocket, onStrikeReady }: BallProps) {
  const [ref, api] = useSphere(() => ({
    mass: BALL_MASS,
    args: [BALL_RADIUS],
    position: pocketed ? [0, POCKETED_Y, 0] : position,
    material: { friction: 0.5, restitution: 0.85 },
    linearDamping: 0.48,
    angularDamping: 0.4,
    onCollideBegin: (e: { body: { userData?: { isTable?: boolean } }; target: { userData?: { isTable?: boolean } } }) => {
      if (e.body?.userData?.isTable || e.target?.userData?.isTable) playCushion()
      else playCollision()
    },
  }))

  useEffect(() => {
    if (!isCueBall || !onStrikeReady) return
    onStrikeReady(api)
  }, [isCueBall, onStrikeReady, api])

  useEffect(() => {
    if (!onPocket || pocketed) return
    const unsub = api.position.subscribe((pos) => {
      const [x, y, z] = pos
      for (const p of POCKET_POSITIONS) {
        const dx = x - p.x
        const dz = z - p.z
        if (dx * dx + dz * dz < POCKET_RADIUS * POCKET_RADIUS && y < TABLE_SURFACE_Y + 0.05) {
          playPocket()
          onPocket(id)
          api.position.set(0, POCKETED_Y, 0)
          api.velocity.set(0, 0, 0)
          break
        }
      }
    })
    return unsub
  }, [id, onPocket, pocketed, api])

  useEffect(() => {
    if (pocketed) {
      api.position.set(0, POCKETED_Y, 0)
      api.velocity.set(0, 0, 0)
    }
  }, [pocketed, api])

  if (pocketed) {
    return (
      <mesh ref={ref as React.Ref<import('three').Mesh>} visible={false}>
        <sphereGeometry args={[BALL_RADIUS, 32, 32]} />
        <meshStandardMaterial color={color} />
      </mesh>
    )
  }

  return (
    <mesh ref={ref as React.Ref<import('three').Mesh>} castShadow receiveShadow>
      <sphereGeometry args={[BALL_RADIUS, 32, 32]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
    </mesh>
  )
}
