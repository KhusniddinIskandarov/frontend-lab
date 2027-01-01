import React, { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icons'
import { contrastRatio, fluidScale, motionCurve, remainingTime, formatClock, parseHex } from '../labTools'
import '../lab-bench.css'

const tools = [
  { id: 'contrast', label: 'Contrast', icon: 'sun', description: 'Check text and surface color pairs.' },
  { id: 'type', label: 'Fluid type', icon: 'layers', description: 'Generate responsive CSS type scales.' },
  { id: 'motion', label: 'Motion', icon: 'refresh', description: 'Preview timing curves and export CSS.' },
  { id: 'focus', label: 'Focus', icon: 'clock', description: 'Run a focused work session.' },
]

function Snippet({ text }) {
  const [feedback, setFeedback] = useState('')
  const code = useRef(null)
  useEffect(() => { setFeedback('') }, [text])
  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Unavailable')
      await navigator.clipboard.writeText(text)
      setFeedback('Copied to clipboard.')
    } catch {
      code.current?.focus(); code.current?.select()
      setFeedback('Clipboard unavailable. Select and copy the CSS below.')
    }
  }
  return <div className="lab-snippet">
    <label>CSS output<textarea ref={code} readOnly value={text} rows={2}/></label>
    <button type="button" className="btn-secondary" onClick={copy}>Copy CSS</button>
    <span role="status">{feedback}</span>
  </div>
}

function ContrastTool() {
  const [fg, setFg] = useState('#192b22'), [bg, setBg] = useState('#f1f2e9')
  const ratio = contrastRatio(fg, bg)
  return <div className="lab-tool-grid">
    <section className="lab-panel"><h2>Color pair</h2><p>Enter a hex color or use the color picker.</p>
      {[['Text color', fg, setFg], ['Surface color', bg, setBg]].map(([label, value, set]) =>
        <div className="lab-color-field" key={label}><label>{label}
          <input value={value} onChange={e => set(e.target.value)} aria-invalid={!parseHex(value)} spellCheck="false"/></label>
          <input type="color" aria-label={label + ' picker'} value={parseHex(value) ? '#' + parseHex(value).map(n => n.toString(16).padStart(2, '0')).join('') : '#000000'} onChange={e => set(e.target.value)}/>
        </div>)}
      <button className="btn-secondary" type="button" onClick={() => { setFg(bg); setBg(fg) }}>Swap colors</button>
    </section>
    <section className="lab-panel"><h2>Contrast readout</h2>
      {ratio === null ? <p role="alert" className="field-error">Enter valid 3 or 6 digit hex colors.</p> : <>
        <div className="lab-readout">{ratio.toFixed(2)}:1</div>
        <div className="lab-badges">{[['AA normal', 4.5], ['AA large', 3], ['AAA normal', 7]].map(([name, limit]) =>
          <span key={name} className={ratio >= limit ? 'pass' : 'fail'}>{name}: {ratio >= limit ? 'Pass' : 'Fail'}</span>)}</div>
        <div className="lab-swatch" style={{ color: '#' + parseHex(fg).map(n => n.toString(16).padStart(2, '0')).join(''), backgroundColor: '#' + parseHex(bg).map(n => n.toString(16).padStart(2, '0')).join('') }}>Readable text sample</div>
      </>}
    </section>
  </div>
}

function FluidTool() {
  const [min, setMin] = useState(1), [max, setMax] = useState(2)
  const [start, setStart] = useState(360), [end, setEnd] = useState(1280), [width, setWidth] = useState(768)
  const css = fluidScale(min, max, start, end)
  const t = css ? Math.min(1, Math.max(0, (width - start) / (end - start))) : 0
  const size = min + (max - min) * t
  return <div className="lab-tool-grid">
    <section className="lab-panel"><h2>Scale parameters</h2><p>Set sizes in rem and viewport widths in CSS pixels.</p>
      <div className="lab-fields">{[
        ['Minimum size (rem)', min, setMin, .5, 5, .05], ['Maximum size (rem)', max, setMax, .5, 8, .05],
        ['Minimum width (px)', start, setStart, 200, 3000, 1], ['Maximum width (px)', end, setEnd, 201, 5000, 1],
      ].map(([label, val, set, low, high, step]) => <label key={label}>{label}
        <input type="number" min={low} max={high} step={step} value={Number.isFinite(val) ? val : ''} onChange={e => set(e.target.value === '' ? NaN : Number(e.target.value))}/></label>)}</div>
      {!css && <p role="alert" className="field-error">Use positive sizes and widths; maximum must not be smaller than minimum.</p>}
    </section>
    <section className="lab-panel"><h2>Viewport preview</h2>
      <label className="lab-range">Simulated width: {width}px<input type="range" min="280" max="1920" value={width} onChange={e => setWidth(Number(e.target.value))}/></label>
      {css && <><div className="lab-type-preview" style={{fontSize: size + 'rem'}}>Fluid type</div><p>{size.toFixed(2)} rem at this width</p><Snippet text={'font-size: ' + css + ';'}/></>}
    </section>
  </div>
}

