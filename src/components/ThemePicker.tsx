import type { ReactNode } from 'react'
import { THEMES, type Theme } from '../config/theme'

const swatch = (t: Pick<Theme, 'bg'>) => `radial-gradient(circle at 70% 25%, ${t.bg[0]}, ${t.bg[1]} 55%, ${t.bg[2]})`

export function ThemePicker({ value, custom, onChange, onCustom, children }: {
  value: Theme; custom: string; onChange: (id: string) => void; onCustom: (hex: string) => void
  /** Shown to the right of the theme name (the Glow switch). */
  children?: ReactNode
}) {
  return (
    <fieldset className="panel">
      <legend>Background colour</legend>
      <div className="swatches">
        {THEMES.map((t) => (
          <label key={t.id} className={'swatch' + (t.id === value.id ? ' on' : '')} title={t.name}>
            <input type="radio" name="theme" checked={t.id === value.id} onChange={() => onChange(t.id)} />
            <span className="dot" style={{ background: swatch(t) }} />
            <span className="sr">{t.name}</span>
          </label>
        ))}
        <label className={'swatch custom' + (value.id === 'custom' ? ' on' : '')} title="Custom colour">
          <input type="color" value={custom} onChange={(e) => onCustom(e.target.value)} aria-label="Custom background colour" />
          <span className="dot" style={{ background: value.id === 'custom' ? swatch(value) : undefined }} />
        </label>
      </div>
      <div className="row">
        <p className="theme-name">{value.id === 'custom' ? `Custom ${custom}` : value.name}</p>
        {children}
      </div>
    </fieldset>
  )
}
