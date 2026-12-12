import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiMapPin } from 'react-icons/fi'

const API = '/api'

const FALLBACK_EVENTS = [
  { id: 1, jour: 15, mois: 'Nov', titre: 'Journée portes ouvertes - EST Tétouan', description: 'Visite des locaux et rencontre avec les étudiants.', lieu: 'Tétouan', categorie: 'Portes ouvertes' },
  { id: 2, jour: 22, mois: 'Nov', titre: 'Webinaire : Les métiers du numérique', description: 'Avec des professionnels du secteur IT.', lieu: 'En ligne', categorie: "Journées d'orientation" },
  { id: 3, jour: 5, mois: 'Déc', titre: "Concours d'accès à l'ENCG Tanger", description: 'Inscriptions ouvertes jusqu’au 20 novembre.', lieu: 'Tanger', categorie: 'Concours' },
  { id: 4, jour: 10, mois: 'Déc', titre: 'Forum des métiers – Al Hoceima', description: 'Rencontres avec des professionnels du Nord.', lieu: 'Al Hoceima', categorie: 'Forum' },
  { id: 5, jour: 18, mois: 'Jan', titre: "Salon de l'Étudiant Tanger", description: 'Toutes les formations en un lieu.', lieu: 'Tanger', categorie: 'Salon' },
  { id: 6, jour: 25, mois: 'Jan', titre: 'Webinaire : Bourses et financements', description: 'Tout savoir sur les aides aux études.', lieu: 'En ligne', categorie: "Journées d'orientation" },
]

const CAT_COLORS = {
  'Portes ouvertes': { bg: '#dbeafe', text: '#1e40af' },
  "Journées d'orientation": { bg: '#d1fae5', text: '#065f46' },
  'Concours': { bg: '#fef3c7', text: '#92400e' },
  'Forum': { bg: '#ede9fe', text: '#4c1d95' },
  'Salon': { bg: '#fce7f3', text: '#9d174d' },
}

export default function Evenements() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCat, setActiveCat] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/evenements/categories`)
      .then(r => setCategories(r.data))
      .catch(() => setCategories(['Portes ouvertes', "Journées d'orientation", 'Concours', 'Forum', 'Salon']))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = activeCat ? { categorie: activeCat } : {}
    axios.get(`${API}/evenements`, { params })
      .then(r => setEvents(r.data))
      .catch(() => setEvents(activeCat ? FALLBACK_EVENTS.filter(e => e.categorie === activeCat) : FALLBACK_EVENTS))
      .finally(() => setLoading(false))
  }, [activeCat])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Événements & Actualités</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Ne manque aucun concours, salon ou journée portes ouvertes dans le Nord</p>
      </div>

      <div className="container" style={{ maxWidth: 960, padding: '32px 16px 64px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24, justifyContent: 'center' }}>
          <button onClick={() => setActiveCat('')} className={`btn btn-sm ${activeCat === '' ? 'btn-blue' : ''}`}
            style={{ background: activeCat === '' ? undefined : 'white', color: activeCat === '' ? 'white' : 'var(--text)', border: '1.5px solid var(--gray-200)' }}>
            Tous
          </button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCat(cat)} className={`btn btn-sm ${activeCat === cat ? 'btn-blue' : ''}`}
              style={{ background: activeCat === cat ? undefined : 'white', color: activeCat === cat ? 'white' : 'var(--text)', border: '1.5px solid var(--gray-200)' }}>
              {cat}
            </button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : events.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            <h3>Aucun événement trouvé</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {events.map(ev => {
              const cc = CAT_COLORS[ev.categorie] || { bg: 'var(--gray-100)', text: 'var(--navy)' }
              return (
                <div key={ev.id} className="card" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{
                    minWidth: 70, padding: '12px 14px', borderRadius: 14,
                    background: 'linear-gradient(135deg, var(--navy), var(--blue))',
                    color: 'white', textAlign: 'center', flexShrink: 0,
                  }}>
                    <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1 }}>{ev.jour}</div>
                    <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold-lt)', marginTop: 4 }}>{ev.mois}</div>
                  </div>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <h3 style={{ color: 'var(--navy)', margin: 0 }}>{ev.titre}</h3>
                      <span className="badge" style={{ background: cc.bg, color: cc.text }}>{ev.categorie}</span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 8px' }}>{ev.description}</p>
                    <div style={{ fontSize: 13, color: 'var(--teal)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <FiMapPin /> {ev.lieu}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
