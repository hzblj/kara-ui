import type {Meta, StoryObj} from '@storybook/react-native'
import {useEffect, useState} from 'react'
import {fn} from 'storybook/test'

import {Box} from '../../atoms/box'
import {Button} from '../../atoms/button'
import {Island} from '../../atoms/island'
import {VStack} from '../../atoms/v-stack'
import {EmptyState} from './empty-state'

const RETRY_DELAY_MS = 1500

const meta = {
  args: {
    description: 'Try a different query or clear the filters you have applied.',
    icon: 'search',
    title: 'No results',
  },
  argTypes: {icon: {control: 'select', options: ['search', 'notification', 'heart', 'warning', 'trash']}},
  component: EmptyState,
  parameters: {
    notes:
      'SwiftUI’s `ContentUnavailableView` on iOS, a Material column in its shape on Android. It brings its own host ' +
      'sized to its content, or joins the `Screen` or `Island` it sits in. It arrives natively: the state grows in ' +
      'and its lines rise after it, one `stagger` apart; with motion reduced it only fades. Remount a story to see ' +
      'it again.',
  },
  title: 'Molecules/EmptyState',
} satisfies Meta<typeof EmptyState>

export default meta

type Story = StoryObj<typeof meta>

export const TitleOnly: Story = {args: {description: undefined, icon: undefined}}

export const WithDescription: Story = {}

export const WithLink: Story = {
  args: {
    actionLabel: 'Clear filters',
    onAction: fn(),
  },
}

const Retrying = () => {
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!loading) {
      return
    }

    const timer = setTimeout(() => setLoading(false), RETRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [loading])

  return (
    <EmptyState
      actionLabel="Try again"
      description="Check your connection and try again."
      icon="warning"
      loading={loading}
      onAction={() => setLoading(true)}
      title="Something went wrong"
    />
  )
}

export const Loading: Story = {
  parameters: {notes: 'While `loading` the link gives way to a spinner: press it to retry for a moment.'},
  render: () => <Retrying />,
}

export const WithButton: Story = {
  parameters: {notes: '`action` takes native views under the text, here a `Button`, inside the same host.'},
  render: args => (
    <Island>
      <VStack bg="surface.primary" borderRadius="medium" wide>
        <EmptyState {...args} action={<Button label="Clear filters" onPress={fn()} variant="secondary" />} />
      </VStack>
    </Island>
  ),
}

export const Fill: Story = {
  parameters: {
    notes:
      '`fill` takes all the space it is given and centres the content in it. Under a native header on iOS, SwiftUI ' +
      'centres it in what the bar leaves, from the first frame.',
  },
  render: args => (
    <Box bg="surface.primary" borderRadius="medium" h={360} wide>
      <EmptyState {...args} fill />
    </Box>
  ),
}
