import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { DB } from '@/lib/db'
import type { Question, Exam, ExamMeta } from '@/lib/types'
import { HomeScreen }     from '@/screens/HomeScreen'
import { TestScreen }     from '@/screens/TestScreen'
import { ResultsScreen }  from '@/screens/ResultsScreen'
import { ReviewScreen }   from '@/screens/ReviewScreen'
import { StatsScreen }    from '@/screens/StatsScreen'
import { SettingsScreen } from '@/screens/SettingsScreen'

export default function App() {
  const { screen, setData, setProgress, setSession } = useStore()
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      await DB.open()
      const all = await DB.getAll()
      const pm: Record<number, (typeof all)[0]> = {}
      all.forEach(p => { pm[p.id] = p })
      setProgress(pm)

      const [qResp, eResp] = await Promise.all([fetch('questions.json'), fetch('exams.json')])
      const questions: Question[] = await qResp.json()
      const exams: Exam[] = await eResp.json()

      const examsMeta: ExamMeta[] = exams.map(e => ({
        hash: e.hash, title: e.title, date: e.date, count: e.questionIds.length,
      }))
      const idx = new Map<number, Set<string>>()
      exams.forEach(e => e.questionIds.forEach(id => {
        if (!idx.has(id)) idx.set(id, new Set())
        idx.get(id)!.add(e.hash)
      }))

      setData(questions, examsMeta, idx)

      const saved = await DB.getSession()
      if (saved?.questionIds?.length) {
        const qById = Object.fromEntries(questions.map(q => [q.id, q]))
        const qs = (saved.questionIds as number[]).map(id => qById[id]).filter(Boolean) as Question[]
        if (qs.length) setSession(qs, saved.answers, saved.idx)
      }

      setLoading(false)
    }
    init().catch(err => {
      setError(err instanceof Error ? err.message : 'Error desconocido')
      setLoading(false)
    })
  }, [setData, setProgress, setSession])

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center gap-4 z-50">
        <Loader2 className="animate-spin text-primary" size={36} />
        <div className="text-muted-foreground text-[.9rem]">Cargando preguntas…</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center p-5">
        <div className="text-center max-w-sm flex flex-col gap-3">
          <div className="text-lg font-semibold" style={{ color: 'var(--red)' }}>Error al iniciar</div>
          <div className="text-sm text-muted-foreground leading-relaxed">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium cursor-pointer"
          >
            Recargar
          </button>
        </div>
      </div>
    )
  }

  if (screen === 'test') return <TestScreen />

  return (
    <>
      {screen === 'home'     && <HomeScreen />}
      {screen === 'results'  && <ResultsScreen />}
      {screen === 'review'   && <ReviewScreen />}
      {screen === 'stats'    && <StatsScreen />}
      {screen === 'settings' && <SettingsScreen />}
    </>
  )
}
