import type {GuideId} from '../pages'
import {accessibility} from './accessibility'
import {componentsGuide} from './components-guide'
import {hosts, installation, introduction} from './getting-started'
import type {Guide} from './guide'
import {header} from './header'
import {loading} from './loading'
import {motion} from './motion'
import {changelog, haptics, icons, router} from './platform'
import {styling} from './styling'
import {theming} from './theming'
import {tokens} from './tokens'

export const GUIDE_CONTENT: Record<GuideId, Guide> = {
  accessibility,
  changelog,
  components: componentsGuide,
  haptics,
  header,
  hosts,
  icons,
  installation,
  introduction,
  loading,
  motion,
  router,
  styling,
  theming,
  tokens,
}
