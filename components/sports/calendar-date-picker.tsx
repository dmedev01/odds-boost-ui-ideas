'use client'

import { CalendarSearch } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CalendarDatePickerProps {
  value: string
  min: string
  max: string
  label: string
  submitLabel: string
}

/** Native date input: phones open their own calendar. Works as a plain GET form without JavaScript. */
export function CalendarDatePicker({ value, min, max, label, submitLabel }: CalendarDatePickerProps) {
  const router = useRouter()
  const go = (input: HTMLInputElement) => {
    if (input.value && input.checkValidity()) router.push(`/calendar?day=${input.value}`)
  }

  return (
    <form
      action="/calendar"
      method="get"
      onSubmit={(e) => {
        e.preventDefault()
        const input = e.currentTarget.elements.namedItem('day')
        if (input instanceof HTMLInputElement) go(input)
      }}
      className="flex items-center gap-3 rounded-xl bg-surface p-2 pl-3"
    >
      <label htmlFor="calendar-date" className="flex shrink-0 items-center gap-2 text-sm font-bold">
        <CalendarSearch className="size-4 text-primary" aria-hidden="true" />
        {label}
      </label>
      <input
        id="calendar-date"
        type="date"
        name="day"
        required
        defaultValue={value}
        min={min}
        max={max}
        onChange={(e) => go(e.currentTarget)}
        className="h-10 min-w-0 flex-1 rounded-lg bg-surface-2 px-3 text-sm font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary dark:[color-scheme:dark]"
      />
      <button type="submit" className="sr-only">
        {submitLabel}
      </button>
    </form>
  )
}
