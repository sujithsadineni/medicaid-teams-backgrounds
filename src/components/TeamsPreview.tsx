import { useEffect, useMemo, useState } from 'react'
import { SYSTEMS } from '../config/projects'
import { rng } from '../designs/shared'

type Look = { skin: string; hair: string; shirt: string }
const YOU: Look = { skin: '#d9a27c', hair: '#3a2a20', shirt: '#2f4a6e' }
const SKIN = ['#f1c7a5', '#e0ac86', '#d9a27c', '#c68a63', '#a86f4c', '#8a5a3b', '#6b4430']
const HAIR = ['#1f1713', '#3a2a20', '#5a3d2b', '#8a5f3c', '#b88a55', '#d8c3a0', '#6e6e73']
const SHIRT = ['#2f4a6e', '#4b5563', '#7c3a3a', '#2f6b5a', '#5b4b8a', '#8a6d2f', '#1f2937', '#9ca3af']
// Placeholder names only, never real people (kit §1b).
const NAMES = ['Taylor, Morgan', 'Patel, Riya', 'Nguyen, Alex', 'Johnson, Casey', 'Garcia, Sam', 'Kim, Jordan', 'Okafor, Ade', 'Smith, Jamie',
  'Brown, Avery', 'Lopez, Dana', 'Chen, Robin', 'Davis, Quinn', 'Ali, Sami', 'Wilson, Drew', 'Martin, Reese', 'Singh, Kiran']

/** Drawn placeholder person from kit generators/mock_final.py. Never a photo. */
const Person = ({ look = YOU }: { look?: Look }) => (
  <svg viewBox="0 0 1920 1080" className="person" aria-hidden="true">
    <defs><filter id="pshadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="18" floodOpacity=".35" /></filter></defs>
    <g filter="url(#pshadow)">
      <path d="M560 1120 C560 820 700 720 960 720 C1220 720 1360 820 1360 1120Z" fill={look.shirt} />
      <path d="M905 640 h110 v110 c-20 40 -90 40 -110 0Z" fill={look.skin} />
      <path d="M880 730 L960 830 L1040 730 L1010 722 L960 790 L910 722Z" fill="#fff" opacity=".9" />
      <ellipse cx="960" cy="500" rx="140" ry="170" fill={look.skin} />
      <path d="M818 470 C815 340 900 300 965 305 C1050 308 1110 360 1102 470 C1090 410 1050 385 960 390 C880 392 835 420 818 470Z" fill={look.hair} />
    </g>
  </svg>
)

const Mic = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" fill="#fff" /><path d="M3 3l18 18" stroke="#fff" strokeWidth="2" /></svg>
)

function Tile({ url, alt, look, name, person }: { url?: string; alt: string; look?: Look; name: string; person: boolean }) {
  return (
    <div className="tile">
      {url && <img src={url} alt={alt} />}
      {person && <Person look={look} />}
      <div className="namecard"><Mic /><span>{name}</span></div>
    </div>
  )
}

/** The 8 other people in the gallery: a random team, name and look each, fixed per shuffle seed. */
function crowd(seed: number) {
  const r = rng(seed)
  const shuffle = <T,>(xs: readonly T[]) => [...xs].map((x) => [r.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
  const teams = shuffle(SYSTEMS), names = shuffle(NAMES)
  return Array.from({ length: 8 }, (_, i) => ({
    team: teams[i] as string, name: names[i],
    look: { skin: r.choice(SKIN), hair: r.choice(HAIR), shirt: r.choice(SHIRT) },
  }))
}

export function TeamsPreview({ url, alt, renderFor }: {
  url?: string; alt: string
  /** Renders the current version for another team (gallery tiles). Returns a blob URL the caller of this prop must not revoke. */
  renderFor?: (team: string) => string | undefined
}) {
  const [person, setPerson] = useState(true)
  const [name, setName] = useState('Lastname, Firstname (Contractor)')
  const [size, setSize] = useState<'speaker' | 'gallery'>('speaker')
  const [seed, setSeed] = useState(1)
  const people = useMemo(() => crowd(seed), [seed])
  const urls = useMemo(() => (size === 'gallery' ? people.map((p) => renderFor?.(p.team)) : []), [size, people, renderFor])
  useEffect(() => () => urls.forEach((u) => u && URL.revokeObjectURL(u)), [urls])

  return (
    <section className="panel preview" aria-labelledby="preview-h">
      <h2 id="preview-h" className="sr">Preview in a Teams call</h2>
      <div className="controls">
        <label className="check"><input type="checkbox" checked={person} onChange={(e) => setPerson(e.target.checked)} /> Show a person</label>
        <label className="name-input"><span className="sr">Name card</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} /></label>
        {size === 'gallery' && (
          <button type="button" className="shuffle" onClick={() => setSeed((s) => s + 1)} title="New random people and teams">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Shuffle
          </button>
        )}
        <div role="radiogroup" aria-label="Tile size" className="seg">
          {(['speaker', 'gallery'] as const).map((s) => (
            <label key={s} className={size === s ? 'on' : ''}>
              <input type="radio" name="size" checked={size === s} onChange={() => setSize(s)} />
              {s === 'speaker' ? 'Speaker' : 'Gallery'}
            </label>
          ))}
        </div>
      </div>
      <div className={'stage ' + size}>
        {size === 'speaker' ? (
          <Tile url={url} alt={alt} name={name} person={person} />
        ) : (
          <div className="grid">
            <Tile url={url} alt={alt} name={name} person={person} />
            {people.map((p, i) => (
              <Tile key={i} url={urls[i]} alt={`${alt}, ${p.team} highlighted`} look={p.look} name={p.name} person={person} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
