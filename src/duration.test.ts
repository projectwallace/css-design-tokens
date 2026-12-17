import { test, expect } from 'vitest'
import { parse_duration, normalize_duration } from './duration.ts'

test.each([
	['100ms', 100],
	['0.1s', 100],
	['.1s', 100],
	['1S', 1000],
	['1000MS', 1000],
	['0s', 0],
	['0ms', 0],
	['1e3ms', 1000],
	['+1s', 1000],
	['-1s', -1000],
])('%s is %d ms', (input, expected) => {
	expect(normalize_duration(parse_duration(input)!).value).toBe(expected)
})

test.each(['0', '1', 'var(--duration)', 'calc(1s * 2)', '1x', '1px', 'foo', '1s 2s', ''])(
	'%s is not a duration',
	(input) => {
		expect(parse_duration(input)).toBeNull()
	},
)

test('parse_duration keeps the authored value and unit', () => {
	expect.soft(parse_duration('0.2s')).toEqual({ value: 0.2, unit: 's' })
	expect.soft(parse_duration('200ms')).toEqual({ value: 200, unit: 'ms' })
	expect.soft(parse_duration('1S')).toEqual({ value: 1, unit: 's' })
	expect.soft(parse_duration('0s')).toEqual({ value: 0, unit: 's' })
})

test('normalize_duration converts to ms', () => {
	expect.soft(normalize_duration({ value: 0.2, unit: 's' })).toEqual({ value: 200, unit: 'ms' })
	expect.soft(normalize_duration({ value: -1, unit: 's' })).toEqual({ value: -1000, unit: 'ms' })
	expect.soft(normalize_duration({ value: 200, unit: 'ms' })).toEqual({ value: 200, unit: 'ms' })
})
