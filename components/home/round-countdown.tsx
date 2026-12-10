'use client'

import { useEffect, useState } from 'react'

function remaining(everySec: number) {
  const left = everySec - (Math.floor(Date.now() / 1000) % everySec)
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
}

/** Rounds start on a fixed cycle, so the next start is the time left in the current cycle. */
export function RoundCountdown({ everySec }: { everySec: number }) {
  const [label, setLabel] = useState<string | null>(null)

  useEffect(() => {
    setLabel(remaining(everySec))
    const id = setInterval(() => setLabel(remaining(everySec)), 1000)
    return () => clearInterval(id)
  }, [everySec])

  return <span className="tabular-nums">{label ?? '-:--'}</span>
}
