import type { CSSProperties } from 'react'
import type { Room } from './data/rooms'
import { DoorTag } from './DoorTag'
import './corridor-decor.css'

type Placement = { depth: number; side: -1 | 1 }

const benches: Placement[] = [
  { depth: 800, side: 1 },
  { depth: 1840, side: -1 },
  { depth: 2600, side: 1 },
]

const plants = [
  { depth: 285, side: -1, variety: 'rubber' },
  { depth: 1090, side: 1, variety: 'snake' },
  { depth: 1640, side: -1, variety: 'snake' },
  { depth: 2790, side: 1, variety: 'rubber' },
  { depth: 2980, side: -1, variety: 'rubber' },
] as const

const prints = [
  { depth: 1120, side: -1, motif: 'sun' },
  { depth: 2020, side: 1, motif: 'terrace' },
  { depth: 2640, side: -1, motif: 'horizon' },
] as const

function placement(depth: number, side: number) {
  return { '--decor-z': `${-depth}px`, '--decor-side': side } as CSSProperties
}

function Bench({ depth, side }: Placement) {
  return (
    <div className="corridor-bench" style={placement(depth, side)} aria-hidden="true">
      <span className="bench-shadow" />
      <span className="bench-seat" />
      <span className="bench-edge bench-edge-front" />
      <span className="bench-edge bench-edge-back" />
      <span className="bench-end bench-end-left" />
      <span className="bench-end bench-end-right" />
      <span className="bench-support bench-support-left bench-support-front" />
      <span className="bench-support bench-support-right bench-support-front" />
      <span className="bench-support bench-support-left bench-support-back" />
      <span className="bench-support bench-support-right bench-support-back" />
    </div>
  )
}

export function CorridorDecor({ doors, active, openIndex, nearby }: {
  doors: Room[]
  active: number
  openIndex: number | null
  nearby: (depth: number) => boolean
}) {
  return (
    <>
      {benches.filter(({ depth }) => nearby(depth)).map((bench) => <Bench key={bench.depth} {...bench} />)}
      {plants.filter(({ depth }) => nearby(depth)).map((plant) => (
        <div key={plant.depth} className={`corridor-plant ${plant.variety}`} style={placement(plant.depth, plant.side)} aria-hidden="true">
          <span className="plant-shadow" /><span className="plant-image" />
        </div>
      ))}
      {prints.filter(({ depth }) => nearby(depth)).map((print) => (
        <div key={print.depth} className={`corridor-wall-piece corridor-print ${print.motif}`} style={placement(print.depth, print.side)} aria-hidden="true">
          <span />
        </div>
      ))}
      {doors.map((door, index) => {
        const depth = door.depth + 184
        const position = placement(depth, door.side)
        const interactive = index === active
        const status = openIndex === index ? 'open' : interactive ? 'selected' : 'ready'
        return (
          <div key={door.slug} className="corridor-wall-piece corridor-room-sign"
            style={{ ...position, '--sign-accent': door.accent } as CSSProperties}>
            <span className="corridor-sconce" aria-hidden="true" />
            <DoorTag key={String(interactive)} slug={door.slug} side={door.side} status={status} interactive={interactive} />
          </div>
        )
      })}
    </>
  )
}
