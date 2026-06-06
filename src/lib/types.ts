export interface Answer {
  letter: string
  answer: string
  right: boolean
}

export interface Question {
  id: number
  block: string
  topic: number | null
  year: string | null
  text: string
  answers: Answer[]
  freq: number
  exam: boolean
  synthetic?: boolean
  comments?: string
}

export interface Exam {
  hash: string
  title: string
  date: string
  questionIds: number[]
}

export interface ExamMeta {
  hash: string
  title: string
  date: string
  count: number
}

export interface Progress {
  id: number
  right: number
  wrong: number
  count: number
}

export interface SessionAnswer {
  selected: string | null
  correct?: string
  isRight?: boolean
}

export type Screen = 'home' | 'test' | 'results' | 'review' | 'stats' | 'settings'
export type Palette = 'amber' | 'ocean' | 'forest'
export type Mode = 'dark' | 'light'
export type Typography = 'serif' | 'sans' | 'mono'
export type FontSize = 'sm' | 'md' | 'lg' | 'xl'
export type SortOrder = 'freq' | 'random' | 'year_desc'
