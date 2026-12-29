import type {TextVariant} from '@hzblj/kara-theme'
import type {Meta, StoryObj} from '@storybook/react-native'
import {type ReactNode, useCallback, useEffect, useState} from 'react'

import {Box} from '../box'
import {Pressable} from '../pressable'
import {RnText} from '../rn-text'
import {Skeleton} from './skeleton'
import {useSkeletonReveal} from './use-skeleton-reveal'

/** Long enough to see the shimmer, short enough to replay often. */
const LOAD_TIME = 1600

/** Loading on mount and done after `LOAD_TIME`; `reload` starts it again. */
const useSimulatedLoad = (): [boolean, () => void] => {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isLoading) {
      return
    }

    const timer = setTimeout(() => setIsLoading(false), LOAD_TIME)

    return () => clearTimeout(timer)
  }, [isLoading])

  const reload = useCallback(() => setIsLoading(true), [])

  return [isLoading, reload]
}

const Action = ({label, onPress}: {label: string; onPress: () => void}) => (
  <Pressable alignSelf="flex-start" bg="fill.tertiary" borderRadius="full" onPress={onPress} px="s16" py="s8">
    <RnText variant="labelMedium">{label}</RnText>
  </Pressable>
)

const Demo = ({children, label, onPress}: {children: ReactNode; label: string; onPress: () => void}) => (
  <Box gap="s16">
    {children}
    <Action label={label} onPress={onPress} />
  </Box>
)

const Card = ({children}: {children: ReactNode}) => (
  <Box bg="surface.primary" borderRadius="large" gap="s12" p="s16">
    {children}
  </Box>
)

const ProfileSkeleton = () => (
  <Box align="center" flexDirection="row" gap="s12">
    <Skeleton borderRadius="full" h={48} w={48} />
    <Box flex={1}>
      <Skeleton.Text lines={['60%']} variant="headline" />
      <Skeleton.Text lines={['40%']} variant="subheadline" />
    </Box>
  </Box>
)

const Profile = () => (
  <Box align="center" flexDirection="row" gap="s12">
    <Box bg="fill.accent.primary" borderRadius="full" h={48} w={48} />
    <Box flex={1}>
      <RnText variant="headline">Jana Nováková</RnText>
      <RnText color="content.secondary" variant="subheadline">
        Member since 2021
      </RnText>
    </Box>
  </Box>
)

const meta = {
  args: {h: 20, isPaused: false, tone: 'default', w: 160},
  argTypes: {
    borderRadius: {control: 'select', options: ['none', 'small', 'medium', 'large', 'full']},
    tone: {control: 'radio', options: ['default', 'strong', 'inverse']},
  },
  component: Skeleton,
  parameters: {
    notes:
      'One highlight sweeps across every bone on screen in a single slanted stream, or with `animation="pulse"` ' +
      'every bone dims and brightens in step. Leave `w` unset and a bone fills ' +
      'the row. `Skeleton.Text` lines are exactly as tall as the text they stand for. The hand-over stories reload on ' +
      'a tap: the skeleton shows at once, and the content always fades in through a soft blur. With Reduce Motion on, ' +
      'the bones hold still and the content replaces the skeleton at once.',
  },
  title: 'Atoms/Skeleton',
} satisfies Meta<typeof Skeleton>

export default meta

type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Circle: Story = {args: {borderRadius: 'full', h: 48, w: 48}}

export const Tones: Story = {
  render: () => (
    <Box gap="s12">
      <Box bg="surface.base" borderRadius="large" gap="s8" p="s16">
        <RnText variant="labelMedium">default</RnText>
        <Skeleton h={16} />
      </Box>
      <Box bg="surface.primary" borderRadius="large" gap="s8" p="s16">
        <RnText variant="labelMedium">strong</RnText>
        <Skeleton h={16} tone="strong" />
      </Box>
      <Box bg="surface.high.contrast" borderRadius="large" gap="s8" p="s16">
        <RnText color="content.on.high.contrast" variant="labelMedium">
          inverse
        </RnText>
        <Skeleton h={16} tone="inverse" />
      </Box>
    </Box>
  ),
}

const TEXT_VARIANTS: TextVariant[] = ['headingS', 'headline', 'body', 'subheadline', 'caption']

export const Text: Story = {
  parameters: {notes: 'Each skeleton next to the text it stands for: the same height at any text size.'},
  render: () => (
    <Card>
      {TEXT_VARIANTS.map(variant => (
        <Box flexDirection="row" gap="s12" key={variant}>
          <Box flex={1}>
            <Skeleton.Text lines={['100%', '60%']} variant={variant} />
          </Box>
          <Box flex={1}>
            <RnText numberOfLines={2} variant={variant}>
              {`${variant}, a line of text that wraps`}
            </RnText>
          </Box>
        </Box>
      ))}
    </Card>
  ),
}

