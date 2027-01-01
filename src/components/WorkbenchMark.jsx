import React from 'react'

export default function WorkbenchMark() {
  return <svg className="workbench-mark" viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" rx="12" fill="currentColor"/>
    <g fill="none" stroke="#17251e" strokeWidth="2.2" strokeLinejoin="round">
      <path d="m8 15 12-7 12 7-12 7z"/><path d="m8 20 12 7 12-7m-24 5 12 7 12-7"/>
    </g>
  </svg>
}
