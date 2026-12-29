import {CodeBlock} from '../../ui/code-block'
import type {Guide} from './guide'
import {Callout, Hero, List, P, Section, Table} from './parts'

const BONES_USAGE = `<Box flexDirection="row" gap="s12">
  <Skeleton borderRadius="full" h={48} w={48} />
  <Box flex={1}>
    <Skeleton.Text lines={['60%']} variant="headline" />
    <Skeleton.Text lines={['100%', '40%']} variant="body" />
  </Box>
</Box>

<Skeleton aspectRatio={4 / 3} borderRadius="large" />
<Skeleton tone="inverse" h={16} w={120} />`

const REVEAL_USAGE = `<Skeleton.Reveal isLoading={isLoading} placeholder={<ProfileSkeleton />}>
  <Profile user={user} />
</Skeleton.Reveal>`

const CROSSFADE_USAGE = `const {data, isLoading} = useOrdersQuery()
const reveal = useSkeletonReveal(isLoading)

<Skeleton.Scope reveal={reveal}>
  <Skeleton.Placeholder gap="s12">
    <OrderRowSkeleton />
    <OrderRowSkeleton />
  </Skeleton.Placeholder>
  <Skeleton.Content gap="s12">
    {data?.orders.map(order => <OrderRow key={order.id} order={order} />)}
  </Skeleton.Content>
</Skeleton.Scope>`

const CASCADE_USAGE = `<Skeleton.Scope reveal={reveal}>
  <Skeleton.Placeholder>
    <Skeleton borderRadius="large" h={160} />
  </Skeleton.Placeholder>
  <Skeleton.Content enter="cascade" index={0}><Hero /></Skeleton.Content>
  <Skeleton.Content enter="cascade" index={1}><Rail /></Skeleton.Content>
  <Skeleton.Content enter="cascade" index={2}><Brands /></Skeleton.Content>
</Skeleton.Scope>`

const SLOT_USAGE = `<Skeleton.Scope reveal={reveal}>
  <Skeleton.Slot placeholder={<Skeleton.Text lines={['50%']} variant="headline" />}>
    <RnText variant="headline">{order?.title}</RnText>
  </Skeleton.Slot>
  <Skeleton.Slot placeholder={<Skeleton borderRadius="medium" h={48} />}>
    {order?.note ? <Note note={order.note} /> : null}
  </Skeleton.Slot>
</Skeleton.Scope>`

const ROWS_USAGE = `// The list drops its skeleton rows at once; each real row brings a copy of its skeleton
{reveal.isContentShown
  ? orders.map(order => (
      <Skeleton.Crossfade key={order.id} placeholder={<OrderRowSkeleton />}>
        <Skeleton.Fade>
          <RnText>{order.title}</RnText>
        </Skeleton.Fade>
      </Skeleton.Crossfade>
    ))
  : skeletonRows}

// Rows that load one by one
<Skeleton.Slot id={row.id} isLoading={!row.data} placeholder={<OrderRowSkeleton />}>
  <OrderRow order={row.data} />
</Skeleton.Slot>`

const WAITS_USAGE = `const reveal = useSkeletonReveal(isLoading, {waitsForContent: true})

<Skeleton.Scope reveal={reveal}>
  <Skeleton.Placeholder><GallerySkeleton /></Skeleton.Placeholder>
  <Skeleton.Content>
    <Gallery onFirstImageLoad={reveal.markContentReady} photos={photos} />
  </Skeleton.Content>
</Skeleton.Scope>`

const PULSE_USAGE = `<Skeleton.Scope animation="pulse" reveal={reveal}>
  <Skeleton.Placeholder gap="s12">{skeletonRows}</Skeleton.Placeholder>
  <Skeleton.Content gap="s12">{rows}</Skeleton.Content>
</Skeleton.Scope>`

const PAUSE_USAGE = `import {useIsFocused} from '@react-navigation/native'

const isFocused = useIsFocused()

<Skeleton.Pause isPaused={!isFocused || IS_E2E}>
  <OrdersScreen />
</Skeleton.Pause>`

