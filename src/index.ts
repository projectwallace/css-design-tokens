import { analyze, type CountMap, type ResultOf } from '@projectwallace/css-analyzer'
import {
	colors,
	font_sizes,
	font_families,
	line_heights,
	gradients,
	box_shadows,
	border_radiuses,
	durations,
	timing_functions,
	type CountOptions,
} from '@projectwallace/css-analyzer/collectors'
import { group_colors } from './color-group.ts'
import { parse_box_shadow, type ShadowToken } from './box-shadow.ts'
import { parse_easing, type CubicBezierToken } from './easing.ts'
import { parse_font_family, type FontFamilyToken } from './font-family.ts'
import { hash } from './hash.ts'
import { parse_line_height, normalize_line_height } from './line-height.ts'
import { parse_dimension, normalize_dimension } from './dimension.ts'
import { parse_duration, normalize_duration, type DurationToken } from './duration.ts'
import {
	EXTENSION_AUTHORED_AS,
	EXTENSION_USAGE_COUNT,
	EXTENSION_CSS_PROPERTIES,
	type DimensionToken,
	type NumberToken,
	type UnparsedToken,
	type BaseToken,
} from './types.ts'
import { parse_color, type ColorToken } from './color.ts'

//#region deprecated exported functions and types
export {
	/** @deprecated Use `parse_color` instead */
	color_to_token,
} from './color.ts'

export type { Easing, CubicBezierToken } from './easing.ts'
export type { ColorSpace, ColorToken, ColorValue, ColorComponent } from './color.ts'
export type { ShadowValue, ShadowToken } from './box-shadow.ts'
export type { FontFamilyToken } from './font-family.ts'
export type { DurationToken, DurationValue } from './duration.ts'
//#endregion

export { parse_color } from './color.ts'
export { parse_box_shadow } from './box-shadow.ts'
export { parse_easing } from './easing.ts'
export { parse_font_family } from './font-family.ts'
export { parse_dimension, normalize_dimension } from './dimension.ts'
export { parse_line_height, normalize_line_height } from './line-height.ts'
export { parse_duration, normalize_duration } from './duration.ts'

export {
	EXTENSION_AUTHORED_AS,
	EXTENSION_USAGE_COUNT,
	EXTENSION_CSS_PROPERTIES,
	type BaseToken,
	type DimensionValue,
	type DimensionToken,
	type NumberToken,
	type UnparsedToken,
} from './types.ts'

export function css_to_tokens(css: string): Tokens {
	return analysis_to_tokens(analyze(css, create_collectors()))
}

/** The analyzer collectors that `analysis_to_tokens` needs */
export type Collectors = {
	colors: ReturnType<typeof colors<{ contexts: true }>>
	font_sizes: ReturnType<typeof font_sizes>
	font_families: ReturnType<typeof font_families>
	line_heights: ReturnType<typeof line_heights>
	gradients: ReturnType<typeof gradients>
	box_shadows: ReturnType<typeof box_shadows>
	border_radiuses: ReturnType<typeof border_radiuses>
	durations: ReturnType<typeof durations>
	timing_functions: ReturnType<typeof timing_functions>
}

export function create_collectors(options: Pick<CountOptions, 'locations'> = {}): Collectors {
	return {
		colors: colors({ ...options, contexts: true }),
		font_sizes: font_sizes(options),
		font_families: font_families(options),
		line_heights: line_heights(options),
		gradients: gradients(options),
		box_shadows: box_shadows(options),
		border_radiuses: border_radiuses(options),
		durations: durations(options),
		timing_functions: timing_functions(options),
	}
}

/** The analyzer result that `analysis_to_tokens` consumes */
export type CssAnalysis = ResultOf<Collectors>

type TokenID = string

export type Tokens = {
	color: Record<TokenID, ColorToken>
	font_size: Record<TokenID, DimensionToken | UnparsedToken>
	font_family: Record<TokenID, FontFamilyToken | UnparsedToken>
	line_height: Record<TokenID, DimensionToken | NumberToken | UnparsedToken>
	gradient: Record<TokenID, UnparsedToken>
	box_shadow: Record<TokenID, ShadowToken | UnparsedToken>
	radius: Record<TokenID, UnparsedToken>
	duration: Record<TokenID, DurationToken | UnparsedToken>
	easing: Record<TokenID, CubicBezierToken | UnparsedToken>
}

type Parsed<T extends BaseToken> = {
	/** Value to dedupe on, so equivalent notations merge into a single token */
	key: string | number
	token: Omit<T, '$extensions'>
}

/**
 * Turn a collection of authored values into tokens. Values that `parse` can't handle become
 * unparsed tokens; parsed values that share a `key` are merged and their usage counts summed.
 */
