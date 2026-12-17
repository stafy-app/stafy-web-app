import type { ReactNode } from 'react'

/** One placeholder block: size and shape come from `className` (`h-4 w-24`, `rounded-full`). */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`sk ${className}`} />
}

/** Wraps a whole page or section placeholder: announced once to screen readers, hidden for the first 150 ms. */
export function SkeletonView({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" className={`sk-wait ${className}`}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

/** Card-shaped placeholder: same surface and radius as `Card`, no hover. */
export function SkeletonCard({ className = '', children }: { className?: string; children?: ReactNode }) {
  return <div className={`rounded-lg border border-line-soft bg-surface p-4 ${className}`}>{children}</div>
}

/** Panel-shaped placeholder: a title bar over a body. */
export function SkeletonPanel({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`overflow-hidden rounded-lg border border-line-soft bg-surface ${className}`}>
      <div className="flex items-center justify-between border-b border-line-soft px-5 py-3.5">
        <Skeleton className="h-3.5 w-36" />
        <Skeleton className="h-3 w-16" />
      </div>
      <div className="p-4">{children}</div>
    </section>
  )
}

/** Table-like list: an avatar-sized dot, a line and a short figure per row. */
export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col divide-y divide-line-soft">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <Skeleton className="h-3.5 w-40 max-w-[45%]" />
          <Skeleton className="ml-auto h-3.5 w-16" />
        </div>
      ))}
    </div>
  )
}

/** A card holding table-like rows: lists and tables (team, audit, entries, rates, activities). */
export function ListSkeleton({ label, rows = 5, className = '' }: { label: string; rows?: number; className?: string }) {
  return (
    <SkeletonView label={label} className={className}>
      <SkeletonCard>
        <SkeletonRows rows={rows} />
      </SkeletonCard>
    </SkeletonView>
  )
}

/** A card of labelled fields: settings forms. */
export function FormSkeleton({ label, fields = 3 }: { label: string; fields?: number }) {
  return (
    <SkeletonView label={label}>
      <SkeletonCard className="flex flex-col gap-5 !p-6">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
      </SkeletonCard>
    </SkeletonView>
  )
}
