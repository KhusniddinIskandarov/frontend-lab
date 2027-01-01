import React, { useId, useRef } from 'react'
import './reveal.css'

// Original, resolution-independent artwork for the workspace hero.
function PrismScene({ id }) {
  const paint = name => 'url(#' + id + '-' + name + ')'
  return <svg className="prism-scene" viewBox="0 0 440 300" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={id + '-halo'}><stop stopColor="#b5a6ff" stopOpacity=".65"/><stop offset="1" stopColor="#8270ff" stopOpacity="0"/></radialGradient>
      <linearGradient id={id + '-surface'} x2=".85" y2="1"><stop stopColor="#a99bff"/><stop offset=".5" stopColor="#5c4bcc"/><stop offset="1" stopColor="#302772"/></linearGradient>
      <linearGradient id={id + '-glass'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f4edff"/><stop offset=".35" stopColor="#b6a9ff"/><stop offset="1" stopColor="#6554ec"/></linearGradient>
      <linearGradient id={id + '-face'} x2=".9" y2="1"><stop stopColor="#9b8aff"/><stop offset="1" stopColor="#4933b5"/></linearGradient>
      <linearGradient id={id + '-side'} x2="1" y2="1"><stop stopColor="#6754e4"/><stop offset="1" stopColor="#241c71"/></linearGradient>
      <pattern id={id + '-grid'} width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0v22" fill="none" stroke="#d9d0ff" strokeOpacity=".16" strokeWidth="1"/></pattern>
    </defs>
    <ellipse cx="229" cy="157" rx="195" ry="130" fill={paint('halo')}/>
    <g className="prism-orbits" fill="none" stroke="#d8cfff">
      <ellipse cx="222" cy="223" rx="180" ry="47" transform="rotate(-7 222 223)" opacity=".42"/>
      <ellipse cx="222" cy="223" rx="155" ry="36" transform="rotate(-7 222 223)" opacity=".3" strokeDasharray="3 6"/>
    </g>
    <path d="M66 222 206 161 382 200 241 262Z" fill="#251a70" opacity=".45"/>
    <g strokeLinejoin="round">
      <path d="M67 207 206 150 373 185 234 244Z" fill={paint('surface')} stroke="#c8baff" strokeOpacity=".7"/>
      <path d="M67 207 234 244 373 185v10l-139 59L67 217Z" fill={paint('side')}/>
      <path d="M234 244 373 185v10l-139 59Z" fill="#37258e"/>
      <path d="m68 208 166 37 138-59" fill="none" stroke="#d7caff" strokeOpacity=".65"/>
      <path d="M85 190 207 140 354 171 232 222Z" fill={paint('surface')} stroke="#d2c4ff" strokeOpacity=".8"/>
      <path d="M85 190 232 222 354 171v9l-122 51-147-32Z" fill={paint('side')}/>
      <path d="M96 181 209 135 340 163 228 210Z" fill={paint('glass')} fillOpacity=".62" stroke="#e8ddff" strokeOpacity=".86"/>
      <path d="M96 181 228 210 340 163v8l-112 47-132-29Z" fill={paint('face')}/>
      <g fill="none" stroke="#e7dcff" strokeWidth="1.3" opacity=".8">
        <path d="m117 180 94-38 109 23-94 39Z"/>
        <path d="m129 181 39 8 20-9 34 7 41-17 33 7"/>
        <path d="m157 167 28 6 19-8m50 23 24-10 23 5"/>
      </g>
      <g className="prism-core">
        <path d="m161 117 56-24 61 14-56 25Z" fill={paint('glass')} stroke="#f3eaff" strokeWidth="1.5"/>
        <path d="m161 117 61 15v45l-61-15Z" fill={paint('face')} stroke="#baaaff" strokeWidth="1.3"/>
        <path d="m222 132 56-25v45l-56 25Z" fill={paint('side')} stroke="#9c87ff" strokeWidth="1.3"/>
        <path d="m173 128 38 9v27l-38-9Z" fill="#4b36b5" fillOpacity=".45" stroke="#d8c9ff" strokeOpacity=".75"/>
        <path d="m181 140 7 6-7 4m16 5 7 2m29-21 32-14v23l-32 14Z" fill="none" stroke="#ede4ff" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="m173 116 44-18 48 10-43 19Z" fill="none" stroke="#fff" strokeOpacity=".7"/>
      </g>
    </g>
    <g className="scene-sparks" fill="#e5d9ff">
      <path d="m90 106 2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5Z"/>
      <circle cx="346" cy="102" r="2.4"/><circle cx="120" cy="139" r="1.8"/>
    </g>
  </svg>
}

export default function LabReveal() {
  const id = 'prism-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const stage = useRef(null)

  function tilt(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    stage.current?.style.setProperty('--pitch', ((.5 - (event.clientY - box.top) / box.height) * 8) + 'deg')
    stage.current?.style.setProperty('--yaw', (((event.clientX - box.left) / box.width - .5) * 12) + 'deg')
  }
  function reset() {
    stage.current?.style.setProperty('--pitch', '0deg')
    stage.current?.style.setProperty('--yaw', '0deg')
  }
  return <div className="lab-reveal">
    <div className="lab-stage" onPointerMove={tilt} onPointerLeave={reset}>
      <div className="lab-stage-art" ref={stage}><PrismScene id={id}/></div>
    </div>

  </div>
}
