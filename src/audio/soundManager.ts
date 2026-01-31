/**
 * 游戏音效管理
 * 四类事件独立音效：击球(strike)、球与球(collision)、球碰库边(cushion)、球进袋(pocket)
 * 优先使用 public/sounds/ 下 WAV，否则使用 refined 合成音；见 public/sounds/README.md
 */

const SOUND_PATHS = {
  strike: '/sounds/strike.wav',
  collision: '/sounds/collision.wav',
  cushion: '/sounds/cushion.wav',
  pocket: '/sounds/pocket.wav',
} as const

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

const audioCache: Record<keyof typeof SOUND_PATHS, HTMLAudioElement | null> = {
  strike: null,
  collision: null,
  cushion: null,
  pocket: null,
}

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

function playWavOrSynthetic(
  key: keyof typeof SOUND_PATHS,
  playSynthetic: () => void,
  volume = 0.5
): void {
  ensureAudioResumed()
  if (!audioCache[key]) audioCache[key] = tryLoadSound(SOUND_PATHS[key])
  if (audioCache[key]) {
    audioCache[key].currentTime = 0
    audioCache[key].volume = volume
    audioCache[key].play().catch(() => {})
  } else {
    playSynthetic()
  }
}

/** 击球：清脆短促（球杆打白球） */
function playSyntheticStrike(): void {
  try {
    const ctx = getContext()
    const t = ctx.currentTime
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()
    const noise = ctx.createBufferSource()
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate)
    const data = noiseBuf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.15
    noise.buffer = noiseBuf
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(220, t)
    osc1.frequency.exponentialRampToValueAtTime(80, t + 0.06)
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(180, t)
    osc2.frequency.exponentialRampToValueAtTime(60, t + 0.08)
    noise.connect(gain)
    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(ctx.destination)
    gain.gain.setValueAtTime(0.35, t)
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1)
    osc1.start(t)
    osc1.stop(t + 0.1)
    osc2.start(t)
    osc2.stop(t + 0.1)
    noise.start(t)
    noise.stop(t + 0.05)
  } catch {
    // ignore
  }
}

/** 球与球：轻脆点击 */
function playSyntheticCollision(): void {
  try {
    const ctx = getContext()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(140, t)
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.04)
    gain.gain.setValueAtTime(0.28, t)
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.06)
    osc.start(t)
    osc.stop(t + 0.06)
  } catch {
    // ignore
  }
}

/** 球碰库边：钝而短 */
function playSyntheticCushion(): void {
  try {
    const ctx = getContext()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(90, t)
    osc.frequency.exponentialRampToValueAtTime(45, t + 0.08)
    gain.gain.setValueAtTime(0.22, t)
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12)
    osc.start(t)
    osc.stop(t + 0.12)
  } catch {
    // ignore
  }
}

/** 球进袋：下落感 */
function playSyntheticPocket(): void {
  try {
    const ctx = getContext()
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(180, t)
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.15)
    gain.gain.setValueAtTime(0.2, t)
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2)
    osc.start(t)
    osc.stop(t + 0.2)
  } catch {
    // ignore
  }
}

/** 击球音效（球杆打白球） */
export function playStrike(): void {
  playWavOrSynthetic('strike', playSyntheticStrike, 0.5)
}

/** 球与球碰撞音效 */
export function playCollision(): void {
  playWavOrSynthetic('collision', playSyntheticCollision, 0.35)
}

/** 球碰库边/台面音效 */
export function playCushion(): void {
  playWavOrSynthetic('cushion', playSyntheticCushion, 0.3)
}

/** 球进袋音效 */
export function playPocket(): void {
  playWavOrSynthetic('pocket', playSyntheticPocket, 0.35)
}
