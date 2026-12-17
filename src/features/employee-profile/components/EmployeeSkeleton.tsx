import { ListSkeleton, Skeleton, SkeletonCard, SkeletonView } from '@stafy/components/ui/Skeleton'

/** Employee page before the summary arrives: identity line, four figures, the tab strip and a list. */
export function EmployeeSkeleton() {
  return (
    <SkeletonView label="Se încarcă angajatul…" className="mx-auto flex max-w-[1280px] flex-col gap-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 shrink-0 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-56" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <SkeletonCard key={i} className="flex min-h-[132px] flex-col gap-2.5 px-4 pt-3.5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="mt-auto h-3 w-32" />
          </SkeletonCard>
        ))}
      </div>
      <Skeleton className="h-9 w-72" />
      <ListSkeleton label="Se încarcă angajatul…" />
    </SkeletonView>
  )
}
