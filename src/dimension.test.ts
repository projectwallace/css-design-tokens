import { test, expect, describe } from 'vitest'
import { parse_dimension, normalize_dimension } from './dimension.ts'

test('px values', () => {
	expect.soft(parse_dimension('1px')).toEqual({ value: 1, unit: 'px' })
	expect.soft(parse_dimension('1.5px')).toEqual({ value: 1.5, unit: 'px' })
	expect.soft(parse_dimension('.5px')).toEqual({ value: 0.5, unit: 'px' })
	expect.soft(parse_dimension('1e2px')).toEqual({ value: 100, unit: 'px' })
})

test('rem values', () => {
	expect.soft(parse_dimension('1rem')).toEqual({ value: 1, unit: 'rem' })
	expect.soft(parse_dimension('1.5rem')).toEqual({ value: 1.5, unit: 'rem' })
	expect.soft(parse_dimension('.5rem')).toEqual({ value: 0.5, unit: 'rem' })
	expect.soft(parse_dimension('1e2rem')).toEqual({ value: 100, unit: 'rem' })
})

test('absolute size keywords', () => {
	expect.soft(parse_dimension('xx-small')).toEqual({ value: 0.6, unit: 'rem' })
	expect.soft(parse_dimension('x-small')).toEqual({ value: 0.75, unit: 'rem' })
	expect.soft(parse_dimension('small')).toEqual({ value: 0.89, unit: 'rem' })
	expect.soft(parse_dimension('medium')).toEqual({ value: 1, unit: 'rem' })
	expect.soft(parse_dimension('large')).toEqual({ value: 1.2, unit: 'rem' })
	expect.soft(parse_dimension('x-large')).toEqual({ value: 1.5, unit: 'rem' })
	expect.soft(parse_dimension('xx-large')).toEqual({ value: 2, unit: 'rem' })
	expect.soft(parse_dimension('xxx-large')).toEqual({ value: 3, unit: 'rem' })
})

test('unitless 0', () => {
	expect.soft(parse_dimension('0')).toEqual({ value: 0, unit: 'px' })
	expect.soft(parse_dimension('0.0')).toEqual({ value: 0, unit: 'px' })
	expect.soft(parse_dimension('+0')).toEqual({ value: 0, unit: 'px' })
})

test('invalid values', () => {
	expect.soft(parse_dimension('')).toBeNull()
	expect.soft(parse_dimension('1')).toBeNull()
	expect.soft(parse_dimension('1.5')).toBeNull()
})

test('unsupported units', () => {
	expect.soft(parse_dimension('100%')).toBeNull()
	expect.soft(parse_dimension('100vh')).toBeNull()
	expect.soft(parse_dimension('1em')).toBeNull()
})

test('unsupported keywords', () => {
	expect.soft(parse_dimension('normal')).toBeNull()
	expect.soft(parse_dimension('smaller')).toBeNull()
	expect.soft(parse_dimension('inherit')).toBeNull()
	expect.soft(parse_dimension('larger')).toBeNull()
})

test('zero dimensions are parsed as authored', () => {
	expect.soft(parse_dimension('0px')).toEqual({ value: 0, unit: 'px' })
	expect.soft(parse_dimension('0rem')).toEqual({ value: 0, unit: 'rem' })
})

describe('normalize_dimension', () => {
	test('zero in any unit becomes 0px', () => {
		expect.soft(normalize_dimension({ value: 0, unit: 'px' })).toEqual({ value: 0, unit: 'px' })
		expect.soft(normalize_dimension({ value: 0, unit: 'rem' })).toEqual({ value: 0, unit: 'px' })
	})

	test('leaves non-zero dimensions untouched', () => {
		expect
			.soft(normalize_dimension({ value: 1.5, unit: 'rem' }))
			.toEqual({ value: 1.5, unit: 'rem' })
		expect.soft(normalize_dimension({ value: 16, unit: 'px' })).toEqual({ value: 16, unit: 'px' })
	})
})
