import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'
import { FiArrowRight } from 'react-icons/fi'

const API = '/api'

const FILIERES_FALLBACK = [
  { id: 1, code: 'cybersecurite', nom: 'Cybersécurité', couleur: '#1a3a6b' },
  { id: 2, code: 'developpement', nom: 'Développement informatique', couleur: '#2f4ed8' },
  { id: 3, code: 'reseaux', nom: 'Réseaux et télécommunications', couleur: '#22a58a' },
  { id: 4, code: 'administration', nom: 'Administration des systèmes', couleur: '#4f7bd9' },
  { id: 5, code: 'gestion', nom: 'Commerce & Gestion', couleur: '#c9960c' },
  { id: 6, code: 'sante', nom: 'Santé', couleur: '#e63946' },
  { id: 7, code: 'ingenierie', nom: 'Ingénierie', couleur: '#457b9d' },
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
      .catch(() => setMetiers(METIERS_FALLBACK.filter(m => m.filiere?.code === activeCode)))
      .finally(() => setLoading(false))
  }, [activeCode])

  const currentFiliere = filieres.find(f => f.code === activeCode) || FILIERES_FALLBACK.find(f => f.code === activeCode)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Métiers & Débouchés</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Découvre les carrières, missions et salaires estimés au Maroc</p>
      </div>

      <div className="container" style={{ maxWidth: 1100, padding: '32px 16px 64px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24, justifyContent: 'center' }}>
          {filieres.map(f => {
            const active = f.code === activeCode
            return (
              <button
                key={f.code}
                onClick={() => setSearchParams({ code: f.code })}
                className="btn btn-sm"
                style={{
                  border: active ? `2px solid ${f.couleur || 'var(--blue)'}` : '1.5px solid var(--gray-200)',
                  background: active ? (f.couleur || 'var(--blue)') : 'white',
                  color: active ? 'white' : 'var(--text)',
                }}
              >
                {f.nom}
              </button>
            )
          })}
        </div>

        {currentFiliere && (
          <div className="card" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 style={{ color: 'var(--navy)', fontSize: '1.35rem', marginBottom: 4 }}>{currentFiliere.nom}</h2>
              <p style={{ color: 'var(--muted)', fontSize: 14, margin: 0 }}>{currentFiliere.description}</p>
            </div>
            <Link to={`/etablissements?filiereId=${currentFiliere.id}`} className="btn btn-blue btn-sm">
              Voir les formations <FiArrowRight />
            </Link>
          </div>
        )}

        {loading ? <div className="spinner" /> : metiers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            <h3>Aucun métier répertorié pour cette filière</h3>
          </div>
        ) : (
          <div className="grid-auto">
            {metiers.map(m => (
              <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>{m.titre}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{m.description}</p>
                </div>

                {(m.salaireMin || m.salaireMax) && (
                  <div style={{ paddingTop: 12, borderTop: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>Salaire estimé</span>
                    <span className="badge badge-green">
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
