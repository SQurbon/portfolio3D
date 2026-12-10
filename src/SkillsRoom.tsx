import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { TechnologyCatalog } from './TechnologyCatalog'
import { useLanguage } from './i18n/language'
import './skills-room.css'

const skills = [
  { id: 'react', mark: '⚛', tone: '#99f4fa', x: 50, y: 50 },
  { id: 'typescript', mark: 'TS', tone: '#90c7ff', x: 19, y: 23 },
  { id: 'javascript', mark: 'JS', tone: '#f7dd70', x: 81, y: 23 },
  { id: 'python', mark: 'Py', tone: '#a8c9ff', x: 10, y: 54 },
  { id: 'node', mark: 'N', tone: '#c4e899', x: 90, y: 54 },
  { id: 'database', mark: 'DB', tone: '#a8edd4', x: 24, y: 78 },
  { id: 'ai', mark: '✦', tone: '#cbbbff', x: 76, y: 78 },
] as const

type Point = { x: number; y: number; z: number }

const size = 640
const center = size / 2
const radius = 257
const arcSamples = Array.from({ length: 49 }, (_, index) => index / 48)

function globePoint(latitude: number, longitude: number): Point {
  return {
    x: Math.cos(latitude) * Math.cos(longitude),
    y: Math.sin(latitude),
    z: Math.cos(latitude) * Math.sin(longitude),
  }
}

const globeGrid = [
  ...[-65, -45, -23, 0, 23, 45, 65].map((latitude) =>
    arcSamples.map((step) => globePoint(latitude * Math.PI / 180, step * Math.PI * 2))),
  ...Array.from({ length: 16 }, (_, index) =>
    arcSamples.map((step) => globePoint((step - .5) * Math.PI, index * Math.PI / 8))),
]

function scatterPoints(count: number, spread = 0) {
  return Array.from({ length: count }, (_, index) => {
    const latitude = Math.asin(1 - (2 * index + 1) / count)
    const longitude = index * Math.PI * (3 - Math.sqrt(5))
    const point = globePoint(latitude, longitude)
    const distance = 1 + spread * (index % 13) / 12
    return { x: point.x * distance, y: point.y * distance, z: point.z * distance }
  })
}

const nodes = scatterPoints(47)
const specks = scatterPoints(275, .13)
const links = nodes.flatMap((point, index) =>
  nodes.flatMap((neighbour, target) => {
    if (target <= index) return []
    const distance = Math.hypot(neighbour.x - point.x, neighbour.y - point.y, neighbour.z - point.z)
    return distance < .64 ? [{ from: index, to: target }] : []
  }),
)

