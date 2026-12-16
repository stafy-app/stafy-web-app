import { Skeleton, SkeletonCard, SkeletonPanel, SkeletonRows, SkeletonView } from '@stafy/components/ui/Skeleton'

/** Personal Istoric on first load: the month's figures, the trend chart and the entries list, shown together. */
export function HistorySkeleton() {
  return (
    <SkeletonView label="Se încarcă istoricul…" className="mx-auto flex max-w-[1200px] flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <SkeletonCard key={i} className="flex h-[96px] flex-col gap-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-28" />
          </SkeletonCard>
        ))}
      </div>
      <SkeletonPanel>
        <Skeleton className="h-[170px] w-full" />
      </SkeletonPanel>
      <SkeletonPanel>
        <SkeletonRows rows={5} />
      </SkeletonPanel>
    </SkeletonView>
  )
}
