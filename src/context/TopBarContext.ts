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
}

export interface TopBarContextValue {
  config: TopBarConfig
  setConfig: (config: TopBarConfig) => void
}

export const TopBarContext = createContext<TopBarContextValue | null>(null)
