import {isScrollEdgeEffectAvailable} from '@hzblj/kara-native'
import type {Meta, StoryObj} from '@storybook/react-native'
import {useCallback, useState} from 'react'
import {type NativeScrollEvent, type NativeSyntheticEvent, Platform} from 'react-native'

import {Box} from '../../atoms/box'
import {RnScrollView} from '../../atoms/rn-scroll-view'
import {RnText} from '../../atoms/rn-text'
import {ScrollEdgeContainer} from './scroll-edge-container'

const ROWS = Array.from({length: 24}, (_, index) => `Row ${index + 1}`)

const INTRO_HEIGHT = 120
const TITLE_HEIGHT = 36
/** The content's `p="s16"` and `gap="s8"`. */
const CONTENT_PADDING = 16
const CONTENT_GAP = 8

/** Where the section title's top reaches the top bar's bottom edge: the padding, the intro and the gap above it. */
const TITLE_PINS_FROM = CONTENT_PADDING + INTRO_HEIGHT + CONTENT_GAP

const Bar = ({label}: {label: string}) => (
  <Box align="center" p="s16">
    <RnText variant="labelMedium">{label}</RnText>
  </Box>
)

const Rows = () =>
  ROWS.map(row => (
    <Box bg="surface.primary" borderRadius="small" key={row} p="s12">
      <RnText>{row}</RnText>
    </Box>
  ))

const SectionTitle = () => (
  <Box h={TITLE_HEIGHT} justify="center" px="s16">
    <RnText color="content.secondary" variant="footnoteMedium">
      Section
    </RnText>
  </Box>
)

/**
 * The pinned copy of the section title lives in the top bar, below the bar's own height, so it is not content the
 * fog would blur. `topBarOverhang` stretches the fog under it once the list passes the same offset, natively. Android
 * stacks the bars around the scroll view and draws no copy here.
 */
const PinnedTitle = () => {
  const [pinned, setPinned] = useState(false)

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const {contentInset, contentOffset} = event.nativeEvent
    setPinned(contentOffset.y + contentInset.top > TITLE_PINS_FROM)
  }, [])

  const topBar = (
    <Box pointerEvents="box-none">
      <Bar label="Top bar" />
      {Platform.OS === 'ios' ? (
        <Box
          bg={isScrollEdgeEffectAvailable() ? undefined : 'surface.secondary'}
          left={0}
          opacity={pinned ? 'o100' : 'o0'}
          pointerEvents="none"
          position="absolute"
          right={0}
          top="100%"
        >
          <SectionTitle />
        </Box>
      ) : null}
    </Box>
  )

  return (
    <ScrollEdgeContainer
      borderRadius="medium"
      h={360}
      topBar={topBar}
      topBarOverhang={TITLE_HEIGHT}
      topBarOverhangEffect="hard"
      topBarOverhangStart={TITLE_PINS_FROM}
    >
      <RnScrollView content={{gap: 's8', p: 's16'}} onScroll={onScroll} scrollEventThrottle={16}>
        <Box bg="fill.tertiary" borderRadius="medium" h={INTRO_HEIGHT} />
        <SectionTitle />
        <Rows />
      </RnScrollView>
    </ScrollEdgeContainer>
  )
}

/**
 * No `component`, like `RnView`'s story: the props that matter here — the scroll view and both bars — are React
 * elements, and those never go in `args`. The story builds the whole subtree itself.
 */
const meta = {
  parameters: {
    notes:
      'iOS 26 gives both bars the system scroll edge effect: the progressive blur under content scrolling past ' +
      'them. Below iOS 26 the bars are still inset, without the effect (check `isScrollEdgeEffectAvailable()` and ' +
      'give them a background). Android has no effect and no `contentInset`, so the bars stack above and below the ' +
      'scroll view instead of over it.',
  },
  title: 'Molecules/ScrollEdgeContainer',
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const TopAndBottomBars: Story = {
  render: () => (
    <ScrollEdgeContainer
      bottomBar={<Bar label="Bottom bar" />}
      borderRadius="medium"
      h={360}
      topBar={<Bar label="Top bar" />}
    >
      <RnScrollView content={{gap: 's8', p: 's16'}}>
        <Rows />
      </RnScrollView>
    </ScrollEdgeContainer>
  ),
}

export const HardTopEdge: Story = {
  parameters: {
    notes:
      '`topEffect="hard"` cuts the top edge sharply, with the system line under the bar, while the bottom stays ' +
      'soft (iOS 26).',
  },
  render: () => (
    <ScrollEdgeContainer
      bottomBar={<Bar label="Soft bottom" />}
      borderRadius="medium"
      h={360}
      topBar={<Bar label="Hard top" />}
      topEffect="hard"
    >
      <RnScrollView content={{gap: 's8', p: 's16'}}>
        <Rows />
      </RnScrollView>
    </ScrollEdgeContainer>
  ),
}

export const PinnedSectionTitle: Story = {
  parameters: {
    notes:
      'Scroll the section title up to the bar: a copy pins under it, and `topBarOverhang` stretches the fog over ' +
      'the copy from that offset on (`topBarOverhangStart`), with a hard edge under it (`topBarOverhangEffect`). ' +
      'The list keeps its inset (iOS 26).',
  },
  render: () => <PinnedTitle />,
}
