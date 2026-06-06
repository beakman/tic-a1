import { useStore, getFiltered } from '@/store/useStore'

export function RelevanceBars() {
  const store = useStore()
  const filtered = getFiltered(store)
  const source = filtered.length ? filtered : store.allQuestions
  const { examQuestionIndex } = store

  if (store.relevanceView === 'block') {
    const freq: Record<string, number> = {}
    const examSets: Record<string, Set<string>> = {}
    source.forEach(q => {
      if (!q.block) return
      freq[q.block] = (freq[q.block] ?? 0) + q.freq
      if (!examSets[q.block]) examSets[q.block] = new Set()
      examQuestionIndex.get(q.id)?.forEach(h => examSets[q.block].add(h))
    })
    const entries = Object.entries(freq).sort((a, b) => b[1] - a[1])
    const max = entries[0]?.[1] ?? 1

    return (
      <div className="flex flex-col gap-[6px]">
        {entries.map(([block, count]) => {
          const pct = Math.round(count / max * 100)
          const nExams = examSets[block]?.size ?? 0
          return (
            <div key={block} className="flex items-center gap-[8px]">
              <div className="w-[22px] text-[.7rem] text-muted-foreground text-right shrink-0 font-mono">{block}</div>
              <div className="flex-1 h-4 bg-[var(--surface2)] rounded-[3px] overflow-hidden">
                <div className="freq-bar" style={{ width: `${pct}%` }}>
                  {count.toLocaleString('es')}
                </div>
              </div>
              <span className="text-[.64rem] text-muted-foreground font-mono shrink-0 whitespace-nowrap tabular-nums">
                {nExams}c
              </span>
            </div>
          )
        })}
      </div>
    )
  }

  const freq: Record<number, number> = {}
  const examSets: Record<number, Set<string>> = {}
  source.forEach(q => {
    const t = q.topic
    if (t == null) return
    freq[t] = (freq[t] ?? 0) + q.freq
    if (!examSets[t]) examSets[t] = new Set()
    examQuestionIndex.get(q.id)?.forEach(h => examSets[t].add(h))
  })
  const entries = Object.entries(freq)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 15)
  const max = entries[0] ? Number(entries[0][1]) : 1

  return (
    <div className="flex flex-col gap-[6px]">
      {entries.map(([topic, count]) => {
        const pct = Math.round(Number(count) / max * 100)
        const nExams = examSets[Number(topic)]?.size ?? 0
        return (
          <div key={topic} className="flex items-center gap-[8px]">
            <div className="w-[22px] text-[.7rem] text-muted-foreground text-right shrink-0 font-mono">T{topic}</div>
            <div className="flex-1 h-4 bg-[var(--surface2)] rounded-[3px] overflow-hidden">
              <div className="freq-bar" style={{ width: `${pct}%` }}>
                {Number(count).toLocaleString('es')}
              </div>
            </div>
            <span className="text-[.64rem] text-muted-foreground font-mono shrink-0 whitespace-nowrap tabular-nums">
              {nExams}c
            </span>
          </div>
        )
      })}
    </div>
  )
}
