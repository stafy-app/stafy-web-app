import { SoftTag } from '@stafy/components/ui/SoftTag'

/** Marks an entry whose rate a manager set by hand (`rate_overridden`); shown wherever the entry is listed. */
export function RateOverrideTag() {
  return (
    <SoftTag tone="warning" title="Un manager a setat tariful acestui pontaj">
      Tarif modificat
    </SoftTag>
  )
}
