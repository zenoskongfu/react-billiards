import { RepeatWrapping } from 'three'
import { usePlane, useBox } from '@react-three/cannon'
import { useTexture } from '@react-three/drei'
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
const TABLE_SURFACE_SIZE = TABLE_LENGTH + CUSHION_WIDTH * 2

export function Table() {
  const [planeRef] = usePlane(() => ({
    mass: 0,
    position: [0, TABLE_SURFACE_Y, 0],
    rotation: [-Math.PI / 2, 0, 0],
    material: { friction: 0.4, restitution: 0.1 },
  }))

  const tableClothMap = useTexture('/textures/table_cloth.jpg', (tex) => {
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(4, 2.5)
  })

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
      {/* 台面：优先使用纹理，无则纯色 */}
      <mesh ref={planeRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} receiveShadow>
        <planeGeometry args={[TABLE_SURFACE_SIZE, TABLE_WIDTH + CUSHION_WIDTH * 2]} />
        <meshStandardMaterial
          map={tableClothMap}
          color="#2d8b4a"
          roughness={0.65}
          metalness={0.05}
        />
      </mesh>
      {/* 库边（物理 + 视觉） */}
      <mesh ref={leftRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsL} />
        <meshStandardMaterial color="#3a6520" roughness={0.85} />
      </mesh>
      <mesh ref={rightRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsL} />
        <meshStandardMaterial color="#3a6520" roughness={0.85} />
      </mesh>
      <mesh ref={frontRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsF} />
        <meshStandardMaterial color="#3a6520" roughness={0.85} />
      </mesh>
      <mesh ref={backRef as React.Ref<import('three').Mesh>} userData={{ isTable: true }} castShadow receiveShadow>
        <boxGeometry args={wallArgsF} />
        <meshStandardMaterial color="#3a6520" roughness={0.85} />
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
