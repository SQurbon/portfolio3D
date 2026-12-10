import { useState, type FormEvent } from 'react'
import services from './data/website-services.json'
import type { Messages } from './i18n/en'
import { useLanguage } from './i18n/language'
import './commission-room.css'

type RequestError = keyof Messages['commission']['errors']

type Submission =
  | { state: 'idle' | 'sending' }
  | { state: 'received'; id: string }
  | { state: 'error'; reason: RequestError }

const fieldErrors: Record<string, RequestError> = {
  service: 'service', name: 'name', email: 'email', brief: 'brief', reference: 'reference',
}

export function CommissionRoom({ onClose }: { onClose: () => void }) {
  const { language, messages } = useLanguage()
  const { commission: copy } = messages
  const [submission, setSubmission] = useState<Submission>({ state: 'idle' })

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submission.state === 'sending') return
    const form = event.currentTarget
    const invalid = form.querySelector<HTMLInputElement | HTMLTextAreaElement>('input:invalid, textarea:invalid')
    if (invalid) {
      setSubmission({ state: 'error', reason: fieldErrors[invalid.name] ?? 'invalid' })
      invalid.focus()
      return
    }
    const data = Object.fromEntries(new FormData(form))
    setSubmission({ state: 'sending' })

    try {
      const response = await fetch('/api/website-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) {
        const reason = response.status === 400 ? 'invalid' : response.status === 413 ? 'tooLarge' : 'send'
        setSubmission({ state: 'error', reason })
        return
      }
      const result = response.headers.get('Content-Type')?.includes('application/json') ? await response.json() : null
      setSubmission(typeof result?.id === 'string' ? { state: 'received', id: result.id } : { state: 'error', reason: 'send' })
    } catch {
      setSubmission({ state: 'error', reason: 'connection' })
    }
  }

  return (
    <div className="commission-panel">
      <header className="commission-heading">
        <div className="commission-top">
          <p className="kicker">03 / {messages.rooms.commissions.name}</p>
          <button type="button" className="room-close" onClick={onClose}>
            <span aria-hidden="true">← </span>{messages.common.back}
          </button>
        </div>
        <h2 id="room-heading" tabIndex={-1}>{copy.title}</h2>
        <p>{copy.intro}</p>
      </header>
      {submission.state === 'received' ? (
        <div className="commission-receipt">
          <div role="status">
            <h3>{copy.received}</h3>
            <p>{copy.followUp}</p>
            <p className="commission-reference">{copy.referenceId} <code>{submission.id}</code></p>
          </div>
          <button className="commission-submit" type="button" onClick={() => setSubmission({ state: 'idle' })}>{copy.another}</button>
        </div>
      ) : (
        <form className="commission-form" onSubmit={submit} aria-label={copy.form} aria-busy={submission.state === 'sending'} noValidate>
          <fieldset className="commission-services">
            <legend>{copy.services}</legend>
            <div className="commission-options">
              {services.map((service) => {
                const { title, detail } = language === 'en' ? service : service[language]
                return (
                  <label className="commission-option" key={service.id}>
                    <input type="radio" name="service" value={service.id} required />
                    <span><strong>{title}</strong><small>{detail}</small></span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          <div className="commission-details">
            <h3>{copy.brief}</h3>
            <div className="commission-contact-fields">
              <label>{copy.name}<input name="name" autoComplete="name" maxLength={100} required /></label>
              <label>{copy.email}<input name="email" type="email" autoComplete="email" maxLength={200} required /></label>
            </div>
            <label>{copy.idea}
              <textarea name="brief" rows={3} minLength={15} maxLength={3000} required
                placeholder={copy.placeholder} />
            </label>
            <label>{copy.reference} <span>{copy.optional}</span>
              <input type="url" name="reference" maxLength={500} pattern="https?://.+" placeholder="https://example.com" />
            </label>
            {submission.state === 'error' && <p className="commission-error" role="alert">{copy.errors[submission.reason]}</p>}
            <button className="commission-submit" type="submit" disabled={submission.state === 'sending'}>
              {submission.state === 'sending' ? copy.sending : copy.submit} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
