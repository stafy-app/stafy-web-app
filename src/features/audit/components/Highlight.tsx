import { fold } from '@stafy/features/audit/fold'

/** Text with the first accent-insensitive match of `query` marked. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim()
  if (!q || !text) return <>{text}</>
  const i = fold(text).indexOf(fold(q))
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[3px] bg-primary/20 px-px text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  )
}
