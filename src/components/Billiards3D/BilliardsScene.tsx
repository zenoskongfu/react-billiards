import { Suspense, useRef, useState, useCallback, useEffect } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { Physics } from '@react-three/cannon'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { Table } from './Table'
import { Ball } from './Ball'
import { CueStick } from './CueStick'
import { createInitialBalls3D } from '../../game/state3d'
import type { BallState3D } from '../../game/state3d'
import {
  MAX_CHARGE_TIME,
  MIN_CHARGE_TIME,
  MAX_IMPULSE,
  CUE_BALL_START,
  TABLE_SURFACE_Y,
  BALL_RADIUS,
  TABLE_LENGTH,
  TABLE_WIDTH,
  CUSHION_WIDTH,
} from '../../game/constants3d'
import { playStrike } from '../../audio/soundManager'
import type { Triplet } from '@react-three/cannon'

const Y = TABLE_SURFACE_Y + BALL_RADIUS
const CUE_RESPAWN: Triplet = [CUE_BALL_START.x, Y, CUE_BALL_START.z]
/** 方案 B：整体场景缩放，使球台在画面中更大 */
const SCENE_SCALE = 1.4
/** 球桌横放：绕 Y 轴 90°，长边左右 */
const TABLE_ROTATE_Y = Math.PI / 2
/** 仅当球心超出桌台外缘（含库边）才视为出界，避免碰库边时误判 */
const TABLE_EDGE_L = TABLE_LENGTH / 2 + CUSHION_WIDTH
const TABLE_EDGE_W = TABLE_WIDTH / 2 + CUSHION_WIDTH
const OUT_OF_BOUNDS_MARGIN = 0.05

interface GameProps {
  setScore: (fn: (n: number) => number) => void
  isPaused?: boolean
  showGuideLine?: boolean
  onCueBallPocketed?: () => void
  onGameComplete?: () => void
}

const GUIDE_LINE_LENGTH = 0.8

