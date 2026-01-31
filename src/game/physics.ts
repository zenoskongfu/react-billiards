import type { Ball, Vec2 } from './types'
import {
  FRICTION,
  VELOCITY_EPS,
  TABLE_ORIGIN_X,
  TABLE_ORIGIN_Y,
  TABLE_INNER_WIDTH,
  TABLE_INNER_HEIGHT,
  POCKET_RADIUS,
} from './constants'

/** 向量长度 */
export function vecLen(v: Vec2): number {
  return Math.hypot(v.x, v.y)
}

/** 单位向量 */
export function vecNorm(v: Vec2): Vec2 {
  const len = vecLen(v)
  if (len < 1e-10) return { x: 0, y: 0 }
  return { x: v.x / len, y: v.y / len }
}

/** 两球心距离 */
export function ballDistance(a: Ball, b: Ball): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/** 两球是否重叠（碰撞） */
export function ballsOverlap(a: Ball, b: Ball): boolean {
  return ballDistance(a, b) < (a.radius + b.radius)
}

/** 弹性碰撞：更新两球速度（无旋转，质量相同） */
export function resolveBallBall(a: Ball, b: Ball): void {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  if (dist < 1e-10) return
  const nx = dx / dist
  const ny = dy / dist
  const vrel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
  if (vrel >= 0) return // 已分离
  a.vx -= vrel * nx
  a.vy -= vrel * ny
  b.vx += vrel * nx
  b.vy += vrel * ny
}

/** 库边反射 */
export function resolveBallCushion(ball: Ball): void {
  const x = ball.x - TABLE_ORIGIN_X
  const y = ball.y - TABLE_ORIGIN_Y
  const r = ball.radius
  if (x < r) {
    ball.vx = Math.abs(ball.vx) * 0.85
    ball.x = TABLE_ORIGIN_X + r
  }
  if (x > TABLE_INNER_WIDTH + TABLE_ORIGIN_X - r) {
    ball.vx = -Math.abs(ball.vx) * 0.85
    ball.x = TABLE_ORIGIN_X + TABLE_INNER_WIDTH - r
  }
  if (y < r) {
    ball.vy = Math.abs(ball.vy) * 0.85
    ball.y = TABLE_ORIGIN_Y + r
  }
  if (y > TABLE_INNER_HEIGHT + TABLE_ORIGIN_Y - r) {
    ball.vy = -Math.abs(ball.vy) * 0.85
    ball.y = TABLE_ORIGIN_Y + TABLE_INNER_HEIGHT - r
  }
}

/** 应用摩擦力，返回是否已静止 */
export function applyFriction(ball: Ball): boolean {
  ball.vx *= FRICTION
  ball.vy *= FRICTION
  const v = Math.hypot(ball.vx, ball.vy)
  if (v < VELOCITY_EPS) {
    ball.vx = 0
    ball.vy = 0
    return true
  }
  return false
}

/** 检测球是否进袋：球心落入任一袋口 */
export function isInPocket(ball: Ball): boolean {
  const bx = ball.x
  const by = ball.y
  const pocketCenters: { x: number; y: number }[] = [
    { x: TABLE_ORIGIN_X, y: TABLE_ORIGIN_Y },
    { x: TABLE_ORIGIN_X + TABLE_INNER_WIDTH / 2, y: TABLE_ORIGIN_Y },
    { x: TABLE_ORIGIN_X + TABLE_INNER_WIDTH, y: TABLE_ORIGIN_Y },
    { x: TABLE_ORIGIN_X, y: TABLE_ORIGIN_Y + TABLE_INNER_HEIGHT },
    { x: TABLE_ORIGIN_X + TABLE_INNER_WIDTH / 2, y: TABLE_ORIGIN_Y + TABLE_INNER_HEIGHT },
    { x: TABLE_ORIGIN_X + TABLE_INNER_WIDTH, y: TABLE_ORIGIN_Y + TABLE_INNER_HEIGHT },
  ]
  for (const p of pocketCenters) {
    if (Math.hypot(bx - p.x, by - p.y) <= POCKET_RADIUS) return true
  }
  return false
}

/** 分离重叠的两球（沿法线推开） */
export function separateBalls(a: Ball, b: Ball): void {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  const overlap = a.radius + b.radius - dist
  if (overlap <= 0 || dist < 1e-10) return
  const nx = dx / dist
  const ny = dy / dist
  a.x -= (overlap / 2) * nx
  a.y -= (overlap / 2) * ny
  b.x += (overlap / 2) * nx
  b.y += (overlap / 2) * ny
}
