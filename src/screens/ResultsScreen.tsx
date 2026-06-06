import { useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { blockClass, pctColor } from '@/lib/utils'
import { Card, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

function StatItem({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <div className="bg-card border border-border rounded-[6px] p-[18px_10px] text-center flex-1 min-w-[65px]">
      <div className="text-[1.8rem] font-bold tabular-nums font-mono leading-none" style={{ color }}>{value}</div>
      <div className="text-[0.6rem] text-muted-foreground mt-[5px] uppercase tracking-[.09em] font-medium">{label}</div>
    </div>
  )
}

export function ResultsScreen() {
  const { session, sessionAnswers, setScreen } = useStore()

  const { right, wrong, skip, byBlock, score, total } = useMemo(() => {
    let right = 0, wrong = 0, skip = 0
    const byBlock: Record<string, { right: number; wrong: number; total: number }> = {}
    sessionAnswers.forEach((ans, i) => {
      const q = session[i]
      const block = q.block ?? 'Sin bloque'
      if (!byBlock[block]) byBlock[block] = { right: 0, wrong: 0, total: 0 }
      byBlock[block].total++
      if (ans.selected === null) { skip++; return }
      if (ans.isRight) { right++; byBlock[block].right++ }
      else { wrong++; byBlock[block].wrong++ }
    })
    const total = session.length
    const score = right - wrong * (1 / 3)
    return { right, wrong, skip, byBlock, score, total }
  }, [session, sessionAnswers])

  const passing = total / 2
  const passed = score >= passing

  return (
    <div className="flex flex-col flex-1 gap-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] max-w-[700px] mx-auto w-full">
      <div className="flex items-center gap-2 pt-1">
        <h1 className="font-sans text-[1.3rem] font-bold text-[var(--accent2)] tracking-[-0.02em]">Resultado</h1>
      </div>

      {/* Stats bar */}
      <div className="flex gap-2.5 flex-wrap">
        <StatItem value={total} label="Preguntas" color="var(--accent2)" />
        <StatItem value={right} label="Correctas" color="var(--green)" />
        <StatItem value={wrong} label="Incorrectas" color="var(--red)" />
        <StatItem value={skip} label="Sin resp." color="var(--yellow)" />
      </div>

      {/* Verdict + score */}
      <Card
        className="text-center"
        style={{ borderColor: passed ? 'color-mix(in srgb,var(--green) 35%,var(--border))' : 'color-mix(in srgb,var(--red) 35%,var(--border))' }}
      >
        <div
          className="text-[1.5rem] font-bold tracking-[.04em] uppercase mb-2.5"
          style={{ color: passed ? 'var(--green)' : 'var(--red)' }}
        >
          {passed ? '✓ Aprobado' : '✗ Suspenso'}
        </div>
        <div
          className="text-[2.8rem] font-bold tabular-nums font-mono tracking-[-0.02em] py-1"
          style={{ color: passed ? 'var(--green)' : score > 0 ? 'var(--yellow)' : 'var(--red)' }}
        >
          {score.toFixed(2)}
        </div>
        <div className="text-muted-foreground text-[.75rem] uppercase tracking-[.04em] font-mono">
          correctas − incorrectas × ⅓ · sin respuesta = 0
        </div>
        <div className="text-muted-foreground text-[.78rem] mt-1.5">
          Nota de corte: {passing.toFixed(2)} · Tu puntuación: {score.toFixed(2)}
        </div>
      </Card>

      {/* By block */}
      <Card>
        <CardTitle>Resultado por bloque</CardTitle>
        <div className="flex flex-col gap-2">
          {Object.entries(byBlock)
            .sort((a, b) => b[1].total - a[1].total)
            .map(([block, d]) => {
              const pct = d.total > 0 ? Math.round(d.right / d.total * 100) : 0
              return (
                <div key={block} className="bg-card border border-border rounded-[6px] px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[.88rem] min-w-0 flex-1">
                    <Badge className={blockClass(block)}>{block}</Badge>
                    {d.right}/{d.total}
                  </div>
                  <div className="font-bold font-mono text-base shrink-0 pl-2" style={{ color: pctColor(pct) }}>
                    {pct}%
                  </div>
                </div>
              )
            })}
        </div>
      </Card>

      <Button onClick={() => setScreen('review')}>🔍 Revisar respuestas</Button>
      <Button variant="secondary" onClick={() => setScreen('home')}>← Volver al inicio</Button>
    </div>
  )
}
