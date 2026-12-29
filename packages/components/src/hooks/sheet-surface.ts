import type {ColorToken} from '@hzblj/kara-theme'
import {createContext, useContext} from 'react'

/**
 * The colour of the sheet a view sits in: its `bg`, or `undefined` for iOS's own translucent background
 * (`systemBackground`), which no opaque colour can stand in for.
 */
export type SheetSurface = {bg: ColorToken | undefined}

const SheetSurfaceContext = createContext<SheetSurface | null>(null)

/** Set by `Sheet` around its content. */
export const SheetSurfaceProvider = SheetSurfaceContext.Provider

/** The sheet around this view, or `null` outside one. Internal: what a skeleton's fading copy lies on. */
export const useSheetSurface = (): SheetSurface | null => useContext(SheetSurfaceContext)
