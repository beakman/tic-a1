import { useState, useMemo } from 'react'
import { ChevronDown, Search, X } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { ALL_BLOCKS, BLOCK_INFO } from '@/lib/constants'
import { blockClass, cn } from '@/lib/utils'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from './ui/collapsible'

import { Separator } from './ui/separator'
import { Badge } from './ui/badge'

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 border rounded-[4px] px-[11px] py-[5px] text-[.76rem] font-medium tracking-[.03em] font-mono transition-colors cursor-pointer select-none',
        active
          ? 'bg-primary border-primary text-primary-foreground font-semibold'
          : 'bg-transparent border-border text-muted-foreground hover:border-primary hover:text-foreground'
      )}
    >
      {children}
    </button>
  )
}

function SubLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[.62rem] font-semibold uppercase tracking-[.1em] text-muted-foreground mb-2">
      {children}
    </div>
  )
}

function BlockLegend({ activeBlocks }: { activeBlocks: Set<string> }) {
  if (activeBlocks.size === 0) return null

  const groups: Record<string, Array<{ block: string; info: typeof BLOCK_INFO[string] }>> = {}
  ALL_BLOCKS.forEach(b => {
    if (!activeBlocks.has(b)) return
    const info = BLOCK_INFO[b]
    if (!groups[info.group]) groups[info.group] = []
    groups[info.group].push({ block: b, info })
  })

  return (
    <div className="mt-2.5 border-t border-border pt-2.5 flex flex-col gap-[5px]">
      {Object.entries(groups).map(([group, entries]) => (
        <div key={group}>
          <div className="font-mono text-[.63rem] font-semibold uppercase tracking-[.09em] text-muted-foreground mb-1">{group}</div>
          {entries.map(({ block, info }) => (
            <div key={block} className="flex items-baseline gap-1.5 py-[2px] text-foreground">
              <Badge className={blockClass(block)}>{block}</Badge>
              <span className="text-[.8rem] flex-1">{info.roman}. {info.name}</span>
              <span className="text-[.66rem] text-[var(--accent2)] font-mono shrink-0">{info.topics}t</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function FilterPanel() {
  const [open, setOpen] = useState(false)
  const [examQuery, setExamQuery] = useState('')

  const store = useStore()
  const { filterBlocks, filterTopics, filterYears, filterExams, filterExam, filterSynthetic,
          toggleBlock, toggleTopic, toggleYear, toggleExam, clearExams,
          setFilterExam, setFilterSynthetic,
          clearFilters, allQuestions, examsMetaList } = store

  const topics = useMemo(() =>
    [...new Set(allQuestions.map(q => q.topic).filter((t): t is number => t != null))].sort((a, b) => a - b),
    [allQuestions]
  )
  const years = useMemo(() =>
    [...new Set(allQuestions.map(q => q.year).filter((y): y is string => y != null))].sort().reverse(),
    [allQuestions]
  )
  const filteredExams = useMemo(() => {
    const q = examQuery.trim().toLowerCase()
    return q ? examsMetaList.filter(e => e.title.toLowerCase().includes(q)) : examsMetaList
  }, [examsMetaList, examQuery])

  const activeCount = filterBlocks.size + filterTopics.size + filterYears.size + filterExams.size
    + (filterExam ? 1 : 0) + (filterSynthetic !== 'all' ? 1 : 0)

  const parts: string[] = []
  if (filterBlocks.size) parts.push(`${filterBlocks.size} bloque${filterBlocks.size > 1 ? 's' : ''}`)
  if (filterTopics.size) parts.push(`${filterTopics.size} tema${filterTopics.size > 1 ? 's' : ''}`)
  if (filterYears.size)  parts.push(`${filterYears.size} año${filterYears.size > 1 ? 's' : ''}`)
  if (filterExams.size)  parts.push(`${filterExams.size} conv.`)
  if (filterExam)        parts.push('solo examen')
  if (filterSynthetic === 'only')    parts.push('solo sintéticas')
  if (filterSynthetic === 'exclude') parts.push('sin sintéticas')

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="flex items-center justify-between w-full text-left gap-2 cursor-pointer"
          aria-expanded={open}
        >
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[0.68rem] font-semibold uppercase tracking-[.1em] text-muted-foreground mb-[3px] flex items-center gap-1.5">
              Filtros
              {activeCount > 0 && (
                <span className="inline-flex items-center justify-center bg-primary text-primary-foreground rounded-full px-[7px] h-[18px] text-[.65rem] font-bold font-mono">
                  {activeCount}
                </span>
              )}
            </div>
            <div className="text-[.78rem] text-muted-foreground min-w-0 truncate">
              {parts.length ? parts.join(' · ') : 'Sin filtros activos'}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={e => { e.stopPropagation(); clearFilters() }}
                aria-label="Borrar filtros"
                className="text-[.72rem] text-muted-foreground hover:text-foreground flex items-center gap-1 px-2 py-1 rounded-[4px] hover:bg-[var(--surface2)] transition-colors"
              >
                <X size={11} aria-hidden="true" /> Borrar
              </button>
            )}
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={cn('text-muted-foreground transition-transform', open && 'rotate-180')}
            />
          </div>
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <div className="mt-[14px] flex flex-col gap-0">

          {/* Bloques */}
          <SubLabel>Bloque</SubLabel>
          <div className="chips-scroll" role="group" aria-label="Filtrar por bloque">
            {ALL_BLOCKS.map(b => (
              <Chip key={b} active={filterBlocks.has(b)} onClick={() => toggleBlock(b)}>{b}</Chip>
            ))}
          </div>
          <BlockLegend activeBlocks={filterBlocks} />

          <Separator />

          {/* Temas */}
          <SubLabel>Tema</SubLabel>
          <div className="chips-scroll" role="group" aria-label="Filtrar por tema">
            {topics.map(t => (
              <Chip key={t} active={filterTopics.has(t)} onClick={() => toggleTopic(t)}>T{t}</Chip>
            ))}
          </div>

          <Separator />

          {/* Años */}
          <SubLabel>Año</SubLabel>
          <div className="chips-scroll" role="group" aria-label="Filtrar por año">
            {years.map(y => (
              <Chip key={y} active={filterYears.has(y)} onClick={() => toggleYear(y)}>{y}</Chip>
            ))}
          </div>

          <Separator />

          {/* Convocatoria */}
          <div className="flex items-center justify-between mb-1.5">
            <SubLabel>Convocatoria</SubLabel>
            {filterExams.size > 0 && (
              <button
                type="button"
                onClick={clearExams}
                className="text-[.72rem] text-[var(--accent2)] bg-none border-none cursor-pointer hover:underline font-sans mb-2"
              >
                Limpiar
              </button>
            )}
          </div>
          <div className="text-[.72rem] text-muted-foreground mb-1.5">
            {filteredExams.length} de {examsMetaList.length} convocatorias
          </div>
          <div className="relative">
            <Search size={14} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <input
              type="search"
              value={examQuery}
              onChange={e => setExamQuery(e.target.value)}
              placeholder="Buscar convocatoria…"
              aria-label="Buscar convocatoria"
              autoComplete="off"
              className="w-full bg-[var(--surface2)] border border-border text-foreground rounded-[6px] pl-8 pr-3 py-2 text-[.88rem] font-sans transition-colors focus:border-primary focus:outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="max-h-[180px] overflow-y-auto flex flex-col gap-0.5 thin-scroll mt-1.5">
            {filteredExams.length === 0 ? (
              <div className="text-[.85rem] text-muted-foreground text-center py-4">Sin resultados</div>
            ) : filteredExams.map(exam => (
              <label key={exam.hash} className="flex items-center gap-2.5 px-2 py-[7px] rounded-[6px] cursor-pointer hover:bg-[var(--surface2)] transition-colors">
                <input
                  type="checkbox"
                  checked={filterExams.has(exam.hash)}
                  onChange={() => toggleExam(exam.hash)}
                  aria-label={exam.title}
                  className="accent-[var(--primary)] w-4 h-4 cursor-pointer shrink-0"
                />
                <span className="flex-1 text-[.8rem] text-foreground leading-[1.4] min-w-0">{exam.title}</span>
                <span className="text-[.66rem] text-muted-foreground font-mono bg-[var(--surface2)] px-1.5 py-px rounded-full shrink-0">{exam.count}</span>
              </label>
            ))}
          </div>

          <Separator />

          {/* Tipo de pregunta */}
          <SubLabel>Tipo de pregunta</SubLabel>
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-[.6rem] text-muted-foreground font-mono uppercase tracking-[.08em] mb-1.5">Examen oficial</div>
              <div className="flex gap-1.5" role="group" aria-label="Filtrar por tipo examen">
                <Chip active={!filterExam} onClick={() => setFilterExam(false)}>Todas</Chip>
                <Chip active={filterExam} onClick={() => setFilterExam(true)}>Solo examen</Chip>
              </div>
            </div>
            <div>
              <div className="text-[.6rem] text-muted-foreground font-mono uppercase tracking-[.08em] mb-1.5">IA sintéticas</div>
              <div className="flex gap-1.5" role="group" aria-label="Filtrar preguntas sintéticas">
                {([
                  ['all',     'Todas'],
                  ['only',    'Solo sintéticas'],
                  ['exclude', 'Sin sintéticas'],
                ] as const).map(([val, label]) => (
                  <Chip key={val} active={filterSynthetic === val} onClick={() => setFilterSynthetic(val)}>
                    {label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
