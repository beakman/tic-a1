import type { Progress, SessionAnswer } from './types'

export interface DailyActivity {
  date: string  // 'YYYY-MM-DD'
  count: number
  right: number
  wrong: number
}

interface StoredSession {
  id: string
  questionIds: number[]
  answers: SessionAnswer[]
  idx: number
  savedAt: number
}

let db: IDBDatabase | null = null

export const DB = {
  open(): Promise<void> {
    return new Promise((res, rej) => {
      const req = indexedDB.open('tic-test', 4)
      req.onupgradeneeded = (e) => {
        const d = (e.target as IDBOpenDBRequest).result
        if (!d.objectStoreNames.contains('progress')) d.createObjectStore('progress', { keyPath: 'id' })
        if (!d.objectStoreNames.contains('session'))  d.createObjectStore('session',  { keyPath: 'id' })
        if (!d.objectStoreNames.contains('activity')) d.createObjectStore('activity', { keyPath: 'date' })
      }
      req.onsuccess = (e) => {
        db = (e.target as IDBOpenDBRequest).result
        db.onversionchange = () => { db?.close(); db = null }
        res()
      }
      req.onerror   = () => rej(req.error)
      req.onblocked = () => {
        // Another tab holds the old version; close it and retry
        rej(new Error('DB upgrade blocked — please close other tabs and reload'))
      }
    })
  },

  tx(store: string, mode: IDBTransactionMode = 'readonly') {
    return db!.transaction(store, mode).objectStore(store)
  },

  p2<T>(fn: () => IDBRequest<T>): Promise<T> {
    return new Promise((res, rej) => {
      const r = fn()
      r.onsuccess = () => res(r.result)
      r.onerror   = () => rej(r.error)
    })
  },

  getAll():  Promise<Progress[]>       { return this.p2(() => this.tx('progress').getAll()) },
  put(o: Progress): Promise<unknown>   { return this.p2(() => this.tx('progress', 'readwrite').put(o)) },
  clear():   Promise<unknown>          { return this.p2(() => this.tx('progress', 'readwrite').clear()) },
  getSession(): Promise<StoredSession | undefined> { return this.p2(() => this.tx('session').get('current')) },
  putSession(o: Omit<StoredSession, 'id'>): Promise<unknown> {
    return this.p2(() => this.tx('session', 'readwrite').put({ ...o, id: 'current' }))
  },
  clearSession(): Promise<unknown> { return this.p2(() => this.tx('session', 'readwrite').delete('current')) },

  getActivity(): Promise<DailyActivity[]> { return this.p2(() => this.tx('activity').getAll()) },
  async recordActivity(right: number, wrong: number): Promise<void> {
    const date = new Date().toISOString().slice(0, 10)
    const existing: DailyActivity | undefined = await this.p2(() => this.tx('activity').get(date))
    const updated: DailyActivity = {
      date,
      count: (existing?.count ?? 0) + right + wrong,
      right: (existing?.right ?? 0) + right,
      wrong: (existing?.wrong ?? 0) + wrong,
    }
    await this.p2(() => this.tx('activity', 'readwrite').put(updated))
  },
}
