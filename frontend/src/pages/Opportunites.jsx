import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiMapPin, FiCalendar, FiBookmark, FiArrowRight, FiBriefcase, FiClock } from 'react-icons/fi'

const CATEGORIES = [
  'Bourses et aides financières',
  'Stages et PFE',
  'Études à l\'international',
  'Programmes d\'échange académique',
  'Formations gratuites',
  'Bootcamps',
  'Hackathons',
  'Compétitions académiques',
  'Bénévolat',
  'Événements et forums éducatifs',
]

export default function Opportunites() {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [location, setLocation] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    load()
  }, [q, category, level, location])

  async function load() {
    setLoading(true)
    try {
      const res = await axios.get('/api/opportunites', {
        params: {
          ...(q && { q }),
          ...(category && { category }),
          ...(level && { level }),
          ...(location && { location }),
        }
      })
      setItems(res.data || [])
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  async function saveFav(o) {
    if (!isAuthenticated) { setMsg('Connecte-toi pour sauvegarder des opportunités.'); return }
    await axios.post('/api/student/favorites', {
      itemType: 'OPPORTUNITY',
      itemId: o.id,
      itemTitle: o.title,
      itemSubtitle: `${o.category} · ${o.location}`,
      itemUrl: '/opportunites',
    })
    setMsg('Opportunité ajoutée aux favoris.')
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>GENZ Opportunities</h1>
        <p style={{ opacity: 0.85, maxWidth: 620, margin: '0 auto', fontSize: 14 }}>
          Bourses, stages PFE, bootcamps, hackathons, échanges académiques et formations gratuites
        </p>
      </div>

      <div className="container" style={{ padding: '32px 16px 64px' }}>
        {msg && <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: 14 }}>{msg}</div>}

        <div className="card" style={{ marginBottom: 24 }}>
          <div className="grid-4" style={{ gap: 12 }}>
            <input placeholder="Rechercher (stage, entreprise, domaine...)" value={q} onChange={e => setQ(e.target.value)} />
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">Toutes les catégories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input placeholder="Niveau (Bac, Bac+2...)" value={level} onChange={e => setLevel(e.target.value)} />
            <input placeholder="Lieu (Tanger, Maroc...)" value={location} onChange={e => setLocation(e.target.value)} />
          </div>
        </div>

        {loading ? <div className="spinner" /> : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>Aucune opportunité trouvée.</div>
        ) : (
          <div className="grid-auto">
            {items.map(o => (
              <div key={o.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="badge badge-gold" style={{ marginBottom: 8 }}>{o.category}</span>
                  <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>{o.title}</h3>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>{o.description}</p>
                  <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.8 }}>
                    {o.company && <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiBriefcase /> {o.company}</div>}
                    {o.duration && <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiClock /> Durée : {o.duration}</div>}
                    {o.domain && <div>Domaine : {o.domain}</div>}
                    <div>Niveau : {o.academicLevel || 'Tout niveau'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiMapPin /> {o.location || 'Maroc'}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><FiCalendar /> Limite : <strong>{o.applicationDeadline || 'Ouvert'}</strong></div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                  <button onClick={() => setSelected(o)} className="btn btn-sm btn-blue">Détails <FiArrowRight /></button>
                  <button onClick={() => saveFav(o)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}><FiBookmark /> Favoris</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(13,31,92,0.55)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }} onClick={() => setSelected(null)}>
            <div className="card" style={{ maxWidth: 620, width: '100%', maxHeight: '85vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
              <span className="badge badge-gold" style={{ marginBottom: 8 }}>{selected.category}</span>
              <h2 style={{ color: 'var(--navy)', marginBottom: 12 }}>{selected.title}</h2>
              <p style={{ fontSize: 14, marginBottom: 14 }}>{selected.description}</p>
              <div style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 18 }}>
                {selected.company && <div><strong>Entreprise / Organisme :</strong> {selected.company}</div>}
                {selected.duration && <div><strong>Durée :</strong> {selected.duration}</div>}
                {selected.domain && <div><strong>Domaine :</strong> {selected.domain}</div>}
                <div><strong>Éligibilité :</strong> {selected.eligibilityCriteria || 'Non précisé'}</div>
                <div><strong>Niveau académique :</strong> {selected.academicLevel || 'Non précisé'}</div>
                <div><strong>Documents requis :</strong> {selected.requiredDocuments || 'Non précisé'}</div>
                <div><strong>Date limite :</strong> {selected.applicationDeadline || 'Non précisé'}</div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                {selected.applicationLink && (
                  <a href={selected.applicationLink} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">Postuler</a>
                )}
                <button onClick={() => setSelected(null)} className="btn btn-sm btn-blue">Fermer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