export const LoadingCard: Story = {
  render: () => (
    <Card>
      <ProfileSkeleton />
      <Skeleton.Text lines={['100%', '100%', '70%']} variant="body" />
      <Skeleton aspectRatio={16 / 9} borderRadius="medium" />
    </Card>
  ),
}

const PulseDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()

  return (
    <Demo label="Reload" onPress={reload}>
      <Card>
        <Skeleton.Reveal animation="pulse" isLoading={isLoading} placeholder={<ProfileSkeleton />}>
          <Profile />
        </Skeleton.Reveal>
      </Card>
    </Demo>
  )
}

export const Pulse: Story = {
  parameters: {
    notes:
      '`animation="pulse"`: every bone dims to half and back once a second, all in step, as transitions.dev\'s ' +
      'skeleton loader. On a `Skeleton.Scope` or `Skeleton.Reveal` it is the default for every bone below.',
  },
  render: () => <PulseDemo />,
}

const RevealDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()

  return (
    <Demo label="Reload" onPress={reload}>
      <Card>
        <Skeleton.Reveal isLoading={isLoading} placeholder={<ProfileSkeleton />}>
          <Profile />
        </Skeleton.Reveal>
      </Card>
    </Demo>
  )
}

export const Reveal: Story = {
  parameters: {notes: '`Skeleton.Reveal`: one slot, the content crossfading over its skeleton.'},
  render: () => <RevealDemo />,
}

const ORDERS = ['Order 10482', 'Order 10377', 'Order 10291']

const OrderRow = ({title}: {title: string}) => (
  <Box gap="s4">
    <RnText variant="body">{title}</RnText>
    <RnText color="content.secondary" variant="subheadline">
      Delivered, 2 items
    </RnText>
  </Box>
)

const OrderRowSkeleton = () => (
  <Box>
    <Skeleton.Text lines={['45%']} variant="body" />
    <Skeleton.Text lines={['30%']} variant="subheadline" />
  </Box>
)

const CrossfadeDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()
  const reveal = useSkeletonReveal(isLoading)

  return (
    <Demo label="Reload" onPress={reload}>
      <Skeleton.Scope reveal={reveal}>
        <Card>
          <Skeleton.Placeholder gap="s12">
            {ORDERS.map(order => (
              <OrderRowSkeleton key={order} />
            ))}
          </Skeleton.Placeholder>
          <Skeleton.Content gap="s12">
            {ORDERS.map(order => (
              <OrderRow key={order} title={order} />
            ))}
          </Skeleton.Content>
        </Card>
      </Skeleton.Scope>
    </Demo>
  )
}

export const Crossfade: Story = {
  parameters: {
    notes:
      '`Skeleton.Scope` with `Skeleton.Placeholder` and `Skeleton.Content`: the skeleton leaves the layout where it ' +
      'was and fades out while the content fades in under it.',
  },
  render: () => <CrossfadeDemo />,
}

const CascadeDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()
  const reveal = useSkeletonReveal(isLoading)

  return (
    <Demo label="Reload" onPress={reload}>
      <Skeleton.Scope reveal={reveal}>
        <Box>
          <Skeleton.Placeholder gap="s12">
            <Skeleton borderRadius="large" h={120} />
            <Skeleton borderRadius="large" h={64} />
          </Skeleton.Placeholder>
          <Box gap="s12">
            {ORDERS.map((order, index) => (
              <Skeleton.Content enter="cascade" index={index} key={order}>
                <Card>
                  <OrderRow title={order} />
                </Card>
              </Skeleton.Content>
            ))}
          </Box>
        </Box>
      </Skeleton.Scope>
    </Demo>
  )
}

export const Cascade: Story = {
  parameters: {
    notes:
      '`enter="cascade"` for content without a matching skeleton: each block fades in one `stagger` step after the ' +
      'one before, in screen order.',
  },
  render: () => <CascadeDemo />,
}

const SlotDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()
  const [hasNote, setHasNote] = useState(false)
  const reveal = useSkeletonReveal(isLoading)

  return (
    <Box gap="s16">
      <Skeleton.Scope reveal={reveal}>
        <Card>
          <Skeleton.Slot placeholder={<Skeleton.Text lines={['50%']} variant="headline" />}>
            <RnText variant="headline">Order 10482</RnText>
          </Skeleton.Slot>
          <Skeleton.Slot placeholder={<Skeleton.Text lines={['100%', '80%']} variant="body" />}>
            <RnText variant="body">
              Two items from the spring collection, packed together and sent from the Prague warehouse. The courier
              leaves the parcel with a neighbour when nobody is home.
            </RnText>
          </Skeleton.Slot>
          <Skeleton.Slot placeholder={<Skeleton borderRadius="medium" h={48} />}>
            {hasNote ? (
              <Box bg="fill.accent.base" borderRadius="medium" p="s12">
                <RnText variant="subheadline">Leave it at the door.</RnText>
              </Box>
            ) : null}
          </Skeleton.Slot>
          <Skeleton.Slot placeholder={<Skeleton.Text lines={['35%']} variant="subheadline" />}>
            <RnText color="content.secondary" variant="subheadline">
              Delivered on 12 March
            </RnText>
          </Skeleton.Slot>
        </Card>
      </Skeleton.Scope>
      <Box flexDirection="row" gap="s8">
        <Action label="Reload" onPress={reload} />
        <Action label={hasNote ? 'Without the note' : 'With a note'} onPress={() => setHasNote(value => !value)} />
      </Box>
    </Box>
  )
}

