import { Skeleton, SkeletonCard, SkeletonPanel, SkeletonRows, SkeletonView } from '@stafy/components/ui/Skeleton'

/** Personal Acasă while its data loads: timer, balance, the two panels and the latest entries. */
export function HomeSkeleton() {
  return (
    <SkeletonView label="Se încarcă pontajul tău…" className="mx-auto flex max-w-[1200px] flex-col gap-4">
      <SkeletonCard className="flex h-[76px] items-center gap-3 !p-3.5">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-6 w-28" />
        <Skeleton className="ml-auto size-11 rounded-full" />
      </SkeletonCard>
      <SkeletonCard className="flex min-h-[220px] flex-col gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-44" />
        <Skeleton className="mt-auto h-24 w-full" />
      </SkeletonCard>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <SkeletonPanel>
          <Skeleton className="h-[140px] w-full" />
        </SkeletonPanel>
        <SkeletonPanel>
          <SkeletonRows rows={3} />
        </SkeletonPanel>
      </div>
      <SkeletonPanel>
        <SkeletonRows rows={4} />
      </SkeletonPanel>
    </SkeletonView>
  )
}
