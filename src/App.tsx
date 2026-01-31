import { useState, useCallback, useEffect } from 'react'
import { BilliardsScene } from './components/Billiards3D/BilliardsScene'
import { ensureAudioResumed } from './audio/soundManager'
import './App.css'

type GameStatus = 'idle' | 'playing' | 'paused'

const CUE_BALL_TOAST_DURATION_MS = 3500

function App() {
  const [score, setScore] = useState(0)
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle')
  const [gameKey, setGameKey] = useState(0)
  const [showGuideLine, setShowGuideLine] = useState(true)
  const [showCueBallPocketedToast, setShowCueBallPocketedToast] = useState(false)
  const [showGameComplete, setShowGameComplete] = useState(false)

  const handleCueBallPocketed = useCallback(() => {
    setShowCueBallPocketedToast(true)
  }, [])

  const handleGameComplete = useCallback(() => {
    setShowGameComplete(true)
  }, [])

  useEffect(() => {
    if (!showCueBallPocketedToast) return
    const t = setTimeout(() => setShowCueBallPocketedToast(false), CUE_BALL_TOAST_DURATION_MS)
    return () => clearTimeout(t)
  }, [showCueBallPocketedToast])

  const handleStart = () => {
    ensureAudioResumed()
    setGameStatus('playing')
  }

  const handlePause = () => setGameStatus('paused')
  const handleResume = () => setGameStatus('playing')
  const handleRestart = () => {
    setScore(0)
    setShowGameComplete(false)
    setGameKey((k) => k + 1)
    setGameStatus('playing')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>台球单人游戏</h1>
        <div className="header-right">
          <label className="guide-line-toggle">
            <input
              type="checkbox"
              checked={showGuideLine}
              onChange={(e) => setShowGuideLine(e.target.checked)}
            />
            引导线
          </label>
          <div className="score">得分: {score}</div>
        </div>
      </header>
      <main className="app-main">
        <div className="scene-wrap">
          <BilliardsScene
            score={score}
            setScore={setScore}
            isPaused={gameStatus !== 'playing'}
            gameKey={gameKey}
            showGuideLine={showGuideLine}
            onCueBallPocketed={handleCueBallPocketed}
            onGameComplete={handleGameComplete}
          />
          {showGameComplete && (
            <div className="game-overlay game-complete-overlay">
              <div className="game-complete-card">
                <p className="game-complete-title">恭喜过关！</p>
                <p className="game-complete-score">得分: {score}</p>
                <button type="button" className="overlay-btn primary" onClick={handleRestart}>
                  再玩一局
                </button>
              </div>
            </div>
          )}
          {showCueBallPocketedToast && (
            <div className="toast toast-cue-pocket" role="status">
              白球进洞了
            </div>
          )}
          {gameStatus === 'idle' && (
            <div className="game-overlay">
              <button type="button" className="overlay-btn primary" onClick={handleStart}>
                开始游戏
              </button>
            </div>
          )}
          {gameStatus === 'playing' && (
            <button type="button" className="overlay-btn pause-btn" onClick={handlePause}>
              暂停
            </button>
          )}
          {gameStatus === 'paused' && (
            <div className="game-overlay">
              <button type="button" className="overlay-btn primary" onClick={handleResume}>
                继续
              </button>
              <button type="button" className="overlay-btn" onClick={handleRestart}>
                重新开始
              </button>
            </div>
          )}
        </div>
        <p className="hint">
          操作：按住鼠标蓄力，松开击球；蓄力时间越长力度越大。移动鼠标瞄准。勾选「引导线」可显示击球方向。
        </p>
      </main>
    </div>
  )
}

export default App
