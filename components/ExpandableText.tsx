'use client'

import { useState } from 'react'

const PREVIEW_LENGTH = 128

export default function ExpandableText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)

  const isLong = text.length > PREVIEW_LENGTH
  const displayed = isLong && !expanded ? text.slice(0, PREVIEW_LENGTH).trimEnd() + '…' : text

  return (
    <p className="text-ink text-xs leading-relaxed">
      {displayed}
      {isLong && (
        <button
          onClick={() => setExpanded(v => !v)}
          className="ml-1.5 text-accent hover:text-accent-dim transition-colors font-display text-xs tracking-wide"
        >
          {expanded ? 'SHOW LESS' : 'SHOW MORE'}
        </button>
      )}
    </p>
  )
}
