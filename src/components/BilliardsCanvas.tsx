import { useRef, useEffect, useState, useCallback } from 'react'
import PowerBar from './PowerBar'
import type { Ball } from '../game/types'
import {
  TABLE_CONFIG,
  TABLE_ORIGIN_X,
  TABLE_ORIGIN_Y,
  MAX_STRIKE_SPEED,
  CUE_BALL_START,
} from '../game/constants'
import {
  resolveBallBall,
  resolveBallCushion,
  applyFriction,
  isInPocket,
  separateBalls,
} from '../game/physics'
import { createInitialBalls } from '../game/state'

const { innerWidth: TW, innerHeight: TH, cushionWidth: CW, pockets } = TABLE_CONFIG

/** 绘制球桌（绿色台面、库边、袋口） */
function drawTable(ctx: CanvasRenderingContext2D): void {
  const ox = TABLE_ORIGIN_X
  const oy = TABLE_ORIGIN_Y
  // 外框（库边）深色
  ctx.fillStyle = '#2d5016'
  ctx.fillRect(0, 0, TW + CW * 2, TH + CW * 2)
  // 内框（台面）绿色
  ctx.fillStyle = '#1a7a2e'
  ctx.fillRect(ox, oy, TABLE_CONFIG.innerWidth, TABLE_CONFIG.innerHeight)
  // 袋口（黑色圆）
  ctx.fillStyle = '#0a0a0a'
  pockets.forEach((p) => {
    ctx.beginPath()
    ctx.arc(ox + p.x, oy + p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
  })
}

/** 绘制球 */
function drawBall(ctx: CanvasRenderingContext2D, ball: Ball): void {
  if (ball.pocketed) return
  ctx.beginPath()
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2)
  ctx.fillStyle = ball.color
  ctx.fill()
  ctx.strokeStyle = ball.isCueBall ? '#333' : '#111'
  ctx.lineWidth = 1
  ctx.stroke()
}

/** 绘制瞄准线 */
function drawAimLine(
  ctx: CanvasRenderingContext2D,
  cueBall: Ball,
  angle: number,
  power: number
): void {
  const len = 80 + power * 120
  const ex = cueBall.x + Math.cos(angle) * len
  const ey = cueBall.y + Math.sin(angle) * len
  ctx.beginPath()
  ctx.moveTo(cueBall.x, cueBall.y)
  ctx.lineTo(ex, ey)
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(ex, ey, 4, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fill()
}

export default function BilliardsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [balls, setBalls] = useState<Ball[]>(() => createInitialBalls())
  const [score, setScore] = useState(0)
  const [phase, setPhase] = useState<'aim' | 'rolling' | 'settled'>('aim')
  const [aimAngle, setAimAngle] = useState(0)
  const [power, setPower] = useState(0.5)
  const rafRef = useRef<number>(0)

  const cueBall = balls.find((b) => b.isCueBall && !b.pocketed)
  const ballsRef = useRef<Ball[]>(balls)
  ballsRef.current = balls

  const strike = useCallback(() => {
    if (phase !== 'aim' || !cueBall) return
    const speed = power * MAX_STRIKE_SPEED
    setBalls((prev) =>
      prev.map((b) =>
        b.id === cueBall.id
          ? {
              ...b,
              vx: Math.cos(aimAngle) * speed,
              vy: Math.sin(aimAngle) * speed,
            }
          : b
      )
    )
    setPhase('rolling')
  }, [phase, cueBall, power, aimAngle])

  useEffect(() => {
    if (phase !== 'rolling') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    const loop = () => {
      frame++
      setBalls((prev) => {
        const next = prev.map((b) => ({ ...b }))
        const active = next.filter((b) => !b.pocketed)

        // 进袋检测
        active.forEach((b) => {
          if (isInPocket(b)) {
            b.pocketed = true
            if (!b.isCueBall) setScore((s) => s + 1)
          }
        })

        // 母球进袋：重置到开球区
        const cue = next.find((b) => b.isCueBall)
        if (cue?.pocketed) {
          cue.pocketed = false
          cue.x = TABLE_ORIGIN_X + CUE_BALL_START.x
          cue.y = TABLE_ORIGIN_Y + CUE_BALL_START.y
          cue.vx = 0
          cue.vy = 0
        }

        const still = next.filter((b) => !b.pocketed)
        still.forEach((b) => {
          b.x += b.vx
          b.y += b.vy
          resolveBallCushion(b)
          applyFriction(b)
        })
        for (let pass = 0; pass < 3; pass++) {
          for (let i = 0; i < still.length; i++) {
            for (let j = i + 1; j < still.length; j++) {
              if (ballsOverlap(still[i], still[j])) {
                separateBalls(still[i], still[j])
                resolveBallBall(still[i], still[j])
              }
            }
          }
        }
        const allStopped = still.every((b) => Math.hypot(b.vx, b.vy) < 0.1)
        if (allStopped) {
          setPhase('settled')
          setTimeout(() => setPhase('aim'), 100)
        }
        return next
      })
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [phase])

  function ballsOverlap(a: Ball, b: Ball): boolean {
    return Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = () => {
      const currentBalls = ballsRef.current
      const currentCue = currentBalls.find((b) => b.isCueBall && !b.pocketed)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawTable(ctx)
      currentBalls.filter((b) => !b.pocketed).forEach((b) => drawBall(ctx, b))
      if (phase === 'aim' && currentCue) drawAimLine(ctx, currentCue, aimAngle, power)
    }
    let rafId = 0
    const tick = () => {
      draw()
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [phase, aimAngle, power])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const scaleX = canvas.width / rect.width
      const scaleY = canvas.height / rect.height
      const mx = (e.clientX - rect.left) * scaleX
      const my = (e.clientY - rect.top) * scaleY
      if (cueBall && phase === 'aim') {
        const dx = mx - cueBall.x
        const dy = my - cueBall.y
        setAimAngle(Math.atan2(dy, dx))
      }
    }
    canvas.addEventListener('mousemove', handleMouseMove)
    return () => canvas.removeEventListener('mousemove', handleMouseMove)
  }, [cueBall, phase])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'aim') {
        e.preventDefault()
        strike()
      }
    },
    [phase, strike]
  )

  return (
    <div className="billiards-wrap" onKeyDown={handleKeyDown} tabIndex={0}>
      <canvas
        ref={canvasRef}
        width={TABLE_CONFIG.outerWidth}
        height={TABLE_CONFIG.outerHeight}
        style={{ display: 'block', cursor: phase === 'aim' ? 'crosshair' : 'default' }}
      />
      <div className="billiards-ui">
        <div className="score">得分: {score}</div>
        <div className="power-row">
          <label>力度</label>
          <PowerBar power={power} disabled={phase !== 'aim'} />
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={power}
            onChange={(e) => setPower(Number(e.target.value))}
            disabled={phase !== 'aim'}
          />
          <span>{Math.round(power * 100)}%</span>
        </div>
        <button
          type="button"
          className="strike-btn"
          onClick={strike}
          disabled={phase !== 'aim' || !cueBall}
        >
          击球 (空格)
        </button>
      </div>
    </div>
  )
}
