/** 球：位置、速度、半径、颜色、是否母球 */
export interface Ball {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  isCueBall: boolean
  /** 是否已进袋（从桌面移除） */
  pocketed: boolean
}

/** 二维向量 */
export interface Vec2 {
  x: number
  y: number
}

/** 袋口位置（圆心） */
export interface Pocket {
  x: number
  y: number
  radius: number
}

/** 球桌配置：内框（可打球区域）、外框、袋口 */
export interface TableConfig {
  /** 内框宽高（库边内侧） */
  innerWidth: number
  innerHeight: number
  /** 库边宽度 */
  cushionWidth: number
  /** 外框 = 内框 + 2*cushionWidth */
  outerWidth: number
  outerHeight: number
  /** 袋口列表 */
  pockets: Pocket[]
}

/** 游戏阶段 */
export type GamePhase = 'aim' | 'striking' | 'rolling' | 'settled'

/** 游戏状态 */
export interface GameState {
  balls: Ball[]
  phase: GamePhase
  score: number
  /** 当前瞄准角度（弧度），从 x 轴正方向逆时针 */
  aimAngle: number
  /** 当前力度 0~1 */
  power: number
}
