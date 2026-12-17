import { test, expect, describe } from 'vitest'
import { parse_box_shadow } from './box-shadow.ts'
import { parse_color, type ColorValue } from './color.ts'

function create_px_dimension(value: number): { value: number; unit: string } {
	return {
		value,
		unit: 'px',
	}
}

function create_color_value(): ColorValue {
	return {
		colorSpace: 'srgb',
		components: [0, 0, 0],
		alpha: 1,
	}
}

test('handles invalid input', () => {
	expect.soft(parse_box_shadow('')).toBeNull()
	expect.soft(parse_box_shadow('foo')).toBeNull()
	expect.soft(parse_box_shadow('#000')).toBeNull()
	expect.soft(parse_box_shadow('2px')).toBeNull()
	expect.soft(parse_box_shadow('var(--my-var)')).toBeNull()
	expect.soft(parse_box_shadow('var(--my-var, 0px 0px 0px #000)')).toBeNull()
})

test('returns null when a part cannot be resolved statically', () => {
	expect.soft(parse_box_shadow('0 0 1px var(--color)')).toBeNull()
	expect.soft(parse_box_shadow('0 0 var(--blur) #000')).toBeNull()
	expect.soft(parse_box_shadow('0 0 calc(1px + 2px) #000')).toBeNull()
	expect.soft(parse_box_shadow('0 0 1px rgb(var(--rgb))')).toBeNull()
	expect.soft(parse_box_shadow('0 0 1px #000, 0 0 1px var(--color)')).toBeNull()
})

test('resolves keyword colors case-insensitively', () => {
	expect(parse_box_shadow('0 0 1px RED')![0]!.color).toEqual(parse_color('red'))
	expect(parse_box_shadow('0 0 1px transparent')![0]!.color).toEqual(parse_color('transparent'))
})

test('returns null for keyword colors that cannot be resolved statically', () => {
	expect.soft(parse_box_shadow('0 0 1px currentColor')).toBeNull()
	expect.soft(parse_box_shadow('0 0 1px Canvas')).toBeNull()
	expect.soft(parse_box_shadow('0 0 1px foo')).toBeNull()
	expect.soft(parse_box_shadow('0 0 1px #zzz')).toBeNull()
})

test('0px 0px 0px 0px #000', () => {
	expect(parse_box_shadow('0px 0px 0px 0px #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(0),
			offsetY: create_px_dimension(0),
			blur: create_px_dimension(0),
			spread: create_px_dimension(0),
			inset: false,
		},
	])
})

test('adds units when omitted: 0 0 0 0 #000', () => {
	expect(parse_box_shadow('0 0 0 0 #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(0),
			offsetY: create_px_dimension(0),
			blur: create_px_dimension(0),
			spread: create_px_dimension(0),
			inset: false,
		},
	])
})

test('offsetX and offsetY: 2px 4px #000', () => {
	expect(parse_box_shadow('2px 4px #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(0),
			spread: create_px_dimension(0),
			inset: false,
		},
	])
})

test('offsetX, offsetY and blur: 2px 4px 6px #000', () => {
	expect(parse_box_shadow('2px 4px 6px #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(0),
			inset: false,
		},
	])
})

test('offsetX, offsetY, blur and spread: 2px 4px 6px 8px #000', () => {
	expect(parse_box_shadow('2px 4px 6px 8px #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(8),
			inset: false,
		},
	])
})

test('inset: 2px 4px 6px 8px #000 inset', () => {
	expect(parse_box_shadow('2px 4px 6px 8px #000 inset')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(8),
			inset: true,
		},
	])
})

test('INSET: 2px 4px 6px 8px #000 inset', () => {
	expect(parse_box_shadow('2px 4px 6px 8px #000 INSET')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(8),
			inset: true,
		},
	])
})

test('2PX 4PX 0.5REM 8PX #000', () => {
	expect(parse_box_shadow('2PX 4PX 0.5REM 8PX #000')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: { value: 0.5, unit: 'rem' },
			spread: create_px_dimension(8),
			inset: false,
		},
	])
})

test('Invalid dimension: 2pt 4pt 6pt 8pt #000', () => {
	expect(parse_box_shadow('2pt 4pt 6pt 8pt #000')).toBeNull()
})

test('color in a different order: #000 2px 4px 6px 8px', () => {
	expect(parse_box_shadow('#000 2px 4px 6px 8px')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(8),
			inset: false,
		},
	])
})

test('multiple shadows', () => {
	expect(parse_box_shadow('2px 4px 6px 8px #000, 0 0 0 0 #fff inset')).toEqual([
		{
			color: create_color_value(),
			offsetX: create_px_dimension(2),
			offsetY: create_px_dimension(4),
			blur: create_px_dimension(6),
			spread: create_px_dimension(8),
			inset: false,
		},
		{
			color: parse_color('#fff'),
			offsetX: create_px_dimension(0),
			offsetY: create_px_dimension(0),
			blur: create_px_dimension(0),
			spread: create_px_dimension(0),
			inset: true,
		},
	])
})

describe('color formats', () => {
	// Generate a list of colors to test with all different color formats (hsl, oklch, color(), etc.)
	const colors = [
		'#222222',
		'hsl(1, 20%, 30%)',
		'rgb(1, 1, 1)',
		'color(display-p3 -0.6112 1.0079 -0.2192)',
		'tomato',
	]
	for (const color of colors) {
		test(`1px ${color}`, () => {
			expect(parse_box_shadow(`1px ${color}`)).toEqual([
				{
					color: parse_color(color),
					offsetX: create_px_dimension(1),
					offsetY: create_px_dimension(0),
					blur: create_px_dimension(0),
					spread: create_px_dimension(0),
					inset: false,
				},
			])
		})
	}
})

test('defaulted dimensions are not shared between shadows', () => {
	const [a, b] = parse_box_shadow('1px 1px #000, 2px 2px #000')!
	expect(a!.blur).not.toBe(b!.blur)
	expect(a!.blur).not.toBe(a!.spread)
	a!.blur!.value = 10
	expect(b!.blur!.value).toBe(0)
})
