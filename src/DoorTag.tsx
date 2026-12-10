import { useEffect, useId, useRef, useState } from 'react'
import type { Room } from './data/rooms'
import { useLanguage } from './i18n/language'

export type DoorStatus = 'ready' | 'selected' | 'open'

export function DoorTag({ slug, status, side, interactive }: {
  slug: Room['slug']
  status: DoorStatus
  side: number
  interactive: boolean
}) {
  const { messages } = useLanguage()
  const { name, topics } = messages.rooms[slug]
  const { corridor } = messages
  const statusLabel = corridor.status[status]
  const id = useId()
  const tag = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const leaveDelay = useRef<number | undefined>(undefined)
  const [peek, setPeek] = useState(false)
  const [pinned, setPinned] = useState(false)
  const expanded = interactive && (peek || pinned)

  useEffect(() => () => window.clearTimeout(leaveDelay.current), [])

  useEffect(() => {
    if (!pinned) return
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !tag.current?.contains(event.target)) {
        setPeek(false)
        setPinned(false)
      }
    }
    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [pinned])

  function dismiss() {
    window.clearTimeout(leaveDelay.current)
    setPeek(false)
    setPinned(false)
  }

  return (
    <div ref={tag} className="door-tag" data-status={status} data-side={side}
      onPointerEnter={(event) => {
        if (!interactive || event.pointerType !== 'mouse') return
        window.clearTimeout(leaveDelay.current)
        setPeek(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || trigger.current?.matches(':focus-visible')) return
        window.clearTimeout(leaveDelay.current)
        leaveDelay.current = window.setTimeout(() => setPeek(false), 160)
      }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) dismiss() }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !expanded) return
        event.stopPropagation()
        dismiss()
      }}>
      <button ref={trigger} type="button" className="door-tag-trigger" disabled={!interactive}
        aria-label={corridor.previewRoom(name)} aria-describedby={`${id}-status`} aria-expanded={expanded} aria-controls={id}
        onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setPeek(true) }}
        onClick={() => { if (pinned) dismiss(); else setPinned(true) }}>
        <span className="door-tag-light" aria-hidden="true" />
        <span className="door-tag-name">{name}</span>
        <span className="door-tag-mark" aria-hidden="true" />
      </button>
      <span id={`${id}-status`} className="sr-only">{statusLabel}</span>
      <div id={id} className="door-tag-detail" hidden={!expanded}>
        <div className="door-tag-glass">
          <p>{corridor.inside} <span aria-hidden="true">{statusLabel}</span></p>
          <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}