const curves = [
  { name: 'Standard', points: [.22, 1, .36, 1] },
  { name: 'Ease in out', points: [.42, 0, .58, 1] },
  { name: 'Spring', points: [.34, 1.56, .64, 1] },
  { name: 'Linear', points: [0, 0, 1, 1] },
]
function MotionTool() {
  const [curve, setCurve] = useState(0), [duration, setDuration] = useState(320), [end, setEnd] = useState(false)
  const result = motionCurve(curves[curve].points, duration)
  return <div className="lab-tool-grid">
    <section className="lab-panel"><h2>Timing controls</h2><p>Choose an easing curve and duration.</p>
      <div className="lab-badges">{curves.map((c, i) => <button key={c.name} type="button" className={curve === i ? 'selected' : ''} aria-pressed={curve === i} onClick={() => setCurve(i)}>{c.name}</button>)}</div>
      <label className="lab-range">Duration: {duration}ms<input type="range" min="100" max="1500" step="20" value={duration} onChange={e => setDuration(Number(e.target.value))}/></label>
    </section>
    <section className="lab-panel"><h2>Motion track</h2>
      <div className="motion-track"><span className={end ? 'at-end' : ''} style={{transitionDuration: duration + 'ms', transitionTimingFunction: result.easing}}/></div>
      <button type="button" className="btn" onClick={() => setEnd(v => !v)}>Run motion test</button>
      <Snippet text={result.css}/>
    </section>
  </div>
}

const durations = [25, 15, 5]
function FocusTool({ tasks }) {
  const [minutes, setMinutes] = useState(25), [left, setLeft] = useState(25 * 60000)
  const [running, setRunning] = useState(false), [task, setTask] = useState('')
  const deadline = useRef(0)
  useEffect(() => {
    if (!running) return
    const tick = () => {
      const next = remainingTime(deadline.current, Date.now())
      setLeft(next)
      if (next === 0) setRunning(false)
    }
    const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [running])
  function toggle() {
    if (running) { setLeft(remainingTime(deadline.current, Date.now())); setRunning(false); return }
    const amount = left > 0 ? left : minutes * 60000
    setLeft(amount); deadline.current = Date.now() + amount; setRunning(true)
  }
  function reset() { setRunning(false); setLeft(minutes * 60000) }
  return <div className="lab-tool-grid">
    <section className="lab-panel"><h2>Session setup</h2><p>Choose a duration and optionally a task. The timer resets when you leave Lab Bench.</p>
      <div className="lab-badges">{durations.map(m => <button type="button" key={m} aria-pressed={minutes === m} className={minutes === m ? 'selected' : ''} onClick={() => {
        setRunning(false); setMinutes(m); setLeft(m * 60000)
      }}>{m} min</button>)}</div>
      <label className="lab-range">Task target<select value={task} onChange={e => setTask(e.target.value)}><option value="">No task selected</option>
        {tasks.filter(t => !t.done).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    </section>
    <section className="lab-panel"><h2>Focus timer</h2>
      <div className="lab-readout" aria-live="off">{formatClock(left)}</div>
      <div className="pulse-bar"><span style={{width: (1 - left / (minutes * 60000)) * 100 + '%'}}/></div>
      <div className="lab-badges"><button className="btn" type="button" onClick={toggle}>{running ? 'Pause' : left === 0 ? 'Start again' : 'Start'}</button>
        <button className="btn-secondary" type="button" onClick={reset}>Reset</button></div>
      {left === 0 && <p role="status">Session complete.</p>}
    </section>
  </div>
}

export default function LabBench({ tasks }) {
  const [active, setActive] = useState('contrast')
  const buttons = useRef({})
  function move(e, index) {
    let next
    if (e.key === 'ArrowRight') next = (index + 1) % tools.length
    else if (e.key === 'ArrowLeft') next = (index + tools.length - 1) % tools.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tools.length - 1
    else return
    e.preventDefault(); setActive(tools[next].id); buttons.current[tools[next].id]?.focus()
  }
  return <div className="lab-bench">
    <div className="page-heading"><div><div className="section-index">INSTRUMENTS / LAB BENCH</div>
      <h1>Developer instruments</h1><p>Small, local tools for everyday frontend decisions.</p></div></div>
    <div className="lab-tabs" role="tablist" aria-label="Developer instruments">
      {tools.map((tool, i) => <button key={tool.id} ref={el => { buttons.current[tool.id] = el }} type="button" role="tab"
        id={'lab-tab-' + tool.id} aria-selected={active === tool.id} aria-controls={'lab-panel-' + tool.id}
        tabIndex={active === tool.id ? 0 : -1} onKeyDown={e => move(e, i)} onClick={() => setActive(tool.id)}>
        <Icon name={tool.icon} size={18}/>{tool.label}</button>)}
    </div>
    {tools.map(tool => <section key={tool.id} role="tabpanel" id={'lab-panel-' + tool.id}
      aria-labelledby={'lab-tab-' + tool.id} hidden={active !== tool.id} tabIndex={active === tool.id ? 0 : -1}>
      {tool.id === 'contrast' && <ContrastTool/>}
      {tool.id === 'type' && <FluidTool/>}
      {tool.id === 'motion' && <MotionTool/>}
      {tool.id === 'focus' && <FocusTool tasks={tasks}/>}
    </section>)}
  </div>
}