function to_tokens<T extends BaseToken = never>(
	prefix: string,
	unique: CountMap,
	parse?: (value: string) => Parsed<T> | null,
): Record<TokenID, T | UnparsedToken> {
	const tokens = Object.create(null) as Record<TokenID, T | UnparsedToken>

	for (const [authored, { count }] of unique) {
		const extensions = {
			[EXTENSION_AUTHORED_AS]: authored,
			[EXTENSION_USAGE_COUNT]: count,
		}
		const parsed = parse?.(authored) ?? null

		if (parsed === null) {
			tokens[`${prefix}-${hash(authored)}`] = {
				$value: authored,
				$extensions: extensions,
			}
			continue
		}

		const name = `${prefix}-${hash(parsed.key)}`
		if (tokens[name]) {
			tokens[name].$extensions[EXTENSION_USAGE_COUNT] += extensions[EXTENSION_USAGE_COUNT]
		} else {
			tokens[name] = { ...parsed.token, $extensions: extensions } as T
		}
	}
	return tokens
}

export function analysis_to_tokens(analysis: CssAnalysis): Tokens {
	return {
		color: (() => {
			const colors = Object.create(null) as Record<TokenID, ColorToken>
			const unique = analysis.colors.unique
			const color_groups = group_colors(unique.keys())

			// Build a color -> properties lookup once, instead of scanning every context for every color
			const properties_per_color = new Map<string, Set<string>>()
			for (const [property, collection] of analysis.colors.by_context) {
				for (const color of collection.unique.keys()) {
					const properties = properties_per_color.get(color)
					if (properties === undefined) {
						properties_per_color.set(color, new Set([property]))
					} else {
						properties.add(property)
					}
				}
			}

			for (const [group, group_colors] of color_groups) {
				for (const color of group_colors) {
					const color_token = parse_color(color)
					const count = unique.get(color)!.count

					if (color_token !== null) {
						const { colorSpace, components, alpha } = color_token
						const name = `${group}-${hash([colorSpace, ...components, alpha].join(','))}`

						const new_properties = properties_per_color.get(color) ?? new Set<string>()

						if (colors[name]) {
							const old_properties = colors[name].$extensions[EXTENSION_CSS_PROPERTIES]
							colors[name].$extensions[EXTENSION_CSS_PROPERTIES] = Array.from(
								new Set(old_properties).union(new_properties),
							)
							colors[name].$extensions[EXTENSION_USAGE_COUNT] += count
						} else {
							colors[name] = {
								$type: 'color',
								$value: color_token,
								$extensions: {
									[EXTENSION_AUTHORED_AS]: color,
									[EXTENSION_USAGE_COUNT]: count,
									[EXTENSION_CSS_PROPERTIES]: Array.from(new_properties),
								},
							}
						}
					}
				}
			}
			return colors
		})(),
		font_size: to_tokens<DimensionToken>('fontSize', analysis.font_sizes.unique, (value) => {
			const authored = parse_dimension(value)
			if (authored === null) {
				return null
			}
			const parsed = normalize_dimension(authored)
			return {
				key: parsed.value.toString() + parsed.unit,
				token: { $type: 'dimension', $value: parsed },
			}
		}),
		font_family: to_tokens<FontFamilyToken>(
			'fontFamily',
			analysis.font_families.unique,
			(value) => {
				const parsed = parse_font_family(value)
				if (!parsed) {
					return null
				}
				// Dedupe on the full (normalized) stack: `Arial, serif` and `Arial, sans-serif` are different tokens
				return {
					key: parsed.join(','),
					token: { $type: 'fontFamily', $value: parsed },
				}
			},
		),
		line_height: to_tokens<DimensionToken | NumberToken>(
			'lineHeight',
			analysis.line_heights.unique,
			(value) => {
				const authored = parse_line_height(value)
				if (authored === null) {
					return null
				}
				const parsed = normalize_line_height(authored)
				if (typeof parsed === 'number') {
					return { key: parsed, token: { $type: 'number', $value: parsed } }
				}
				// parse_line_height only returns px or rem dimensions
				return {
					key: parsed.value.toString() + parsed.unit,
					token: { $type: 'dimension', $value: parsed },
				}
			},
		),
		gradient: to_tokens('gradient', analysis.gradients.unique),
		box_shadow: to_tokens<ShadowToken>('boxShadow', analysis.box_shadows.unique, (value) => {
			const parsed = parse_box_shadow(value)
			if (parsed === null) {
				return null
			}
			// Dedupe on the parsed value so equivalent notations (`0 0 0 #000` vs `0px 0px #000000`) merge
			return {
				key: JSON.stringify(parsed),
				token: { $type: 'shadow', $value: parsed.length === 1 ? parsed[0]! : parsed },
			}
		}),
		radius: to_tokens('radius', analysis.border_radiuses.unique),
		duration: to_tokens<DurationToken>('duration', analysis.durations.unique, (value) => {
			const authored = parse_duration(value)
			if (authored === null) {
				return null
			}
			// Dedupe on milliseconds so `0.2s` and `200ms` merge
			const parsed = normalize_duration(authored)
			return {
				key: parsed.value,
				token: { $type: 'duration', $value: parsed },
			}
		}),
		easing: to_tokens<CubicBezierToken>('easing', analysis.timing_functions.unique, (value) => {
			const parsed = parse_easing(value)
			if (parsed === null) {
				return null
			}
			// Dedupe on the parsed value so `ease` and `cubic-bezier(0.25, 0.1, 0.25, 1)` merge
			return {
				key: parsed.join(','),
				token: { $value: parsed, $type: 'cubicBezier' },
			}
		}),
	}
}
