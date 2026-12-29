import {CodeBlock} from '../../ui/code-block'
import type {Guide} from './guide'
import {Callout, Hero, List, P, Section, Table} from './parts'

const SETUP = `import {useStackScreenOptions} from '@hzblj/kara-ui/header'
import {Stack} from 'expo-router'

export default function Layout() {
  const screenOptions = useStackScreenOptions()

  return <Stack screenOptions={screenOptions} />
}`

const ACTIONS = `import {type HeaderAction, useHeader} from '@hzblj/kara-ui/header'
import {useNavigation} from 'expo-router' // or @react-navigation/native

export default function Product() {
  const navigation = useNavigation()

  const trailingActions = useMemo<HeaderAction[]>(() => [
    {type: 'icon', icon: 'share', label: 'Share', onPress: share},
    {type: 'menu', icon: 'more', label: 'More', items: [
      {type: 'action', label: 'Delete', destructive: true, onPress: remove},
    ]},
  ], [])

  useHeader(navigation, {title: 'Product', trailingActions})

  return <ProductDetail />
}`

const STATIC_OPTIONS = `const header = useHeaderOptions({title: 'Product', trailingActions})

<Stack.Screen options={header.options} />`

const LARGE_TITLE = `const header = useHeader(navigation, {title: 'Countries', largeTitle: true})

const onScroll = useAnimatedScrollHandler({
  onScroll: event => header.onScroll(event.contentOffset.y),
})

<Animated.FlatList
  contentInsetAdjustmentBehavior={header.contentInsetAdjustmentBehavior}
  ListHeaderComponent={header.largeTitle}
  onScroll={onScroll}
  data={countries}
  renderItem={renderCountry}
/>`

const INLINE_LARGE_TITLE = `const header = useHeader(navigation, {title: 'Shop', largeTitle: 'inline', trailingActions})

<>
  <FlatList
    contentInsetAdjustmentBehavior={header.contentInsetAdjustmentBehavior}
    data={products}
    renderItem={renderProduct}
  />
  {header.inlineLargeTitle}
</>`

const SEARCH = `const search = useHeaderSearch({placeholder: 'Search countries'})
const header = useHeader(navigation, {title: 'Countries', search: search.searchBar})

const found = countries.filter(country => country.includes(search.query))

<>
  <FlatList
    ListHeaderComponent={<>{header.largeTitle}{search.searchInput}</>}
    data={found}
    renderItem={renderCountry}
  />
  {search.scrim}
</>`

const SEARCH_FADE = `<HeaderInset>
  <HeaderLargeTitleFade>
    <SegmentedControl options={genders} />
  </HeaderLargeTitleFade>
</HeaderInset>`

const SEARCH_ANCHOR = `<Box bottom={0} left={0} pointerEvents="box-none" position="absolute" right={0} top={0}>
  <HeaderAnchor>
    <HeaderLargeTitleFade>
      <SegmentedControl options={genders} />
    </HeaderLargeTitleFade>
  </HeaderAnchor>
</Box>`

const SEARCH_LIST = `const headerHeight = useSearchHeaderInset()

<ScrollEdgeContainer
  flex={1}
  headerInset
  initialTopBarHeight={headerHeight + 52}
  insetNudge={false}
  topBar={<Box h={52} />}
  topContentScrollView
>
  <RnFlatList contentInsetAdjustmentBehavior="never" data={items} renderItem={renderItem} />
</ScrollEdgeContainer>`

const SEARCH_BUTTON = `const search = useHeaderSearch({
  placeholder: 'Search brands',
  placement: 'integratedButton',
  clearIcon: 'close-fill',
  cancelIcon: 'close',
})`

