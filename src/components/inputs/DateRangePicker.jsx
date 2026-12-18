import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { IconCalendar, IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import './DateRangePicker.css'

const pad = (value) => String(value).padStart(2, '0')

const toDateValue = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const fromDateValue = (value) => {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

const shiftDays = (date, amount) => {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1)

const getCalendarStartMonth = (value) => {
  const date = fromDateValue(value) || new Date()
  return new Date(date.getFullYear(), date.getMonth() - 1, 1)
}

const formatInputDate = (value) => {
  const date = fromDateValue(value)
  return date ? `${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${date.getFullYear()}` : 'mm/dd/yyyy'
}

const formatMonth = (date) =>
  date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

const getPresetRange = (preset, today) => {
  const weekday = (today.getDay() + 6) % 7
  const thisWeekStart = shiftDays(today, -weekday)
  const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const thisYearStart = new Date(today.getFullYear(), 0, 1)

  switch (preset) {
    case 'Today':
      return [toDateValue(today), toDateValue(today)]
    case 'Yesterday': {
      const yesterday = shiftDays(today, -1)
      return [toDateValue(yesterday), toDateValue(yesterday)]
    }
    case 'This week':
      return [toDateValue(thisWeekStart), toDateValue(today)]
    case 'Last week':
      return [toDateValue(shiftDays(thisWeekStart, -7)), toDateValue(shiftDays(thisWeekStart, -1))]
    case 'This month':
      return [toDateValue(thisMonthStart), toDateValue(today)]
    case 'Last month':
      return [
        toDateValue(new Date(today.getFullYear(), today.getMonth() - 1, 1)),
        toDateValue(shiftDays(thisMonthStart, -1)),
      ]
    case 'This year':
      return [toDateValue(thisYearStart), toDateValue(today)]
    case 'Last year':
      return [
        toDateValue(new Date(today.getFullYear() - 1, 0, 1)),
        toDateValue(new Date(today.getFullYear() - 1, 11, 31)),
      ]
    default:
      return ['', '']
  }
}

const PRESETS = [
  'Today',
  'Yesterday',
  'This week',
  'Last week',
  'This month',
  'Last month',
  'This year',
  'Last year',
  'All time',
]
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function CalendarMonth({ month, start, end, maxDate, onSelect }) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay()
  const dayCount = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const days = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ]

  return (
    <section className="date-range-picker__month" aria-label={formatMonth(month)}>
      <h3>{formatMonth(month)}</h3>
      <div className="date-range-picker__weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="date-range-picker__days">
        {days.map((day, index) => {
          if (day === null) return <span className="date-range-picker__empty-day" key={`empty-${index}`} />

          const value = toDateValue(new Date(month.getFullYear(), month.getMonth(), day))
          const isFuture = value > maxDate
          const isStart = value === start
          const isEnd = value === end
          const inRange = start && end && value > start && value < end
          const className = [
            'date-range-picker__day',
            isFuture && 'is-disabled',
            (isStart || isEnd) && 'is-selected',
            inRange && 'is-in-range',
            isStart && 'is-range-start',
            isEnd && 'is-range-end',
          ].filter(Boolean).join(' ')

          return (
            <button
              className={className}
              key={value}
              type="button"
              disabled={isFuture}
              aria-pressed={isStart || isEnd}
              aria-label={new Date(month.getFullYear(), month.getMonth(), day).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              onClick={() => onSelect(value)}
            >
              {day}
            </button>
          )
        })}
      </div>
    </section>
  )
}

function DateRangePicker({ dateFrom, dateTo, onChange }) {
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const popoverRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [draftRange, setDraftRange] = useState([dateFrom, dateTo])
  const [visibleMonth, setVisibleMonth] = useState(() => getCalendarStartMonth(dateFrom))
  const [position, setPosition] = useState(null)

  const months = useMemo(() => [
    visibleMonth,
    new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1),
  ], [visibleMonth])
  const today = toDateValue(new Date())
  const currentMonth = monthStart(new Date())
  const latestCalendarStartMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
  const canGoNext = visibleMonth < latestCalendarStartMonth

  useEffect(() => {
    if (!isOpen) return undefined

    const updatePosition = () => {
      const bounds = triggerRef.current?.getBoundingClientRect()
      if (!bounds) return
      const width = Math.min(780, window.innerWidth - 24)
      const left = Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12))
      const height = Math.min(470, window.innerHeight - 24)
      const top = window.innerWidth <= 640
        ? 12
        : bounds.bottom + height + 12 > window.innerHeight && bounds.top > height + 12
          ? bounds.top - height - 8
          : bounds.bottom + 8
      setPosition({ left, top: Math.max(12, top), width })
    }

    const closeOnOutsidePointer = (event) => {
      if (!rootRef.current?.contains(event.target) && !popoverRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    updatePosition()
    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [isOpen])

  const openPicker = (event) => {
    triggerRef.current = event.currentTarget
    setDraftRange([dateFrom, dateTo])
    setVisibleMonth(getCalendarStartMonth(dateFrom))
    setIsOpen(true)
  }

  const selectPreset = (preset) => {
    const range = getPresetRange(preset, new Date())
    setDraftRange(range)
    setVisibleMonth(getCalendarStartMonth(range[1] || range[0]))
  }

  const selectDate = (value) => {
    const [start, end] = draftRange
    if (!start || end) {
      setDraftRange([value, ''])
    } else if (value < start) {
      setDraftRange([value, start])
    } else {
      setDraftRange([start, value])
    }
  }

  const handleApply = () => {
    onChange({ dateFrom: draftRange[0], dateTo: draftRange[1] })
    setIsOpen(false)
  }

  return (
    <div className="date-range-picker" ref={rootRef}>
      <div className="form-group">
        <label className="form-label" htmlFor="bid-filter-date-from">Date From</label>
        <button
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="date-range-picker__trigger"
          id="bid-filter-date-from"
          ref={triggerRef}
          type="button"
          onClick={isOpen ? () => setIsOpen(false) : openPicker}
        >
          <span>{formatInputDate(dateFrom)}</span>
          <IconCalendar size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="bid-filter-date-to">Date To</label>
        <button
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          className="date-range-picker__trigger"
          id="bid-filter-date-to"
          type="button"
          onClick={isOpen ? () => setIsOpen(false) : openPicker}
        >
          <span>{formatInputDate(dateTo)}</span>
          <IconCalendar size={16} aria-hidden="true" />
        </button>
      </div>
      {isOpen && position && createPortal(
        <div
          aria-label="Select date range"
          className="date-range-picker__popover"
          ref={popoverRef}
          role="dialog"
          style={position}
        >
          <aside className="date-range-picker__presets" aria-label="Date range presets">
            {PRESETS.map((preset) => (
              <button key={preset} type="button" onClick={() => selectPreset(preset)}>
                {preset}
              </button>
            ))}
          </aside>
          <div className="date-range-picker__calendar-area">
            <div className="date-range-picker__navigation">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1))}
              >
                <IconChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                disabled={!canGoNext}
                onClick={() => setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1))}
              >
                <IconChevronRight size={18} />
              </button>
            </div>
            <div className="date-range-picker__months">
              {months.map((month) => (
                <CalendarMonth
                  key={`${month.getFullYear()}-${month.getMonth()}`}
                  month={month}
                  start={draftRange[0]}
                  end={draftRange[1]}
                  maxDate={today}
                  onSelect={selectDate}
                />
              ))}
            </div>
            <div className="date-range-picker__footer">
              <div className="date-range-picker__summary" aria-live="polite">
                <span>{formatInputDate(draftRange[0])}</span>
                <span aria-hidden="true">to</span>
                <span>{formatInputDate(draftRange[1])}</span>
              </div>
              <div className="date-range-picker__actions">
                <button type="button" className="date-range-picker__cancel" onClick={() => setIsOpen(false)}>
                  Cancel
                </button>
                <button type="button" className="date-range-picker__apply" onClick={handleApply}>
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}

export default DateRangePicker
