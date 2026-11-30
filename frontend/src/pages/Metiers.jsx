import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'

const API = '/api'

const FILIERES_FALLBACK = [
  { id: 1, code: 'cybersecurite', nom: 'Cybersécurité', icone: '🛡️', couleur: '#1a3a6b' },
  { id: 2, code: 'developpement', nom: 'Développement informatique', icone: '💻', couleur: '#2f4ed8' },
  { id: 3, code: 'reseaux', nom: 'Réseaux et télécommunications', icone: '🌐', couleur: '#22a58a' },
  { id: 4, code: 'administration', nom: 'Administration des systèmes', icone: '🗄️', couleur: '#4f7bd9' },
  { id: 5, code: 'gestion', nom: 'Commerce & Gestion', icone: '📊', couleur: '#c9960c' },
  { id: 6, code: 'sante', nom: 'Santé', icone: '❤️', couleur: '#e63946' },
  { id: 7, code: 'ingenierie', nom: 'Ingénierie', icone: '⚙️', couleur: '#457b9d' },
]

const METIERS_FALLBACK = [
  { id: 1, titre: 'Analyste SOC', description: 'Surveille et détecte les menaces de sécurité.', salaireMin: 8000, salaireMax: 20000, filiere: FILIERES_FALLBACK[0] },
  { id: 2, titre: 'Pentester', description: 'Teste la sécurité des systèmes et applications.', salaireMin: 10000, salaireMax: 30000, filiere: FILIERES_FALLBACK[0] },
  { id: 3, titre: 'Ingénieur en sécurité', description: 'Conçoit et met en place des solutions de protection.', salaireMin: 12000, salaireMax: 35000, filiere: FILIERES_FALLBACK[0] },
  { id: 4, titre: 'Développeur web', description: 'Crée des sites et applications web.', salaireMin: 6000, salaireMax: 25000, filiere: FILIERES_FALLBACK[1] },
  { id: 5, titre: 'Développeur mobile', description: 'Crée des applications mobiles iOS et Android.', salaireMin: 7000, salaireMax: 28000, filiere: FILIERES_FALLBACK[1] },
  { id: 6, titre: 'Développeur fullstack', description: 'Développe frontend et backend complets.', salaireMin: 8000, salaireMax: 30000, filiere: FILIERES_FALLBACK[1] },
  { id: 7, titre: 'Technicien télécoms', description: 'Installe et maintient les infrastructures.', salaireMin: 5000, salaireMax: 14000, filiere: FILIERES_FALLBACK[2] },
  { id: 8, titre: 'Administrateur systèmes', description: 'Gère serveurs et services cloud.', salaireMin: 6000, salaireMax: 18000, filiere: FILIERES_FALLBACK[3] },
  { id: 9, titre: 'Responsable commercial', description: 'Développe les ventes et partenariats.', salaireMin: 6000, salaireMax: 22000, filiere: FILIERES_FALLBACK[4] },
  { id: 10, titre: 'Gestionnaire RH', description: 'Pilote budgets et équipes.', salaireMin: 7000, salaireMax: 20000, filiere: FILIERES_FALLBACK[4] },
  { id: 11, titre: 'Infirmier', description: 'Prodigue des soins aux patients.', salaireMin: 4500, salaireMax: 12000, filiere: FILIERES_FALLBACK[5] },
  { id: 12, titre: 'Pharmacien', description: 'Conseil pharmaceutique et dispensation.', salaireMin: 8000, salaireMax: 22000, filiere: FILIERES_FALLBACK[5] },
  { id: 13, titre: "Ingénieur d'études", description: 'Conçoit des solutions techniques avancées.', salaireMin: 10000, salaireMax: 32000, filiere: FILIERES_FALLBACK[6] },
]

export default function Metiers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeCode = searchParams.get('code') || 'cybersecurite'
  const [filieres, setFilieres] = useState([])
  const [metiers, setMetiers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/filieres`)
      .then(r => setFilieres(r.data))
      .catch(() => setFilieres(FILIERES_FALLBACK))
  }, [])

  useEffect(() => {
    setLoading(true)
    axios.get(`${API}/metiers`, { params: { code: activeCode } })
      .then(r => setMetiers(r.data))
      .catch(() => {
        setMetiers(METIERS_FALLBACK.filter(m => m.filiere?.code === activeCode))
      })
      .finally(() => setLoading(false))
  }, [activeCode])

  const currentFiliere = filieres.find(f => f.code === activeCode) || FILIERES_FALLBACK.find(f => f.code === activeCode)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      {/* Header */}
      <div style={{
        background: 'var(--g-hero)', padding: '48px 24px',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='20,2 38,20 20,38 2,20' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E")` }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ color: 'white', marginBottom: 8 }}>💼 Métiers & Débouchés</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            Découvre les carrières, missions et salaires estimés au Maroc
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
        {/* Filiere pills selector */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32, justifyContent: 'center' }}>
          {filieres.map(f => {
            const active = f.code === activeCode
            return (
              <button
                key={f.code}
                onClick={() => setSearchParams({ code: f.code })}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '10px 18px', borderRadius: 50,
                  border: active ? `2px solid ${f.couleur || 'var(--blue)'}` : '1.5px solid var(--gray-200)',
                  background: active ? (f.couleur || 'var(--blue)') : 'white',
                  color: active ? 'white' : 'var(--text)',
                  fontWeight: active ? 600 : 500, fontSize: 14,
                  cursor: 'pointer', transition: 'all 0.2s',
                  boxShadow: active ? `0 8px 20px ${f.couleur || '#2f4ed8'}33` : 'var(--shadow-sm)',
                }}
              >
                <span>{f.icone}</span>
                <span>{f.nom}</span>
              </button>
            )
          })}
        </div>

        {/* Active filiere banner */}
        {currentFiliere && (
          <div style={{
            background: 'white', borderRadius: 20, padding: '24px 28px',
            marginBottom: 28, border: '1px solid var(--gray-200)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: `${currentFiliere.couleur || '#2f4ed8'}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
              }}>{currentFiliere.icone}</div>
              <div>
                <h2 style={{ color: 'var(--navy)', fontSize: '1.4rem', marginBottom: 4 }}>{currentFiliere.nom}</h2>
                <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>{currentFiliere.description}</p>
              </div>
            </div>
            <Link to={`/etablissements?filiereId=${currentFiliere.id}`} className="btn btn-blue btn-sm">
              🏛️ Voir les formations →
            </Link>
          </div>
        )}

        {/* Jobs grid */}
        {loading ? (
          <div className="spinner" />
        ) : metiers.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💼</div>
            <h3>Aucun métier répertorié pour cette filière</h3>
          </div>
        ) : (
          <div className="grid-auto">
            {metiers.map(m => (
              <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                    <h3 style={{ color: 'var(--navy)', margin: 0 }}>{m.titre}</h3>
                    <span className="badge badge-gold">
                      {currentFiliere?.icone || '💼'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                    {m.description}
                  </p>
                </div>

                {(m.salaireMin || m.salaireMax) && (
                  <div style={{
                    paddingTop: 14, borderTop: '1px solid var(--gray-100)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500 }}>Salaire estimé (Maroc)</span>
                    <span style={{
                      fontSize: 14, fontWeight: 700, color: 'var(--teal)',
                      background: 'rgba(14,165,160,0.1)', padding: '4px 12px', borderRadius: 50,
                    }}>
                      {m.salaireMin?.toLocaleString()} – {m.salaireMax?.toLocaleString()} DH
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
