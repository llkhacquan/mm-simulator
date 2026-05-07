import React, { useState } from 'react'
import ReactDOM from 'react-dom'

export function Tooltip({ text, className = '' }: { text: string; className?: string }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const ref = React.useRef<HTMLSpanElement>(null)

  function show() {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: rect.right + 8, y: rect.top })
  }

  return (
    <span className={`inline-block ml-0.5 ${className}`}>
      <span
        ref={ref}
        className="cursor-help text-gray-500 hover:text-blue-400 text-[9px] font-bold"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
      >ⓘ</span>
      {pos && ReactDOM.createPortal(
        <span
          className="fixed z-[9999] w-56 p-2 bg-gray-800 border border-gray-600 rounded text-xs text-gray-300 leading-relaxed shadow-xl"
          style={{ left: pos.x, top: pos.y }}
        >
          {text}
        </span>,
        document.body
      )}
    </span>
  )
}
