import type {AccessibilityProps, MotionProps, ResponsiveViewSx} from '@hzblj/kara-sx'
import type {TextVariant} from '@hzblj/kara-theme'
import type {ReactNode} from 'react'

/** A native text laid over React Native layout. Its box takes `Box`'s `sx`, the motion props and accessibility. */
export type NativeTextFrameProps = ResponsiveViewSx &
  MotionProps &
  AccessibilityProps & {
    /** The native view, laid over the template and filling it. */
    children: ReactNode
    /** What a screen reader says unless `accessibilityLabel` says otherwise: the text on screen. */
    label: string
    /** The text whose size the native view takes, drawn invisibly: the same string, or the widest one it shows. */
    template: string
    /** Test identifier, on the React Native view that holds it. */
    testID?: string
    variant: TextVariant
  }

export type NativeTextFrameComponent = (props: NativeTextFrameProps) => ReactNode