const VOICE = `const transcriber = useSpeechTranscriber({mode: 'dictation', onDevice: 'preferred'})
const [transcription, setTranscription] = useState<Transcription | null>(null)
const {transcript, state} = useTranscription(transcription)

const search = useHeaderSearch({
  placeholder: 'Search',
  voice: {
    listening: transcription !== null && !['completed', 'cancelled', 'failed'].includes(state ?? ''),
    meter: transcription,
    microphoneLabel: 'Search by voice',
    stopLabel: 'Stop listening',
    onStart: () => setTranscription(transcriber.listen({autoStop: {afterSilence: 1500}})),
    onStop: () => transcription?.stop(),
    onCancel: () => transcription?.cancel(),
  },
})

useEffect(() => search.setText(transcript.text.trim()), [transcript.text])`

const VOICE_SIZES = `voice: {
  // …
  sizes: {
    clearIconSize: 14,
    stopButtonSize: 28,
    waveform: {width: 72, barWidth: 3, barRadius: 0},
  },
}`

const HERO = `// layout: <Stack.Screen name="place" options={HERO_HEADER_SCREEN_OPTIONS} />

export default function Place() {
  const navigation = useNavigation()
  const hero = useHeroHeader(navigation, {title: 'Northern lights', heroHeight: 460})

  const onScroll = useAnimatedScrollHandler({
    onScroll: event => hero.onScroll(event.contentOffset.y),
  })

  return (
    <>
      <Animated.ScrollView contentInsetAdjustmentBehavior="never" onScroll={onScroll}>
        <Image h={460} source={photo} />
        <Story />
      </Animated.ScrollView>
      {hero.background}
    </>
  )
}`

const TITLE_TRANSITION = `// A preset
useHeroHeader(navigation, {title: 'Northern lights', subtitle: 'Iceland', heroHeight: 460, titleTransition: 'fade'})

// Or adjust one
useHeroHeader(navigation, {
  title: 'Northern lights',
  subtitle: 'Iceland',
  heroHeight: 460,
  titleTransition: {
    preset: 'rise',
    title: {offset: 10, timing: {type: 'spring', response: 0.5, dampingFraction: 0.8}},
    subtitle: {delay: 0.05, timing: {type: 'timing', duration: 0.3, easing: 'easeOut'}},
    exit: 'none',
  },
})`

