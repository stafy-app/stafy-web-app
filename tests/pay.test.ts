// The web app prices entries itself (screens, CSV, PDF list): it must match the backend's
// `entry_gross` to the ban. Run: pnpm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dailyTotals, hoursOf, payOf } from '../src/features/time-tracking/timeEntries.ts'
import { fmtH } from '../src/utils/format.ts'

/** Exact reference: bani x minutes in integers, half-up. */
const exact = (minutes: number, bani: number) => Number((BigInt(bani) * BigInt(minutes) * 2n + 60n) / 120n) / 100

test('every duration up to 72 hours is priced like the backend', () => {
  for (const bani of [1, 3333, 5000, 7500, 7503, 9_999_999]) {
    for (let minutes = 1; minutes <= 72 * 60; minutes++) {
      assert.equal(payOf(minutes / 60, bani / 100), exact(minutes, bani), `${minutes} min at ${bani} bani`)
    }
  }
})

test('same cases as the backend report tests', () => {
  assert.equal(payOf(80 / 60, 75), 100)
  assert.equal(payOf(20 / 60, 50), 16.67)
  assert.equal(payOf(10 / 60, 75.03), 12.51)
})

test('month totals add up the rounded entries', () => {
  const entry = {
    time_start: '2026-03-02T09:00:00Z',
    time_end: '2026-03-02T09:20:00Z',
    rate_applied: '50.00',
    activity: { id: 1, activity_name: 'Curs' },
  }
  assert.equal(hoursOf(entry), 1 / 3)
  assert.equal(dailyTotals([entry, entry, entry], 31).gross.toFixed(2), '50.01')
})

test('durations: 2-decimal API hours show the exact minutes', () => {
  for (let minutes = 1; minutes <= 31 * 24 * 60; minutes++) {
    const sent = Math.round((minutes / 60) * 100) / 100
    assert.equal(fmtH(sent), fmtH(minutes / 60), `${minutes} min`)
  }
  assert.equal(fmtH(1.33), '1h\u00a020m')
  assert.equal(fmtH(1.999), '2h\u00a000m')
  assert.equal(fmtH(-0.5), '-0h\u00a030m')
  assert.equal(fmtH(0), '0h\u00a000m')
})
