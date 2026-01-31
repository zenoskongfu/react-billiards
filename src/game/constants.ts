import type { TableConfig, Pocket } from './types'

/** 球半径（像素） */
export const BALL_RADIUS = 12

/** 摩擦力系数（每帧速度衰减） */
export const FRICTION = 0.985

/** 最小速度阈值，低于则视为静止 */
export const VELOCITY_EPS = 0.08

/** 最大初速度（力度 1 时） */
export const MAX_STRIKE_SPEED = 18

/** 球桌内框（可打球区域） */
export const TABLE_INNER_WIDTH = 700
export const TABLE_INNER_HEIGHT = 350

/** 库边宽度 */
export const CUSHION_WIDTH = 25

/** 袋口半径 */
export const POCKET_RADIUS = 18

/** 球桌外框 */
export const TABLE_OUTER_WIDTH = TABLE_INNER_WIDTH + CUSHION_WIDTH * 2
export const TABLE_OUTER_HEIGHT = TABLE_INNER_HEIGHT + CUSHION_WIDTH * 2

/** 球桌内框左上角在 canvas 上的偏移（留出库边） */
export const TABLE_ORIGIN_X = CUSHION_WIDTH
export const TABLE_ORIGIN_Y = CUSHION_WIDTH

/** 袋口位置（相对内框左上角，即 canvas 上为 TABLE_ORIGIN_X + x） */
function createPockets(): Pocket[] {
  const r = POCKET_RADIUS
  const w = TABLE_INNER_WIDTH
  const h = TABLE_INNER_HEIGHT
  return [
    { x: 0, y: 0, radius: r },
    { x: w / 2, y: 0, radius: r },
    { x: w, y: 0, radius: r },
    { x: 0, y: h, radius: r },
    { x: w / 2, y: h, radius: r },
    { x: w, y: h, radius: r },
  ]
}

export const TABLE_CONFIG: TableConfig = {
  innerWidth: TABLE_INNER_WIDTH,
  innerHeight: TABLE_INNER_HEIGHT,
  cushionWidth: CUSHION_WIDTH,
  outerWidth: TABLE_OUTER_WIDTH,
  outerHeight: TABLE_OUTER_HEIGHT,
  pockets: createPockets(),
}

/** 母球初始位置（内框内） */
export const CUE_BALL_START = {
  x: TABLE_INNER_WIDTH * 0.25,
  y: TABLE_INNER_HEIGHT / 2,
}

/** 目标球颜色（简化：若干纯色） */
export const BALL_COLORS = [
  '#fff',      // 母球
  '#f90',      // 1
  '#09f',      // 2
  '#f00',      // 3
  '#800080',   // 4
  '#ff0',      // 5
  '#0a0',      // 6
  '#800',      // 7
  '#000',      // 8
  '#f90',      // 9
  '#09f',      // 10
  '#f00',      // 11
  '#800080',   // 12
  '#ff0',      // 13
  '#0a0',      // 14
  '#800',      // 15
]
