import { useLayoutEffect, useState, type CSSProperties } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigationType, useParams } from 'react-router-dom'
import { BrowserPreview } from './BrowserPreview'
import { DoorGallery } from './DoorGallery'
import { Entrance } from './Entrance'
import { Header } from './Header'
import { doorPositions } from './doorPositions'
import { contact } from './data/contact'
import { projects } from './data/projects'
import { openCommissions, rooms } from './data/rooms'
import { LanguageProvider } from './i18n/LanguageProvider'
import { useLanguage } from './i18n/language'

function WelcomeRoute() {
  const { hash } = useLocation()
  if (hash === '#contact') return <Navigate replace to="/explore#work" state={openCommissions} />
  const room = rooms.find(({ slug }) => hash === `#${slug}`)
  if (room) {
    return <Navigate replace to="/explore#work" state={{ door: room.slug, inspect: true }} />
  }
  if (hash === '#work') return <Navigate replace to="/explore#work" />
  return <Entrance />
}

function Explore({ onActiveDoor }: { onActiveDoor: (slug: string) => void }) {
  const { hash } = useLocation()
  if (hash === '#contact') return <Navigate replace to="/explore#work" state={openCommissions} />
  return <main id="main-content"><DoorGallery onActiveDoor={onActiveDoor} /></main>
}

function ProjectPage() {
  const { messages } = useLanguage()
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) return <main id="main-content" className="shell not-found"><h1>{messages.project.missing}</h1><Link className="button" to="/explore#work">{messages.common.back}</Link></main>

  const copy = messages.projects[project.slug]
  return (
    <main id="main-content" className={`project-page ${project.material}`} style={{ '--project-accent': project.accent } as CSSProperties}>
      <div className="project-hero">
        <div className="shell">
          <Link className="back-link" to="/explore#work"><span aria-hidden="true">‹</span> {messages.common.back}</Link>
          <p className="kicker">{copy.category}</p>
          <h1 tabIndex={-1}>{copy.name}</h1>
          <BrowserPreview project={project} large />
        </div>
      </div>
      <div className="shell project-details">
        <section><h2>{messages.project.brief}</h2><p>{copy.summary}</p><p>{copy.role}</p></section>
        <section><h2>{messages.project.built}</h2><ul>{copy.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>
        <section><h2>{messages.project.technologies}</h2><ul className="tech-list">{project.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul></section>
        {(project.liveUrl || project.sourceUrl) && (
          <section className="project-actions">
            {project.liveUrl && <a className="button" href={project.liveUrl} target="_blank" rel="noreferrer">{messages.project.demo}</a>}
            {project.sourceUrl && <a className="button" href={project.sourceUrl} target="_blank" rel="noreferrer">{messages.project.source}</a>}
          </section>
        )}
      </div>
    </main>
  )
}

function RouteScroll() {
  const { messages } = useLanguage()
  const location = useLocation()
  const navigationType = useNavigationType()
  const project = projects.find(({ slug }) => location.pathname === `/work/${slug}` || location.pathname === `/projects/${slug}`)
  const title = project ? `${messages.projects[project.slug].name} — ${contact.name}` : `${contact.name} — ${messages.common.role}`

  useLayoutEffect(() => {
    document.title = title
  }, [title])

  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previous }
  }, [])

  useLayoutEffect(() => {
    if (location.pathname === '/explore' && navigationType === 'POP' && doorPositions.has(location.key)) return
    const section = document.getElementById(location.hash.slice(1))
    if (section) {
      section.scrollIntoView({ behavior: navigationType === 'PUSH' && !location.state && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant' })
      if (navigationType === 'PUSH') {
        section.querySelector<HTMLElement>('h1[tabindex="-1"], h2[tabindex="-1"]')?.focus({ preventScroll: true })
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
      if (location.pathname === '/explore') document.getElementById('work-title')?.focus({ preventScroll: true })
    }
    if (project) document.querySelector<HTMLElement>('.project-page h1')?.focus({ preventScroll: true })
  }, [location, navigationType, project])
  return null
}

function Portfolio() {
  const { messages } = useLanguage()
  const { pathname } = useLocation()
  const [activeDoor, setActiveDoor] = useState('about')
  const atEntrance = pathname === '/'

  return (
    <>
      <a className="skip-link" href="#main-content">{messages.common.skip}</a>
      {!atEntrance && <Header activeDoor={activeDoor} />}
      <RouteScroll />
      <Routes>
        <Route path="/" element={<WelcomeRoute />} />
        <Route path="/explore" element={<Explore onActiveDoor={setActiveDoor} />} />
        <Route path="/work/:slug" element={<ProjectPage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="*" element={<ProjectPage />} />
      </Routes>
    </>
  )
}

export default function App() {
  return <LanguageProvider><BrowserRouter><Portfolio /></BrowserRouter></LanguageProvider>
}