function Game({ setScore: setScoreState, isPaused = false, showGuideLine = true, onCueBallPocketed, onGameComplete }: GameProps) {
  const [balls, setBalls] = useState<BallState3D[]>(() => createInitialBalls3D())
  const [phase, setPhase] = useState<'aim' | 'charging' | 'rolling' | 'striking'>('aim')
  const [aimDirection, setAimDirection] = useState<Triplet>([1, 0, 0])
  const [cueBallPosition, setCueBallPosition] = useState<Triplet>(CUE_RESPAWN)
  const [chargeStartTime, setChargeStartTime] = useState(0)
  const [chargeProgress, setChargeProgress] = useState(0)
  const [strikeProgress, setStrikeProgress] = useState(0)
  const cueBallApiRef = useRef<{
    applyImpulse: (i: Triplet, w: Triplet) => void
    position: { set: (x: number, y: number, z: number) => void; subscribe: (fn: (p: Triplet) => void) => () => void }
    velocity: { set: (x: number, y: number, z: number) => void }
  } | null>(null)
  const planeRef = useRef<THREE.Mesh>(null)
  const lowSpeedFramesRef = useRef(0)
  const { camera, raycaster, pointer } = useThree()
  const cameraRef = useRef(camera)
  const raycasterRef = useRef(raycaster)
  const pointerRef = useRef(pointer)
  cameraRef.current = camera
  raycasterRef.current = raycaster
  pointerRef.current = pointer

  const cueBall = balls.find((b) => b.isCueBall)
  const cueBallPocketed = cueBall?.pocketed ?? false

  const handleStrikeReady = useCallback((api: {
    applyImpulse: (i: Triplet, w: Triplet) => void
    position: { set: (x: number, y: number, z: number) => void; subscribe: (fn: (p: Triplet) => void) => () => void }
    velocity: { set: (x: number, y: number, z: number) => void; subscribe: (fn: (v: Triplet) => void) => () => void }
  }) => {
    cueBallApiRef.current = api
    api.position.subscribe((p) => {
      const [x, y, z] = p
      const inPocketZone = y < -2
      const outX = x < -TABLE_EDGE_L - OUT_OF_BOUNDS_MARGIN || x > TABLE_EDGE_L + OUT_OF_BOUNDS_MARGIN
      const outZ = z < -TABLE_EDGE_W - OUT_OF_BOUNDS_MARGIN || z > TABLE_EDGE_W + OUT_OF_BOUNDS_MARGIN
      const outY = y < TABLE_SURFACE_Y - 0.02
      if (!inPocketZone && (outX || outZ || outY)) {
        api.position.set(CUE_RESPAWN[0], CUE_RESPAWN[1], CUE_RESPAWN[2])
        api.velocity.set(0, 0, 0)
      }
      setCueBallPosition([p[0], p[1], p[2]])
    })
    api.velocity.subscribe((v) => {
      const speed = Math.hypot(v[0], v[1], v[2])
      if (speed < 0.15) {
        lowSpeedFramesRef.current += 1
        if (lowSpeedFramesRef.current > 40) {
          lowSpeedFramesRef.current = 0
          setPhase((p) => (p === 'rolling' ? 'aim' : p))
        }
      } else {
        lowSpeedFramesRef.current = 0
      }
    })
  }, [])

  const handlePocket = useCallback(
    (id: string) => {
      const isCue = id === 'cue'
      if (isCue) onCueBallPocketed?.()
      setBalls((prev) => {
        const ball = prev.find((b) => b.id === id)
        if (ball && !ball.isCueBall) setScoreState((s) => s + 1)
        return prev.map((b) => (b.id === id ? { ...b, pocketed: true } : b))
      })
    },
    [setScoreState, onCueBallPocketed]
  )

  const gameCompleteFiredRef = useRef(false)
  useEffect(() => {
    const objectBalls = balls.filter((b) => !b.isCueBall)
    if (objectBalls.length === 0) return
    if (objectBalls.every((b) => b.pocketed) && !gameCompleteFiredRef.current) {
      gameCompleteFiredRef.current = true
      onGameComplete?.()
    }
  }, [balls, onGameComplete])

  useFrame((_, delta) => {
    if (phase === 'charging') {
      setChargeProgress((p) => Math.min(p + delta / MAX_CHARGE_TIME, 1))
    }
    if (phase === 'striking') {
      setStrikeProgress((p) => {
        const next = p + delta * 8
        if (next >= 1) {
          setPhase('rolling')
          return 0
        }
        return next
      })
    }
  })

  useEffect(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    const onPointerMove = () => {
      if (isPaused || (phase !== 'aim' && phase !== 'charging')) return
      const cam = cameraRef.current
      const ray = raycasterRef.current
      const ptr = pointerRef.current
      const origin = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld)
      const dir = new THREE.Vector3(ptr.x, ptr.y, 0.5).unproject(cam).sub(origin).normalize()
      ray.set(origin, dir)
      const plane = planeRef.current
      if (!plane) return
      const hits = ray.intersectObject(plane)
      if (hits.length === 0) return
      const hit = hits[0]
      const hitInPhysicsX = hit.point.z
      const hitInPhysicsZ = -hit.point.x
      const dx = hitInPhysicsX - cueBallPosition[0]
      const dz = hitInPhysicsZ - cueBallPosition[2]
      const len = Math.hypot(dx, dz)
      if (len < 0.01) return
      setAimDirection([dx / len, 0, dz / len])
    }
    canvas.addEventListener('pointermove', onPointerMove)
    return () => canvas.removeEventListener('pointermove', onPointerMove)
  }, [phase, cueBallPosition, isPaused])

  useEffect(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) return
    const onPointerDown = () => {
      if (isPaused) return
      if (phase !== 'aim' || cueBallPocketed) return
      setPhase('charging')
      setChargeStartTime(performance.now() / 1000)
      setChargeProgress(0)
    }
    const onPointerUp = () => {
      if (phase !== 'charging') return
      const duration = performance.now() / 1000 - chargeStartTime
      const power = Math.min(duration / MAX_CHARGE_TIME, 1)
      setPhase('aim')
      setChargeProgress(0)
      if (power < MIN_CHARGE_TIME || !cueBallApiRef.current) return
      const impulseMag = power * MAX_IMPULSE
      const [dx, , dz] = aimDirection
      const impulse: Triplet = [dx * impulseMag, 0, dz * impulseMag]
      const worldPoint: Triplet = [cueBallPosition[0], cueBallPosition[1], cueBallPosition[2]]
      cueBallApiRef.current.applyImpulse(impulse, worldPoint)
      playStrike()
      setPhase('striking')
      setStrikeProgress(0)
      lowSpeedFramesRef.current = 0
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
    }
  }, [phase, chargeStartTime, aimDirection, cueBallPosition, cueBallPocketed, isPaused])

  useEffect(() => {
    if (!cueBallPocketed) return
    if (!cueBallApiRef.current) return
    cueBallApiRef.current.position.set(CUE_RESPAWN[0], CUE_RESPAWN[1], CUE_RESPAWN[2])
    cueBallApiRef.current.velocity.set(0, 0, 0)
    setBalls((prev) => prev.map((b) => (b.isCueBall ? { ...b, pocketed: false } : b)))
  }, [cueBallPocketed])

  return (
    <group rotation={[0, TABLE_ROTATE_Y, 0]} scale={SCENE_SCALE}>
      <ambientLight intensity={0.95} />
      <directionalLight position={[5, 10, 5]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <Table />
      <mesh ref={planeRef} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <planeGeometry args={[20, 20]} />
      </mesh>
      {balls.map((ball) => (
        <Ball
          key={ball.id}
          id={ball.id}
          position={ball.position}
          color={ball.color}
          isCueBall={ball.isCueBall}
          pocketed={ball.pocketed}
          onPocket={handlePocket}
          onStrikeReady={ball.isCueBall ? handleStrikeReady : undefined}
        />
      ))}
      <CueStick
        ballPosition={cueBallPosition}
        aimDirection={aimDirection}
        charging={phase === 'charging'}
        chargeProgress={chargeProgress}
        strikeProgress={strikeProgress}
        visible={phase === 'aim' || phase === 'charging' || phase === 'striking'}
      />
      {showGuideLine && (phase === 'aim' || phase === 'charging') && (
        <Line
          points={[
            [cueBallPosition[0], cueBallPosition[1], cueBallPosition[2]],
            [
              cueBallPosition[0] + aimDirection[0] * GUIDE_LINE_LENGTH,
              cueBallPosition[1],
              cueBallPosition[2] + aimDirection[2] * GUIDE_LINE_LENGTH,
            ],
          ]}
          color="#fff"
          lineWidth={2}
        />
      )}
    </group>
  )
}

function Camera() {
  useThree(({ camera }) => {
    camera.position.set(0, 3.2, 3.2)
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
  })
  return null
}

export function BilliardsScene({
  score: _score,
  setScore,
  isPaused = false,
  gameKey = 0,
  showGuideLine = true,
  onCueBallPocketed,
  onGameComplete,
}: {
  score: number
  setScore: React.Dispatch<React.SetStateAction<number>>
  isPaused?: boolean
  gameKey?: number
  showGuideLine?: boolean
  onCueBallPocketed?: () => void
  onGameComplete?: () => void
}) {
  void _score
  return (
    <Canvas shadows camera={{ position: [0, 3.2, 3.2], fov: 55 }} style={{ width: '100%', height: '100%', display: 'block' }}>
      <Suspense fallback={null}>
        <Physics gravity={[0, 0, 0]} defaultContactMaterial={{ friction: 0.4, restitution: 0.6 }} isPaused={isPaused}>
          <Game
            key={gameKey}
            setScore={setScore}
            isPaused={isPaused}
            showGuideLine={showGuideLine}
            onCueBallPocketed={onCueBallPocketed}
            onGameComplete={onGameComplete}
          />
          <Camera />
        </Physics>
      </Suspense>
    </Canvas>
  )
}
