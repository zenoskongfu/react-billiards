import type { Triplet } from '@react-three/cannon'
import {
  BALL_RADIUS,
  TABLE_SURFACE_Y,
  TABLE_LENGTH,
  CUE_BALL_START,
  BALL_COLORS,
} from './constants3d'

export interface BallState3D {
  id: string
  position: Triplet
  color: string
  isCueBall: boolean
  pocketed: boolean
}

const Y = TABLE_SURFACE_Y + BALL_RADIUS

export function createInitialBalls3D(): BallState3D[] {
  const balls: BallState3D[] = []
  const r = BALL_RADIUS * 2.1

  balls.push({
    id: 'cue',
    position: [CUE_BALL_START.x, Y, CUE_BALL_START.z],
    color: BALL_COLORS[0],
    isCueBall: true,
    pocketed: false,
  })

  const startX = TABLE_LENGTH * 0.35
  const startZ = 0
  const rows = 3
  let idx = 0
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col <= row; col++) {
      if (idx >= 10) break
      const x = startX + col * r - (row * r) / 2
      const z = startZ - row * r * 0.95
      balls.push({
        id: `ball-${idx + 1}`,
        position: [x, Y, z],
        color: BALL_COLORS[(idx % 14) + 1],
        isCueBall: false,
        pocketed: false,
      })
      idx++
    }
  }
  return balls
}