export const header: Guide = {
  Content: () => (
    <>
      <Hero id="header" kicker="Core concepts" title="Header">
        <P>
          {
            'Native screen headers from `@hzblj/kara-ui/header`: titles, search and actions on both sides. Works with React Navigation and Expo Router.'
          }
        </P>
      </Hero>

      <Section id="setup" title="Setup">
        <P>{'Theme the whole stack once.'}</P>
        <CodeBlock code={SETUP} title="app/_layout.tsx" />
      </Section>

      <Section id="actions" title="Actions">
        <P>{'Pass your screen’s `navigation` to `useHeader`.'}</P>
        <CodeBlock code={ACTIONS} />
        <Table
          columns={['Type', 'What it is']}
          rows={[
            ['`back`, `close`', 'The platform’s chevron or cross. `icon` swaps in your own.'],
            [
              '`icon`',
              'One of your icons. `loading`, `badge` (iOS 26), `selected`, `color`, `tonal` (Android: a soft filled circle).',
            ],
            [
              '`text`',
              'A label: “Edit”, “Done”. `prominent` on iOS. `collapsedIcon` with `collapsed` turns it into an icon, a morph on iOS 26 (give it a `testID`).',
            ],
            ['`menu`', 'An icon that opens a menu. Rows, sections (`submenu`), `checked`, `destructive`.'],
            ['`custom`', 'Any React Native element. Pressing it never scrolls the screen to the top on iOS 27.'],
          ]}
        />
        <List
          items={[
            '`leadingActions` and `trailingActions`, in screen order.',
            '`separated: true` gives an action its own glass on iOS 26.',
            'Actions take the header’s tint, on iOS 26 too, where the system would draw them black. An icon’s `color` wins.',
            '`backHidden: true` hides the back button. On Android a trailing `close` moves to the start.',
            'Memoize the arrays.',
          ]}
        />
        <P>{'Actions the screen has from the start can go into static options:'}</P>
        <CodeBlock code={STATIC_OPTIONS} />
      </Section>

      <Section id="titles" title="Titles">
        <Table
          columns={['Param', 'What it does']}
          rows={[
            ['`title`', 'The title in the bar.'],
            ['`subtitle`', 'Title and subtitle on the leading side.'],
            ['`largeTitle`', "A large title that collapses into the bar. `'inline'` keeps it in the bar row."],
            ['`titleRevealProgress`', 'Fades the title in, 0 to 1. For a title that shows after scrolling.'],
            ['`titleTransition`', 'How a revealed title and subtitle come in and leave (iOS 26).'],
            ['`titleHidden`', 'The bar without a title.'],
          ]}
        />
        <P>
          {
            'Android has no native large title. Render `header.largeTitle` as the first row and feed `header.onScroll` the scroll offset.'
          }
        </P>
        <CodeBlock code={LARGE_TITLE} />
        <P>
          {
            "`largeTitle: 'inline'` puts the large title in the bar row, next to the actions, like the Apple TV app’s tabs (iOS 17). Render `header.inlineLargeTitle` after the list. Android shows the plain bar title."
          }
        </P>
        <CodeBlock code={INLINE_LARGE_TITLE} />
        <P>
          {
            'Bump `scrollToTopRequest` (a counter) to scroll such a screen back to its top (iOS). A search field that has scrolled away comes back with it.'
          }
        </P>
      </Section>

      <Section id="title-transition" title="Title transition">
        <P>
          {
            'On iOS 26 a revealed title with a subtitle comes in with `titleTransition` and leaves the same way backwards. Works with `titleRevealProgress` and `useHeroHeader`.'
          }
        </P>
        <Table
          columns={['Preset', 'What it does']}
          rows={[
            ['`rise` (default)', 'Mail’s title: each line rises from below out of a blur, the subtitle trails.'],
            ['`blur`', 'The same, in place.'],
            ['`fade`', 'A plain fade.'],
            ['`none`', 'No animation.'],
          ]}
        />
        <P>{'Pass an object to adjust a preset. Anything you leave out keeps the preset’s.'}</P>
        <CodeBlock code={TITLE_TRANSITION} />
        <Table
          columns={['Option', 'What it does']}
          rows={[
            ['`offset`', 'Points below its place to start from. Negative starts above.'],
            ['`blur`', 'Starting blur radius, in points.'],
            ['`scale`', 'Starting scale.'],
            ['`delay`', 'Seconds before the line starts.'],
            [
              '`timing`',
              '`{type: "spring", response, dampingFraction}` or `{type: "timing", duration, easing}`. `easing` takes a name or bézier points.',
            ],
            ['`exit`', '`reverse` (default) plays the entry backwards, `none` hides at once.'],
          ]}
        />
        <P>{'With Reduce Motion on, the lines only fade.'}</P>
      </Section>

      <Section id="search" title="Search">
        <P>
          {
            'iOS puts the field under the title. Android gets a row (`searchInput`) to place under the bar. `scrim` dims the content while the field is empty and carries the field’s voice, so always render it.'
          }
        </P>
        <CodeBlock code={SEARCH} />
        <P>
          {
            "`placement: 'integratedButton'` hides the field behind a search button in the bar’s corner. iOS opens it in the bar; Android expands the toolbar’s own search over the title. Pass `searchBar` to `useHeader` on both. The close is the system’s on iOS, and back on Android. `clearIcon` and `cancelIcon` (iOS) take your own icons."
          }
        </P>
        <CodeBlock code={SEARCH_BUTTON} />
        <P>
          {
            'Content under the header that should leave with the large title while searching, like segments or chips: wrap it in `HeaderLargeTitleFade` (iOS). It fades in step with the title. Keep it mounted; don’t render it conditionally.'
          }
        </P>
        <CodeBlock code={SEARCH_FADE} />
        <P>
          {
            'To keep it glued to the header while the field opens and closes, use `HeaderAnchor` instead of `HeaderInset` (iOS). It moves in the same frame as the bar. Put it in a full-screen overlay with `pointerEvents="box-none"`, and keep native controls in it: a `Pressable` there may drop its press.'
          }
        </P>
        <CodeBlock code={SEARCH_ANCHOR} />
        <P>
          {
            'A list under such a header can follow it the same way. Run it under the header and pass `headerInset` to `ScrollEdgeContainer` (iOS). The top bar then holds only what sits under the header. Start `initialTopBarHeight` at `useSearchHeaderInset()` plus that bar, never lower. `topContentScrollView` lets the header collapse and hide its field as the list scrolls, and `insetNudge={false}` lets it expand again at the top.'
          }
        </P>
        <CodeBlock code={SEARCH_LIST} />
      </Section>

      <Section id="voice" title="Voice">
        <P>
          {
            'Give the field a `voice` and it gets a microphone. Press it and a live waveform with a stop button takes its place; once the field holds text, a clear button sits there instead. kara records nothing: run the dictation yourself and write what you hear with `setText`. With `@hzblj/expo-speech` the transcription is also the waveform’s `meter`, drawn natively without passing through JavaScript.'
          }
        </P>
        <CodeBlock code={VOICE} />
        <P>
          {
            'Leave `voice` out (or set it to `undefined`) to turn the microphone off. Typing over the dictation, or ending the search, calls `onCancel`. `NavigationBar` and `Sheet.Header` take the same `voice` on their `search`.'
          }
        </P>
        <P>
          {
            'New bars grow in from the middle as they come in at the edge. `sizes` sets the glyphs, the stop button and the waveform; anything left out keeps its default. `barRadius: 0` gives flat bars.'
          }
        </P>
        <CodeBlock code={VOICE_SIZES} />
      </Section>

      <Section id="hero" title="Hero header">
        <P>
          {
            'A transparent bar over a full-width image. The title, the bar and the status bar come in as the image scrolls away. Render `hero.background` after the list.'
          }
        </P>
        <CodeBlock code={HERO} />
        <P>
          {'`revealedTrailingActions` join the bar once the title shows. `overHeroStyle: "dark"` for a light image.'}
        </P>
      </Section>

      <Section id="helpers" title="Helpers">
        <Table
          columns={['Export', 'Use it for']}
          rows={[
            ['`HeaderInset`', 'Content right under a transparent header.'],
            ['`HeaderAnchor`', 'Native controls right under the header that move with it in the same frame (iOS).'],
            ['`HeaderLargeTitleFade`', 'Content under the header that fades with the large title during search (iOS).'],
            ['`useHeaderBarInset()`', 'The header’s height, as a number.'],
            ['`useSearchHeaderInset()`', 'The header’s height with its search field showing, as a number.'],
            [
              '`useHeaderScrollToTop(ref, {largeTitle})`',
              'Pass to `useScrollToTop`. A tab press lands on the expanded title.',
            ],
            ['`LARGE_TITLE_SCREEN_OPTIONS`', 'Static options for a large-title screen.'],
            ['`HERO_HEADER_SCREEN_OPTIONS`', 'Static options for a hero screen.'],
            ['`HIDDEN_HEADER_SCREEN_OPTIONS`', 'No header.'],
            ['`<SheetGrabber />`', 'The system grabber on a screen presented as a `modal` sheet (iOS).'],
          ]}
        />
        <Callout>
          {'Needs `react-native-screens` and `react-native-safe-area-context`. Every native stack has them already.'}
        </Callout>
      </Section>
    </>
  ),
  headings: [
    {id: 'header', label: 'Header'},
    {id: 'setup', label: 'Setup'},
    {id: 'actions', label: 'Actions'},
    {id: 'titles', label: 'Titles'},
    {id: 'title-transition', label: 'Title transition'},
    {id: 'search', label: 'Search'},
    {id: 'voice', label: 'Voice'},
    {id: 'hero', label: 'Hero header'},
    {id: 'helpers', label: 'Helpers'},
  ],
  id: 'header',
}
