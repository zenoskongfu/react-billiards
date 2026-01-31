import { useRef, useEffect } from 'react'
import gsap from 'gsap'

interface PowerBarProps {
  power: number
  disabled?: boolean
}

export default function PowerBar({ power, disabled }: PowerBarProps) {
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = fillRef.current
    if (!el) return
    gsap.to(el, {
      width: `${power * 100}%`,
      duration: 0.2,
      ease: 'power2.out',
    })
  }, [power])

  return (
    <div className={`power-bar ${disabled ? 'disabled' : ''}`}>
      <div className="power-bar-track">
        <div ref={fillRef} className="power-bar-fill" style={{ width: `${power * 100}%` }} />
      </div>
    </div>
  )
}
