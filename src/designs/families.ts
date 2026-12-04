import { DESIGNS, type Design } from '.'
import { hubChips, hubFirst, hubOriginal, hubSimple } from './hubFamily'
import { constV2Full } from './constV2'
import { constRebuiltFull } from './constEarly'
import { nnHub, nnLayers, nnNavyGold, nnNeural } from './neuralFamily'

/** A design plus where it sits in the redesign timeline (TIMELINE.md). */
export type Variant = Design & { stamp: string }
export type Family = { id: string; name: string; blurb: string; variants: Variant[]; comingIn?: string }

// Timeline numbers of each final's HD render.
const FINAL_STAMP: Record<string, string> = { 'star-chart': '#39', 'star-stream': '#41', 'crystal-mesh': '#43', 'circuit-sky': '#45' }
// Tab order (owner's choice): Circuit Sky first of the finals, Star Stream last.
const FINAL_ORDER = ['circuit-sky', 'star-chart', 'crystal-mesh', 'star-stream']
const finals = (time: string) => FINAL_ORDER.map((id) => DESIGNS.find((d) => d.id === id)!).map((d) => ({ ...d, stamp: `${FINAL_STAMP[d.id]} · ${time}` }))

export const FAMILIES: Family[] = [
  {
    id: 'default', name: 'Default', blurb: 'Icon network around a central hub, closest to today’s background',
    variants: [
      { id: 'original', name: 'Original, redrawn', description: 'Today’s background in the new layout', body: hubOriginal, stamp: '#01 · 2:22 PM' },
      { id: 'first-redesign', name: 'First redesign', description: 'Hub and hexagons on the right', body: hubFirst, stamp: '#02 · 2:23 PM' },
      { id: 'hub-chips', name: 'Hub with system chips', description: 'The version you liked', body: hubChips, stamp: '#09 · 2:32 PM' },
      { id: 'hub-simple', name: 'Simplified hub', description: 'Same, without circuit lines', body: hubSimple, stamp: '#11 · 2:33 PM' },
    ],
  },
  { id: 'constellation', name: 'Constellation', blurb: 'Systems as stars, joined like a constellation', variants: [
    // Everyone's favourite: the default version the app opens on.
    { id: 'constellation-v2', name: 'Gold Constellation', description: 'Your system as the gold star in a full constellation', body: () => '', full: constV2Full, stamp: '#27–35 · 4:45 PM' },
    // How it got there, in timeline order.
    { id: 'constellation-rebuilt', name: 'Simple Constellation', description: 'Fewer stars, gold star with its name below', body: () => '', full: constRebuiltFull, stamp: '#23 · 4:36 PM' },
    ...finals('5:01 PM'),
  ] },
  {
    id: 'neural', name: 'Neural Network', blurb: 'Systems as nodes in connected layers',
    variants: [
      { id: 'nn-layers', name: 'Layers', description: 'Five layers of three, left to right', body: nnLayers, stamp: '#14 · 2:37 PM' },
      { id: 'nn-hub', name: 'Hub', description: 'Two sides converging on the hub', body: nnHub, stamp: '#16 · 2:37 PM' },
      { id: 'nn-navy-gold', name: 'Navy Gold', description: 'Two rows with a hidden layer, always gold', body: nnNavyGold, stamp: '#15 · 2:37 PM' },
      { id: 'nn-neural', name: 'Neural', description: 'Eight layers down into the right column', body: nnNeural, stamp: '#25 · 4:41 PM' },
    ],
  },
]

export const familyById = (id: string | null) => FAMILIES.find((f) => f.id === id) ?? FAMILIES[1]
/** Version ids are unique across families, so the version alone tells us the family. */
export const familyOfDesign = (id: string | null) => FAMILIES.find((f) => f.variants.some((v) => v.id === id))
