import { create } from 'zustand'
import type {
  Screen, Question, ExamMeta, Progress, SessionAnswer, SortOrder,
} from '@/lib/types'
import { DB } from '@/lib/db'

interface Store {
  // Nav
  screen: Screen
  setScreen: (s: Screen) => void

  // Data
  allQuestions: Question[]
  examsMetaList: ExamMeta[]
  examQuestionIndex: Map<number, Set<string>>
  progress: Record<number, Progress>
  setData: (qs: Question[], exams: ExamMeta[], idx: Map<number, Set<string>>) => void
  setProgress: (p: Record<number, Progress>) => void
  updateProgress: (p: Progress) => void
  clearProgress: () => void

  // Filters
  filterBlocks:    Set<string>
  filterTopics:    Set<number>
  filterYears:     Set<string>
  filterExams:     Set<string>
  filterExam:      boolean
  filterSynthetic: 'all' | 'only' | 'exclude'
  qCount:          number
  currentSort:     SortOrder
  relevanceView:   'block' | 'topic'
  clearFilters:    () => void
  toggleBlock:     (b: string) => void
  toggleTopic:     (t: number) => void
  toggleYear:      (y: string) => void
  toggleExam:      (h: string) => void
  clearExams:      () => void
  setFilterExam:      (v: boolean) => void
  setFilterSynthetic: (v: 'all' | 'only' | 'exclude') => void
  setQCount:       (n: number) => void
  setSort:         (s: SortOrder) => void
  setRelevanceView:(v: 'block' | 'topic') => void

  // Session
  session:        Question[]
  sessionAnswers: SessionAnswer[]
  currentIdx:     number
  setSession:     (qs: Question[], answers: SessionAnswer[], idx: number) => void
  selectAnswer:   (letter: string) => void
  setIdx:         (i: number) => void
}

export const useStore = create<Store>((set, get) => ({
  screen: 'home',
  setScreen: (screen) => set({ screen }),

  allQuestions: [],
  examsMetaList: [],
  examQuestionIndex: new Map(),
  progress: {},
  setData: (allQuestions, examsMetaList, examQuestionIndex) =>
    set({ allQuestions, examsMetaList, examQuestionIndex }),
  setProgress: (progress) => set({ progress }),
  updateProgress: (p) => set(s => ({ progress: { ...s.progress, [p.id]: p } })),
  clearProgress: () => {
    DB.clear().catch(() => {})
    set({ progress: {} })
  },

  filterBlocks:    new Set(),
  filterTopics:    new Set(),
  filterYears:     new Set(),
  filterExams:     new Set(),
  filterExam:      false,
  filterSynthetic: 'all' as const,
  qCount:          20,
  currentSort:     'random',
  relevanceView:   'block',

  toggleBlock: (b) => set(s => {
    const filterBlocks = new Set(s.filterBlocks)
    filterBlocks.has(b) ? filterBlocks.delete(b) : filterBlocks.add(b)
    return { filterBlocks }
  }),
  toggleTopic: (t) => set(s => {
    const filterTopics = new Set(s.filterTopics)
    filterTopics.has(t) ? filterTopics.delete(t) : filterTopics.add(t)
    return { filterTopics }
  }),
  toggleYear: (y) => set(s => {
    const filterYears = new Set(s.filterYears)
    filterYears.has(y) ? filterYears.delete(y) : filterYears.add(y)
    return { filterYears }
  }),
  toggleExam: (h) => set(s => {
    const filterExams = new Set(s.filterExams)
    filterExams.has(h) ? filterExams.delete(h) : filterExams.add(h)
    return { filterExams }
  }),
  clearExams: () => set({ filterExams: new Set() }),
  clearFilters: () => set({
    filterBlocks: new Set(), filterTopics: new Set(), filterYears: new Set(),
    filterExams: new Set(), filterExam: false, filterSynthetic: 'all',
  }),
  setFilterExam:      (filterExam) => set({ filterExam }),
  setFilterSynthetic: (filterSynthetic) => set({ filterSynthetic }),
  setQCount: (qCount) => set({ qCount }),
  setSort: (currentSort) => set({ currentSort }),
  setRelevanceView: (relevanceView) => set({ relevanceView }),

  session: [],
  sessionAnswers: [],
  currentIdx: 0,
  setSession: (session, sessionAnswers, currentIdx) =>
    set({ session, sessionAnswers, currentIdx }),
  selectAnswer: (letter) => {
    const { session, sessionAnswers, currentIdx } = get()
    const updated = sessionAnswers.map((a, i) =>
      i === currentIdx ? { ...a, selected: letter } : a
    )
    set({ sessionAnswers: updated })
    DB.putSession({
      questionIds: session.map(q => q.id),
      answers: updated,
      idx: currentIdx,
      savedAt: Date.now(),
    }).catch(() => {})
  },
  setIdx: (currentIdx) => {
    const { session, sessionAnswers } = get()
    set({ currentIdx })
    DB.putSession({
      questionIds: session.map(q => q.id),
      answers: sessionAnswers,
      idx: currentIdx,
      savedAt: Date.now(),
    }).catch(() => {})
  },
}))

export function getFiltered(s: Store): Question[] {
  return s.allQuestions.filter(q => {
    if (s.filterBlocks.size && !s.filterBlocks.has(q.block)) return false
    if (s.filterTopics.size && q.topic != null && !s.filterTopics.has(q.topic)) return false
    if (s.filterYears.size  && !s.filterYears.has(q.year ?? '')) return false
    if (s.filterExam && !q.exam) return false
    if (s.filterSynthetic === 'only'    &&  !q.synthetic) return false
    if (s.filterSynthetic === 'exclude' &&   q.synthetic) return false
    if (s.filterExams.size) {
      const sets = s.examQuestionIndex.get(q.id)
      if (!sets || ![...s.filterExams].some(h => sets.has(h))) return false
    }
    return true
  })
}

export function sortQuestions(qs: Question[], sort: SortOrder): Question[] {
  if (sort === 'freq') return [...qs].sort((a, b) => b.freq - a.freq)
  if (sort === 'year_desc') return [...qs].sort((a, b) => (b.year ?? '').localeCompare(a.year ?? ''))
  const arr = [...qs]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