export const SlotMorph: Story = {
  parameters: {
    notes:
      '`Skeleton.Slot` per section: each slot resizes from its skeleton to its content and the rest slide with it. The ' +
      'skeleton fades out before the content fades in, so the card needs no colour to match. The note section has no ' +
      'data by default, so it collapses; reload with a note to see it grow instead.',
  },
  render: () => <SlotDemo />,
}

type RowState = {id: string; isLoading: boolean}

const ROW_IDS = ['a', 'b', 'c', 'd']

const SlotRowsDemo = () => {
  const [rows, setRows] = useState<RowState[]>(() => ROW_IDS.map(id => ({id, isLoading: true})))

  const load = useCallback(() => {
    setRows(ROW_IDS.map(id => ({id, isLoading: true})))
    ROW_IDS.forEach((id, index) => {
      setTimeout(
        () => setRows(current => current.map(row => (row.id === id ? {...row, isLoading: false} : row))),
        600 + index * 400
      )
    })
  }, [])

  useEffect(load, [load])

  return (
    <Demo label="Reload" onPress={load}>
      <Card>
        {rows.map((row, index) => (
          <Skeleton.Slot id={row.id} isLoading={row.isLoading} key={row.id} placeholder={<OrderRowSkeleton />}>
            <OrderRow title={ORDERS[index % ORDERS.length] ?? ''} />
          </Skeleton.Slot>
        ))}
      </Card>
    </Demo>
  )
}

export const SlotRows: Story = {
  parameters: {notes: '`Skeleton.Slot isLoading` drives each row on its own, the way a list loads its rows.'},
  render: () => <SlotRowsDemo />,
}

const ListRowDemo = () => {
  const [isLoading, reload] = useSimulatedLoad()
  const reveal = useSkeletonReveal(isLoading)

  return (
    <Demo label="Reload" onPress={reload}>
      <Skeleton.Scope reveal={reveal}>
        <Box gap="s8">
          {reveal.isContentShown
            ? ORDERS.map(order => (
                <Skeleton.Crossfade
                  bg="surface.primary"
                  borderRadius="large"
                  key={order}
                  p="s16"
                  placeholder={
                    <Box p="s16">
                      <OrderRowSkeleton />
                    </Box>
                  }
                >
                  <Box align="center" flexDirection="row" gap="s12">
                    <Skeleton.Fade flex={1}>
                      <OrderRow title={order} />
                    </Skeleton.Fade>
                    <Skeleton.Fade>
                      <RnText color="content.tertiary" variant="headline">
                        ›
                      </RnText>
                    </Skeleton.Fade>
                  </Box>
                </Skeleton.Crossfade>
              ))
            : ORDERS.map(order => (
                <Box bg="surface.primary" borderRadius="large" key={order} p="s16">
                  <OrderRowSkeleton />
                </Box>
              ))}
        </Box>
      </Skeleton.Scope>
    </Demo>
  )
}

export const ListRows: Story = {
  parameters: {
    notes:
      'For a list that drops its skeleton rows as soon as the data arrives: each real row comes with a copy of its ' +
      'skeleton over it, which fades out while the text and the chevron in `Skeleton.Fade` fade in. The cards stay.',
  },
  render: () => <ListRowDemo />,
}

const PauseDemo = () => {
  const [isPaused, setIsPaused] = useState(false)

  return (
    <Demo label={isPaused ? 'Resume' : 'Pause'} onPress={() => setIsPaused(value => !value)}>
      <Skeleton.Pause isPaused={isPaused}>
        <Card>
          <ProfileSkeleton />
          <Skeleton.Text lines={['100%', '70%']} variant="body" />
        </Card>
      </Skeleton.Pause>
    </Demo>
  )
}

export const Pause: Story = {
  parameters: {
    notes:
      '`Skeleton.Pause` holds every bone below it still: pass whether the screen is focused, or true in an end-to-end ' +
      'build, so nothing loops while a test waits for the screen to settle.',
  },
  render: () => <PauseDemo />,
}
