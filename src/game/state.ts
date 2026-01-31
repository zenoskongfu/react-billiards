import type { Ball } from './types'
import {
  BALL_RADIUS,
  TABLE_ORIGIN_X,
  TABLE_ORIGIN_Y,
  TABLE_INNER_WIDTH,
  TABLE_INNER_HEIGHT,
  CUE_BALL_START,
  BALL_COLORS,
} from './constants'

/** 创建初始球组：1 个母球 + 若干目标球（三角形摆放） */
export function createInitialBalls(): Ball[] {
  const balls: Ball[] = []
  const r = BALL_RADIUS
  const ox = TABLE_ORIGIN_X
  const oy = TABLE_ORIGIN_Y

  // 母球
  balls.push({
    id: 'cue',
    x: ox + CUE_BALL_START.x,
    y: oy + CUE_BALL_START.y,
    vx: 0,
    vy: 0,
    radius: r,
    color: BALL_COLORS[0],
    isCueBall: true,
    pocketed: false,
  })

  // 目标球：三角形（5 颗，简化）
  const startX = ox + TABLE_INNER_WIDTH * 0.7
  const startY = oy + TABLE_INNER_HEIGHT / 2
  const rows = 3
  let idx = 0
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col <= row; col++) {
      if (idx >= 10) break // 最多 10 颗目标球
      const x = startX + col * (r * 2.2) - (row * (r * 2.2)) / 2
      const y = startY - row * (r * 2.05)
      balls.push({
        id: `ball-${idx + 1}`,
        x,
        y,
        vx: 0,
        vy: 0,
        radius: r,
        color: BALL_COLORS[(idx % 14) + 1],
        isCueBall: false,
        pocketed: false,
      })
      idx++
    }
  }

  return balls
}
