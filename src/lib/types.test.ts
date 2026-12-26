import { describe, expect, it } from 'vitest'
import { createAppData, elapsedMs, formatDuration, getLongestStreak, getMilestoneProgress, getMoneySaved, resetCurrentAttempt, isValidAppData } from './types'

describe('habit tracker calculations', () => {
  it('calculates elapsed time without depending on a running timer', () => expect(formatDuration(elapsedMs(0, 90_061_000))).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1 }))
  it('does not return negative elapsed time for a future start', () => expect(elapsedMs(200, 100)).toBe(0))
  it('calculates savings proportionally to elapsed time', () => { const d = { ...createAppData('a', 0), dailySpend: 12 }; expect(getMoneySaved(d, 43_200_000)).toBe(6) })
  it('keeps the longest completed streak after a reset', () => { const d = { ...createAppData('a', 20_000), attempts: [{ id: '1', startedAt: 0, endedAt: 10_000 }] }; expect(getLongestStreak(d, 25_000)).toBe(10_000) })
  it('calculates milestone progress', () => expect(getMilestoneProgress(43_200_000).progress).toBe(50))
  it('preserves the completed attempt when starting a new streak', () => { const d = createAppData('a', 1_000); const next = resetCurrentAttempt(d, 5_000); expect(next.attempts).toHaveLength(1); expect(next.attempts[0]).toMatchObject({ startedAt: 1_000, endedAt: 5_000 }); expect(next.currentStartAt).toBe(5_000) })
  it('retains prior attempts when resetting again', () => { const d = { ...createAppData('a', 1_000), attempts: [{ id: 'old', startedAt: 100, endedAt: 900 }] }; expect(resetCurrentAttempt(d, 5_000).attempts).toHaveLength(2) })
  it('rejects malformed backup data', () => expect(isValidAppData({ version: 1, habit: 'x' })).toBe(false))
})
