import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const VERIF_BADGES = {
  VERIFIED: { label: 'Vérifié Officiel ✅', bg: '#d1fae5', color: '#065f46' },
  PENDING_VERIFICATION: { label: 'En attente de vérification ⏳', bg: '#fef3c7', color: '#92400e' },
  NEEDS_REVIEW: { label: 'À vérifier ⚠️', bg: '#fee2e2', color: '#991b1b' },
  EXPIRED: { label: 'Expiré', bg: '#f1f5f9', color: '#64748b' },
}

export default function Concours() {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('list') // list | calendar
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('')
  const [city, setCity] = useState('')
  const [status, setStatus] = useState('')
  const [onlyVerified, setOnlyVerified] = useState(false)
  const [feedback, setFeedback] = useState('')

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
    setFeedback('⭐ Concours ajouté à tes favoris !')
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
    setFeedback('📝 Concours ajouté à Mes Candidatures !')
    setTimeout(() => setFeedback(''), 3000)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      <div style={{ background: 'var(--g-hero)', padding: '48px 24px', textAlign: 'center', color: 'white' }}>
        <div style={{ fontSize: 12, letterSpacing: '0.15em', color: 'var(--gold-lt)', fontWeight: 600, marginBottom: 8 }}>
          DISCOVER. PREPARE. APPLY.
        </div>
        <h1 style={{ color: 'white', marginBottom: 8 }}>🏆 GENZ Concours</h1>
        <p style={{ opacity: 0.85, maxWidth: 640, margin: '0 auto' }}>
          Centralisation automatique des concours marocains depuis Tawjihnet, Maroc Concours, 9rayti & Maroc Candidat
        </p>
      </div>

      <div className="container" style={{ padding: '36px 24px 80px' }}>
        {feedback && (
          <div style={{ background: 'white', border: '1.5px solid var(--teal)', padding: '12px 18px', borderRadius: 12, marginBottom: 20, fontWeight: 600 }}>
            {feedback}
          </div>
        )}

        {/* Filters */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 12 }} className="concours-filters">
            <input placeholder="Rechercher un concours, école, spécialité..." value={q} onChange={e => setQ(e.target.value)} />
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
              <button onClick={() => setView('list')} className={`btn btn-sm ${view === 'list' ? 'btn-blue' : ''}`} style={{ background: view === 'list' ? undefined : 'var(--gray-100)', color: view === 'list' ? 'white' : 'var(--text)' }}>📋 Vue Liste</button>
              <button onClick={() => setView('calendar')} className={`btn btn-sm ${view === 'calendar' ? 'btn-blue' : ''}`} style={{ background: view === 'calendar' ? undefined : 'var(--gray-100)', color: view === 'calendar' ? 'white' : 'var(--text)' }}>📅 Vue Calendrier</button>
            </div>
          </div>
        </div>

        {loading ? <div className="spinner" /> : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            Aucun concours trouvé pour ces critères.
          </div>
        ) : view === 'list' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {items.map(c => {
              const vb = VERIF_BADGES[c.verificationStatus] || VERIF_BADGES.PENDING_VERIFICATION
              return (
                <div key={c.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 10 }}>
                    <div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                        <span className="badge" style={{ background: vb.bg, color: vb.color }}>{vb.label}</span>
                        <span className="badge badge-blue">{c.academicLevel || 'Non précisé'}</span>
                        <span className="badge badge-gold">{c.competitionStatus}</span>
                      </div>
                      <Link to={`/concours/${c.id}`} style={{ textDecoration: 'none', color: 'var(--navy)' }}>
                        <h3 style={{ fontSize: 18, margin: 0 }}>{c.title}</h3>
                      </Link>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'right' }}>
                      Source découverte : <strong>{c.discoverySourceName || 'Agrégateur'}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
                    <span>🏛️ {c.institutionName}</span>
                    <span>📍 {c.city}</span>
                    <span>📅 Date limite : <strong>{c.registrationDeadline || 'À vérifier'}</strong></span>
                    <span>📝 Examen : {c.examDate || 'Non précisé'}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link to={`/concours/${c.id}`} className="btn btn-sm btn-blue">Voir la fiche complète →</Link>
                    <button onClick={() => saveFavorite(c)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}>⭐ Favoris</button>
                    <button onClick={() => addToApplications(c)} className="btn btn-sm btn-primary">📝 Suivre ma candidature</button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* Calendar View grouped by deadline */
          <div className="grid-auto">
            {items.map(c => (
              <div key={c.id} className="card" style={{ borderTop: '4px solid var(--gold)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue)', marginBottom: 6 }}>
                  📅 Limite : {c.registrationDeadline || 'Date à vérifier'}
                </div>
                <h3 style={{ color: 'var(--navy)', marginBottom: 6, fontSize: 16 }}>{c.title}</h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  {c.institutionName} · {c.city} · {c.academicLevel}
                </div>
                <Link to={`/concours/${c.id}`} className="btn btn-sm btn-blue">Détails →</Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media(max-width: 768px) {
          .concours-filters { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
