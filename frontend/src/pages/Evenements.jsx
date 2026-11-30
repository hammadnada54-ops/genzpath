import { useState, useEffect } from 'react'
import axios from 'axios'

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
      .catch(() => {
        setEvents(activeCat ? FALLBACK_EVENTS.filter(e => e.categorie === activeCat) : FALLBACK_EVENTS)
      })
      .finally(() => setLoading(false))
  }, [activeCat])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      {/* Header */}
      <div style={{
        background: 'var(--g-hero)', padding: '48px 24px',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='20,2 38,20 20,38 2,20' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E")` }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ color: 'white', marginBottom: 8 }}>📅 Événements & Actualités</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            Ne manque aucun concours, salon ou journée portes ouvertes dans le Nord
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>
        {/* Category tabs */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32, justifyContent: 'center' }}>
          <button
            onClick={() => setActiveCat('')}
            style={{
              padding: '9px 18px', borderRadius: 50,
              border: activeCat === '' ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
              background: activeCat === '' ? 'var(--blue)' : 'white',
              color: activeCat === '' ? 'white' : 'var(--text)',
              fontWeight: activeCat === '' ? 600 : 500, fontSize: 14, cursor: 'pointer',
            }}
          >Tous</button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCat(cat)}
              style={{
                padding: '9px 18px', borderRadius: 50,
                border: activeCat === cat ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
                background: activeCat === cat ? 'var(--blue)' : 'white',
                color: activeCat === cat ? 'white' : 'var(--text)',
                fontWeight: activeCat === cat ? 600 : 500, fontSize: 14, cursor: 'pointer',
              }}
            >{cat}</button>
          ))}
        </div>

        {loading ? (
          <div className="spinner" />
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📅</div>
            <h3>Aucun événement trouvé</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {events.map(ev => {
              const cc = CAT_COLORS[ev.categorie] || { bg: 'var(--gray-100)', text: 'var(--navy)' }
              return (
                <div key={ev.id} className="card" style={{
                  display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap',
                  padding: '22px 26px',
                }}>
                  {/* Date box */}
                  <div style={{
                    minWidth: 74, padding: '12px 16px', borderRadius: 16,
                    background: 'linear-gradient(135deg, var(--navy), var(--blue))',
                    color: 'white', textAlign: 'center', flexShrink: 0,
                  }}>
                    <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>{ev.jour}</div>
                    <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--gold-lt)', marginTop: 4 }}>
                      {ev.mois}
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                      <h3 style={{ color: 'var(--navy)', margin: 0 }}>{ev.titre}</h3>
                      <span style={{
                        padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
                        background: cc.bg, color: cc.text,
                      }}>{ev.categorie}</span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 8px' }}>{ev.description}</p>
                    <div style={{ fontSize: 13, color: 'var(--teal)', fontWeight: 500 }}>
                      📍 {ev.lieu}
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
