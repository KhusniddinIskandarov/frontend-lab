import React, { useId } from 'react'

// Original vector instrument: a layered orbital model, visible without an intro overlay.
export default function OrbitInstrument() {
  const id = 'orbit-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const paint = name => 'url(#' + id + '-' + name + ')'
  return <div className="instrument" aria-hidden="true">
    <div className="instrument-label"><span>FIG. 01</span><span>ORBITAL MODEL</span></div>
    <svg viewBox="0 0 440 320" className="instrument-svg" focusable="false">
      <defs>
        <radialGradient id={id + '-glow'}><stop stopColor="#b9f75d" stopOpacity=".23"/><stop offset="1" stopColor="#b9f75d" stopOpacity="0"/></radialGradient>
        <linearGradient id={id + '-top'} x2="1" y2="1"><stop stopColor="#e1ffad"/><stop offset="1" stopColor="#9cdb52"/></linearGradient>
        <linearGradient id={id + '-side'} x2="1" y2="1"><stop stopColor="#89bb4d"/><stop offset="1" stopColor="#355d39"/></linearGradient>
      </defs>
      <ellipse cx="220" cy="163" rx="205" ry="150" fill={paint('glow')}/>
      <g className="instrument-grid" fill="none" stroke="#bce791" strokeWidth=".7" opacity=".32">
        <ellipse cx="220" cy="164" rx="181" ry="100"/><ellipse cx="220" cy="164" rx="159" ry="87"/>
        <ellipse cx="220" cy="164" rx="135" ry="74"/><ellipse cx="220" cy="164" rx="109" ry="60"/>
        <path d="M30 164h380M220 37v254M59 100l322 128M59 228l322-128"/>
        <path d="M42 242l178 52 179-52M42 230l178 52 179-52M42 218l178 52 179-52"/>
      </g>
      <g className="instrument-orbit" fill="none" stroke="#c7ff7e">
        <ellipse cx="220" cy="159" rx="156" ry="50" transform="rotate(-27 220 159)" strokeWidth="1.6" opacity=".8"/>
        <ellipse cx="220" cy="159" rx="156" ry="50" transform="rotate(27 220 159)" strokeWidth="1.3" opacity=".6"/>
        <ellipse cx="220" cy="159" rx="115" ry="48" transform="rotate(76 220 159)" strokeWidth="1.2" opacity=".5"/>
        <circle cx="85" cy="212" r="5" fill="#d5ff93"/><circle cx="345" cy="101" r="4" fill="#d5ff93"/>
      </g>
      <g className="instrument-core" strokeLinejoin="round">
        <path d="m165 135 55-31 57 31-57 32z" fill={paint('top')} stroke="#e7ffbc" strokeWidth="1.5"/>
        <path d="m165 135 55 32v55l-55-32z" fill="#61914a" stroke="#b8eb82" strokeWidth="1.5"/>
        <path d="m220 167 57-32v55l-57 32z" fill={paint('side')} stroke="#a4d874" strokeWidth="1.5"/>
        <path d="m174 145 37 21v43l-37-22z" fill="none" stroke="#c6f397" opacity=".65"/>
        <path d="m229 172 39-22v34l-39 23z" fill="none" stroke="#cdf499" opacity=".7"/>
        <path d="m179 135 41-23 42 23-42 24z" fill="none" stroke="#547938" opacity=".6"/>
      </g>
      <g fill="#d0f89c" fontSize="9" fontFamily="ui-monospace, monospace" opacity=".8">
        <text x="32" y="56">X / 01</text><text x="348" y="274">Y / 02</text>
      </g>
    </svg>
    <div className="instrument-foot"><span>FIELD  /  ACTIVE</span><span>+  +  +</span></div>
  </div>
}
