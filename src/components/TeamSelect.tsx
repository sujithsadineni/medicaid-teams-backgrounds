import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { PROJECTS, type Project } from '../config/projects'

const COLS = 3

/** Team dropdown: a button that opens a 3-column listbox ("All of Medicaid IT" spans the first row). */
export function TeamSelect({ value, onChange }: { value: Project; onChange: (p: Project) => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)

  const show = () => { setActive(Math.max(0, PROJECTS.findIndex((p) => p.id === value.id))); setOpen(true) }
  const close = (focus = true) => { setOpen(false); if (focus) btn.current?.focus() }
  const choose = (i: number) => { onChange(PROJECTS[i]); close() }

  useEffect(() => {
    if (!open) return
    list.current?.focus()
    const out = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(false) }
    document.addEventListener('pointerdown', out)
    return () => document.removeEventListener('pointerdown', out)
  }, [open])

  // Index 0 is the full-width row; systems 1..15 sit in a grid of COLS columns.
  const move = (i: number, key: string) => {
    const last = PROJECTS.length - 1
    if (key === 'ArrowRight') return Math.min(i + 1, last)
    if (key === 'ArrowLeft') return Math.max(i - 1, 0)
    if (key === 'ArrowDown') return i === 0 ? 1 : Math.min(i + COLS, last)
    if (key === 'ArrowUp') return i <= COLS ? 0 : i - COLS
    if (key === 'Home') return 0
    if (key === 'End') return last
    return i
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close() }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active) }
    else if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) { e.preventDefault(); setActive((i) => move(i, e.key)) }
  }

  return (
    <div className="team" ref={root}>
      <button
        ref={btn} type="button" id="team" className="team-btn" aria-haspopup="listbox" aria-expanded={open} aria-labelledby="team-l team"
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show() } }}
      >
        {value.label}
      </button>
      {open && (
        <div
          ref={list} role="listbox" tabIndex={-1} aria-labelledby="team-l" className="team-list"
          aria-activedescendant={`team-${PROJECTS[active].id}`} onKeyDown={onKey}
        >
          {PROJECTS.map((p, i) => (
            <div
              key={p.id} id={`team-${p.id}`} role="option" aria-selected={p.id === value.id} title={p.fullName}
              className={'team-opt' + (i === 0 ? ' wide' : '') + (i === active ? ' active' : '') + (p.id === value.id ? ' on' : '')}
              onPointerEnter={() => setActive(i)} onClick={() => choose(i)}
            >
              {p.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
