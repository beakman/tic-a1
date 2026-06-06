import { useEffect, useState, useMemo } from 'react'
import { useStore } from '@/store/useStore'
import { DB } from '@/lib/db'
import type { DailyActivity } from '@/lib/db'
import { blockClass } from '@/lib/utils'
import type { Progress } from '@/lib/types'
import { Card, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

function StatItem({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <div className="bg-card border border-border rounded-[6px] p-[18px_10px] text-center flex-1 min-w-[65px]">
      <div className="text-[1.8rem] font-bold tabular-nums font-mono leading-none" style={{ color }}>{value}</div>
      <div className="text-[0.6rem] text-muted-foreground mt-[5px] uppercase tracking-[.09em] font-medium">{label}</div>
    </div>
  )
}

const TICK_STYLE = { fontSize: '0.62rem', fill: 'var(--muted-foreground)', fontFamily: 'inherit' }

export function StatsScreen() {
  const { setScreen, allQuestions, clearProgress } = useStore()
  const [progressMap, setProgressMap] = useState<Record<number, Progress>>({})
  const [activity, setActivity] = useState<DailyActivity[]>([])
  const [totals, setTotals] = useState({ total: 0, right: 0, wrong: 0 })

  useEffect(() => {
    Promise.all([DB.getAll(), DB.getActivity()]).then(([all, act]) => {
      const pm: Record<number, Progress> = {}
      let total = 0, right = 0, wrong = 0
      all.forEach(p => {
        pm[p.id] = p
        total += p.count ?? 0
        right  += p.right ?? 0
        wrong  += p.wrong ?? 0
      })
      setProgressMap(pm)
      setTotals({ total, right, wrong })
      setActivity(act)
    }).catch(() => {})
  }, [])

  const byBlock: Record<string, { right: number; wrong: number; count: number }> = {}
  allQuestions.forEach(q => {
    const p = progressMap[q.id]
    if (!p?.count) return
    const b = q.block ?? '?'
    if (!byBlock[b]) byBlock[b] = { right: 0, wrong: 0, count: 0 }
    byBlock[b].right += p.right ?? 0
    byBlock[b].wrong += p.wrong ?? 0
    byBlock[b].count += p.count ?? 0
  })

  const blockChartData = Object.entries(byBlock)
    .sort((a, b) => b[1].count - a[1].count)
    .map(([block, d]) => ({ name: block, Correctas: d.right, Incorrectas: d.wrong }))

  const dailyChartData = useMemo(() => {
    const map: Record<string, DailyActivity> = {}
    activity.forEach(a => { map[a.date] = a })
    const today = new Date()
    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today)
      d.setDate(d.getDate() - (29 - i))
      const key = d.toISOString().slice(0, 10)
      const a = map[key]
      return { date: key.slice(5), Correctas: a?.right ?? 0, Incorrectas: a?.wrong ?? 0 }
    })
  }, [activity])

  const pending = allQuestions
    .filter(q => !(progressMap[q.id]?.count))
    .sort((a, b) => b.freq - a.freq)
    .slice(0, 20)

  function handleReset() {
    clearProgress()
    setProgressMap({})
    setTotals({ total: 0, right: 0, wrong: 0 })
    setActivity([])
  }

  return (
    <div className="flex flex-col flex-1 gap-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] max-w-[700px] mx-auto w-full">
      <div className="flex items-center gap-2 pt-1">
        <Button size="icon" variant="secondary" aria-label="Volver" onClick={() => setScreen('home')}>←</Button>
        <h1 className="font-sans text-[1.3rem] font-bold text-[var(--accent2)] tracking-[-0.02em]">Mi progreso</h1>
      </div>

      {/* Summary totals */}
      <div className="flex gap-2.5 flex-wrap">
        <StatItem value={totals.total} label="Respondidas" color="var(--accent2)" />
        <StatItem value={totals.right} label="Correctas"   color="var(--green)" />
        <StatItem value={totals.wrong} label="Incorrectas" color="var(--red)" />
      </div>

      {/* Daily activity chart */}
      <Card>
        <CardTitle>Actividad diaria</CardTitle>
        <p className="text-[.78rem] text-muted-foreground mb-3 leading-[1.5]">
          Preguntas respondidas en los últimos 30 días, desglosadas por correctas e incorrectas.
        </p>
        {dailyChartData.some(d => d.Correctas > 0 || d.Incorrectas > 0) ? (
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={dailyChartData} barSize={6} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
              <XAxis dataKey="date" tick={TICK_STYLE} tickLine={false} axisLine={false} interval={6} />
              <YAxis tick={TICK_STYLE} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: '.78rem' }}
                itemStyle={{ color: 'var(--foreground)' }}
                cursor={{ fill: 'var(--surface2)' }}
              />
              <Bar dataKey="Correctas"   fill="var(--green)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Incorrectas" fill="var(--red)"   radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-[.85rem] text-muted-foreground text-center py-6">Sin actividad registrada todavía.</p>
        )}
      </Card>

      {/* Block breakdown chart */}
      {blockChartData.length > 0 && (
        <Card>
          <CardTitle>Por bloque</CardTitle>
          <p className="text-[.78rem] text-muted-foreground mb-3 leading-[1.5]">
            Preguntas correctas e incorrectas agrupadas por bloque temático.
          </p>
          <ResponsiveContainer width="100%" height={blockChartData.length * 44 + 20}>
            <BarChart
              layout="vertical"
              data={blockChartData}
              barSize={14}
              margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
            >
              <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="0" />
              <XAxis type="number" tick={TICK_STYLE} tickLine={false} axisLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={TICK_STYLE} tickLine={false} axisLine={false} width={32} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, fontSize: '.78rem' }}
                itemStyle={{ color: 'var(--foreground)' }}
                cursor={{ fill: 'var(--surface2)' }}
              />
              <Bar dataKey="Correctas"   fill="var(--green)" radius={[0, 2, 2, 0]} />
              <Bar dataKey="Incorrectas" fill="var(--red)"   radius={[0, 2, 2, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Unanswered high-frequency questions */}
      <Card>
        <CardTitle>Preguntas sin responder (alta frecuencia)</CardTitle>
        <p className="text-[.78rem] text-muted-foreground mb-3 leading-[1.5]">
          Las preguntas que más veces han aparecido en exámenes reales y aún no has practicado.
        </p>
        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto thin-scroll">
          {pending.length === 0 ? (
            <p className="text-[.85rem] text-muted-foreground text-center py-4">¡Has respondido todas las preguntas!</p>
          ) : pending.map(q => (
            <div key={q.id} className="bg-card border border-border rounded-[6px] px-4 py-3 flex items-center justify-between">
              <div className="text-[.85rem] min-w-0 flex-1 flex items-center gap-1.5">
                {q.block && <Badge className={blockClass(q.block)}>{q.block}</Badge>}
                <span className="overflow-hidden text-ellipsis whitespace-nowrap">{q.text.slice(0, 80)}…</span>
              </div>
              <div className="text-[.8rem] text-muted-foreground font-mono shrink-0 pl-2">×{q.freq}</div>
            </div>
          ))}
        </div>
      </Card>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="secondary" className="mt-auto">Resetear progreso</Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Resetear progreso?</AlertDialogTitle>
            <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleReset}>Resetear</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
