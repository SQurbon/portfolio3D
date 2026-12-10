import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { LanguageSwitcher } from './LanguageSwitcher'
import { contact } from './data/contact'
import { useLanguage } from './i18n/language'

const entranceDuration = 2050

export function Entrance() {
  const { messages } = useLanguage()
  const [entering, setEntering] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const navigate = useNavigate()

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function enter() {
    if (timer.current !== undefined) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/explore')
      return
    }

    setEntering(true)
    timer.current = window.setTimeout(() => navigate('/explore'), entranceDuration)
  }

  return (
    <main id="main-content" className="entrance" data-entering={entering} aria-labelledby="entrance-title"
      style={{ '--entrance-duration': `${entranceDuration}ms` } as CSSProperties}>
      <div className="entrance-world" aria-hidden="true">
        <div className="entrance-set">
          <img className="entrance-architecture" src="/entrance/vestibule.webp" alt="" width={1672} height={941} loading="lazy" decoding="async" />
          <span className="entrance-lantern entrance-lantern-left" />
          <span className="entrance-lantern entrance-lantern-right" />
          <div className="entrance-frame">
            <span className="entrance-threshold" />
            <div className="entrance-leaf entrance-leaf-left"><i /></div>
            <div className="entrance-leaf entrance-leaf-right"><i /></div>
          </div>
          <div className="entrance-guide">
            <div className="entrance-guide-walker">
              <span className="entrance-guide-shadow" />
              <div className="entrance-guide-body"><div className="entrance-guide-sprite" /></div>
            </div>
          </div>
        </div>
      </div>
      <div className="entrance-languages" inert={entering}><LanguageSwitcher /></div>
      <div className="entrance-heading">
        <p className="kicker">{contact.name} <span>·</span> {messages.common.role}</p>
        <h1 id="entrance-title">{messages.entrance.title}</h1>
      </div>
      <div className="entrance-actions">
        <button type="button" onClick={enter} disabled={entering}>
          {entering ? messages.entrance.opening : messages.entrance.enter}<span aria-hidden="true">→</span>
        </button>
      </div>
      <div className="entrance-veil" aria-hidden="true" />
    </main>
  )
}
