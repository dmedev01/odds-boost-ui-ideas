'use client'

import { useEffect, useState } from 'react'
import { OddsButton } from '@/components/betslip/odds-button'

const STEPS: [number, number, number][] = [
  [1.6, 4.1, 4.4],
  [1.65, 4.0, 4.4],
  [1.65, 4.0, 4.2],
  [1.55, 4.2, 4.6],
  [1.6, 4.1, 4.4],
]

/** Moves the prices every few seconds so reviewers can watch the up and down states. Tap one to see the selected state. */
export function OddsMovementDemo({ matchId }: { matchId: string }) {
  const [step, setStep] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2400)
    return () => clearInterval(timer)
  }, [])
  const [home, draw, away] = STEPS[step]

  return (
    <div className="grid grid-cols-3 gap-2">
      <OddsButton selectionKey={`${matchId}:1x2:1`} odds={home} label="1" ariaLabel="Home win" />
      <OddsButton selectionKey={`${matchId}:1x2:X`} odds={draw} label="X" ariaLabel="Draw" />
      <OddsButton selectionKey={`${matchId}:1x2:2`} odds={away} label="2" ariaLabel="Away win" />
    </div>
  )
}
