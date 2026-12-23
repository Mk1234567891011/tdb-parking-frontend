import { describe, expect, it } from 'vitest'
import {
  APP_TIMEZONE,
  formatDateIST,
  formatTimeIST,
  formatTimeRange,
} from './formatters'

describe('IST (Asia/Kolkata) date and time formatters', () => {
  it('uses Asia/Kolkata as the application timezone', () => {
    expect(APP_TIMEZONE).toBe('Asia/Kolkata')
  })

  it('formats UTC timestamps in Asia/Kolkata (+05:30) timezone', () => {
    // 06:30 UTC == 12:00 PM IST
    const utcNoonIst = '2026-12-23T06:30:00.000Z'
    expect(formatTimeIST(utcNoonIst).toLowerCase()).toBe('12:00 pm ist')
    expect(formatDateIST(utcNoonIst)).toBe('23 Dec 2026')

    // 19:00 UTC == 00:30 AM IST on the NEXT calendar day (24 Dec 2026)
    const utcNextDayIst = '2026-12-23T19:00:00.000Z'
    expect(formatTimeIST(utcNextDayIst).toLowerCase()).toBe('12:30 am ist')
    expect(formatDateIST(utcNextDayIst)).toBe('24 Dec 2026')
  })

  it('formats time ranges in IST', () => {
    const start = '2026-12-23T00:30:00.000Z' // 06:00 AM IST
    const end = '2026-12-23T06:30:00.000Z' // 12:00 PM IST
    expect(formatTimeRange(start, end).toLowerCase()).toBe(
      '06:00 am – 12:00 pm',
    )
  })
})
