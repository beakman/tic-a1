import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function blockClass(block: string | null | undefined): string {
  if (!block) return ''
  if (block.startsWith('A')) return 'badge-a'
  return block === 'B1' ? 'badge-b1'
    : block === 'B2' ? 'badge-b2'
    : block === 'B3' ? 'badge-b3'
    : block === 'B4' ? 'badge-b4'
    : ''
}

export function pctColor(pct: number): string {
  return pct >= 70 ? 'var(--green)' : pct >= 50 ? 'var(--yellow)' : 'var(--red)'
}
