import type {Ref} from 'react'
import type {ColorValue} from 'react-native'

import type {SearchVoice} from '../../search-voice'

/** A search field's voice on Android, with the app's own icons: drawable resource names. */
export type SearchFieldVoiceAndroid = Omit<SearchVoice, 'clearLabel' | 'color'> & {
  /** kara's microphone glyph by default, `iconResourceName(name)` for an app icon. */
  microphoneIconName?: string
  /** The glyph in the tonal stop button: kara's stop glyph by default, `iconResourceName(name)` for an app icon. */
  stopIconName?: string
}

export type SearchFieldRef = {
  /** Ends editing and hides the keyboard. Cancels a `focusField` still waiting. Rejects once the view is detached. */
  blurField: () => Promise<void>
  /** Empties the field. Rejects once the view is detached. */
  clearQuery: () => Promise<void>
  /**
   * Focuses the field and shows the keyboard. A field collapsed by `fieldCollapsed` comes back first and takes the focus
   * once it is there. Rejects once the view is detached.
   */
  focusField: () => Promise<void>
  /** Replaces the text and puts the cursor at its end. Rejects once the view is detached. */
  setQuery: (text: string) => Promise<void>
}

/**
 * Where a search header's title sits, after Material 3's top app bars: `small` in the bar row (`TopAppBar`), `large` on
 * a row of its own under it (`LargeTopAppBar`).
 */
export type SearchFieldAppBarSize = 'small' | 'large'

export type SearchFieldProps = {
  /**
   * With `title`, where the title sits: `small` in the bar row, level with whatever the app lays over that row (an
   * avatar, actions), `large` under it. `large` by default.
   */
  appBarSize?: SearchFieldAppBarSize
  /** Focuses the field and shows the keyboard as soon as it is composed, e.g. when it expands into a bar. */
  autoFocus?: boolean
  /** The text button that expands next to the field while it is focused or holds text, and clears and blurs it. */
  cancelLabel: string
  /**
   * A drawable resource name for the clear button: kara's close glyph by default, `iconResourceName(name)` for an app
   * icon.
   */
  clearIconName?: string
  /** The clear button's content description. */
  clearLabel: string
  /**
   * In sp. With `appBarSize` `small` and `fieldCollapsed`, the size the title shrinks to while it moves to the centre of
   * the bar row, like a centre-aligned top app bar. Without it the title stays as it is.
   */
  collapsedTitleFontSize?: number
  /** The field's pill. A new colour eases in rather than switching. */
  containerColor: ColorValue
  /**
   * With `title`, slides the field up under the title and brings it back while the field is focused, holds text or a
   * `focusField` is on its way. Keep it set during a search, so Cancel swaps the field back for the title in one
   * animation. `false` by default.
   */
  fieldCollapsed?: boolean
  /** The face of the field's text, its placeholder and the cancel button. The platform's by default. */
  fontFamily?: string
  /** In sp. */
  fontSize?: number
  /** Tints the search and clear icons. */
  iconColor: ColorValue
  /** In sp. */
  letterSpacing?: number
  /**
   * Called when the field gains or loses focus, with whether it holds text at that moment. Cancel empties and blurs the
   * field at once, and the focus change arrives before the emptied text does (a frame later), so check `hasText` here
   * rather than the last `onQueryChange`.
   */
  onFocusChange?: (isFocused: boolean, hasText: boolean) => void
  /** Called with the text after every change, typed, cleared or set through the ref. */
  onQueryChange?: (text: string) => void
  /** Called with the text when the keyboard's search action is pressed. The keyboard hides first. */
  onSubmit?: (text: string) => void
  /** Shown while the field is empty. */
  placeholder?: string
  /** The placeholder's colour. */
  placeholderColor: ColorValue
  /** `clearQuery`, `setQuery`, `focusField` and `blurField`. */
  ref?: Ref<SearchFieldRef>
  /**
   * A drawable resource name for the leading icon: kara's search glyph by default, `iconResourceName(name)` for an app
   * icon.
   */
  searchIconName?: string
  /** The tonal stop button's fill while listening; its glyph then takes `iconColor`. Material's own by default. */
  stopContainerColor?: ColorValue
  /** Becomes the input field's test tag. */
  testID?: string
  /** The field's text, its cursor and the cancel button's label. */
  textColor: ColorValue
  /**
   * Makes it a whole search header: a title above the field (placed by `appBarSize`), which collapses while the field
   * is focused or holds text, so the field slides up to the top.
   */
  title?: string
  /** `textColor` by default. */
  titleColor?: ColorValue
  /** The title's face. The platform's by default. */
  titleFontFamily?: string
  /** In sp. Material's `titleLarge` (`small`) or `headlineMedium` (`large`) by default. */
  titleFontSize?: number
  /** In sp. */
  titleLetterSpacing?: number
  /**
   * In dp. With `small`, the height of the bar row the title is centred in (64, Material's, by default); with `large`,
   * room left above the title for a toolbar drawn over it (none by default). Collapses together with the title.
   */
  toolbarHeight?: number
  /**
   * A microphone while the field is empty, the clear button in its place once it holds text, and a live waveform with a
   * tonal stop button while listening. Tinted by `iconColor`.
   */
  voice?: SearchFieldVoiceAndroid
}
