import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'

const API = '/api'

const FALLBACK = [
  { id:1, nom:'EST de Tétouan', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Cybersécurité', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Proximité, encadrement', filiere:{ id:1, nom:'Cybersécurité', icone:'🛡️', couleur:'#1a3a6b' } },
  { id:2, nom:'FST Tanger', sigle:'FST', ville:'Tanger', type:'FST', specialite:'Informatique', duree:'3 ans', acces:'Étude de dossier', frais:'≈ 12 000 DH/an', pointsForts:'Recherche, projets, stages', filiere:{ id:2, nom:'Développement', icone:'💻', couleur:'#2f4ed8' } },
  { id:3, nom:'ENCG Tanger', sigle:'ENCG', ville:'Tanger', type:'ENCG', specialite:'Gestion et Management', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Réseau alumni, ouverture', filiere:{ id:5, nom:'Gestion', icone:'📊', couleur:'#c9960c' } },
  { id:4, nom:'BTS Informatique OFPPT', sigle:'OFPPT', ville:'Tétouan', type:'OFPPT', specialite:"Développement d'applications", duree:'2 ans', acces:'Concours / Dossier', frais:'Gratuit', pointsForts:'Formation pratique', filiere:{ id:2, nom:'Développement', icone:'💻', couleur:'#2f4ed8' } },
  { id:5, nom:'ENSA Tétouan', sigle:'ENSA', ville:'Tétouan', type:'ENSA', specialite:'Génie informatique', duree:'5 ans', acces:'Concours', frais:'Public', pointsForts:"Diplôme d'ingénieur", filiere:{ id:7, nom:'Ingénierie', icone:'⚙️', couleur:'#457b9d' } },
  { id:6, nom:'EST de Tétouan - Réseaux', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Réseaux et télécoms', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Travaux pratiques', filiere:{ id:3, nom:'Réseaux', icone:'🌐', couleur:'#22a58a' } },
  { id:7, nom:'FMPT Tanger', sigle:'FMPT', ville:'Tanger', type:'Faculté', specialite:'Médecine / Pharmacie', duree:'7 ans', acces:'Concours', frais:'Public', pointsForts:'Formation clinique', filiere:{ id:6, nom:'Santé', icone:'❤️', couleur:'#e63946' } },
]

const ROWS = [
  { key: 'specialite', label: 'Spécialité', icon: '🎯' },
  { key: 'ville', label: 'Ville', icon: '📍' },
  { key: 'type', label: 'Type', icon: '🏛️' },
  { key: 'duree', label: 'Durée', icon: '🕑' },
  { key: 'acces', label: "Mode d'accès", icon: '🎓' },
  { key: 'frais', label: 'Frais', icon: '💰' },
  { key: 'pointsForts', label: 'Points forts', icon: '✨' },
]

export default function Comparer() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [all, setAll] = useState([])
  const [idA, setIdA] = useState(searchParams.get('a') || '')
  const [idB, setIdB] = useState(searchParams.get('b') || '')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/etablissements`)
      .then(r => {
        const list = r.data
        setAll(list)
        if (!idA && list[0]) setIdA(String(list[0].id))
        if (!idB && list[1]) setIdB(String(list[1].id))
      })
      .catch(() => {
        setAll(FALLBACK)
        if (!idA) setIdA(String(FALLBACK[0].id))
        if (!idB) setIdB(String(FALLBACK[1].id))
      })
      .finally(() => setLoading(false))
  }, [])

  const etabA = all.find(e => String(e.id) === String(idA))
  const etabB = all.find(e => String(e.id) === String(idB))

  function handleSelectA(val) {
    setIdA(val)
    setSearchParams({ a: val, b: idB })
  }
  function handleSelectB(val) {
    setIdB(val)
    setSearchParams({ a: idA, b: val })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      {/* Header */}
      <div style={{
        background: 'var(--g-hero)', padding: '48px 24px',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='20,2 38,20 20,38 2,20' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E")` }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ color: 'white', marginBottom: 8 }}>⚖️ Comparer les établissements</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            Mets deux formations côte à côte pour faire le meilleur choix
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1050, margin: '0 auto', padding: '40px 24px' }}>
        {loading ? (
          <div className="spinner" />
        ) : (
          <>
            {/* Selectors */}
            <div style={{
              background: 'white', borderRadius: 20, padding: '24px 28px',
              boxShadow: 'var(--shadow-md)', marginBottom: 32,
              display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center',
            }} className="compare-selectors">
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--blue)', marginBottom: 6 }}>
                  ÉTABLISSEMENT A
                </label>
                <select value={idA} onChange={e => handleSelectA(e.target.value)}>
                  {all.map(o => (
                    <option key={o.id} value={o.id}>{o.nom} ({o.ville})</option>
                  ))}
                </select>
              </div>

              <div style={{
                width: 44, height: 44, borderRadius: '50%',
                background: 'var(--g-gold)', color: 'var(--navy)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: 14, marginTop: 18,
              }}>VS</div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--teal)', marginBottom: 6 }}>
                  ÉTABLISSEMENT B
                </label>
                <select value={idB} onChange={e => handleSelectB(e.target.value)}>
                  {all.map(o => (
                    <option key={o.id} value={o.id}>{o.nom} ({o.ville})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Comparison Columns */}
            {etabA && etabB && (
              <div className="grid-2">
                {[
                  { item: etabA, accent: 'var(--blue)' },
                  { item: etabB, accent: 'var(--teal)' },
                ].map(({ item, accent }, idx) => (
                  <div key={idx} className="card" style={{ borderTop: `4px solid ${accent}`, padding: '28px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: 14,
                        background: `${accent}18`,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span style={{ fontSize: 22 }}>{item.filiere?.icone || '🏫'}</span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: accent }}>{item.sigle}</span>
                      </div>
                      <div>
                        <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)', margin: 0 }}>{item.nom}</h2>
                        <span style={{ fontSize: 13, color: 'var(--muted)' }}>{item.filiere?.nom || item.specialite}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {ROWS.map(r => (
                        <div key={r.key} style={{
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                          padding: '10px 0', borderBottom: '1px solid var(--gray-100)', gap: 12,
                        }}>
                          <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>{r.icon}</span> {r.label}
                          </span>
                          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)', textAlign: 'right' }}>
                            {item[r.key] || '—'}
                          </span>
                        </div>
                      ))}
                    </div>

                    {item.filiere && (
                      <div style={{ marginTop: 24, textAlign: 'right' }}>
                        <Link to={`/metiers?code=${item.filiere.code}`} className="btn btn-sm btn-blue">
                          Voir les débouchés →
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @media(max-width: 768px) {
          .compare-selectors { grid-template-columns: 1fr !important; text-align: center; }
          .compare-selectors > div:nth-child(2) { margin: 0 auto !important; }
        }
      `}</style>
    </div>
  )
}
