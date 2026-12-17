import { DIMENSION, IDENTIFIER, NUMBER } from '@projectwallace/css-parser/nodes'
import { parse_value } from '@projectwallace/css-parser/parse-value'
import type { DimensionValue, Unit } from './types.ts'
import { str_equals } from '@projectwallace/css-parser/string-utils'

// https://developer.mozilla.org/en-US/docs/Web/CSS/absolute-size#values
const absolute_size_map = new Map([
	['xx-small', 0.6],
	['x-small', 0.75],
	['small', 0.89],
	['medium', 1],
	['large', 1.2],
	['x-large', 1.5],
	['xx-large', 2],
	['xxx-large', 3],
])

export function parse_unit(maybe_unit: string): Unit | null {
	if (str_equals('px', maybe_unit)) {
		return 'px'
	}
	if (str_equals('rem', maybe_unit)) {
		return 'rem'
	}
	return null
}

// TODO: rename everything `length` to `dimension` (breaking change, not for this PR)

/**
 * @description Parse a font-size-like length from a css value. Supports:
 * - a `<length>` in `px` or `rem`, kept as authored
 * - an `<absolute-size>` keyword (`small`, `x-large`, ...), converted to `rem`
 * - the unitless number `0`, as `0px` (a dimension requires a unit)
 * Anything else returns `null`. Use `normalize_length` to make equivalent zeros equal.
 */
export function parse_length(value: string): DimensionValue | null {
	const ast = parse_value(value)
	if (!ast.has_children || ast.child_count !== 1) {
		return null
	}
	const maybe_length = ast.first_child

	switch (maybe_length.type) {
		case DIMENSION: {
			const unit = parse_unit(maybe_length.unit)

			if (unit !== null) {
				return {
					value: Number(maybe_length.value),
					unit,
				}
			}
			break
		}
		case IDENTIFIER: {
			// https://drafts.csswg.org/css-fonts/#absolute-size-mapping, relative to `medium` (1rem)
			const name = maybe_length.name.toLowerCase()
			if (absolute_size_map.has(name)) {
				return {
					value: absolute_size_map.get(name)!,
					unit: 'rem',
				}
			}
			break
		}
		case NUMBER: {
			if (Number(maybe_length.value) === 0) {
				return {
					value: 0,
					unit: 'px',
				}
			}
			break
		}
	}

	return null
}

/** @description Normalize equivalent lengths: `0px`, `0rem` (and unitless `0`) all become `0px`. */
export function normalize_length(length: DimensionValue): DimensionValue {
	if (length.value === 0) {
		return { value: 0, unit: 'px' }
	}
	return { value: length.value, unit: length.unit }
}
