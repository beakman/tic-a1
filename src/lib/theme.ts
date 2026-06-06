import type { Palette, Mode, Typography, FontSize } from './types'
import { PALETTES } from './constants'

function migrateOldTheme(): { palette: Palette; mode: Mode } {
  const old = localStorage.getItem('tic-theme')
  if (!old) return { palette: 'amber', mode: 'dark' }
  localStorage.removeItem('tic-theme')
  if (old === 'light' || old === 'paper') return { palette: 'amber', mode: 'light' }
  if (old === 'ocean')  return { palette: 'ocean',  mode: 'dark' }
  if (old === 'forest') return { palette: 'forest', mode: 'dark' }
  return { palette: 'amber', mode: 'dark' }
}

export function applyThemeInstantly() {
  const mig = migrateOldTheme()
  const palette    = (localStorage.getItem('tic-palette')    || mig.palette)    as Palette
  const mode       = (localStorage.getItem('tic-mode')       || mig.mode)       as Mode
  const typography = (localStorage.getItem('tic-typography') || 'sans')         as Typography
  const font       = (localStorage.getItem('tic-font')       || 'md')           as FontSize
  const html = document.documentElement
  html.dataset.palette    = palette
  html.dataset.mode       = mode
  html.dataset.typography = typography
  html.dataset.font       = font
  updateMetaColor(palette, mode)
}

export function updateMetaColor(palette: Palette, mode: Mode) {
  const p = PALETTES.find(x => x.id === palette) ?? PALETTES[0]
  const meta = document.getElementById('meta-theme-color') as HTMLMetaElement | null
  if (meta) meta.content = mode === 'dark' ? p.darkMeta : p.lightMeta
}

export function applyMode(mode: Mode) {
  document.documentElement.dataset.mode = mode
  localStorage.setItem('tic-mode', mode)
  updateMetaColor(document.documentElement.dataset.palette as Palette ?? 'amber', mode)
}

export function applyPalette(palette: Palette) {
  document.documentElement.dataset.palette = palette
  localStorage.setItem('tic-palette', palette)
  updateMetaColor(palette, document.documentElement.dataset.mode as Mode ?? 'dark')
}

export function applyTypography(t: Typography) {
  document.documentElement.dataset.typography = t
  localStorage.setItem('tic-typography', t)
}

export function applyFontSize(size: FontSize) {
  document.documentElement.dataset.font = size
  localStorage.setItem('tic-font', size)
}

export function getStoredTheme() {
  return {
    palette:    (document.documentElement.dataset.palette    ?? 'amber')  as Palette,
    mode:       (document.documentElement.dataset.mode       ?? 'dark')   as Mode,
    typography: (document.documentElement.dataset.typography ?? 'sans')   as Typography,
    font:       (document.documentElement.dataset.font       ?? 'md')     as FontSize,
  }
}
