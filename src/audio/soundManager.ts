/**
 * 游戏音效管理
 * 支持击球、球与球碰撞等音效；可替换为真实 WAV（见 public/sounds/README.md）
 */

function getContext(): AudioContext {
  if (typeof window === 'undefined') throw new Error('No window')
  const ctx = (window as unknown as { __billiardsAudioContext?: AudioContext }).__billiardsAudioContext
  if (ctx) return ctx
  const c = new AudioContext()
  ;(window as unknown as { __billiardsAudioContext?: AudioContext }).__billiardsAudioContext = c
  return c
}

/** 首次用户交互后恢复 AudioContext（浏览器策略）；在播放前调用 */
export function ensureAudioResumed(): void {
  try {
    const ctx = getContext()
    if (ctx.state === 'suspended') ctx.resume()
  } catch {
    // ignore
  }
}

/** 用 Web Audio 生成短促击球声（无外部文件） */
function playSyntheticStrike(volume = 0.4): void {
  try {
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(180, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08)
    osc.type = 'sine'
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.12)
  } catch {
    // ignore
  }
}

/** 球与球碰撞：稍轻的短促声 */
function playSyntheticCollision(volume = 0.25): void {
  try {
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(120, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.05)
    osc.type = 'sine'
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.08)
  } catch {
    // ignore
  }
}

let strikeAudio: HTMLAudioElement | null = null
let collisionAudio: HTMLAudioElement | null = null

function tryLoadSound(path: string): HTMLAudioElement | null {
  if (typeof document === 'undefined') return null
  try {
    const a = new Audio(path)
    a.preload = 'auto'
    return a
  } catch {
    return null
  }
}

/** 击球音效（优先使用 public/sounds/strike.wav，否则合成音） */
export function playStrike(): void {
  ensureAudioResumed()
  if (!strikeAudio) strikeAudio = tryLoadSound('/sounds/strike.wav')
  if (strikeAudio) {
    strikeAudio.currentTime = 0
    strikeAudio.volume = 0.5
    strikeAudio.play().catch(() => {})
  } else {
    playSyntheticStrike(0.4)
  }
}

/** 球与球碰撞音效（优先使用 public/sounds/collision.wav，否则合成音） */
export function playCollision(): void {
  ensureAudioResumed()
  if (!collisionAudio) collisionAudio = tryLoadSound('/sounds/collision.wav')
  if (collisionAudio) {
    collisionAudio.currentTime = 0
    collisionAudio.volume = 0.35
    collisionAudio.play().catch(() => {})
  } else {
    playSyntheticCollision(0.25)
  }
}

/** 球碰桌边（库边）音效 */
function playSyntheticCushion(volume = 0.2): void {
  try {
    ensureAudioResumed()
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(100, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.06)
    osc.type = 'sine'
    gain.gain.setValueAtTime(volume, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.1)
  } catch {
    // ignore
  }
}

/** 球碰桌边音效（公开） */
export function playCushion(): void {
  playSyntheticCushion(0.2)
}

/** 球进袋音效（可选） */
export function playPocket(): void {
  try {
    ensureAudioResumed()
    const ctx = getContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.setValueAtTime(200, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.2)
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.2)
  } catch {
    // ignore
  }
}
