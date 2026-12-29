import {type TextVariant, textStyles} from '@hzblj/kara-theme'
import type {Meta, StoryObj} from '@storybook/react-native'
import {useState} from 'react'

import {Box} from '../box'
import {Pressable} from '../pressable'
import {RnText} from '../rn-text'
import {RollingNumber} from './rolling-number'

const VARIANTS = Object.keys(textStyles) as TextVariant[]

type ActionProps = {label: string; onPress: () => void}

const Action = ({label, onPress}: ActionProps) => (
  <Pressable bg="fill.tertiary" borderRadius="full" onPress={onPress} px="s16" py="s8">
    <RnText variant="subheadlineMedium">{label}</RnText>
  </Pressable>
)

/** A game's result: the score counts up from 0 once it is shown, and bonus points count on from there. */
const Score = () => {
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(1280)

  return (
    <Box align="center" bg="surface.primary" borderRadius="large" gap="s16" p="s24">
      <RnText color="content.secondary" variant="footnoteMedium">
        Your score
      </RnText>
      <RollingNumber countDuration={1200} countFrom={0} key={round} value={score} variant="displayL" />
      <Box flexDirection="row" gap="s8">
        <Action label="Bonus +250" onPress={() => setScore(current => current + 250)} />
        <Action label="Replay" onPress={() => setRound(current => current + 1)} />
      </Box>
    </Box>
  )
}

const meta = {
  args: {countDuration: 1200, countFrom: 0, value: 1280, variant: 'headingL'},
  argTypes: {
    color: {
      control: 'select',
      options: ['content.primary', 'content.secondary', 'content.accent', 'content.destructive', 'content.success'],
    },
    variant: {control: 'select', options: VARIANTS},
  },
  component: RollingNumber,
  parameters: {
    notes:
      'A whole number that counts to `value`: from `countFrom` when it mounts, over `countDuration` milliseconds, and ' +
      'from the number on screen whenever `value` changes. Each digit rolls as it changes. It is as wide as the widest ' +
      'number it shows, digits at its trailing edge, so the ones digit never moves. With motion reduced it shows the ' +
      'value at once.',
  },
  title: 'Atoms/RollingNumber',
} satisfies Meta<typeof RollingNumber>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const GameScore: Story = {
  parameters: {
    notes: 'Mount it when the count should start. A bonus counts on from the number on screen; Replay mounts it again.',
  },
  render: () => <Score />,
}

export const WithoutCount: Story = {
  args: {countDuration: 0, countFrom: undefined, value: 42},
  parameters: {
    notes: 'Without `countDuration` a new `value` goes straight there, and only its changed digits roll.',
  },
}
