import { useEffect, useId, useMemo, useState } from 'react'
import { SYSTEMS } from '../config/projects'
import { rng } from '../designs/shared'

type Look = { skin: string; hair: string; shirt: string; tee: string; glasses: boolean }
const YOU: Look = { skin: '#d9a27c', hair: '#2a1d16', shirt: '#2f5fa0', tee: '#c9ccd1', glasses: true }
const SKIN = ['#f1c7a5', '#e0ac86', '#d9a27c', '#c68a63', '#a86f4c', '#8a5a3b', '#6b4430']
const HAIR = ['#1f1713', '#3a2a20', '#5a3d2b', '#8a5f3c', '#b88a55', '#d8c3a0', '#6e6e73']
const SHIRT = ['#2f5fa0', '#4b5563', '#7c3a3a', '#2f6b5a', '#5b4b8a', '#8a6d2f', '#1f2937', '#9ca3af']
const TEE = ['#c9ccd1', '#f2f2f2', '#2b2b2b', '#e8dcc4', '#9db4c9']
// Placeholder names only, never real people (kit §1b).
const NAMES = ['Taylor, Morgan', 'Patel, Riya', 'Nguyen, Alex', 'Johnson, Casey', 'Garcia, Sam', 'Kim, Jordan', 'Okafor, Ade', 'Smith, Jamie',
  'Brown, Avery', 'Lopez, Dana', 'Chen, Robin', 'Davis, Quinn', 'Ali, Sami', 'Wilson, Drew', 'Martin, Reese', 'Singh, Kiran']

/** Lighter (amt > 0) or darker (amt < 0) version of a #rrggbb colour. */
const shade = (hex: string, amt: number) => '#' + [1, 3, 5].map((i) => {
  const c = parseInt(hex.slice(i, i + 2), 16)
  return Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt)).toString(16).padStart(2, '0')
}).join('')

