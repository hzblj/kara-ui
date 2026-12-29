import {type TextVariant, textStyles} from '@hzblj/kara-theme'
import type {Meta, StoryObj} from '@storybook/react-native'
import {useState} from 'react'

import {Box} from '../box'
import {Island} from '../island'
import {Pressable} from '../pressable'
import {RnText} from '../rn-text'
import {RollingText} from './rolling-text'

const VARIANTS = Object.keys(textStyles) as TextVariant[]

const UNIT_PRICE = 2490

const price = (pence: number) => `£${(pence / 100).toFixed(2)}`

type StepButtonProps = {accessibilityLabel: string; label: string; onPress: () => void}

const StepButton = ({accessibilityLabel, label, onPress}: StepButtonProps) => (
  <Pressable
    accessibilityLabel={accessibilityLabel}
    align="center"
    bg="fill.tertiary"
    borderRadius="full"
    h={40}
    justify="center"
    onPress={onPress}
    w={40}
  >
    <RnText variant="headline">{label}</RnText>
  </Pressable>
)

/** A basket line: the total rolls up with every item added and down with every one taken away. */
const BasketLine = ({strikethrough = false}: {strikethrough?: boolean}) => {
  const [quantity, setQuantity] = useState(1)
  const total = quantity * UNIT_PRICE

  return (
    <Box align="center" bg="surface.primary" borderRadius="large" flexDirection="row" gap="s12" p="s16">
      <StepButton
        accessibilityLabel="Remove one"
        label="−"
        onPress={() => setQuantity(current => Math.max(1, current - 1))}
      />
      <RnText monospacedDigit variant="headline">{`${quantity} ×`}</RnText>
      <StepButton accessibilityLabel="Add one" label="+" onPress={() => setQuantity(current => current + 1)} />
      <Box flex={1} />
      <RollingText strikethrough={strikethrough} text={price(total)} value={total} variant="headingS" />
    </Box>
  )
}

const meta = {
  args: {text: '£24.90', value: 2490},
  argTypes: {
    color: {
      control: 'select',
      options: ['content.primary', 'content.secondary', 'content.accent', 'content.destructive', 'content.success'],
    },
    strikethrough: {control: 'boolean'},
    variant: {control: 'select', options: VARIANTS},
  },
  component: RollingText,
  parameters: {
    notes:
      'A formatted number whose digits roll to the next value: up while `value` grows, down while it falls. The first ' +
      'value and a new text for the same value show at once. SwiftUI’s `numericText` transition on iOS, a Compose text ' +
      'per character on Android. It takes its size from React Native layout like an `RnText` of the same string, so it ' +
      'needs no host. Change `value` and `text` together in the controls to see it roll.',
  },
  title: 'Atoms/RollingText',
} satisfies Meta<typeof RollingText>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Basket: Story = {
  parameters: {
    notes:
      'Add or take away an item: the total rolls each changed digit, and a total that gains a digit grows from its ' +
      'trailing edge. With motion reduced it changes at once.',
  },
  render: () => <BasketLine />,
}

export const Strikethrough: Story = {
  parameters: {
    notes:
      'A struck-through price still rolls. Android draws the line per character, so it breaks while a digit rolls.',
  },
  render: () => <BasketLine strikethrough />,
}

export const InsideAnIsland: Story = {
  parameters: {
    notes: 'Inside a `Screen` or an `Island` it joins that host, sized to the text.',
  },
  render: () => (
    <Island>
      <RollingText color="content.accent" text="£124.50" value={12450} variant="headline" />
    </Island>
  ),
}
