import { useRef } from 'react'
import { CUE_LENGTH, CUE_OFFSET, BALL_RADIUS } from '../../game/constants3d'

/** 前肢细端（皮头侧）半径 */
const TIP_RADIUS = 0.008
/** 后把粗端半径 */
const BUTT_RADIUS = 0.02
/** 皮头长度 */
const TIP_LENGTH = 0.04
/** 尾环宽度 */
const BUTT_RING_WIDTH = 0.03

interface CueStickProps {
  ballPosition: [number, number, number]
  aimDirection: [number, number, number]
  charging?: boolean
  chargeProgress?: number
  strikeProgress?: number
  visible?: boolean
}

export function CueStick({
  ballPosition,
  aimDirection,
  charging = false,
  chargeProgress = 0,
  strikeProgress = 0,
  visible = true,
}: CueStickProps) {
  const meshRef = useRef<import('three').Mesh>(null)

  const [bx, by, bz] = ballPosition
  const [dx, , dz] = aimDirection
  const len = Math.hypot(dx, dz) || 1
  const ux = -dx / len
  const uz = -dz / len
  const pullBack = charging ? chargeProgress * 0.3 : 0
  const strikeOffset = strikeProgress * (BALL_RADIUS + CUE_OFFSET + 0.1)
  const baseOffset = CUE_OFFSET + CUE_LENGTH / 2 + pullBack - strikeOffset
  const cx = bx + ux * baseOffset
  const cy = by
  const cz = bz + uz * baseOffset
  const angleY = Math.atan2(-dx, -dz)

  if (!visible) return null

  const shaftLength = CUE_LENGTH - TIP_LENGTH - BUTT_RING_WIDTH
  const shaftCenterX = (TIP_LENGTH - BUTT_RING_WIDTH) / 2
  const tipCenterX = -CUE_LENGTH / 2 + TIP_LENGTH / 2
  const buttCenterX = CUE_LENGTH / 2 - BUTT_RING_WIDTH / 2

  return (
    <group position={[cx, cy, cz]} rotation={[0, angleY, 0]}>
      {/* 前肢：锥形，细端朝球（+X 为球方向） */}
      <mesh ref={meshRef} castShadow rotation={[-Math.PI / 2, 0, 0]} position={[shaftCenterX, 0, 0]}>
        <cylinderGeometry args={[TIP_RADIUS, BUTT_RADIUS * 0.85, shaftLength, 24]} />
        <meshStandardMaterial color="#c4a574" roughness={0.65} metalness={0.08} />
      </mesh>
      {/* 皮头：浅色短圆柱 */}
      <mesh castShadow rotation={[-Math.PI / 2, 0, 0]} position={[tipCenterX, 0, 0]}>
        <cylinderGeometry args={[TIP_RADIUS, TIP_RADIUS * 1.05, TIP_LENGTH, 24]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.6} metalness={0.05} />
      </mesh>
      {/* 后把尾环 */}
      <mesh castShadow rotation={[-Math.PI / 2, 0, 0]} position={[buttCenterX, 0, 0]}>
        <cylinderGeometry args={[BUTT_RADIUS, BUTT_RADIUS, BUTT_RING_WIDTH, 24]} />
        <meshStandardMaterial color="#5c4033" roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  )
}