/** Drawn placeholder avatar with soft 3D-style shading. Original art, never a photo. */
/** i staggers the blink and breathing so a gallery of people never moves in sync. */
function Person({ look = YOU, i = 0 }: { look?: Look; i?: number }) {
  const id = useId().replace(/:/g, '')
  const g = (n: string) => `url(#${n}${id})`
  const { skin, hair, shirt, tee } = look
  return (
    <svg viewBox="0 0 1920 1080" className="person" aria-hidden="true">
      <defs>
        <filter id={'sh' + id} x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="20" floodOpacity=".35" /></filter>
        <radialGradient id={'face' + id} cx="42%" cy="36%" r="70%"><stop offset="0" stopColor={shade(skin, 0.22)} /><stop offset=".6" stopColor={skin} /><stop offset="1" stopColor={shade(skin, -0.22)} /></radialGradient>
        <radialGradient id={'hair' + id} cx="40%" cy="25%" r="80%"><stop offset="0" stopColor={shade(hair, 0.3)} /><stop offset=".55" stopColor={hair} /><stop offset="1" stopColor={shade(hair, -0.35)} /></radialGradient>
        <linearGradient id={'jk' + id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={shade(shirt, 0.25)} /><stop offset=".5" stopColor={shirt} /><stop offset="1" stopColor={shade(shirt, -0.35)} /></linearGradient>
        <linearGradient id={'tee' + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(tee, 0.15)} /><stop offset="1" stopColor={shade(tee, -0.2)} /></linearGradient>
        <linearGradient id={'neck' + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(skin, -0.3)} /><stop offset=".45" stopColor={shade(skin, -0.08)} /><stop offset="1" stopColor={skin} /></linearGradient>
      </defs>
      <g filter={g('sh')} className="breathe" style={{ animationDelay: `${-i * 0.7}s` }}>
        {/* Body: jacket open over a crew-neck tee */}
        <path d="M600 1120 C590 860 690 760 860 735 L1060 735 C1230 760 1330 860 1320 1120Z" fill={g('jk')} />
        <path d="M870 738 L1050 738 L1035 1120 L885 1120Z" fill={g('tee')} />
        <path d="M900 738 C915 790 1005 790 1020 738" fill="none" stroke={shade(tee, -0.3)} strokeWidth="10" />
        <path d="M860 735 L905 760 L930 1120 L860 1120 C850 950 830 830 860 735Z" fill={shade(shirt, -0.15)} />
        <path d="M1060 735 L1015 760 L990 1120 L1060 1120 C1070 950 1090 830 1060 735Z" fill={shade(shirt, -0.2)} />
        <path d="M860 735 L820 760 L905 900 L905 760Z" fill={shade(shirt, 0.12)} />
        <path d="M1060 735 L1100 760 L1015 900 L1015 760Z" fill={shade(shirt, 0.05)} />
        <rect x="700" y="880" width="120" height="80" rx="14" fill={shade(shirt, -0.12)} />
        <rect x="1100" y="880" width="120" height="80" rx="14" fill={shade(shirt, -0.18)} />
        {/* Neck */}
        <path d="M900 620 h120 v115 c-25 40 -95 40 -120 0Z" fill={g('neck')} />
        {/* Ears */}
        <ellipse cx="826" cy="515" rx="26" ry="40" fill={shade(skin, -0.1)} />
        <ellipse cx="1094" cy="515" rx="26" ry="40" fill={shade(skin, -0.16)} />
        {/* Head */}
        <path d="M960 340 C1060 340 1100 410 1100 500 C1100 610 1040 680 960 680 C880 680 820 610 820 500 C820 410 860 340 960 340Z" fill={g('face')} />
        <ellipse cx="880" cy="575" rx="32" ry="18" fill="#ff8a7a" opacity=".18" />
        <ellipse cx="1040" cy="575" rx="32" ry="18" fill="#ff8a7a" opacity=".18" />
        {/* Brows, eyes, nose, mouth */}
        <path d="M875 470 q30 -18 62 -4" stroke={shade(hair, -0.1)} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M983 466 q32 -14 62 4" stroke={shade(hair, -0.1)} strokeWidth="9" strokeLinecap="round" fill="none" />
        <g className="blink" style={{ animationDelay: `${-i * 1.3}s`, animationDuration: `${4.5 + (i % 3) * 0.8}s` }}>
        <ellipse cx="907" cy="512" rx="17" ry="19" fill="#fff" /><ellipse cx="1013" cy="512" rx="17" ry="19" fill="#fff" />
        <circle cx="909" cy="515" r="11" fill="#3b2a20" /><circle cx="1015" cy="515" r="11" fill="#3b2a20" />
        <circle cx="913" cy="510" r="4" fill="#fff" /><circle cx="1019" cy="510" r="4" fill="#fff" />
        </g>
        <path d="M960 525 C952 560 948 578 965 582" stroke={shade(skin, -0.25)} strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M925 615 Q960 638 995 615" stroke={shade(skin, -0.45)} strokeWidth="7" strokeLinecap="round" fill="none" />
        {look.glasses && (
          <g fill="none" stroke="#1b1b1f" strokeWidth="9">
            <rect x="868" y="482" width="80" height="62" rx="22" /><rect x="972" y="482" width="80" height="62" rx="22" />
            <path d="M948 506 q12 -10 24 0" /><path d="M868 500 L828 492" /><path d="M1052 500 L1092 492" />
          </g>
        )}
        {/* Hair: volume on top, short at the sides */}
        <path d="M818 505 C800 380 870 318 965 318 C1065 318 1125 380 1102 505 C1095 455 1080 420 1040 410 C990 440 900 430 860 412 C835 430 822 465 818 505Z" fill={g('hair')} />
        <path d="M900 350 C940 335 1000 335 1040 355" stroke={shade(hair, 0.35)} strokeWidth="8" strokeLinecap="round" fill="none" opacity=".5" />
      </g>
    </svg>
  )
}

const Mic = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z" fill="#fff" /><path d="M3 3l18 18" stroke="#fff" strokeWidth="2" /></svg>
)

function Tile({ url, alt, look, name, person, i, speaking }: { url?: string; alt: string; look?: Look; name: string; person: boolean; i?: number; speaking?: boolean }) {
  return (
    <div className={'tile' + (speaking ? ' speaking' : '')}>
      {url && <img src={url} alt={alt} />}
      {person && <Person look={look} i={i} />}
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
    look: { skin: r.choice(SKIN), hair: r.choice(HAIR), shirt: r.choice(SHIRT), tee: r.choice(TEE), glasses: r.random() < 0.4 },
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
            <Tile url={url} alt={alt} name={name} person={person} speaking={speaker === 0} />
            {people.map((p, i) => (
              <Tile key={i} url={urls[i]} alt={`${alt}, ${p.team} highlighted`} look={p.look} name={p.name} person={person} i={i + 1} speaking={speaker === i + 1} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
