import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from './LanguageSwitcher'
import { contact } from './data/contact'
import { openCommissions, rooms } from './data/rooms'
import { useLanguage } from './i18n/language'

const tashkentTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', second: '2-digit',
})

function Clock() {
  const { messages: { nav } } = useLanguage()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div className="header-clock" aria-label={nav.time}>
      <span>{nav.city}</span>
      <time dateTime={now.toISOString()}>{tashkentTime.format(now)}</time>
    </div>
  )
}

export function Header({ activeDoor }: { activeDoor: string }) {
  const { messages } = useLanguage()
  const { common, nav } = messages
  const location = useLocation()
  const currentDoor = location.pathname === '/explore' ? activeDoor : undefined
  const selection = location.state as { door?: string; inspect?: boolean } | null
  let currentSection = currentDoor ? 'work' : 'home'
  if (currentDoor && selection?.inspect && selection.door === currentDoor) {
    if (currentDoor === 'about') currentSection = 'about'
    if (currentDoor === openCommissions.door) currentSection = 'contact'
  }
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [night, setNight] = useState(() => localStorage.getItem('portfolio-theme') === 'night')
  const open = openKey === location.key
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLElement>(null)
  const workTrigger = useRef<HTMLButtonElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = night ? 'night' : 'day'
    localStorage.setItem('portfolio-theme', night ? 'night' : 'day')
  }, [night])

  useLayoutEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLAnchorElement>('a')?.focus()

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) closeMenu()
    }

    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [open])

  function closeMenu() {
    setOpenKey(null)
  }

  function toggleMenu() {
    setOpenKey(open ? null : location.key)
  }

  return (
    <header ref={header} className="site-header" onKeyDown={(event) => {
      if (event.key !== 'Escape' || !open) return
      event.preventDefault()
      closeMenu()
      const trigger = mobileTrigger.current?.offsetWidth ? mobileTrigger.current : workTrigger.current
      trigger?.focus()
    }}>
      <div className="shell header-inner">
        <Link to="/" className="brand" onClick={closeMenu} aria-label={`${contact.name} · ${nav.home}`}>
          <span className="header-monogram" aria-hidden="true"><span>Q</span></span>
          <span className="header-name"><strong>Qurbonbek</strong><span>Sultonqulov</span></span>
        </Link>
        <nav className="header-dock" aria-label={nav.primary} data-section={currentSection}>
          <div className="header-work">
            <Link to="/explore#work" aria-current={currentSection === 'work' ? 'location' : undefined} onClick={closeMenu}>{nav.rooms}</Link>
            <button ref={workTrigger} id="work-menu-toggle" type="button" aria-label={nav.browseDoors}
              aria-controls="header-menu" aria-expanded={open} onClick={toggleMenu}>
              <span className="header-chevron" aria-hidden="true" />
            </button>
          </div>
          <Link to="/explore#work" state={{ door: 'about', inspect: true }} aria-current={currentSection === 'about' ? 'location' : undefined} onClick={closeMenu}>{nav.story}</Link>
          <Link to="/explore#work" state={openCommissions} aria-current={currentSection === 'contact' ? 'location' : undefined} onClick={closeMenu}>{nav.contact}</Link>
        </nav>
        <div className="header-tools">
          <Clock />
          <LanguageSwitcher />
          <button className="light-switch" type="button" aria-label={nav.night} aria-pressed={night} onClick={() => setNight(!night)}>
            <span aria-hidden="true">{night ? '☾' : '☼'}</span>
          </button>
          <button ref={mobileTrigger} id="menu-toggle" className="menu-toggle" type="button" aria-label={open ? common.close : nav.menu} aria-controls="header-menu" aria-expanded={open}
            onClick={toggleMenu}>
            <span className="menu-toggle-label">{open ? common.close : nav.menu}</span>
            <span className="menu-icon" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
        <nav ref={menu} id="header-menu" className="header-menu" aria-label={nav.portfolio} hidden={!open}
          onBlur={(event) => {
            if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget) && !header.current?.contains(event.relatedTarget)) closeMenu()
          }}>
          <div className="header-menu-title">
            <h2>{nav.rooms}</h2>
            <Link to="/explore#work" onClick={closeMenu}>{nav.corridor} <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="header-door-list">
            {rooms.map((room) => (
              <Link key={room.slug} className="header-door" to="/explore#work" state={{ door: room.slug, inspect: room.slug === 'about' }} onClick={closeMenu}
                aria-current={currentDoor === room.slug ? 'location' : undefined}
                style={{ '--door-accent': room.accent, '--door-thumbnail': `url('/rooms/${room.slug}-door.webp')` } as CSSProperties}>
                <span className="header-door-preview" aria-hidden="true" />
                <span><strong>{messages.rooms[room.slug].name}</strong><small>{room.slug === 'skills' ? messages.skills.title : messages.rooms[room.slug].category}</small></span>
              </Link>
            ))}
          </div>
          <div className="header-mobile-links">
            <Link to="/explore#work" state={openCommissions} aria-current={currentSection === 'contact' ? 'location' : undefined} onClick={closeMenu}>{nav.contact}</Link>
          </div>
          {open && <div className="header-menu-clock"><Clock /></div>}
        </nav>
      </div>
    </header>
  )
}
