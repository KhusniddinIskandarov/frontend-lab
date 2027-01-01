import React, { useCallback, useEffect, useRef, useState } from 'react'

// No audio context or sound is created until a user explicitly enables sound.
export function useSound() {
  const [enabled, setEnabled] = useState(false)
  const [volume, setVolume] = useState(0.2)
  const context = useRef(null), active = useRef(false), level = useRef(0.2)
  const play = useCallback(() => {
    if (!active.current || level.current <= 0) return
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      const ctx = context.current || (context.current = new Audio())
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
      const now = ctx.currentTime
      for (const [i, frequency] of [392, 523.25].entries()) {
        const oscillator = ctx.createOscillator(), gain = ctx.createGain()
        const start = now + i * 0.06
        oscillator.type = 'sine'; oscillator.frequency.value = frequency
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, level.current * 0.09), start + 0.04)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3)
        oscillator.connect(gain); gain.connect(ctx.destination)
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
        oscillator.start(start); oscillator.stop(start + 0.31)
      }
    } catch { /* Audio is optional; unsupported devices stay silent. */ }
  }, [])
  const toggle = () => {
    active.current = !active.current
    setEnabled(active.current)
    if (active.current) play()
  }
  const changeVolume = value => { level.current = Math.min(1, Math.max(0, value)); setVolume(level.current) }
  useEffect(() => () => { if (context.current) void context.current.close().catch(() => {}) }, [])
  return { enabled, volume, toggle, changeVolume, play }
}

export function SoundControl({ sound }) {
  return <div className="sound-control">
    <button type="button" className="btn-secondary sound-toggle" aria-pressed={sound.enabled} onClick={sound.toggle}>Sound {sound.enabled ? 'On' : 'Off'}</button>
    {sound.enabled && <label className="sound-volume">Volume <input type="range" min="0" max="1" step=".05" value={sound.volume}
      onChange={e => sound.changeVolume(Number(e.target.value))}/></label>}
  </div>
}
