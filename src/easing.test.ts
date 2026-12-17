import { test, expect, describe } from 'vitest'
import { parse_easing } from './easing.ts'

describe('keywords', () => {
	test('ease', () => {
		expect(parse_easing('ease')).toEqual([0.25, 0.1, 0.25, 1])
	})

	test('ease-in', () => {
		expect(parse_easing('ease-in')).toEqual([0.42, 0, 1, 1])
	})

	test('ease-out', () => {
		expect(parse_easing('ease-out')).toEqual([0, 0, 0.58, 1])
	})

	test('ease-in-out', () => {
		expect(parse_easing('ease-in-out')).toEqual([0.42, 0, 0.58, 1])
	})
	test('linear', () => {
		expect(parse_easing('linear')).toEqual([0, 0, 1, 1])
	})
})

describe('cubic-bezier', () => {
	test('cubic-bezier(1, 0, 1, 1)', () => {
		expect(parse_easing('cubic-bezier(1, 0, 1, 1)')).toEqual([1, 0, 1, 1])
	})
	test('cubic-bezier(0.42, 0.0, 1.0, 1.0)', () => {
		expect(parse_easing('cubic-bezier(0.42, 0.0, 1.0, 1.0)')).toEqual([0.42, 0, 1, 1])
	})
	test('cubic-bezier(1, 1e-1, 1, 1)', () => {
		expect(parse_easing('cubic-bezier(1, 1e-1, 1, 1)')).toEqual([1, 0.1, 1, 1])
	})
	test('y values may be outside [0, 1]', () => {
		expect(parse_easing('cubic-bezier(0.5, -0.5, 0.5, 1.5)')).toEqual([0.5, -0.5, 0.5, 1.5])
	})
	test('CUBIC-BEZIER(0, 0, 1, 1)', () => {
		expect(parse_easing('CUBIC-BEZIER(0, 0, 1, 1)')).toEqual([0, 0, 1, 1])
	})
})

describe('unsupported', () => {
	test('var(--test)', () => {
		expect(parse_easing('var(--test)')).toBeNull()
	})
	test('var(--test, ease-in)', () => {
		expect(parse_easing('var(--test, ease-in)')).toBeNull()
	})
	test('step-start', () => {
		expect(parse_easing('step-start')).toBeNull()
	})
	test('steps(4, end)', () => {
		expect(parse_easing('steps(4, end)')).toBeNull()
	})
	test('cubic-bezier(1, var(--test), 0 0)', () => {
		expect(parse_easing('cubic-bezier(1, var(--test), 0 0)')).toBeNull()
	})
	test('cubic-bezier(1, 2, 3)', () => {
		expect(parse_easing('cubic-bezier(1, 2, 3)')).toBeNull()
	})
	test('x values outside [0, 1]', () => {
		expect.soft(parse_easing('cubic-bezier(-0.1, 0, 1, 1)')).toBeNull()
		expect.soft(parse_easing('cubic-bezier(0, 0, 1.1, 1)')).toBeNull()
	})
	test('empty arguments', () => {
		expect.soft(parse_easing('cubic-bezier(, , , )')).toBeNull()
		expect.soft(parse_easing('cubic-bezier(0, , 1, 1)')).toBeNull()
	})
	test('trailing content', () => {
		expect(parse_easing('cubic-bezier(0, 0, 1, 1) foo')).toBeNull()
	})
	test('missing commas', () => {
		expect(parse_easing('cubic-bezier(.1 .2 .3 .4)')).toBeNull()
	})
	test('too many arguments', () => {
		expect(parse_easing('cubic-bezier(0, 0, 1, 1, 1)')).toBeNull()
	})
	test('trailing comma', () => {
		expect(parse_easing('cubic-bezier(0, 0, 1, 1,)')).toBeNull()
	})
	test('non-number arguments', () => {
		expect.soft(parse_easing('cubic-bezier(0, 0, 1px, 1)')).toBeNull()
		expect.soft(parse_easing('cubic-bezier(0, 0, calc(1), 1)')).toBeNull()
	})
	test('other functions', () => {
		expect(parse_easing('linear(0, 0.5, 1)')).toBeNull()
	})
})
