/**
 * 生成四类游戏音效 WAV 到 public/sounds/
 * 无需外部下载，与 soundManager 合成音风格一致
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_DIR = path.join(__dirname, '..', 'public', 'sounds')
const SAMPLE_RATE = 44100

function writeWav(filePath, samples) {
  const numChannels = 1
  const bitsPerSample = 16
  const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8)
  const dataSize = samples.length * 2
  const fileSize = 36 + dataSize

  const buffer = Buffer.alloc(44 + dataSize)
  let offset = 0
  const write = (buf) => { buf.copy(buffer, offset); offset += buf.length }

  write(Buffer.from('RIFF', 'ascii'))
  buffer.writeUInt32LE(fileSize, offset); offset += 4
  write(Buffer.from('WAVE', 'ascii'))
  write(Buffer.from('fmt ', 'ascii'))
  buffer.writeUInt32LE(16, offset); offset += 4
  buffer.writeUInt16LE(1, offset); offset += 2   // PCM
  buffer.writeUInt16LE(numChannels, offset); offset += 2
  buffer.writeUInt32LE(SAMPLE_RATE, offset); offset += 4
  buffer.writeUInt32LE(byteRate, offset); offset += 4
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), offset); offset += 2
  buffer.writeUInt16LE(bitsPerSample, offset); offset += 2
  write(Buffer.from('data', 'ascii'))
  buffer.writeUInt32LE(dataSize, offset); offset += 4

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    buffer.writeInt16LE(s < 0 ? s * 0x8000 : s * 0x7FFF, offset); offset += 2
  }

  fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(filePath, buffer)
}

function mix(samples, add, start, gain = 1) {
  for (let i = 0; i < add.length; i++) {
    const j = start + i
    if (j < samples.length) samples[j] += add[i] * gain
  }
}

/** 击球：短促清脆 */
function genStrike() {
  const len = Math.floor(SAMPLE_RATE * 0.12)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 25)
    const f = 220 * Math.exp(-t * 8)
    out[i] = env * (Math.sin(2 * Math.PI * f * t) * 0.5 + (Math.random() * 2 - 1) * 0.12)
  }
  return out
}

/** 球与球：轻脆点击 */
function genCollision() {
  const len = Math.floor(SAMPLE_RATE * 0.07)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 35)
    const f = 140 * Math.exp(-t * 12)
    out[i] = env * Math.sin(2 * Math.PI * f * t) * 0.45
  }
  return out
}

/** 球碰库边：钝而短 */
function genCushion() {
  const len = Math.floor(SAMPLE_RATE * 0.14)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 18)
    const f = 90 * Math.exp(-t * 6)
    out[i] = env * Math.sin(2 * Math.PI * f * t) * 0.38
  }
  return out
}

/** 球进袋：下落感 */
function genPocket() {
  const len = Math.floor(SAMPLE_RATE * 0.22)
  const out = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 8)
    const f = 180 * Math.exp(-t * 4)
    out[i] = env * Math.sin(2 * Math.PI * f * t) * 0.35
  }
  return out
}

const files = [
  ['strike.wav', genStrike],
  ['collision.wav', genCollision],
  ['cushion.wav', genCushion],
  ['pocket.wav', genPocket],
]

for (const [name, gen] of files) {
  const samples = gen()
  writeWav(path.join(OUT_DIR, name), samples)
  console.log('Generated', name)
}
console.log('Done. WAV files in public/sounds/')