function KnowledgeGlobe() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const context = canvas.current?.getContext('2d')
    if (!context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const compactDevice = window.matchMedia('(max-width: 760px), (pointer: coarse)')
    const light = context.createLinearGradient(44, 120, size - 52, size - 108)
    light.addColorStop(0, '#78d1d9')
    light.addColorStop(.47, '#a4e8db')
    light.addColorStop(1, '#f5cc89')
    const halo = context.createRadialGradient(center, center, radius * .12, center, center, radius * 1.14)
    halo.addColorStop(0, '#0b231fad')
    halo.addColorStop(.80, '#23635a25')
    halo.addColorStop(.89, '#83e1cb2b')
    halo.addColorStop(1, '#83e1cb00')
    const tilt = -.24
    const cosineTilt = Math.cos(tilt)
    const sineTilt = Math.sin(tilt)
    let frame = 0
    let startedAt = 0
    let lastDraw = 0

    function draw(seconds: number) {
      if (!context) return
      const angle = .52 + seconds * .25
      const sine = Math.sin(angle)
      const cosine = Math.cos(angle)
      function project(point: Point): Point {
        const across = point.x * cosine + point.z * sine
        const depth = point.z * cosine - point.x * sine
        const x = across * cosineTilt - point.y * sineTilt
        const y = across * sineTilt + point.y * cosineTilt
        const scale = radius * (1 + .065 * depth)
        return { x: center + x * scale, y: center - y * scale, z: depth }
      }

      context.clearRect(0, 0, size, size)
      context.globalAlpha = 1
      context.fillStyle = halo
      context.fillRect(0, 0, size, size)
      context.strokeStyle = light
      context.lineWidth = 1.05

      const grid = globeGrid.map((line) => line.map(project))
      for (const front of [false, true]) {
        context.globalAlpha = front ? .57 : .16
        context.beginPath()
        for (const line of grid) {
          for (let i = 1; i < line.length; i += 1) {
            const a = line[i - 1]
            const b = line[i]
            if ((a.z + b.z >= 0) !== front) continue
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
          }
        }
        context.stroke()
      }

      for (const [index, tilt] of [-.38, .46, 1.04].entries()) {
        context.globalAlpha = .3
        context.setLineDash(index === 1 ? [2, 7] : [])
        context.beginPath()
        context.ellipse(center, center, radius * 1.09, radius * (.36 + index * .12), tilt, 0, Math.PI * 2)
        context.stroke()
      }
      context.setLineDash([])

      const points = nodes.map(project)
      for (const { from, to } of links) {
        const a = points[from]
        const b = points[to]
        context.globalAlpha = a.z + b.z > 0 ? .51 : .11
        context.beginPath()
        context.moveTo(a.x, a.y)
        context.lineTo(b.x, b.y)
        context.stroke()
      }

      context.fillStyle = light
      for (const point of specks.map(project)) {
        context.globalAlpha = point.z > 0 ? .51 : .20
        context.fillRect(point.x, point.y, 1.5, 1.5)
      }
      for (const point of points) {
        context.globalAlpha = point.z > 0 ? .84 : .28
        context.beginPath()
        context.arc(point.x, point.y, point.z > 0 ? 2.7 : 1.75, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    }

    function animate(now: number) {
      if (!startedAt) startedAt = now
      if (!compactDevice.matches || now - lastDraw >= 32) {
        draw((now - startedAt) / 1000)
        lastDraw = now
      }
      frame = requestAnimationFrame(animate)
    }
    function updateMotion() {
      cancelAnimationFrame(frame)
      if (motion.matches) draw(0)
      else {
        startedAt = 0
        lastDraw = 0
        frame = requestAnimationFrame(animate)
      }
    }

    updateMotion()
    motion.addEventListener('change', updateMotion)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', updateMotion)
    }
  }, [])

  return <canvas className="knowledge-globe" ref={canvas} width={size} height={size} aria-hidden="true" />
}

export function SkillsRoom({ onClose }: { onClose: () => void }) {
  const { messages } = useLanguage()
  const { skills: copy } = messages
  const [selected, setSelected] = useState<(typeof skills)[number] | null>(null)

  return (
    <div className="skills-room">
      <div className="skills-header shell">
        <div>
          <p className="kicker">02 / {messages.rooms.skills.name}</p>
          <h2 id="room-heading" tabIndex={-1}>{copy.title}</h2>
        </div>
        <button type="button" className="room-close" onClick={onClose}>
          <span aria-hidden="true">← </span>{messages.common.back}
        </button>
      </div>
      <div className="skills-visual">
        <KnowledgeGlobe />
        <ul className="skills-tags" aria-label={copy.interests}>
          {skills.map((skill) => (
            <li key={skill.id} className={skill.id === 'react' ? 'skills-featured' : undefined}
              style={{ '--tag-x': `${skill.x}%`, '--tag-y': `${skill.y}%`, '--tag-tone': skill.tone } as CSSProperties}>
              <button type="button" aria-pressed={selected === skill}
                onClick={() => setSelected((current) => current === skill ? null : skill)}>
                <span className="skills-mark" aria-hidden="true">{skill.mark}</span>
                {copy.nodes[skill.id][0]}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="skills-footer">
        <div className="skills-detail" role="status">
          {selected && <p><strong>{copy.nodes[selected.id][0]}</strong> {copy.nodes[selected.id][1]}</p>}
        </div>
        <TechnologyCatalog />
      </div>
    </div>
  )
}
