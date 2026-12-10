import { useLayoutEffect, type AnimationEvent, type CSSProperties, type RefObject } from 'react'
import { CommissionRoom } from './CommissionRoom'
import { SkillsRoom } from './SkillsRoom'
import { contact } from './data/contact'
import { useLanguage } from './i18n/language'
import './room-interior.css'

export type VisitPhase = 'entering' | 'inside' | 'leaving'

function AboutScroll({ onClose }: { onClose: () => void }) {
  const { messages } = useLanguage()
  const { about } = messages
  return (
    <div className="about-scroll">
      <div className="room-content about-scroll-paper">
        <div className="room-content-top">
          <p className="kicker">01 / {messages.rooms.about.name}</p>
          <button type="button" className="room-close" onClick={onClose}>
            <span aria-hidden="true">← </span>{messages.common.back}
          </button>
        </div>
        <h2 id="room-heading" tabIndex={-1}>{contact.name}</h2>
        <p className="room-lead">{about.lead}</p>
        <div className="room-copy">
          <p>{about.first}</p>
          <p>{about.second}</p>
        </div>
        <dl className="room-background">
          <div><dt>Diplomat University</dt><dd>{about.student}</dd></div>
          <div><dt>FintechHub</dt><dd>{about.teacher}</dd></div>
        </dl>
      </div>
    </div>
  )
}

export function RoomInterior({ slug, accent, image, imageOverlay, phase, aperture, panelRef, onClose, onAnimationEnd }: {
  slug: string
  accent: string
  image: string
  imageOverlay?: string
  phase: VisitPhase
  aperture: string
  panelRef: RefObject<HTMLElement | null>
  onClose: () => void
  onAnimationEnd: (event: AnimationEvent<HTMLElement>) => void
}) {
  const about = slug === 'about'

  useLayoutEffect(() => {
    if (phase === 'inside') panelRef.current?.querySelector('h2')?.focus({ preventScroll: true })
  }, [phase, panelRef])

  return (
    <section ref={panelRef} id="room-content" className="room-view" data-phase={phase} data-room={slug}
      style={{ '--room-accent': accent, '--room-aperture': aperture } as CSSProperties}
      inert={phase !== 'inside'} onAnimationEnd={onAnimationEnd} aria-labelledby="room-heading">
      <img className="room-backdrop" src={image} alt="" loading="lazy" decoding="async" />
      {imageOverlay && <img className="room-backdrop-overlay" src={imageOverlay} alt="" loading="lazy" decoding="async" />}
      {about && (
        <>
          <div className="about-mist" aria-hidden="true" />
          <AboutScroll onClose={onClose} />
        </>
      )}
      {slug === 'skills' && <SkillsRoom onClose={onClose} />}
      {slug === 'commissions' && <CommissionRoom onClose={onClose} />}
    </section>
  )
}
