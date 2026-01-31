/**
 * 3D 台球游戏常量（SI 单位：米、千克、秒）
 * 参考标准斯诺克/美式球桌比例
 */

/** 球半径（米），约 57mm 直径的一半 */
export const BALL_RADIUS = 0.0285

/** 球质量（千克） */
export const BALL_MASS = 0.17

/** 球桌内框（可打球区域）宽 x 长（米） */
export const TABLE_WIDTH = 2.84
export const TABLE_LENGTH = 1.42

/** 库边高度（米） */
export const CUSHION_HEIGHT = 0.04

/** 库边厚度（米） */
export const CUSHION_WIDTH = 0.05

/** 袋口半径（米） */
export const POCKET_RADIUS = 0.04

/** 球桌表面 Y 坐标（水平面） */
export const TABLE_SURFACE_Y = 0

/** 母球初始位置（内框内，米） */
export const CUE_BALL_START = {
  x: -TABLE_LENGTH * 0.35,
  z: 0,
}

/** 最大蓄力时间（秒），超过按 1 计 */
export const MAX_CHARGE_TIME = 1.5

/** 最小蓄力时间（秒），低于不击球 */
export const MIN_CHARGE_TIME = 0.1

/** 击球最大冲量（N·s），蓄满时；降低以防白球飞出球桌与穿墙 */
export const MAX_IMPULSE = 1.05

/** 球杆长度（米） */
export const CUE_LENGTH = 1.2

/** 球杆后端到母球的距离（米） */
export const CUE_OFFSET = 0.15

/** 袋口中心位置（相对桌面中心，x,z 米） */
export const POCKET_POSITIONS: { x: number; z: number }[] = [
  { x: -TABLE_LENGTH / 2, z: -TABLE_WIDTH / 2 },
  { x: -TABLE_LENGTH / 2, z: 0 },
  { x: -TABLE_LENGTH / 2, z: TABLE_WIDTH / 2 },
  { x: TABLE_LENGTH / 2, z: -TABLE_WIDTH / 2 },
  { x: TABLE_LENGTH / 2, z: 0 },
  { x: TABLE_LENGTH / 2, z: TABLE_WIDTH / 2 },
]

/** 目标球颜色（Three.js 可用的颜色或 hex） */
export const BALL_COLORS = [
  '#ffffff', // 母球
  '#ff6600', '#0066ff', '#cc0000', '#660099', '#ffff00',
  '#00aa00', '#663300', '#000000', '#ff6600', '#0066ff',
  '#cc0000', '#660099', '#ffff00', '#00aa00', '#663300',
]
