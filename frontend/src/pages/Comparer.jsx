import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'
import { FiArrowRight } from 'react-icons/fi'

const API = '/api'

const FALLBACK = [
  { id:1, nom:'EST de Tétouan', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Cybersécurité', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Proximité, encadrement', filiere:{ id:1, nom:'Cybersécurité' } },
  { id:2, nom:'FST Tanger', sigle:'FST', ville:'Tanger', type:'FST', specialite:'Informatique', duree:'3 ans', acces:'Étude de dossier', frais:'≈ 12 000 DH/an', pointsForts:'Recherche, projets, stages', filiere:{ id:2, nom:'Développement' } },
  { id:3, nom:'ENCG Tanger', sigle:'ENCG', ville:'Tanger', type:'ENCG', specialite:'Gestion et Management', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Réseau alumni, ouverture', filiere:{ id:5, nom:'Gestion' } },
  { id:4, nom:'BTS Informatique OFPPT', sigle:'OFPPT', ville:'Tétouan', type:'OFPPT', specialite:"Développement d'applications", duree:'2 ans', acces:'Concours / Dossier', frais:'Gratuit', pointsForts:'Formation pratique', filiere:{ id:2, nom:'Développement' } },
  { id:5, nom:'ENSA Tétouan', sigle:'ENSA', ville:'Tétouan', type:'ENSA', specialite:'Génie informatique', duree:'5 ans', acces:'Concours', frais:'Public', pointsForts:"Diplôme d'ingénieur", filiere:{ id:7, nom:'Ingénierie' } },
  { id:6, nom:'EST de Tétouan - Réseaux', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Réseaux et télécoms', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Travaux pratiques', filiere:{ id:3, nom:'Réseaux' } },
  { id:7, nom:'FMPT Tanger', sigle:'FMPT', ville:'Tanger', type:'Faculté', specialite:'Médecine / Pharmacie', duree:'7 ans', acces:'Concours', frais:'Public', pointsForts:'Formation clinique', filiere:{ id:6, nom:'Santé' } },
]

const ROWS = [
  { key: 'specialite', label: 'Spécialité' },
  { key: 'ville', label: 'Ville' },
  { key: 'type', label: 'Type' },
  { key: 'duree', label: 'Durée' },
  { key: 'acces', label: "Mode d'accès" },
  { key: 'frais', label: 'Frais' },
  { key: 'pointsForts', label: 'Points forts' },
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

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Comparer les établissements</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Mets deux formations côte à côte pour faire le meilleur choix</p>
      </div>

      <div className="container" style={{ maxWidth: 1050, padding: '32px 16px 64px' }}>
        {loading ? <div className="spinner" /> : (
          <>
            <div className="card grid-2" style={{ marginBottom: 24, gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--blue)', marginBottom: 6 }}>ÉTABLISSEMENT A</label>
                <select value={idA} onChange={e => { setIdA(e.target.value); setSearchParams({ a: e.target.value, b: idB }) }}>
                  {all.map(o => <option key={o.id} value={o.id}>{o.nom} ({o.ville})</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--teal)', marginBottom: 6 }}>ÉTABLISSEMENT B</label>
                <select value={idB} onChange={e => { setIdB(e.target.value); setSearchParams({ a: idA, b: e.target.value }) }}>
                  {all.map(o => <option key={o.id} value={o.id}>{o.nom} ({o.ville})</option>)}
                </select>
              </div>
            </div>

            {etabA && etabB && (
              <div className="grid-2">
                {[
                  { item: etabA, accent: 'var(--blue)' },
                  { item: etabB, accent: 'var(--teal)' },
                ].map(({ item, accent }, idx) => (
                  <div key={idx} className="card" style={{ borderTop: `4px solid ${accent}` }}>
                    <div style={{ marginBottom: 18 }}>
                      <span className="badge badge-blue" style={{ marginBottom: 6 }}>{item.sigle}</span>
                      <h2 style={{ fontSize: '1.25rem', color: 'var(--navy)', margin: 0 }}>{item.nom}</h2>
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>{item.filiere?.nom || item.specialite}</span>
                    </div>

                    {ROWS.map(r => (
                      <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-100)', gap: 12 }}>
                        <span style={{ fontSize: 13, color: 'var(--muted)' }}>{r.label}</span>
                        <strong style={{ fontSize: 13, color: 'var(--navy)', textAlign: 'right' }}>{item[r.key] || '—'}</strong>
                      </div>
                    ))}

                    {item.filiere && (
                      <div style={{ marginTop: 18, textAlign: 'right' }}>
                        <Link to={`/metiers?code=${item.filiere.code}`} className="btn btn-sm btn-blue">
                          Voir les débouchés <FiArrowRight />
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
    </div>
  )
}
