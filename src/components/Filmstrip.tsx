import type { Family, Variant } from '../designs/families'

/** The family's versions as a row of small thumbnails under the preview. */
export function Filmstrip({ family, value, onChange, urls }: {
  family: Family; value: Variant | null; onChange: (v: Variant) => void; urls: Record<string, string>
}) {
  return (
    <div role="radiogroup" aria-label={`${family.name} versions`} className="film">
      {family.variants.map((v) => (
        <label key={v.id} className={'frame' + (v.id === value?.id ? ' on' : '')} title={`${v.name} · ${v.stamp}`}>
          <input type="radio" name="variant" checked={v.id === value?.id} onChange={() => onChange(v)} />
          <span className="thumb">{urls[v.id] && <img src={urls[v.id]} alt="" />}</span>
          <span className="frame-name">{v.name}</span>
        </label>
      ))}
    </div>
  )
}
