import {iconResourceName} from '@hzblj/expo-native-icons'
import {ContentUnavailable, type ContentUnavailableTextStyle} from '@hzblj/kara-native/jetpack-compose'
import {type ResolvedTextStyle, useAppTheme, useReducedMotion} from '@hzblj/kara-theme'
import {useMemo} from 'react'

import {Island} from '../../atoms/island'
import {useInsideHost} from '../../hooks/host-context'
import type {EmptyStateComponent, EmptyStateProps} from './empty-state.types'
import {emptyStateEntering} from './empty-state-tokens'

const textStyle = ({fontFamily, fontSize, lineHeight, weight}: ResolvedTextStyle) =>
  ({fontFamily, fontSize, fontWeight: weight, lineHeight}) satisfies ContentUnavailableTextStyle

/**
 * A Material column in the shape of iOS's `ContentUnavailableView`: the app's icon (its vector drawable), the theme's
 * type and colours, and the link as a `TextButton`. Inside a host it renders into it (see `useInsideHost`); elsewhere
 * it brings an `Island` sized to its content, or filling its parent with `fill`, the content centred in it.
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
      iconName={icon ? iconResourceName(icon) : undefined}
      loading={loading}
      message={description || undefined}
      messageColor={theme.color('content.secondary')}
      messageStyle={textStyle(theme.typography.subheadline)}
      onAction={onAction}
      progressColor={theme.color('fill.accent.primary')}
      testTag={testID}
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
