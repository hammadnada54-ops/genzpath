import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { FiMapPin, FiCalendar, FiBookmark, FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const VERIF_BADGES = {
  VERIFIED: { label: 'Vérifié Officiel', bg: '#d1fae5', color: '#065f46' },
  PENDING_VERIFICATION: { label: 'En attente de vérification', bg: '#fef3c7', color: '#92400e' },
  NEEDS_REVIEW: { label: 'À vérifier', bg: '#fee2e2', color: '#991b1b' },
  EXPIRED: { label: 'Expiré', bg: '#f1f5f9', color: '#64748b' },
}

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

export default function Concours() {
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list')
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('')
  const [city, setCity] = useState('')
  const [status, setStatus] = useState('')
  const [onlyVerified, setOnlyVerified] = useState(false)
  const [feedback, setFeedback] = useState('')

  // Interactive Calendar state
  const [calDate, setCalDate] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  useEffect(() => {
    loadConcours()
  }, [q, level, city, status, onlyVerified])

  async function loadConcours() {
    setLoading(true)
    try {
      const res = await axios.get('/api/concours', {
        params: {
          ...(q && { q }),
          ...(level && { level }),
          ...(city && { city }),
          ...(status && { status }),
          onlyVerified,
        }
      })
      setItems(res.data || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  async function saveFavorite(c) {
    if (!isAuthenticated) { setFeedback('Connecte-toi pour sauvegarder des concours.'); return }
    await axios.post('/api/student/favorites', {
      itemType: 'COMPETITION',
      itemId: c.id,
      itemTitle: c.title,
      itemSubtitle: `${c.institutionName} · ${c.academicLevel} · ${c.city}`,
      itemUrl: `/concours/${c.id}`,
    })
    setFeedback('Concours ajouté à tes favoris.')
    setTimeout(() => setFeedback(''), 3000)
  }

  async function addToApplications(c) {
    if (!isAuthenticated) { setFeedback('Connecte-toi pour suivre ta candidature.'); return }
    await axios.post('/api/student/applications', {
      type: 'COMPETITION',
      competitionId: c.id,
      targetName: c.title,
      programName: `${c.institutionName} (${c.requiredSpecialty || 'Non précisé'})`,
      deadline: c.registrationDeadline || null,
      status: 'A_PREPARER',
      requiredDocuments: c.requiredDocuments || 'À vérifier',
    })
    setFeedback('Concours ajouté à Mes Candidatures.')
    setTimeout(() => setFeedback(''), 3000)
  }

  // Build calendar events map (YYYY-MM-DD -> events[])
  const eventsByDate = useMemo(() => {
    const map = {}
    items.forEach(c => {
      if (c.registrationDeadline) {
        const key = String(c.registrationDeadline).slice(0, 10)
        if (!map[key]) map[key] = []
        map[key].push({ id: c.id, title: c.title, kind: 'Limite', color: '#2f4ed8' })
      }
      if (c.examDate) {
        const key = String(c.examDate).slice(0, 10)
        if (!map[key]) map[key] = []
        map[key].push({ id: c.id, title: c.title, kind: 'Examen', color: '#c9960c' })
      }
    })
    return map
  }, [items])

  const year = calDate.getFullYear()
  const month = calDate.getMonth()
  const firstDayOfMonth = new Date(year, month, 1).getDay() // 0=Sun..6=Sat
  const startOffset = (firstDayOfMonth + 6) % 7 // Monday=0..Sunday=6
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarCells = []
  for (let i = 0; i < startOffset; i++) calendarCells.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--gold-lt)', fontWeight: 600, marginBottom: 6 }}>
          DISCOVER. PREPARE. APPLY.
        </div>
        <h1 style={{ color: 'white', marginBottom: 8 }}>{t('concours.title')}</h1>
        <p style={{ opacity: 0.85, maxWidth: 600, margin: '0 auto', fontSize: 14 }}>
          {t('concours.subtitle')}
        </p>
      </div>

      <div className="container" style={{ padding: '32px 16px 64px' }}>
        {feedback && (
          <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: '12px 16px', fontWeight: 600 }}>
            {feedback}
          </div>
        )}

        <div className="card" style={{ marginBottom: 24 }}>
          <div className="grid-4" style={{ gap: 12 }}>
            <input placeholder="Rechercher un concours, école..." value={q} onChange={e => setQ(e.target.value)} />
            <select value={level} onChange={e => setLevel(e.target.value)}>
              <option value="">Tous niveaux</option>
              <option value="Bac">Bac</option>
              <option value="Bac+2">Bac+2</option>
              <option value="Bac+3">Bac+3</option>
            </select>
            <select value={city} onChange={e => setCity(e.target.value)}>
              <option value="">Toutes villes</option>
              <option value="Tétouan">Tétouan</option>
              <option value="Tanger">Tanger</option>
              <option value="Al Hoceima">Al Hoceima</option>
              <option value="Rabat">Rabat</option>
              <option value="Casablanca">Casablanca</option>
            </select>
            <select value={status} onChange={e => setStatus(e.target.value)}>
              <option value="">Tous statuts</option>
              <option value="OPEN">Ouvert</option>
              <option value="UPCOMING">À venir</option>
              <option value="CLOSING_SOON">Clôture proche</option>
              <option value="CLOSED">Clôturé</option>
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, flexWrap: 'wrap', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
              <input type="checkbox" checked={onlyVerified} onChange={e => setOnlyVerified(e.target.checked)} style={{ width: 16, height: 16 }} />
              Afficher uniquement les concours officiellement vérifiés
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setView('list')} className={`btn btn-sm ${view === 'list' ? 'btn-blue' : ''}`} style={{ background: view === 'list' ? undefined : 'var(--gray-100)', color: view === 'list' ? 'white' : 'var(--text)' }}>Vue Liste</button>
              <button onClick={() => setView('calendar')} className={`btn btn-sm ${view === 'calendar' ? 'btn-blue' : ''}`} style={{ background: view === 'calendar' ? undefined : 'var(--gray-100)', color: view === 'calendar' ? 'white' : 'var(--text)' }}>Vue Calendrier</button>
            </div>
          </div>
        </div>

        {loading ? <div className="spinner" /> : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            Aucun concours trouvé pour ces critères.
          </div>
        ) : view === 'list' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {items.map(c => {
              const vb = VERIF_BADGES[c.verificationStatus] || VERIF_BADGES.PENDING_VERIFICATION
              return (
                <div key={c.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                    <div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span className="badge" style={{ background: vb.bg, color: vb.color }}>{vb.label}</span>
                        <span className="badge badge-blue">{c.academicLevel || 'Non précisé'}</span>
                        <span className="badge badge-gold">{c.competitionStatus}</span>
                      </div>
                      <Link to={`/concours/${c.id}`} style={{ textDecoration: 'none', color: 'var(--navy)' }}>
                        <h3 style={{ fontSize: 17, margin: 0 }}>{c.title}</h3>
                      </Link>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
                    <span>{c.institutionName}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiMapPin /> {c.city}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiCalendar /> Limite : <strong>{c.registrationDeadline || 'À vérifier'}</strong></span>
                    <span>Examen : {c.examDate || 'Non précisé'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/concours/${c.id}`} className="btn btn-sm btn-blue">Voir la fiche <FiArrowRight /></Link>
                    <button onClick={() => saveFavorite(c)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}><FiBookmark /> Favoris</button>
                    <button onClick={() => addToApplications(c)} className="btn btn-sm btn-primary">Suivre ma candidature</button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Real Interactive Monthly Calendar */
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
              <button onClick={() => setCalDate(new Date(year, month - 1, 1))} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}>
                <FiChevronLeft /> Précédent
              </button>
              <h2 style={{ color: 'var(--navy)', margin: 0 }}>{MONTHS_FR[month]} {year}</h2>
              <button onClick={() => setCalDate(new Date(year, month + 1, 1))} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}>
                Suivant <FiChevronRight />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginBottom: 6 }}>
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--muted)', padding: '6px 0' }}>{d}</div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} style={{ minHeight: 86, background: 'var(--gray-50)', borderRadius: 10 }} />
                const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                const dayEvents = eventsByDate[dateKey] || []
                return (
                  <div key={dateKey} style={{
                    minHeight: 86, padding: 6, borderRadius: 10,
                    border: '1px solid var(--gray-200)', background: 'white',
                    display: 'flex', flexDirection: 'column', gap: 4, overflow: 'hidden',
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--navy)' }}>{day}</div>
                    {dayEvents.map((ev, i) => (
                      <Link
                        key={`${ev.id}-${i}`}
                        to={`/concours/${ev.id}`}
                        title={`${ev.kind} : ${ev.title}`}
                        style={{
                          display: 'block', fontSize: 10, fontWeight: 600,
                          padding: '3px 5px', borderRadius: 6,
                          background: ev.color, color: 'white',
                          textDecoration: 'none', whiteSpace: 'nowrap',
                          overflow: 'hidden', textOverflow: 'ellipsis',
                        }}
                      >
                        {ev.kind}: {ev.title}
                      </Link>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
