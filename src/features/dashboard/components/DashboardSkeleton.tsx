import { Skeleton, SkeletonCard, SkeletonPanel, SkeletonRows, SkeletonView } from '@stafy/components/ui/Skeleton'

/** Acasă (company) while its data loads: same grid as the page, so nothing jumps when the real cards arrive. */
export function DashboardSkeleton() {
  return (
    <SkeletonView label="Se încarcă datele…" className="flex flex-col gap-5">
      <div className="grid items-stretch gap-3 lg:grid-cols-3">
        <div className="grid grid-cols-2 gap-3 lg:col-span-2">
          {Array.from({ length: 4 }, (_, i) => (
            <SkeletonCard key={i} className="flex min-h-[132px] flex-col gap-2.5 px-4 pt-3.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-7 w-28" />
              <Skeleton className="mt-auto h-3 w-32" />
            </SkeletonCard>
          ))}
        </div>
        <SkeletonCard className="min-h-[200px]">
          <Skeleton className="mb-4 h-3.5 w-32" />
          <SkeletonRows rows={3} />
        </SkeletonCard>
      </div>
      <SkeletonPanel>
        <div className="flex h-[180px] items-end gap-1.5">
          {Array.from({ length: 24 }, (_, i) => (
            <Skeleton key={i} className="flex-1" />
          ))}
        </div>
      </SkeletonPanel>
      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <SkeletonPanel>
          <Skeleton className="h-[200px] w-full" />
        </SkeletonPanel>
        <SkeletonPanel>
          <Skeleton className="h-[200px] w-full" />
        </SkeletonPanel>
      </div>
      <SkeletonPanel>
        <SkeletonRows rows={5} />
      </SkeletonPanel>
    </SkeletonView>
  )
}
