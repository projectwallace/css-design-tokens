import { DIMENSION } from '@projectwallace/css-parser/nodes'
import { parse_value } from '@projectwallace/css-parser/parse-value'
import { str_equals } from '@projectwallace/css-parser/string-utils'
import type { BaseToken } from './types'

export type DurationValue = {
	value: number
	unit: 'ms' | 's'
}

export type DurationToken = BaseToken & {
	$type: 'duration'
	$value: DurationValue
}

/**
 * @description Parse a `<time>` as authored: `0.2s` stays `{ value: 0.2, unit: 's' }` and `200ms`
 * stays `{ value: 200, unit: 'ms' }`. Returns `null` for anything that is not a single `s` or `ms`
 * dimension, like `var()`, `calc()` or a unitless `0`. Use `normalize_duration` to convert to `ms`.
 * @see https://drafts.csswg.org/css-values/#time
 */
export function parse_duration(value: string): DurationValue | null {
	const ast = parse_value(value)
	if (ast.child_count !== 1) {
		return null
	}
	const node = ast.first_child!
	if (node.type !== DIMENSION) {
		return null
	}

	const { unit } = node
	const amount = Number(node.value)
	if (str_equals('ms', unit)) {
		return { value: amount, unit: 'ms' }
	}
	if (str_equals('s', unit)) {
		return { value: amount, unit: 's' }
	}
	return null
}

/** @description Convert a duration to milliseconds, so `0.2s` and `200ms` become equal. */
export function normalize_duration(duration: DurationValue): DurationValue {
	return { value: duration.unit === 's' ? duration.value * 1000 : duration.value, unit: 'ms' }
}
