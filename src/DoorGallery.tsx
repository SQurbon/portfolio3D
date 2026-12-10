import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type TouchEvent } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { CorridorDecor } from './CorridorDecor'
import { DoorTag } from './DoorTag'
import type { VisitPhase } from './RoomInterior'
import { contact } from './data/contact'
import { rooms, type Room } from './data/rooms'
import { doorPositions } from './doorPositions'
import { useLanguage } from './i18n/language'

const RoomInterior = lazy(() => import('./RoomInterior').then(({ RoomInterior }) => ({ default: RoomInterior })))

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const readSpatial = () => !reducedMotion.matches
const subscribe = (notify: () => void) => {
  reducedMotion.addEventListener('change', notify)
  return () => reducedMotion.removeEventListener('change', notify)
}

type Visit = { key: string; index: number; phase: VisitPhase; aperture: string }

const startDepth = -160
const endDepth = rooms[rooms.length - 1].depth + 450
const endWall = endDepth + 270
const depthStep = 400
const ribs = [125, 485, 945, 1300, 1780, 2160, 2610, 3040]
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const ease = (value: number) => value * value * (3 - 2 * value)
const clampIndex = (index: number) => Math.max(0, Math.min(rooms.length - 1, index))
const viewDistance = () => window.innerWidth <= 760 ? 105 : 145
const stopAt = (room: Room) => (room.depth - viewDistance() - startDepth) / (endDepth - startDepth)

function SideWall({ side }: { side: number }) {
  const openings = rooms.filter((room) => room.side === side)
  const className = `room-surface ${side < 0 ? 'room-left' : 'room-right'}`
  return (
    <>
      {Array.from({ length: openings.length + 1 }, (_, index) => {
        const previous = openings[index - 1]
        const next = openings[index]
        return <div key={index} className={className} aria-hidden="true" style={{
          '--wall-start': previous ? `calc(${previous.depth}px + var(--opening-half))` : '-610px',
          '--wall-end': next ? `calc(${next.depth}px - var(--opening-half))` : 'var(--end-wall)',
        } as CSSProperties} />
      })}
      {openings.map((room) => (
        <div key={room.slug} className={`${className} room-lintel`} aria-hidden="true" style={{
          '--wall-start': `calc(${room.depth}px - var(--opening-half))`,
          '--wall-end': `calc(${room.depth}px + var(--opening-half))`,
        } as CSSProperties} />
      ))}
    </>
  )
}

function CorridorPortrait({ showImage = true }: { showImage?: boolean }) {
  return (
    <figure className="corridor-portrait">
      {showImage && <img src="/corridor-portrait.svg" alt={contact.name} width={843} height={843} loading="lazy" decoding="async" />}
    </figure>
  )
}

function Architecture({ active, openIndex, nearby }: {
  active: number
  openIndex: number | null
  nearby: (depth: number) => boolean
}) {
  return (
    <>
      <div className="room-surface room-floor" aria-hidden="true" />
      <div className="room-surface room-ceiling" aria-hidden="true" />
      <SideWall side={-1} />
      <SideWall side={1} />
      <div className="room-surface room-end"><CorridorPortrait showImage={nearby(endWall)} /></div>
      {ribs.map((depth) => (
        <div key={depth} className="room-rib" aria-hidden="true" style={{ '--rib-z': `-${depth}px` } as CSSProperties}><span /></div>
      ))}
      {rooms.map((room, index) => (
        <div key={room.slug} className="room-door-light" data-open={openIndex === index} aria-hidden="true" style={{
          '--door-side': room.side,
          '--door-z': `-${room.depth}px`,
        } as CSSProperties} />
      ))}
      <CorridorDecor doors={rooms} active={active} openIndex={openIndex} nearby={nearby} />
    </>
  )
}

