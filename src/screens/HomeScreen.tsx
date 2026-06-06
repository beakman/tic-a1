import { useMemo } from 'react'
import { Settings, BarChart2, Play, Shuffle, TrendingUp, Clock, BookX } from 'lucide-react'
import { useStore, getFiltered, sortQuestions } from '@/store/useStore'
import { DB } from '@/lib/db'
import type { SortOrder } from '@/lib/types'
import { Card, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { FilterPanel } from '@/components/FilterPanel'
import { RelevanceBars } from '@/components/RelevanceBars'
import { cn } from '@/lib/utils'

const SORT_OPTIONS: { id: SortOrder; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'random',    label: 'Aleatorio',  icon: Shuffle    },
  { id: 'freq',      label: 'Frecuencia', icon: TrendingUp },
  { id: 'year_desc', label: 'Recientes',  icon: Clock      },
]

export function HomeScreen() {
  const store = useStore()
  const { setScreen, setSession, qCount, setQCount, currentSort, setSort, relevanceView, setRelevanceView, progress } = store

  const filtered = useMemo(() => getFiltered(store), [
    store.allQuestions, store.filterBlocks, store.filterTopics,
    store.filterYears, store.filterExams, store.filterExam, store.filterSynthetic,
  ])

  const wrongQuestions = useMemo(() =>
    store.allQuestions
      .filter(q => (progress[q.id]?.wrong ?? 0) > 0)
      .sort((a, b) => {
        const ra = (progress[a.id]?.wrong ?? 0) / Math.max(progress[a.id]?.count ?? 1, 1)
        const rb = (progress[b.id]?.wrong ?? 0) / Math.max(progress[b.id]?.count ?? 1, 1)
        return rb - ra
      }),
    [store.allQuestions, progress]
  )

  const available = filtered.length
  const willUse = Math.min(qCount, available)

  function startTest() {
    const qs = sortQuestions(filtered, currentSort).slice(0, qCount)
    const answers = qs.map(() => ({ selected: null }))
    setSession(qs, answers, 0)
    DB.putSession({ questionIds: qs.map(q => q.id), answers, idx: 0, savedAt: Date.now() }).catch(() => {})
    setScreen('test')
  }

  function reviewErrors() {
    if (!wrongQuestions.length) return
    const qs = wrongQuestions.slice(0, qCount)
    const answers = qs.map(() => ({ selected: null }))
    setSession(qs, answers, 0)
    DB.putSession({ questionIds: qs.map(q => q.id), answers, idx: 0, savedAt: Date.now() }).catch(() => {})
    setScreen('test')
  }

  return (
    <div className="flex flex-col flex-1 gap-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] max-w-[700px] mx-auto w-full">

      {/* Header */}
      <div className="flex items-center gap-2 pt-1">
        <h1 className="font-sans text-[1.3rem] font-bold text-[var(--accent2)] mr-auto tracking-[-0.02em]">TIC Test</h1>
        <Button size="tool" variant="ghost" onClick={() => setScreen('stats')} aria-label="Estadísticas">
          <BarChart2 size={16} />
        </Button>
        <Button size="tool" variant="ghost" onClick={() => setScreen('settings')} aria-label="Ajustes">
          <Settings size={16} />
        </Button>
      </div>

      {/* Sort controls — single row, always visible outside filter panel */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Ordenar preguntas">
        <span className="font-mono text-[.62rem] font-semibold uppercase tracking-[.1em] text-muted-foreground mr-1 shrink-0">Orden:</span>
        {SORT_OPTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setSort(id)}
            aria-pressed={currentSort === id}
            className={cn(
              'flex items-center gap-1.5 rounded-[6px] px-2.5 py-[7px] text-[.76rem] font-medium font-sans transition-colors cursor-pointer border shrink-0',
              currentSort === id
                ? 'bg-primary border-primary text-primary-foreground font-semibold'
                : 'bg-transparent border-border text-muted-foreground hover:border-primary hover:text-foreground'
            )}
          >
            <Icon size={13} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <p className="text-[.8rem] text-muted-foreground mb-3 leading-[1.55]">
          Filtra el banco de preguntas por bloque temático, tema, año o convocatoria oficial.
        </p>
        <FilterPanel />
      </Card>

      {/* Question count */}
      <Card>
        <CardTitle># Número de preguntas</CardTitle>
        <p className="text-[.8rem] text-muted-foreground mb-3 leading-[1.55]">
          Cuántas preguntas incluir en cada sesión de estudio.
        </p>
        <div className="flex items-center gap-3">
          <Slider
            min={5} max={100} step={5}
            value={[qCount]}
            onValueChange={([v]) => setQCount(v)}
            className="flex-1"
          />
          <span className="min-w-[36px] text-right font-bold text-[var(--accent2)] font-mono text-sm">{qCount}</span>
        </div>
      </Card>

      {/* Relevance bars */}
      <Card>
        <CardTitle>Relevancia por examen</CardTitle>
        <p className="text-[.8rem] text-muted-foreground mb-3 leading-[1.55]">
          Preguntas con más apariciones históricas en convocatorias reales.
        </p>
        <Tabs value={relevanceView} onValueChange={v => setRelevanceView(v as 'block' | 'topic')}>
          <TabsList className="mb-3 w-full">
            <TabsTrigger value="block" className="flex-1 justify-center">Por bloque</TabsTrigger>
            <TabsTrigger value="topic" className="flex-1 justify-center">Por tema</TabsTrigger>
          </TabsList>
          <TabsContent value="block" className="mt-5"><RelevanceBars /></TabsContent>
          <TabsContent value="topic" className="mt-5"><RelevanceBars /></TabsContent>
        </Tabs>
      </Card>

      {/* Available count */}
      <p className="text-center text-muted-foreground text-[.78rem] font-mono tracking-[.03em] -mt-1">
        {available} preguntas disponibles — se usarán {willUse}
      </p>

      {/* Review errors */}
      {wrongQuestions.length > 0 && (
        <Button variant="secondary" onClick={reviewErrors}>
          <BookX size={14} /> Repasar errores ({wrongQuestions.length})
        </Button>
      )}

      {/* Start test */}
      <Button onClick={startTest} disabled={available === 0}>
        <Play size={14} /> Iniciar test
      </Button>
    </div>
  )
}
