import { useStore } from '@/store/useStore'
import { DB } from '@/lib/db'
import { blockClass } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'

export function TestScreen() {
  const { session, sessionAnswers, currentIdx, selectAnswer, setIdx, setScreen, setSession, progress, updateProgress } = useStore()

  if (!session.length) return null

  const q = session[currentIdx]
  const ans = sessionAnswers[currentIdx]
  const total = session.length
  const pct = ((currentIdx + 1) / total) * 100
  const isLast = currentIdx === total - 1
  const isAnswered = ans.selected !== null

  function goNext() {
    if (isLast) {
      showResults()
    } else {
      setIdx(currentIdx + 1)
    }
  }

  function goPrev() {
    if (currentIdx > 0) setIdx(currentIdx - 1)
  }

  function showResults() {
    DB.clearSession().catch(() => {})
    // Compute results on session answers
    const updatedAnswers = sessionAnswers.map((a, i) => {
      const correct = session[i].answers.find(x => x.right)?.letter ?? null
      const isRight = a.selected !== null && a.selected === correct
      return { ...a, correct: correct ?? undefined, isRight }
    })
    // Update progress in DB for answered questions
    updatedAnswers.forEach((a, i) => {
      if (a.selected === null) return
      const q = session[i]
      const prev = progress[q.id] ?? { id: q.id, right: 0, wrong: 0, count: 0 }
      const next = {
        ...prev,
        count: (prev.count ?? 0) + 1,
        right: (prev.right ?? 0) + (a.isRight ? 1 : 0),
        wrong: (prev.wrong ?? 0) + (!a.isRight ? 1 : 0),
      }
      updateProgress(next)
      DB.put(next).catch(() => {})
    })
    const rightCount = updatedAnswers.filter(a => a.isRight).length
    const wrongCount = updatedAnswers.filter(a => a.selected !== null && !a.isRight).length
    DB.recordActivity(rightCount, wrongCount).catch(() => {})
    setSession(session, updatedAnswers, currentIdx)
    setScreen('results')
  }

  return (
    <div
      className="flex flex-col max-w-[700px] mx-auto w-full overflow-hidden"
      style={{ height: '100dvh', display: 'grid', gridTemplateRows: 'auto 1fr auto' }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 bg-background border-b border-border"
        style={{
          padding: `max(12px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) 12px max(20px,env(safe-area-inset-left))`,
        }}
      >
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="icon" variant="secondary" aria-label="Salir" className="shrink-0">←</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Salir del test?</AlertDialogTitle>
              <AlertDialogDescription>El progreso se guardará y podrás retomarlo más tarde.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={() => setScreen('home')}>Salir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Progress */}
        <div className="flex items-center gap-2.5 flex-1 text-muted-foreground">
          <span className="font-bold text-[var(--accent2)] whitespace-nowrap font-mono text-[.82rem]">
            {currentIdx + 1}/{total}
          </span>
          <div className="flex-1 h-[3px] bg-[var(--surface2)] rounded-full overflow-hidden">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="overflow-y-auto p-5 flex flex-col gap-[18px]">
        {/* Question card */}
        <div className="bg-card border border-border rounded-[var(--radius)] p-[22px] shadow-[0_2px_20px_rgba(0,0,0,.3)]">
          <div className="flex flex-wrap gap-1.5 items-center text-[.72rem] text-muted-foreground mb-2.5">
            {q.block && <Badge className={blockClass(q.block)}>{q.block}</Badge>}
            {q.topic != null && <Badge>T{q.topic}</Badge>}
            {q.year && <Badge>{q.year}</Badge>}
            {q.exam && <Badge className="badge-exam">Examen</Badge>}
            <Badge className="ml-auto">×{q.freq} apariciones</Badge>
          </div>
          <div className="h-2.5" />
          <p className="question-text">{q.text}</p>
        </div>

        {/* Answers */}
        <div className="flex flex-col gap-1.5" role="group" aria-label="Opciones de respuesta">
          {q.answers.map(a => {
            let cls = ''
            if (ans.selected === a.letter) cls = 'selected'
            return (
              <button
                key={a.letter}
                className={`answer-btn ${cls}`}
                onClick={() => selectAnswer(a.letter)}
                aria-label={`Opción ${a.letter}: ${a.answer}`}
              >
                <span className="answer-letter" aria-hidden="true">{a.letter})</span>
                <span>{a.answer}</span>
              </button>
            )
          })}
        </div>

        {/* Comments */}
        {q.comments && isAnswered && (
          <div className="text-[.8rem] text-muted-foreground p-3 px-4 bg-[var(--surface2)] rounded-[6px] border-l-[3px] border-primary leading-[1.6] italic">
            {q.comments}
          </div>
        )}
      </div>

      {/* Nav */}
      <div
        className="flex gap-2.5 border-t border-border bg-background"
        style={{
          padding: `14px max(20px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))`,
        }}
      >
        <Button variant="secondary" className="flex-1" onClick={goPrev} disabled={currentIdx === 0}>
          ← Anterior
        </Button>
        <Button
          className="flex-1"
          variant={isLast ? 'default' : isAnswered ? 'default' : 'secondary'}
          onClick={goNext}
        >
          {isLast ? 'Ver resultado' : isAnswered ? 'Siguiente →' : 'Saltar →'}
        </Button>
      </div>
    </div>
  )
}
