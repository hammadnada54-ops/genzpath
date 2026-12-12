import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { FiX, FiSend } from 'react-icons/fi'

export default function PathyChat() {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState(() => [
    {
      sender: 'bot',
      text: t('pathy.welcome'),
      links: [
        { label: t('nav.test'), to: '/test' },
        { label: t('nav.concours'), to: '/concours' },
      ],
    },
  ])
  const endRef = useRef(null)

  const chips = t('pathy.chips', { returnObjects: true }) || []

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  async function sendMessage(textToSend) {
    const clean = (textToSend ?? input).trim()
    if (!clean || busy) return
    if (clean.length > 500) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Message trop long (max 500 caractères).', links: [] }])
      return
    }

    setMessages(prev => [...prev, { sender: 'user', text: clean }])
    if (!textToSend) setInput('')
    setBusy(true)

    try {
      const res = await axios.post('/api/pathy/chat', {
        message: clean,
        lang: i18n.language || 'fr',
      })
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: res.data?.reply || 'Je suis là pour t\'aider sur GENZPath.',
        links: res.data?.links || [],
      }])
    } catch (err) {
      const fallback = err.response?.data?.reply || 'Le serveur est momentanément indisponible. Tu peux explorer les sections directement depuis le menu.'
      setMessages(prev => [...prev, { sender: 'bot', text: fallback, links: [] }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t('pathy.button')}
          style={{
            position: 'fixed', bottom: 20, insetInlineEnd: 20, zIndex: 1500,
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 18px 8px 8px', borderRadius: 50, border: '2px solid var(--gold)',
            background: 'linear-gradient(135deg, var(--navy), var(--blue))',
            color: 'white', fontWeight: 700, fontSize: 14,
            boxShadow: '0 10px 30px rgba(26,47,107,0.35)', cursor: 'pointer',
          }}
        >
          <img
            src="/images/pathy-logo.png"
            alt="Pathy AI"
            style={{
              width: 36, height: 36, borderRadius: '50%',
              objectFit: 'cover', border: '2px solid var(--gold-lt)',
              background: '#0a1638', flexShrink: 0,
            }}
          />
          <span>{t('pathy.button')}</span>
        </button>
      )}

      {open && (
        <div style={{
          position: 'fixed', bottom: 16, insetInlineEnd: 16, zIndex: 1600,
          width: 'min(380px, calc(100vw - 32px))',
          height: 'min(520px, calc(100vh - 100px))',
          background: 'white', borderRadius: 18,
          boxShadow: '0 20px 60px rgba(13,31,92,0.28)',
          border: '1px solid var(--gray-200)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--navy), var(--blue))',
            color: 'white', padding: '12px 16px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/images/pathy-logo.png"
                alt="Pathy AI"
                style={{
                  width: 38, height: 38, borderRadius: '50%',
                  objectFit: 'cover', border: '2px solid var(--gold-lt)',
                  background: '#0a1638', flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{t('pathy.button')}</div>
                <div style={{ fontSize: 11, color: 'var(--gold-lt)' }}>{t('pathy.subtitle')}</div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: 18, display: 'flex' }}
            >
              <FiX />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--gray-50)' }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 8,
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '90%',
                }}
              >
                {m.sender === 'bot' && (
                  <img
                    src="/images/pathy-logo.png"
                    alt="Pathy"
                    style={{
                      width: 28, height: 28, borderRadius: '50%',
                      objectFit: 'cover', border: '1.5px solid var(--gold)',
                      background: '#0a1638', flexShrink: 0,
                    }}
                  />
                )}
                <div style={{
                  background: m.sender === 'user' ? 'var(--blue)' : 'white',
                  color: m.sender === 'user' ? 'white' : 'var(--text)',
                  padding: '10px 13px', borderRadius: 14,
                  fontSize: 13, lineHeight: 1.5, whiteSpace: 'pre-line',
                  border: m.sender === 'user' ? 'none' : '1px solid var(--gray-200)',
                }}>
                  <div>{m.text}</div>
                  {m.links && m.links.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      {m.links.map(l => (
                        <Link
                          key={l.to}
                          to={l.to}
                          onClick={() => setOpen(false)}
                          style={{
                            fontSize: 11, fontWeight: 600, padding: '4px 10px',
                            borderRadius: 50, background: 'var(--gray-100)',
                            color: 'var(--blue)', textDecoration: 'none',
                          }}
                        >
                          {l.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="no-scrollbar" style={{
            padding: '8px 12px', display: 'flex', gap: 6,
            overflowX: 'auto', borderTop: '1px solid var(--gray-100)', background: 'white',
          }}>
            {Array.isArray(chips) && chips.map(chip => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                style={{
                  whiteSpace: 'nowrap', fontSize: 11, fontWeight: 500,
                  padding: '5px 10px', borderRadius: 50,
                  border: '1px solid var(--gray-200)', background: 'var(--gray-50)',
                  color: 'var(--navy)', cursor: 'pointer', flexShrink: 0,
                }}
              >{chip}</button>
            ))}
          </div>

          <form
            onSubmit={e => { e.preventDefault(); sendMessage() }}
            style={{ display: 'flex', gap: 8, padding: 10, borderTop: '1px solid var(--gray-200)', background: 'white' }}
          >
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              maxLength={500}
              placeholder={t('pathy.placeholder')}
              style={{ flex: 1, padding: '9px 12px', fontSize: 13 }}
            />
            <button
              type="submit"
              disabled={busy}
              aria-label="Send"
              className="btn btn-primary btn-sm"
              style={{ padding: '9px 14px', borderRadius: 10 }}
            >
              <FiSend />
            </button>
          </form>
        </div>
      )}
    </>
  )
}