export const loading: Guide = {
  Content: () => (
    <>
      <Hero id="loading" kicker="Core concepts" title="Loading states">
        <P>
          {
            'A screen that loads shows a skeleton shaped like its content, then hands over to the content with a crossfade or a morph. `useSkeletonReveal` decides when; every piece of `Skeleton` reads that from the nearest `Skeleton.Scope`.'
          }
        </P>
      </Hero>

      <Section id="bones" title="Bones">
        <P>
          {
            'Draw the skeleton from bones in the layout of the real content. Keep the cards and surfaces real; only the leaves become bones.'
          }
        </P>
        <CodeBlock code={BONES_USAGE} language="tsx" />
        <List
          items={[
            'One highlight sweeps across every bone on screen in a single slanted stream, or the bones pulse (see below).',
            'A bone without `w` fills the row. Wrap a layout in `Skeleton` to make the whole of it one bone.',
            '`Skeleton.Text` lines are as tall as the text they stand for, at the user’s text size.',
          ]}
        />
        <Table
          columns={['`tone`', 'Use it on', 'Fill']}
          rows={[
            ['`default`', 'a page or a card', '`fill.quaternary`'],
            ['`strong`', 'a grey surface, where `default` is too faint', '`fill.secondary`'],
            ['`inverse`', '`surface.high.contrast`', '`fill.inverse`'],
          ]}
        />
      </Section>

      <Section id="animation" title="Shimmer or pulse">
        <P>{'`animation` sets how bones show that they are loading.'}</P>
        <Table
          columns={['`animation`', 'What the bones do']}
          rows={[
            ['`shimmer` (default)', 'one highlight sweeps across every bone on screen'],
            [
              '`pulse`',
              'every bone dims to half and back once a second, all in step, as transitions.dev’s skeleton loader',
            ],
          ]}
        />
        <CodeBlock code={PULSE_USAGE} language="tsx" />
        <List
          items={[
            'Set it on `Skeleton.Scope` or `Skeleton.Reveal` for every bone below, or on one `Skeleton` or `Skeleton.Text`.',
            'A bone’s own `animation` wins over its scope’s; a nested scope inherits from the one above.',
            'A bone that mounts late joins the pulse in step with the rest.',
            'The reveal is the same for both.',
          ]}
        />
      </Section>

      <Section id="choosing" title="Which hand-over">
        <Table
          columns={['Screen', 'Use', 'What happens']}
          rows={[
            ['One block: a card, a header', '`Skeleton.Reveal`', 'the content crossfades over its skeleton'],
            [
              'A skeleton that mirrors the UI',
              '`Skeleton.Scope` with `Skeleton.Placeholder` and `Skeleton.Content`',
              'the same crossfade, for a whole screen',
            ],
            [
              'A list, or content with no matching skeleton',
              '`Skeleton.Content enter="cascade"`',
              'blocks fade in one after another, in screen order',
            ],
            [
              'Sections whose height the data decides',
              '`Skeleton.Slot`',
              'each section resizes from its skeleton to its content, and empty ones collapse',
            ],
            [
              'A list that drops its skeleton rows at once',
              '`Skeleton.Crossfade` and `Skeleton.Fade`',
              'each row brings a copy of its skeleton, which fades out while its text fades in',
            ],
          ]}
        />
      </Section>

      <Section id="reveal" title="One block">
        <CodeBlock code={REVEAL_USAGE} language="tsx" />
      </Section>

      <Section id="motion" title="How it moves">
        <List
          items={[
            'A hand-over takes `slow` (400 ms), eased in and out.',
            'The skeleton fades out over the first 60 %, and the content fades in over the last 75 %.',
            'Neither sits at half for long, so loaded text never lies over bars you can still read.',
            'In `Skeleton.Reveal` and `Skeleton.Content` both pass through a light blur, at most 2 pt: the skeleton blurs away, the content comes into focus.',
            'On iOS the blur covers the skeleton’s frame, so content that reaches past it only fades there.',
            'Android below 12 has no blur and only fades.',
            'List rows (`Skeleton.Crossfade`) and morphing sections (`Skeleton.Slot`) fade on the same timing, without the blur.',
            'The highlight fades away first, in `quick` (150 ms), rather than sweeping on over a skeleton on its way out.',
            'Loading again brings the skeleton back in the same frame, with no fade.',
          ]}
        />
      </Section>

      <Section id="crossfade" title="A whole screen">
        <P>{'Time it with `useSkeletonReveal` and hand the result to `Skeleton.Scope`.'}</P>
        <CodeBlock code={CROSSFADE_USAGE} language="tsx" />
        <List
          items={[
            'The skeleton shows at once, with no fade, on mount and whenever loading starts again.',
            'The content always crossfades in, however fast it came.',
            'The skeleton leaves the layout where it was while it fades, so nothing moves.',
            'Placeholder and content are siblings in one parent; `Skeleton.Content` renders only once revealed.',
          ]}
        />
      </Section>

      <Section id="cascade" title="Blocks in turn">
        <P>
          {
            'Give each block its `index` in screen order. Each comes in one `stagger` step (40 ms) after the one before, up to 8 steps.'
          }
        </P>
        <CodeBlock code={CASCADE_USAGE} language="tsx" />
        <P>
          {
            'Use it for lists: make each row a block. The cap keeps a long list from trickling in, and every row past the eighth arrives with the eighth.'
          }
        </P>
      </Section>

      <Section id="morph" title="Sections that morph">
        <P>{'Wrap each section of a column in `Skeleton.Slot`. Its siblings slide with it as it resizes.'}</P>
        <CodeBlock code={SLOT_USAGE} language="tsx" />
        <List
          items={[
            'A section the data leaves empty collapses.',
            'The skeleton fades out before the content fades in, so loaded text never shows through its bars, on a page, a card or a sheet alike.',
          ]}
        />
      </Section>

      <Section id="rows" title="List rows">
        <P>
          {
            '`Skeleton.Crossfade` is for lists that replace their skeleton rows the moment the data arrives. Put the row’s text and icons in `Skeleton.Fade`; the row’s own surface stays.'
          }
        </P>
        <CodeBlock code={ROWS_USAGE} language="tsx" />
        <P>
          {
            '`Skeleton.Slot isLoading` drives one row on its own, with no scope. Give it the row’s `id`: a new `id` is another row, which swaps without a morph.'
          }
        </P>
      </Section>

      <Section id="slow-content" title="Content that is slow to mount">
        <P>
          {
            'With `waitsForContent`, the skeleton stays once the data is there while the content mounts hidden under it. Call `markContentReady()` when it is ready; the reveal starts then, or after 600 ms at most.'
          }
        </P>
        <CodeBlock code={WAITS_USAGE} language="tsx" />
      </Section>

      <Section id="loading-flag" title="What to pass">
        <Callout accent>
          {
            'Pass the first load (`isLoading` in TanStack Query), never `isFetching`. A background refetch would turn the screen back into its skeleton.'
          }
        </Callout>
      </Section>

      <Section id="pause" title="Pausing">
        <P>
          {
            '`Skeleton.Pause` holds every bone below it still. Pause a screen that is not focused, and every screen in an end-to-end build, where a test waits for the screen to stop changing.'
          }
        </P>
        <CodeBlock code={PAUSE_USAGE} language="tsx" />
        <P>{'A bone hidden by an ancestor’s opacity still animates: give it `isPaused`, or unmount it.'}</P>
      </Section>

      <Section id="reduce-motion" title="Reduce Motion">
        <Table
          columns={['', 'Motion', 'With motion reduced']}
          rows={[
            ['Bones', 'the highlight sweeps across, or they pulse', 'hold still'],
            [
              '`Skeleton.Reveal`, `Skeleton.Content`',
              'fades through a soft blur',
              'the content replaces the skeleton at once',
            ],
            ['`Skeleton.Crossfade`, `Skeleton.Fade`', 'fades through', 'the row shows at once'],
            ['Cascade', 'fades in, one after another', 'appears at once'],
            ['`Skeleton.Slot`', 'resizes to the content', 'snaps to the content'],
          ]}
        />
      </Section>
    </>
  ),
  headings: [
    {id: 'loading', label: 'Loading states'},
    {id: 'bones', label: 'Bones'},
    {id: 'animation', label: 'Shimmer or pulse'},
    {id: 'choosing', label: 'Which hand-over'},
    {id: 'reveal', label: 'One block'},
    {id: 'motion', label: 'How it moves'},
    {id: 'crossfade', label: 'A whole screen'},
    {id: 'cascade', label: 'Blocks in turn'},
    {id: 'morph', label: 'Sections that morph'},
    {id: 'rows', label: 'List rows'},
    {id: 'slow-content', label: 'Content that is slow to mount'},
    {id: 'loading-flag', label: 'What to pass'},
    {id: 'pause', label: 'Pausing'},
    {id: 'reduce-motion', label: 'Reduce Motion'},
  ],
  id: 'loading',
}
