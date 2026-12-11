import { useState } from 'react'
import type { Project } from '../config/projects'
import { TeamSelect } from './TeamSelect'
import type { Theme } from '../config/theme'
import { ACCENTS, type Dept, type Labels } from '../designs/shared'
import { ThemePicker } from './ThemePicker'
import { HowToSteps } from './HowToApply'

export type Accent = keyof typeof ACCENTS | 'custom'
export type Settings = { project: Project; pill: boolean; dept: Dept; accent: Accent; accentCustom: string; labels: Labels; glow: boolean; teamScale: number; teamGap: number }

/** Segmented control for a few text options. */
function Seg<T extends string>({ name, value, options, onChange, disabled }: {
  name: string; value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={name} className={'seg' + (disabled ? ' off' : '')}>
      {options.map(([v, l]) => (
        <label key={v} className={v === value ? 'on' : ''}>
          <input type="radio" name={name} checked={v === value} disabled={disabled} onChange={() => onChange(v)} />{l}
        </label>
      ))}
    </div>
  )
}

const ACCENT_NAME: Record<Accent, string> = { purple: 'Purple', white: 'White', gold: 'Gold', sky: 'Sky blue', custom: 'Custom' }

export function Inspector({ s, set, theme, custom, onTheme, onCustom, labelsApply, onDownload, filename }: {
  s: Settings; set: (p: Partial<Settings>) => void
  theme: Theme; custom: string; onTheme: (id: string) => void; onCustom: (hex: string) => void
  /** False for versions whose names are part of the drawing (Neural pills), where hiding them makes no sense. */
  labelsApply: boolean
  onDownload: (scale: 1 | 2) => Promise<void>; filename: string
}) {
  const [busy, setBusy] = useState<1 | 2 | null>(null)
  const [err, setErr] = useState('')
  const go = async (k: 1 | 2) => {
    setBusy(k); setErr('')
    try { await onDownload(k) } catch (e) { setErr((e as Error).message) } finally { setBusy(null) }
  }
  const neutral = s.project.id === 'all'
  return (
    <aside className="inspector" aria-label="Settings">
      <div className="scroll">
        <section>
          <h2 id="team-l">Your team</h2>
          <TeamSelect value={s.project} onChange={(project) => set({ project })} />
          <p className="hint">{neutral ? 'No team name on the background' : s.project.fullName ?? `${s.project.label} shows under the title`}</p>
          <div className="row">
            <div className="row-label" id="pill-l">Show team name</div>
            <button type="button" role="switch" aria-checked={s.pill && !neutral} aria-labelledby="pill-l" className="switch" disabled={neutral} onClick={() => set({ pill: !s.pill })}><i /></button>
          </div>
        </section>
        <section>
          <h2>Team name and side line</h2>
          <div className="row">
            <label className="row-label" htmlFor="size">Team name size</label>
            <span className="hint">{Math.round(s.teamScale * 100)}%</span>
          </div>
          <input
            id="size" type="range" className="range" min={0.75} max={1.75} step={0.05} value={s.teamScale}
            disabled={neutral || !s.pill} onChange={(e) => set({ teamScale: Number(e.target.value) })}
          />
          <div className="row">
            <label className="row-label" htmlFor="gap">Gap under the title</label>
            <span className="hint">{s.teamGap}px</span>
          </div>
          <input
            id="gap" type="range" className="range" min={0} max={80} step={4} value={s.teamGap}
            disabled={neutral || !s.pill} onChange={(e) => set({ teamGap: Number(e.target.value) })}
          />
          <div className="row">
            <span className="row-label" id="accent-l" title={ACCENT_NAME[s.accent]}>Colour</span>
          <div role="radiogroup" aria-labelledby="accent-l" className="swatches">
            {(Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]).map((k) => (
              <label key={k} className={'swatch' + (k === s.accent ? ' on' : '')} title={ACCENT_NAME[k]}>
                <input type="radio" name="accent" checked={k === s.accent} onChange={() => set({ accent: k })} />
                <span className="dot" style={{ background: ACCENTS[k] }} />
                <span className="sr">{ACCENT_NAME[k]}</span>
              </label>
            ))}
            <label className={'swatch custom' + (s.accent === 'custom' ? ' on' : '')} title="Custom colour">
              <input type="color" value={s.accentCustom} onChange={(e) => set({ accent: 'custom', accentCustom: e.target.value })} aria-label="Custom team name colour" />
              <span className="dot" style={{ background: s.accent === 'custom' ? s.accentCustom : undefined }} />
            </label>
          </div>
          </div>
        </section>
        <section>
          <h2>Department name</h2>
          <Seg name="Department name" value={s.dept} onChange={(dept) => set({ dept })} options={[['above', 'Above title'], ['below', 'Below title'], ['off', 'Hidden']]} />
          <p className="hint">NC Department of Health and Human Services</p>
        </section>
        <section>
          <ThemePicker value={theme} custom={custom} onChange={onTheme} onCustom={onCustom}>
            <div className="inline-switch">
              <span id="glow-l">Glow</span>
              <button type="button" role="switch" aria-checked={s.glow} aria-labelledby="glow-l" className="switch" title="Soft light around each star. Off looks crisper on video" onClick={() => set({ glow: !s.glow })}><i /></button>
            </div>
          </ThemePicker>
        </section>
        <section>
          <h2>System labels</h2>
          <Seg name="System labels" value={s.labels} disabled={!labelsApply} onChange={(labels) => set({ labels })} options={[['all', 'All'], ['none', 'None']]} />
          <p className="hint">{labelsApply ? 'Fewer names looks calmer behind your face' : 'The names are part of this version, so they always show'}</p>
        </section>

      </div>
      <div className="dl">
        <div className="dl-buttons">
          <button type="button" className="primary" onClick={() => go(1)} disabled={busy !== null}>{busy === 1 ? 'Preparing…' : 'Download HD'}</button>
          <button type="button" className="small" onClick={() => go(2)} disabled={busy !== null} aria-label="Download 4K, 3840 by 2160">{busy === 2 ? '…' : '4K'}</button>
        </div>
        <p className="hint">1920 × 1080 · recommended for Teams</p>
        {err && <p role="alert" className="error">{err}. Try again, or use another browser.</p>}
        <details>
          <summary>How to add it in Teams</summary>
          <HowToSteps />
        </details>
        <p className="hint file" title={filename}>{filename}</p>
      </div>
    </aside>
  )
}