export function DoorGallery({ onActiveDoor }: { onActiveDoor: (slug: string) => void }) {
  const { messages } = useLanguage()
  const { corridor } = messages
  const location = useLocation()
  const navigationType = useNavigationType()
  const spatial = useSyncExternalStore(subscribe, readSpatial)
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const journeyBar = useRef<HTMLSpanElement>(null)
  const doors = useRef<(HTMLButtonElement | null)[]>([])
  const panel = useRef<HTMLElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const pending = useRef<number | undefined>(undefined)
  const handledKey = useRef<string | null>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const progress = useRef(0)
  const openedAt = useRef<number | null>(null)
  const returnFocus = useRef(false)
  const [active, setActive] = useState(0)
  const [depthBand, setDepthBand] = useState(() => Math.floor(startDepth / depthStep))
  const [inspection, setInspection] = useState<Visit | null>(null)
  const visit = inspection?.key === location.key ? inspection : null
  const inside = visit?.phase === 'inside'
  const openIndex = visit && visit.phase !== 'leaving' ? visit.index : null
  const featured = rooms[active]
  const featuredCopy = messages.rooms[featured.slug]
  const room = visit ? rooms[visit.index] : null
  const nearDepth = depthBand * depthStep
  const nearby = (depth: number) => depth >= nearDepth - 600 && depth <= nearDepth + 1500

  useEffect(() => onActiveDoor(featured.slug), [featured.slug, onActiveDoor])

  function range() {
    if (!section.current || !stage.current) return
    const header = parseFloat(getComputedStyle(stage.current).top) || 0
    const start = section.current.getBoundingClientRect().top + window.scrollY - header
    const distance = section.current.offsetHeight - stage.current.offsetHeight
    if (distance > 0) return { start, distance }
  }

  function leftFor(index: number) {
    return (doors.current[index]?.parentElement?.offsetLeft ?? 0) - (doors.current[0]?.parentElement?.offsetLeft ?? 0)
  }

  const beginVisit = useCallback((index: number) => {
    const doorway = doors.current[index]?.parentElement?.querySelector('.portal')?.getBoundingClientRect()
    const viewport = stage.current?.getBoundingClientRect()
    let aperture = 'inset(27% 40% 21%)'
    if (spatial && doorway && viewport) {
      const top = Math.max(0, doorway.top - viewport.top)
      const right = Math.max(0, viewport.right - doorway.right)
      const bottom = Math.max(0, viewport.bottom - doorway.bottom)
      const left = Math.max(0, doorway.left - viewport.left)
      aperture = `inset(${top}px ${right}px ${bottom}px ${left}px)`
    }
    if (spatial) window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    openedAt.current = window.scrollY
    doorPositions.set(location.key, {
      x: world.current?.scrollLeft ?? 0, y: window.scrollY, width: window.innerWidth,
      height: window.innerHeight, index, progress: progress.current, spatial,
    })
    setInspection({ key: location.key, index, phase: spatial ? 'entering' : 'inside', aperture })
  }, [location.key, spatial])

  useLayoutEffect(() => {
    const rail = world.current
    if (!rail || handledKey.current === location.key) return
    const saved = navigationType === 'POP' ? doorPositions.get(location.key) : undefined
    const selection = location.state as { door?: string; inspect?: boolean } | null
    const index = saved?.index ?? rooms.findIndex((item) => item.slug === selection?.door)
    if (!selection?.inspect || index < 0) handledKey.current = location.key
    if (index < 0) return

    const sameViewport = saved && saved.spatial === spatial && window.innerWidth === saved.width && window.innerHeight === saved.height
    const route = spatial ? range() : undefined
    if (route) {
      const destination = saved?.spatial ? saved.progress : stopAt(rooms[index])
      window.scrollTo({ top: sameViewport ? saved.y : route.start + route.distance * destination, behavior: 'instant' })
    } else {
      if (sameViewport) window.scrollTo({ top: saved.y, behavior: 'instant' })
      else section.current?.scrollIntoView({ behavior: 'instant' })
      rail.scrollLeft = sameViewport ? saved.x : leftFor(index)
    }

    if (selection?.inspect) {
      const frame = requestAnimationFrame(() => {
        handledKey.current = location.key
        beginVisit(index)
      })
      return () => cancelAnimationFrame(frame)
    }
    if (saved) doors.current[index]?.focus({ preventScroll: true })
  }, [beginVisit, location, navigationType, spatial])

  useLayoutEffect(() => {
    if (!spatial) return
    let frame = 0
    let route = range()
    let width = window.innerWidth
    let activeIndex = -1
    let previousBand: number | undefined
    const scene = world.current
    const bar = journeyBar.current

    function paintCamera() {
      if (!route || !scene) return
      const y = window.scrollY
      if (openedAt.current !== null && Math.abs(y - openedAt.current) > 32) {
        openedAt.current = null
        returnFocus.current = panel.current?.contains(document.activeElement) ?? false
        setInspection((current) => current?.phase === 'inside' ? { ...current, phase: 'leaving' } : null)
      }
      const value = clamp((y - route.start) / route.distance)
      progress.current = value
      const z = startDepth + (endDepth - startDepth) * value
      // Update the rendered objects at depth boundaries, independently of the camera frames.
      const band = Math.floor(z / depthStep)
      if (band !== previousBand) {
        previousBand = band
        setDepthBand(band)
      }
      const next = rooms.findIndex((item) => item.depth - z > -92)
      const index = next === -1 ? rooms.length - 1 : next
      const item = rooms[index]
      const distance = item.depth - z
      const mark = viewDistance()
      const strength = distance >= mark ? ease(clamp((430 - distance) / (430 - mark))) : ease(clamp((distance + 92) / (mark + 92)))
      const half = width <= 760 ? Math.max(175, Math.min(270, width * .56)) : Math.max(255, Math.min(420, width * .30))
      const lateral = item.side * half * .14 * strength
      const yaw = item.side * strength * Math.atan2(half * .86, Math.max(mark, distance)) * 180 / Math.PI
      const headBob = Math.sin((z - startDepth) / 37) * (1 - strength) * 2.4
      const turn = `${yaw.toFixed(2)}deg`
      scene.style.transform = `translateZ(var(--camera-perspective)) rotateY(${turn}) translate3d(${(-lateral).toFixed(2)}px, ${headBob.toFixed(2)}px, ${z.toFixed(2)}px)`
      scene.style.setProperty('--camera-yaw', turn)
      if (bar) bar.style.transform = `scaleX(${value.toFixed(4)})`
      if (index !== activeIndex) {
        activeIndex = index
        setActive(index)
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        paintCamera()
      })
    }

    function updateGeometry() {
      width = window.innerWidth
      route = range()
      schedule()
    }

    const observer = new ResizeObserver(updateGeometry)
    if (section.current) observer.observe(section.current)
    if (stage.current) observer.observe(stage.current)
    paintCamera()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', updateGeometry, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', updateGeometry)
      observer.disconnect()
      scene?.style.removeProperty('transform')
      scene?.style.removeProperty('--camera-yaw')
      bar?.style.removeProperty('transform')
    }
  }, [location.key, spatial])

  useLayoutEffect(() => () => {
    window.clearTimeout(pending.current)
    pending.current = undefined
    openedAt.current = null
  }, [location.key])

  useLayoutEffect(() => {
    if (!inside && openIndex === null && returnFocus.current) {
      returnFocus.current = false
      openButton.current?.focus({ preventScroll: true })
    }
  }, [inside, openIndex])

  useEffect(() => {
    const surface = stage.current
    if (!spatial || !surface) return
    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY) || !event.cancelable) return
      if (event.target instanceof Element && event.target.closest('dialog[open], .commission-panel')) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      window.scrollBy({ top: event.deltaX * unit, behavior: 'instant' })
    }
    surface.addEventListener('wheel', onWheel, { passive: false })
    return () => surface.removeEventListener('wheel', onWheel)
  }, [spatial])

  function closeRoom(restoreFocus = false) {
    window.clearTimeout(pending.current)
    pending.current = undefined
    openedAt.current = null
    returnFocus.current = restoreFocus
    setInspection((current) => spatial && current?.phase === 'inside' ? { ...current, phase: 'leaving' } : null)
  }

  function goTo(index: number, focus = false) {
    const next = clampIndex(index)
    closeRoom()
    const route = spatial ? range() : undefined
    if (route) window.scrollTo({ top: route.start + route.distance * stopAt(rooms[next]), behavior: 'smooth' })
    else world.current?.scrollTo({ left: leftFor(next), behavior: 'instant' })
    if (focus) doors.current[next]?.focus({ preventScroll: true })
  }

  function onStaticScroll() {
    if (spatial) return
    const left = world.current?.scrollLeft ?? 0
    const index = rooms.reduce((best, _, candidate) =>
      Math.abs(leftFor(candidate) - left) < Math.abs(leftFor(best) - left) ? candidate : best, 0)
    if (openIndex !== null && openIndex !== index) closeRoom()
    setActive(index)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && openIndex !== null) {
      event.preventDefault()
      closeRoom(true)
      return
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) || openIndex !== null) return
    event.preventDefault()
    const focused = doors.current.indexOf(document.activeElement as HTMLButtonElement)
    const index = focused >= 0 ? focused : active
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: rooms.length - 1 }
    goTo(target[event.key as keyof typeof target], focused >= 0)
  }

  function onTouchEnd(event: TouchEvent) {
    const start = touchStart.current
    const end = event.changedTouches[0]
    touchStart.current = null
    if (!spatial || !start || !end || openIndex !== null) return
    const x = end.clientX - start.x
    const y = end.clientY - start.y
    const door = doors.current.findIndex((target) => target === event.target)
    if (door === active && Math.hypot(x, y) < 12) {
      if (event.cancelable) event.preventDefault()
      openRoom(door)
      return
    }
    if (Math.abs(x) < 46 || Math.abs(x) < Math.abs(y) * 1.35) return
    if (event.cancelable) event.preventDefault()
    goTo(active + (x < 0 ? 1 : -1))
  }

  function openRoom(index: number) {
    if (visit || pending.current !== undefined) return
    const route = spatial ? range() : undefined
    const target = route ? route.start + route.distance * stopAt(rooms[index]) : window.scrollY
    if (!route || Math.abs(window.scrollY - target) < 45) {
      beginVisit(index)
      return
    }
    window.scrollTo({ top: target, behavior: 'smooth' })
    pending.current = window.setTimeout(() => {
      pending.current = undefined
      if (Math.abs(window.scrollY - target) < 65) beginVisit(index)
    }, 720)
  }

  return (
    <section ref={section} id="work" className="work spatial-work" data-spatial={spatial} aria-labelledby="work-title">
      <div ref={stage} className="spatial-stage" onKeyDown={onKeyDown} style={{ '--end-wall': `${endWall}px` } as CSSProperties}>
        <div className="spatial-heading shell" inert={inside}>
          <h1 id="work-title" tabIndex={-1}>{corridor.title}</h1>
          <p id="gallery-help">{spatial ? corridor.walk : corridor.choose}</p>
        </div>
        <div className="spatial-scene" inert={inside} role="region" aria-label={corridor.doors} aria-describedby="gallery-help"
          onTouchStart={(event) => {
            const touch = event.touches.length === 1 ? event.touches[0] : null
            touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null
          }} onTouchCancel={() => { touchStart.current = null }} onTouchEnd={onTouchEnd}>
          <div className="spatial-lens">
            <div className="spatial-perspective">
              <div ref={world} className="spatial-world" onScroll={onStaticScroll}>
                {spatial && <Architecture active={active} openIndex={openIndex} nearby={nearby} />}
                {rooms.map((item, index) => {
                  const loadImages = !spatial || nearby(item.depth) || index === active || index === openIndex
                  return (
                    <div key={item.slug} data-room={item.slug} data-load-images={loadImages}
                      className={`door-stop oak${index === active ? ' current' : ''}${openIndex === index ? ' is-opening' : ''}`}
                      style={{
                        '--project-accent': item.accent, '--door-z': `-${item.depth}px`,
                        '--door-side': item.side, '--door-turn': `${-90 * item.side}deg`,
                      } as CSSProperties}>
                      <div className="portal" aria-hidden="true">
                        <div className="portal-room">
                          {(!spatial || index === openIndex || (nearby(item.depth) && item.depth <= nearDepth + 950)) && (
                            <>
                              <img src={item.image} alt="" loading="lazy" decoding="async" />
                              {item.imageOverlay && <img className="portal-room-overlay" src={item.imageOverlay} alt="" loading="lazy" decoding="async" />}
                            </>
                          )}
                        </div>
                        <span className="door-leaf">
                          <span className="door-panel upper" /><span className="door-panel lower" />
                          <span className="door-hinge top" /><span className="door-hinge bottom" /><span className="door-handle" />
                        </span>
                      </div>
                      <button className="door-target" type="button" ref={(node) => { doors.current[index] = node }}
                        onClick={() => openRoom(index)} aria-label={corridor.openRoom(messages.rooms[item.slug].name)} aria-expanded={openIndex === index}
                        aria-controls={openIndex === index ? 'room-content' : undefined} tabIndex={spatial && index !== active ? -1 : undefined} />
                      {!spatial && <DoorTag slug={item.slug} side={item.side} interactive
                        status={openIndex === index ? 'open' : active === index ? 'selected' : 'ready'} />}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
        {room && visit && <Suspense fallback={null}><RoomInterior
          key={room.slug} slug={room.slug} accent={room.accent} image={room.image} imageOverlay={room.imageOverlay}
          phase={visit.phase} aperture={visit.aperture} panelRef={panel}
          onClose={() => closeRoom(true)}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return
            if (event.animationName === 'walk-into-room') {
              setInspection((current) => current?.phase === 'entering' ? { ...current, phase: 'inside' } : current)
            } else if (event.animationName === 'walk-out-of-room') {
              setInspection((current) => current?.phase === 'leaving' ? null : current)
            }
          }} /></Suspense>}
        <div className="spatial-hud shell" inert={inside}>
          <div className="spatial-feature" key={featured.slug} style={{ '--project-accent': featured.accent } as CSSProperties} aria-live="polite">
            <p className="kicker">{featuredCopy.category}</p><h2>{featuredCopy.name}</h2><p className="spatial-caption">{featuredCopy.caption}</p>
          </div>
          <div className="spatial-controls">
            <button ref={openButton} type="button" className="spatial-open" aria-expanded={openIndex !== null}
              onClick={() => openIndex === null ? openRoom(active) : closeRoom(true)}>{openIndex === null ? corridor.open : messages.common.back}</button>
            <div className="gallery-controls" aria-label={corridor.browse}>
              <button type="button" className="gallery-arrow" aria-label={corridor.previous} disabled={active === 0} onClick={() => goTo(active - 1)}>‹</button>
              <div className="gallery-dots">
                {rooms.map((item, index) => (
                  <button type="button" key={item.slug} aria-label={corridor.showRoom(messages.rooms[item.slug].name)} aria-current={active === index ? 'true' : undefined}
                    onClick={() => goTo(index)}><span style={{ '--dot-accent': item.accent } as CSSProperties} /></button>
                ))}
              </div>
              <button type="button" className="gallery-arrow" aria-label={corridor.next} disabled={active === rooms.length - 1} onClick={() => goTo(active + 1)}>›</button>
            </div>
          </div>
          <div className="spatial-progress" aria-hidden="true"><span ref={journeyBar} /></div>
        </div>
        {!spatial && <div className="static-corridor-end" inert={inside}><CorridorPortrait /></div>}
      </div>
    </section>
  )
}
