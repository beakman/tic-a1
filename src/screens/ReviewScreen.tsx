import { useStore } from '@/store/useStore'
import { blockClass } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function ReviewScreen() {
  const { session, sessionAnswers, setScreen } = useStore()

  return (
    <div className="flex flex-col flex-1 gap-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] max-w-[700px] mx-auto w-full">
      <div className="flex items-center gap-2 pt-1">
        <Button size="icon" variant="secondary" aria-label="Volver" onClick={() => setScreen('results')}>←</Button>
        <h1 className="font-sans text-[1.3rem] font-bold text-[var(--accent2)] tracking-[-0.02em]">Revisión</h1>
      </div>

      <div className="flex flex-col gap-3" role="list">
        {session.map((q, i) => {
          const ans = sessionAnswers[i]
          const correct = q.answers.find(a => a.right)
          const statusColor = ans.selected === null ? 'var(--muted-foreground)' : ans.isRight ? 'var(--green)' : 'var(--red)'
          const statusText = ans.selected === null ? 'Sin responder' : ans.isRight ? '✓ Correcta' : '✗ Incorrecta'

          return (
            <Card key={q.id} role="listitem">
              <div className="flex justify-between items-start mb-2">
                <div className="flex flex-wrap gap-1.5 items-center text-[.72rem] text-muted-foreground">
                  {q.block && <Badge className={blockClass(q.block)}>{q.block}</Badge>}
                  {q.topic != null && <Badge>T{q.topic}</Badge>}
                </div>
                <div className="font-bold text-[.85rem] shrink-0 pl-2" style={{ color: statusColor }}>
                  {statusText}
                </div>
              </div>
              <p className="text-[.95rem] leading-[1.5] mb-2.5 text-wrap-pretty">{q.text}</p>
              <div className="text-[.85rem]" style={{ color: 'var(--green)' }}>✓ {correct?.answer ?? '?'}</div>
              {ans.selected && !ans.isRight && (
                <div className="text-[.85rem]" style={{ color: 'var(--red)' }}>
                  ✗ {q.answers.find(a => a.letter === ans.selected)?.answer ?? ''}
                </div>
              )}
              {q.comments && (
                <div className="mt-2 text-[.78rem] text-muted-foreground border-t border-border pt-2">{q.comments}</div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
