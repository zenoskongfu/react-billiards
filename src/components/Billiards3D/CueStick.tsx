import { useRef } from 'react'
import { CUE_LENGTH, CUE_OFFSET, BALL_RADIUS } from '../../game/constants3d'

const CUE_RADIUS = 0.015

interface CueStickProps {
  /** 母球位置 [x, y, z] */
  ballPosition: [number, number, number]
  /** 击球方向（单位向量）[x, 0, z] */
  aimDirection: [number, number, number]
  /** 是否正在蓄力（拉杆） */
  charging?: boolean
  /** 蓄力进度 0~1，用于拉杆距离 */
  chargeProgress?: number
  /** 击球动画进度 0~1，0=未击，1=已击完 */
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

  return (
    <group position={[cx, cy, cz]} rotation={[0, angleY, 0]}>
      <mesh ref={meshRef} castShadow rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[CUE_RADIUS, CUE_RADIUS * 1.1, CUE_LENGTH, 16]} />
        <meshStandardMaterial color="#8b4513" roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  )
}
