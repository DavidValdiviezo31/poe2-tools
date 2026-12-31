import { Boxes, Swords } from '@lucide/astro'

const root = import.meta.env.BASE_URL.replace(/\/?$/, '/')

export const tools = {
  dps: {
    href: root + 'dps-calc/',
    icon: Swords,
    tab: 'dpsTab',
    card: 'dpsCard',
    title: 'title',
    description: 'description',
    subtitle: 'subtitle',
    heading: ['headingBefore', 'dpsTab', 'headingAfter'],
    guide: ['guideCopy', 'guidePaste', 'guideCalculate', 'guideHistory'],
    details: 'guideFormula'
  },
  items: {
    href: root + 'items/',
    icon: Boxes,
    tab: 'items',
    card: 'itemCard',
    title: 'itemTitle',
    description: 'itemDescription',
    subtitle: 'itemSubtitle',
    heading: ['itemHeadingBefore', 'itemHeading', 'itemHeadingAfter'],
    guide: ['itemGuideCopy', 'itemGuidePaste', 'itemGuideInspect', 'itemGuideReference'],
    details: 'itemGuideDetails'
  }
} as const

export const home = {
  href: root, title: 'homeTitle', description: 'homeDescription', subtitle: 'homeSubtitle'
} as const

export type Tool = keyof typeof tools
