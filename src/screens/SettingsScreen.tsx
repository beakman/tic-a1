import { useState } from 'react'
import { Moon, Sun, Palette, Type, ALargeSmall } from 'lucide-react'
import type { Palette as PaletteType, Mode, Typography, FontSize } from '@/lib/types'
import { PALETTES } from '@/lib/constants'
import { applyMode, applyPalette, applyTypography, applyFontSize, getStoredTheme } from '@/lib/theme'
import { useStore } from '@/store/useStore'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogTitle, AlertDialogDescription, AlertDialogFooter,
  AlertDialogAction, AlertDialogCancel,
} from '@/components/ui/alert-dialog'

function SettingsLabel({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[.68rem] font-semibold uppercase tracking-[.1em] text-muted-foreground mb-3">
      {icon && <span className="text-base leading-none">{icon}</span>}
      {children}
    </div>
  )
}

const FONTS: { id: FontSize; label: string; size: string }[] = [
  { id: 'sm', label: 'Peq.',   size: '.85rem' },
  { id: 'md', label: 'Normal', size: '1rem'   },
  { id: 'lg', label: 'Grande', size: '1.2rem' },
  { id: 'xl', label: 'Máximo', size: '1.4rem' },
]

const TYPOS: { id: Typography; label: string; family: string }[] = [
  { id: 'serif', label: 'Serif', family: "'Playfair Display',serif" },
  { id: 'sans',  label: 'Sans',  family: "'Inter',sans-serif" },
  { id: 'mono',  label: 'Mono',  family: "'JetBrains Mono',monospace" },
]

