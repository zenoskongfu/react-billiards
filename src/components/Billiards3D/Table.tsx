import { usePlane, useBox } from '@react-three/cannon'
import {
  TABLE_LENGTH,
  TABLE_WIDTH,
  CUSHION_HEIGHT,
  CUSHION_WIDTH,
  TABLE_SURFACE_Y,
  POCKET_RADIUS,
  POCKET_POSITIONS,
} from '../../game/constants3d'

const WALL_THICKNESS = 0.08

export function Table() {
  const [planeRef] = usePlane(() => ({
    mass: 0,
    position: [0, TABLE_SURFACE_Y, 0],
    rotation: [-Math.PI / 2, 0, 0],
    material: { friction: 0.4, restitution: 0.1 },
  }))

  const halfL = TABLE_LENGTH / 2 + CUSHION_WIDTH
  const halfW = TABLE_WIDTH / 2 + CUSHION_WIDTH
  const h = CUSHION_HEIGHT

  const [leftRef] = useBox(() => ({
    mass: 0,
    position: [-halfL - WALL_THICKNESS / 2, TABLE_SURFACE_Y + h / 2, 0],
    args: [WALL_THICKNESS, h, TABLE_WIDTH + WALL_THICKNESS * 2],
    material: { friction: 0.3, restitution: 0.2 },
  }))
  const [rightRef] = useBox(() => ({
    mass: 0,
    position: [halfL + WALL_THICKNESS / 2, TABLE_SURFACE_Y + h / 2, 0],
    args: [WALL_THICKNESS, h, TABLE_WIDTH + WALL_THICKNESS * 2],
    material: { friction: 0.3, restitution: 0.2 },
  }))
  const [frontRef] = useBox(() => ({
    mass: 0,
    position: [0, TABLE_SURFACE_Y + h / 2, -halfW - WALL_THICKNESS / 2],
    args: [TABLE_LENGTH + WALL_THICKNESS * 2, h, WALL_THICKNESS],
    material: { friction: 0.3, restitution: 0.2 },
  }))
  const [backRef] = useBox(() => ({
    mass: 0,
    position: [0, TABLE_SURFACE_Y + h / 2, halfW + WALL_THICKNESS / 2],
    args: [TABLE_LENGTH + WALL_THICKNESS * 2, h, WALL_THICKNESS],
    material: { friction: 0.3, restitution: 0.2 },
  }))

  const wallArgsL: [number, number, number] = [WALL_THICKNESS, h, TABLE_WIDTH + WALL_THICKNESS * 2]
  const wallArgsF: [number, number, number] = [TABLE_LENGTH + WALL_THICKNESS * 2, h, WALL_THICKNESS]

  return (
    <group>
      {/* 台面 */}
      <mesh ref={planeRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} receiveShadow>
        <planeGeometry args={[TABLE_LENGTH + CUSHION_WIDTH * 2, TABLE_WIDTH + CUSHION_WIDTH * 2]} />
        <meshStandardMaterial color="#1a6b2e" roughness={0.8} metalness={0.1} />
      </mesh>
      {/* 库边（物理 + 视觉） */}
      <mesh ref={leftRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsL} />
        <meshStandardMaterial color="#2d5016" roughness={0.9} />
      </mesh>
      <mesh ref={rightRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsL} />
        <meshStandardMaterial color="#2d5016" roughness={0.9} />
      </mesh>
      <mesh ref={frontRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsF} />
        <meshStandardMaterial color="#2d5016" roughness={0.9} />
      </mesh>
      <mesh ref={backRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsF} />
        <meshStandardMaterial color="#2d5016" roughness={0.9} />
      </mesh>
      {/* 袋口（黑色圆，仅视觉） */}
      {POCKET_POSITIONS.map((p, i) => (
        <mesh key={i} position={[p.x, TABLE_SURFACE_Y + 0.001, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[POCKET_RADIUS, 16]} />
          <meshStandardMaterial color="#0a0a0a" />
        </mesh>
      ))}
    </group>
  )
}
