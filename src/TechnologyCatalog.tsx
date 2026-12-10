import { useRef, useState } from 'react'
import { technologyCatalog } from './data/skills'
import { useLanguage } from './i18n/language'

export function TechnologyCatalog() {
  const { language, messages } = useLanguage()
  const { skills } = messages
  const dialog = useRef<HTMLDialogElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const filter = query.trim().toLocaleLowerCase(language)
  const matches = (value: string) => value.toLocaleLowerCase(language).includes(filter)
  const sections = technologyCatalog.map(({ id, groups }) => ({
    id,
    groups: groups.map(({ id: groupId, items }) => ({
      id: groupId,
      items: matches(skills.catalog[id]) || matches(skills.catalog[groupId]) ? items : items.filter(matches),
    })).filter(({ items }) => items.length > 0),
  })).filter(({ groups }) => groups.length > 0)

  return (
    <>
      <button type="button" className="skills-catalog-trigger" aria-haspopup="dialog" aria-controls="technology-catalog"
        onClick={() => {
          dialog.current?.showModal()
          results.current?.scrollTo({ top: 0, behavior: 'instant' })
        }}>
        {skills.all} <span aria-hidden="true">↗</span>
      </button>
      <dialog ref={dialog} className="technology-catalog" id="technology-catalog" aria-labelledby="technology-catalog-title"
        onClose={() => setQuery('')}
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          dialog.current?.close()
        }}>
        <div className="technology-catalog-layout">
          <div className="technology-catalog-header">
            <h3 id="technology-catalog-title">{skills.all}</h3>
            <button type="button" className="room-close" onClick={() => dialog.current?.close()}>{messages.common.close}</button>
          </div>
          <input type="search" className="technology-search" aria-label={skills.search} placeholder={skills.search}
            value={query} onChange={(event) => setQuery(event.currentTarget.value)} />
          <div ref={results} className="technology-catalog-results" tabIndex={0} role="region" aria-label={skills.list}>
            {sections.map(({ id, groups }) => (
              <section key={id} className="technology-section">
                <h4>{skills.catalog[id]}</h4>
                <div className="technology-groups">
                  {groups.map(({ id: groupId, items }) => (
                    <div className="technology-group" key={groupId}>
                      <h5>{skills.catalog[groupId]}</h5>
                      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </section>
            ))}
            {sections.length === 0 && <p role="status">{skills.noResults}</p>}
          </div>
        </div>
      </dialog>
    </>
  )
}
