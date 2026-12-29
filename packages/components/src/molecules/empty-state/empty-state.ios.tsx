import {iconSymbolName} from '@hzblj/expo-native-icons'
import {ContentUnavailable, type ContentUnavailableTextStyle} from '@hzblj/kara-native/swift-ui'
import {type ResolvedTextStyle, useAppTheme, useReducedMotion} from '@hzblj/kara-theme'
import {useMemo} from 'react'

import {Island} from '../../atoms/island'
import {useInsideHost} from '../../hooks/host-context'
import type {EmptyStateComponent, EmptyStateProps} from './empty-state.types'
import {emptyStateEntering} from './empty-state-tokens'

const textStyle = ({fontFamily, fontSize, lineHeight, scalesWith, weight}: ResolvedTextStyle) =>
  ({fontFamily, fontSize, fontWeight: weight, lineHeight, textStyle: scalesWith}) satisfies ContentUnavailableTextStyle

/**
 * SwiftUI's `ContentUnavailableView` with the app's icon (its custom SF Symbol), the theme's type and colours, and the
 * link as its action. Inside a host it renders into it (see `useInsideHost`); elsewhere it brings an `Island` sized to
 * its content, or filling its parent with `fill`, where SwiftUI centres it in the safe area, below a native header.
 */
export const EmptyState: EmptyStateComponent = ({
  action,
  actionLabel,
  actionTestID,
  description,
  fill = false,
  icon,
  loading = false,
  onAction,
  testID,
  title,
}: EmptyStateProps) => {
  const theme = useAppTheme()
  const reduced = useReducedMotion()
  const insideHost = useInsideHost()
  const entering = useMemo(() => emptyStateEntering(reduced), [reduced])

  const state = (
    <ContentUnavailable
      actionColor={theme.color('content.accent')}
      actionLabel={onAction ? actionLabel : undefined}
      actionStyle={textStyle(theme.typography.subheadlineMedium)}
      actionTestID={actionTestID}
      entering={entering}
      fill={fill}
      iconColor={theme.color('content.secondary')}
      iconName={icon ? iconSymbolName(icon) : undefined}
      loading={loading}
      message={description || undefined}
      messageColor={theme.color('content.secondary')}
      messageStyle={textStyle(theme.typography.subheadline)}
      onAction={onAction}
      progressColor={theme.color('fill.accent.primary')}
      testID={testID}
      title={title}
      titleColor={theme.color('content.primary')}
      titleStyle={textStyle(theme.typography.headingXs)}
    >
      {action}
    </ContentUnavailable>
  )

  if (insideHost) {
    return state
  }

  return fill ? (
    <Island fill matchContents={false} wide>
      {state}
    </Island>
  ) : (
    <Island wide>{state}</Island>
  )
}
