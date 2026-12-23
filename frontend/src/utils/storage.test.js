import { afterEach, expect, it, vi } from 'vitest'
import { loadState, resetState } from './storage'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it('rejects incomplete saved records and restores the demo after reset', async () => {
  vi.useFakeTimers()
  let saved = null
  vi.stubGlobal('localStorage', {
    getItem: () => saved,
    setItem: (_, value) => {
      saved = value
    },
  })
  const initial = loadState()
  await vi.runAllTimersAsync()
  const seed = await initial
  for (const change of [
    { assignments: [null] },
    { users: [] },
    { submissions: null },
    { submissions: { as1: null } },
  ]) {
    saved = JSON.stringify({ ...seed, ...change })
    const check = expect(loadState()).rejects.toThrow('unexpected format')
    await vi.runAllTimersAsync()
    await check
  }
  const reset = resetState()
  await vi.runAllTimersAsync()
  expect(JSON.parse(saved)).toEqual(await reset)
})
