import type {Meta, StoryObj} from '@storybook/react-native'
import {useState} from 'react'
import {useArgs} from 'storybook/preview-api'

import {Box} from '../box'
import {Chip} from '../chip'
import {Island} from '../island'
import {RnText} from '../rn-text'
import {Text} from '../text'
import {VStack} from '../v-stack'
import {RangeSlider} from './range-slider'
import type {RangeSliderProps, RangeSliderValue} from './range-slider.types'

const PRESETS: {label: string; value: RangeSliderValue}[] = [
  {label: 'Under 100', value: {lower: 0, upper: 100}},
  {label: '100 to 250', value: {lower: 100, upper: 250}},
  {label: 'Over 250', value: {lower: 250, upper: 500}},
]

const ControlledRangeSlider = (args: RangeSliderProps) => {
  const [, updateArgs] = useArgs<RangeSliderProps>()

  return (
    <Box gap="s8">
      <RangeSlider {...args} onValueChange={value => updateArgs({value})} />
      <RnText color="content.secondary" variant="footnote">
        {args.value.lower} to {args.value.upper}
      </RnText>
    </Box>
  )
}

/** A price filter: the chips set the range from outside, the slider reports every move and applies on release. */
const PriceFilter = (args: RangeSliderProps) => {
  const [, updateArgs] = useArgs<RangeSliderProps>()
  const [applied, setApplied] = useState(args.value)

  return (
    <Box gap="s12">
      <Box flexDirection="row" gap="s8" wrap="wrap">
        {PRESETS.map(preset => (
          <Chip
            key={preset.label}
            label={preset.label}
            onPress={() => {
              updateArgs({value: preset.value})
              setApplied(preset.value)
            }}
            selected={preset.value.lower === args.value.lower && preset.value.upper === args.value.upper}
          />
        ))}
      </Box>
      <RangeSlider {...args} onValueChange={value => updateArgs({value})} onValueChangeEnd={setApplied} />
      <RnText color="content.secondary" variant="footnote">
        {args.value.lower} to {args.value.upper} · applied {applied.lower} to {applied.upper}
      </RnText>
    </Box>
  )
}

const RangeSliderInIsland = (args: RangeSliderProps) => {
  const [, updateArgs] = useArgs<RangeSliderProps>()

  return (
    <Island>
      <VStack spacing="s8" wide>
        <Text variant="labelMedium">Price</Text>
        <RangeSlider {...args} onValueChange={value => updateArgs({value})} />
      </VStack>
    </Island>
  )
}

const meta = {
  args: {
    lowerAccessibilityLabel: 'Minimum price',
    max: 500,
    min: 0,
    step: 10,
    upperAccessibilityLabel: 'Maximum price',
    value: {lower: 100, upper: 350},
  },
  component: RangeSlider,
  parameters: {
    notes:
      'Two system `UISlider` thumbs over kara’s track on iOS (Liquid Glass on iOS 26), Material 3’s `RangeSlider` on ' +
      'Android. It needs no `Screen` or `Island`. While a thumb is held it ignores `value`. The accessibility labels ' +
      'are iOS only; Material labels its thumbs itself.',
  },
  render: ControlledRangeSlider,
  title: 'Atoms/RangeSlider',
} satisfies Meta<typeof RangeSlider>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const PriceFilterWithPresets: Story = {
  parameters: {
    notes:
      'The chips write `value` from outside and the thumbs follow; a drag reports every move through ' +
      '`onValueChange` and the final range once, through `onValueChangeEnd`, where a filter applies.',
  },
  render: PriceFilter,
}

export const Continuous: Story = {
  args: {fractionDigits: 2, max: 1, min: 0, step: undefined, value: {lower: 0.2, upper: 0.8}},
  parameters: {notes: 'Without a `step` the thumbs move freely; `fractionDigits` rounds what they report.'},
}

export const MinimumDistance: Story = {
  args: {minimumDistance: 100},
  parameters: {notes: 'The thumbs stay at least `minimumDistance` apart, one `step` by default.'},
}

export const Disabled: Story = {args: {disabled: true}}

export const InIsland: Story = {
  parameters: {notes: 'Inside a `Screen` or `Island` it joins that host, beside other native views.'},
  render: RangeSliderInIsland,
}
