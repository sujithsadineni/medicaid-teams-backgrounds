import { FAMILIES, type Family } from '../designs/families'

/** Segmented control: one sliding thumb under radio labels. */
export function FamilyTabs({ value, onChange }: { value: Family; onChange: (f: Family) => void }) {
  const i = FAMILIES.findIndex((f) => f.id === value.id)
  return (
    <div role="radiogroup" aria-label="Design family" className="segmented" style={{ '--n': FAMILIES.length, '--i': i } as React.CSSProperties}>
      <span className="segmented-thumb" aria-hidden="true" />
      {FAMILIES.map((f) => (
        <label key={f.id} className={f.id === value.id ? 'on' : ''}>
          <input type="radio" name="family" checked={f.id === value.id} onChange={() => onChange(f)} />
          {f.name}
        </label>
      ))}
    </div>
  )
}
