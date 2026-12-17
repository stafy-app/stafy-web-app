import { createContext, type ReactNode } from 'react'

export interface TopBarBreadcrumbItem {
  label: string
  to?: string
}

export interface TopBarConfig {
  title: string
  subtitle?: string
  breadcrumb?: TopBarBreadcrumbItem[]
  /** The last breadcrumb item is the page heading: no separate title line (detail pages). */
  crumbHeading?: boolean
  action?: ReactNode
  /** Phone only: a back chevron to this route, for pages that are not in the bottom nav. */
  backTo?: string
}

export interface TopBarContextValue {
  config: TopBarConfig
  setConfig: (config: TopBarConfig) => void
}

export const TopBarContext = createContext<TopBarContextValue | null>(null)
