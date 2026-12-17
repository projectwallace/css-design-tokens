import { test, expect, describe } from 'vitest'
import { parse_line_height, normalize_line_height } from './line-height.ts'

test('`normal` keyword', () => {
	expect(parse_line_height('normal')).toEqual(1.2)
})

test('other keywords', () => {
	expect.soft(parse_line_height('inherit')).toEqual(null)
	expect.soft(parse_line_height('initial')).toEqual(null)
	expect.soft(parse_line_height('unset')).toEqual(null)
	expect.soft(parse_line_height('revert')).toEqual(null)
	expect.soft(parse_line_height('revert-layer')).toEqual(null)
})

test('percentage', () => {
	expect.soft(parse_line_height('120%')).toEqual(1.2)
	expect.soft(parse_line_height('0%')).toEqual(0)
	expect.soft(parse_line_height('1.1%')).toEqual(1.1 / 100) // ugh, floating point math
	expect.soft(parse_line_height('2e2%')).toEqual(2)
})

test('number', () => {
	expect.soft(parse_line_height('1')).toEqual(1)
	expect.soft(parse_line_height('1.0')).toEqual(1)
	expect.soft(parse_line_height('1.1')).toEqual(1.1)
	expect.soft(parse_line_height('1e2')).toEqual(100)
})

test('dimensions with spec-compliant units', () => {
	expect.soft(parse_line_height('1px')).toEqual({ value: 1, unit: 'px' })
	expect.soft(parse_line_height('1rem')).toEqual({ value: 1, unit: 'rem' })
	expect.soft(parse_line_height('1.1px')).toEqual({ value: 1.1, unit: 'px' })
	expect.soft(parse_line_height('100px')).toEqual({ value: 100, unit: 'px' })
	expect.soft(parse_line_height('1e2rem')).toEqual({ value: 100, unit: 'rem' })
	expect.soft(parse_line_height('1REM')).toEqual({ value: 1, unit: 'rem' })
	expect.soft(parse_line_height('1PX')).toEqual({ value: 1, unit: 'px' })
})

test('dimensions with unsupported units', () => {
	expect.soft(parse_line_height('1em')).toEqual(null)
	expect.soft(parse_line_height('1cm')).toEqual(null)
	expect.soft(parse_line_height('1e2em')).toEqual(null)
})

test('zero', () => {
	expect.soft(parse_line_height('0%')).toEqual(0)
	expect.soft(parse_line_height('0.0%')).toEqual(0)
	expect.soft(parse_line_height('0')).toEqual(0)
	expect.soft(parse_line_height('0.0')).toEqual(0)
})

test('zero dimensions are parsed as authored', () => {
	expect.soft(parse_line_height('0px')).toEqual({ value: 0, unit: 'px' })
	expect.soft(parse_line_height('0.0rem')).toEqual({ value: 0, unit: 'rem' })
})

describe('normalize_line_height', () => {
	test('zero dimensions become the number 0', () => {
		expect.soft(normalize_line_height({ value: 0, unit: 'px' })).toBe(0)
		expect.soft(normalize_line_height({ value: 0, unit: 'rem' })).toBe(0)
	})

	test('leaves other values untouched', () => {
		expect.soft(normalize_line_height(0)).toBe(0)
		expect.soft(normalize_line_height(1.5)).toBe(1.5)
		expect.soft(normalize_line_height({ value: 1.5, unit: 'rem' })).toEqual({
			value: 1.5,
			unit: 'rem',
		})
	})
})

test('unprocessable values', () => {
	expect.soft(parse_line_height('var(--my-line-height)')).toEqual(null)
	expect.soft(parse_line_height('var(--my-line-height, 1.2)')).toEqual(null)
})
