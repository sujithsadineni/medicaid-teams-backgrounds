import { useEffect, useMemo, useState } from 'react'
import { SYSTEMS } from '../config/projects'
import { rng } from '../designs/shared'

// Placeholder names only, never real people (kit §1b).
const NAMES = ['Taylor, Morgan', 'Patel, Riya', 'Nguyen, Alex', 'Johnson, Casey', 'Garcia, Sam', 'Kim, Jordan', 'Okafor, Ade', 'Smith, Jamie',
  'Brown, Avery', 'Lopez, Dana', 'Chen, Robin', 'Davis, Quinn', 'Ali, Sami', 'Wilson, Drew', 'Martin, Reese', 'Singh, Kiran']

const Mic = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" fill="#fff" /><path d="M3 3l18 18" stroke="#fff" strokeWidth="2" /></svg>
)

function Tile({ url, alt, name, speaking }: { url?: string; alt: string; name: string; speaking?: boolean }) {
  return (
    <div className={'tile' + (speaking ? ' speaking' : '')}>
      {url && <img src={url} alt={alt} />}
      <div className="namecard"><Mic /><span>{name}</span></div>
    </div>
  )
}

/** The 8 other people in the gallery: a random team and name each, fixed per shuffle seed. */
function crowd(seed: number) {
  const r = rng(seed)
  const shuffle = <T,>(xs: readonly T[]) => [...xs].map((x) => [r.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x)
  const teams = shuffle(SYSTEMS), names = shuffle(NAMES)
  return Array.from({ length: 8 }, (_, i) => ({
    team: teams[i] as string, name: names[i],
  }))
}

export function TeamsPreview({ url, alt, renderFor }: {
  url?: string; alt: string
  /** Renders the current version for another team (gallery tiles). Returns a blob URL the caller of this prop must not revoke. */
  renderFor?: (team: string) => string | undefined
}) {
  const [name, setName] = useState('Lastname, Firstname (Contractor)')
  const [size, setSize] = useState<'speaker' | 'gallery'>('speaker')
  const [seed, setSeed] = useState(1)
  const people = useMemo(() => crowd(seed), [seed])
  // Gallery: the "speaking" border hops to a random tile every few seconds, like Teams' active-speaker ring. Still for reduced motion.
  const [speaker, setSpeaker] = useState(0)
  useEffect(() => {
    if (size !== 'gallery' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setSpeaker((s) => (s + 1 + Math.floor(Math.random() * 8)) % 9), 3200)
    return () => clearInterval(t)
  }, [size])
  const urls = useMemo(() => (size === 'gallery' ? people.map((p) => renderFor?.(p.team)) : []), [size, people, renderFor])
  useEffect(() => () => urls.forEach((u) => u && URL.revokeObjectURL(u)), [urls])

  return (
    <section className="panel preview" aria-labelledby="preview-h">
      <h2 id="preview-h" className="sr">Preview in a Teams call</h2>
      <div className="controls">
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
          <Tile url={url} alt={alt} name={name} />
        ) : (
          <div className="grid">
            <Tile url={url} alt={alt} name={name} speaking={speaker === 0} />
            {people.map((p, i) => (
              <Tile key={i} url={urls[i]} alt={`${alt}, ${p.team} highlighted`} name={p.name} speaking={speaker === i + 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