export function SettingsScreen() {
  const { setScreen, clearProgress } = useStore()
  const stored = getStoredTheme()

  const [mode,       setMode]       = useState<Mode>(stored.mode)
  const [palette,    setPalette]    = useState<PaletteType>(stored.palette)
  const [typography, setTypography] = useState<Typography>(stored.typography)
  const [font,       setFont]       = useState<FontSize>(stored.font)

  function handleMode(m: Mode) { applyMode(m); setMode(m) }
  function handlePalette(p: PaletteType) { applyPalette(p); setPalette(p) }
  function handleTypography(t: Typography) { applyTypography(t); setTypography(t) }
  function handleFont(f: FontSize) { applyFontSize(f); setFont(f) }

  const previewText = 'En España, la Constitución de 1978 establece el Estado social y democrático de derecho.'

  return (
    <div className="flex flex-col flex-1 gap-5 p-5 pb-[max(20px,env(safe-area-inset-bottom))] max-w-[700px] mx-auto w-full">
      <div className="flex items-center gap-2 pt-1">
        <Button size="icon" variant="secondary" aria-label="Volver" onClick={() => setScreen('home')}>←</Button>
        <h1 className="font-sans text-[1.3rem] font-bold text-[var(--accent2)] tracking-[-0.02em]">⚙ Ajustes</h1>
      </div>

      {/* Mode */}
      <Card>
        <SettingsLabel icon={<Moon size={14} />}>Modo</SettingsLabel>
        <div className="flex gap-0 bg-[var(--surface2)] border border-border rounded-[var(--radius)] p-[3px]" role="group">
          {(['dark', 'light'] as Mode[]).map((m, idx) => (
            <button
              key={m}
              onClick={() => handleMode(m)}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 rounded-[calc(var(--radius)-3px)] px-3 py-[9px] text-[.82rem] font-medium cursor-pointer transition-colors',
                mode === m ? 'bg-primary text-primary-foreground font-semibold' : 'bg-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {idx === 0 ? <Moon size={13} /> : <Sun size={13} />}
              {m === 'dark' ? 'Oscuro' : 'Claro'}
            </button>
          ))}
        </div>
      </Card>

      {/* Palette */}
      <Card>
        <SettingsLabel icon={<Palette size={14} />}>Paleta de color</SettingsLabel>
        <div className="grid grid-cols-3 gap-2">
          {PALETTES.map(p => (
            <button
              key={p.id}
              onClick={() => handlePalette(p.id as PaletteType)}
              aria-label={`Paleta ${p.name}`}
              className={cn(
                'border-2 rounded-[var(--radius)] p-3 cursor-pointer text-left w-full transition-all flex flex-col gap-1.5 relative',
                palette === p.id
                  ? 'border-[var(--accent2)] shadow-[0_0_0_1px_var(--accent2)]'
                  : 'border-border hover:border-primary'
              )}
            >
              <div className="flex gap-1">
                {p.darkDots.map((d, i) => (
                  <div key={i} className="w-3 h-3 rounded-full border border-black/20" style={{ background: d }} />
                ))}
              </div>
              <div className="flex gap-1">
                {p.lightDots.map((d, i) => (
                  <div key={i} className="w-3 h-3 rounded-full border border-black/20" style={{ background: d }} />
                ))}
              </div>
              <div className="text-[.8rem] font-semibold text-foreground font-sans">{p.name}</div>
              {palette === p.id && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-[var(--accent2)] rounded-full flex items-center justify-center text-[.6rem] text-primary-foreground font-bold">✓</div>
              )}
            </button>
          ))}
        </div>
      </Card>

      {/* Typography */}
      <Card>
        <SettingsLabel icon={<Type size={14} />}>Tipografía</SettingsLabel>
        <div className="grid grid-cols-3 gap-2">
          {TYPOS.map(t => (
            <button
              key={t.id}
              onClick={() => handleTypography(t.id)}
              className={cn(
                'border-2 rounded-[var(--radius)] p-[14px_10px] cursor-pointer flex flex-col items-center gap-1.5 relative transition-all',
                typography === t.id
                  ? 'border-[var(--accent2)] bg-[var(--accent-glow)]'
                  : 'border-border hover:border-primary bg-transparent'
              )}
            >
              <span className="text-[1.4rem] leading-none text-foreground" style={{ fontFamily: t.family }}>Aa</span>
              <span className="text-[.65rem] text-muted-foreground font-mono uppercase tracking-[.06em]">{t.label}</span>
              {typography === t.id && (
                <div className="absolute top-1 right-1 w-[14px] h-[14px] bg-[var(--accent2)] rounded-full flex items-center justify-center text-[.55rem] text-primary-foreground font-bold">✓</div>
              )}
            </button>
          ))}
        </div>
      </Card>

      {/* Font size */}
      <Card>
        <SettingsLabel icon={<ALargeSmall size={14} />}>Tamaño de texto</SettingsLabel>
        <div className="grid grid-cols-4 gap-2">
          {FONTS.map(f => (
            <button
              key={f.id}
              onClick={() => handleFont(f.id)}
              className={cn(
                'border-2 rounded-[6px] p-3 cursor-pointer flex flex-col items-center gap-1 transition-all',
                font === f.id
                  ? 'border-[var(--accent2)] bg-[var(--accent-glow)]'
                  : 'border-border hover:border-primary bg-transparent'
              )}
            >
              <span className="font-medium leading-none text-foreground" style={{ fontSize: f.size }}>A</span>
              <span className="text-[.6rem] text-muted-foreground font-mono uppercase tracking-[.06em]">{f.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Preview */}
      <Card>
        <SettingsLabel>👁 Vista previa</SettingsLabel>
        <p
          className={cn(
            'text-[1rem] leading-[1.7] text-foreground text-wrap-pretty mt-2',
            typography === 'serif' ? 'font-serif' : typography === 'mono' ? 'font-mono text-[.92rem]' : 'font-sans'
          )}
        >
          {previewText}
        </p>
        <p className="text-[.78rem] text-muted-foreground mt-3">
          UI: <span className="font-sans font-semibold">Inter</span> · Etiquetas: <span className="font-mono">JetBrains Mono</span>
        </p>
      </Card>

      {/* Danger zone */}
      <Card style={{ borderColor: 'color-mix(in srgb,var(--red) 40%,var(--border))' }}>
        <SettingsLabel>⚠ Zona de peligro</SettingsLabel>
        <p className="text-[.88rem] text-muted-foreground mb-4 leading-[1.5]">
          Elimina todo el historial de respuestas y estadísticas para empezar la preparación desde cero.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              style={{ borderColor: 'var(--red)', color: 'var(--red)' }}
            >
              🗑 Borrar todo el progreso
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Borrar todo el progreso?</AlertDialogTitle>
              <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminarán todas las estadísticas y el historial de respuestas.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={clearProgress}>Borrar todo</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
  )
}
