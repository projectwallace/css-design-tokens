import { defineConfig } from 'tsdown'

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		color: 'src/color.ts',
		'color-group': 'src/color-group.ts',
		'box-shadow': 'src/box-shadow.ts',
		easing: 'src/easing.ts',
		'font-family': 'src/font-family.ts',
		'line-height': 'src/line-height.ts',
		hash: 'src/hash.ts',
		duration: 'src/duration.ts',
		dimension: 'src/dimension.ts',
	},
	platform: 'neutral',
	dts: true,
	publint: true,
})
