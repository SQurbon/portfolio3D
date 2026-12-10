import type { Project } from './data/projects'
import { useLanguage } from './i18n/language'

export function BrowserPreview({ project, large = false }: { project: Project; large?: boolean }) {
  const { messages } = useLanguage()
  const { shop, calligraphy, chat } = messages.preview
  return (
    <div className={`browser-preview ${large ? 'large' : ''}`} style={{ '--project-accent': project.accent } as React.CSSProperties}>
      <div className="browser-bar">
        <div className="browser-dots"><i /><i /><i /></div>
        <span>{messages.project.preview}</span>
        <span className="browser-lock">⌁</span>
      </div>
      {project.previewType === 'shop' && (
        <div className="preview-shop">
          <aside><b>S/24</b><span>{shop.new}</span><span>{shop.objects}</span><span>{shop.archive}</span></aside>
          <div className="preview-main">
            <div className="preview-toolbar"><span>{shop.edition}</span><span>{shop.bag}</span></div>
            <div className="product-grid">
              <div className="product lamp"><i /><small>{shop.lamp}</small><b>$148</b></div>
              <div className="product chair"><i /><small>{shop.chair}</small><b>$320</b></div>
            </div>
          </div>
        </div>
      )}
      {project.previewType === 'calligraphy' && (
        <div className="preview-calligraphy">
          <div className="calligraphy-nav"><b>HAT</b><span>{calligraphy.about}</span><span>{calligraphy.courses}</span><span>{calligraphy.gallery}</span></div>
          <div className="calligraphy-hero">
            <div><small>{calligraphy.art}</small><strong lang="ar" dir="rtl">خط</strong><small>{calligraphy.discipline}</small></div>
            <div className="map-drawing"><i /><i /><i /><b>{calligraphy.center}</b></div>
          </div>
        </div>
      )}
      {project.previewType === 'chat' && (
        <div className="preview-chat">
          <aside><b>Orbit</b><span className="active"># {chat.general}</span><span># {chat.design}</span><span>@ Mina</span></aside>
          <div className="preview-main">
            <div className="chat-head"><b># {chat.general}</b><span>{chat.online}</span></div>
            <div className="messages">
              <div><i>AN</i><p><b>Arman</b><span>{chat.first}</span></p></div>
              <div><i>MD</i><p><b>Mina</b><span>{chat.second}</span></p></div>
              <div><i>QS</i><p><b>{chat.you}</b><span>{chat.third}</span></p></div>
            </div>
            <div className="chat-input">{chat.message} <b>{chat.send}</b></div>
          </div>
        </div>
      )}
    </div>
  )
}

