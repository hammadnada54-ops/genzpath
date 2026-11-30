import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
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
  { id:8, nom:'EST Al Hoceima', sigle:'EST', ville:'Al Hoceima', type:'EST', specialite:'Informatique décisionnelle', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Innovation, régional', filiere:{ id:2, nom:'Développement', icone:'💻', couleur:'#2f4ed8' } },
  { id:9, nom:'ENCG Al Hoceima', sigle:'ENCG', ville:'Al Hoceima', type:'ENCG', specialite:'Commerce International', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Ouverture internationale', filiere:{ id:5, nom:'Gestion', icone:'📊', couleur:'#c9960c' } },
]

const TYPE_COLORS = {
  EST: { bg:'#dbeafe', text:'#1e40af' },
  FST: { bg:'#d1fae5', text:'#065f46' },
  ENCG: { bg:'#fef3c7', text:'#92400e' },
  OFPPT: { bg:'#fee2e2', text:'#991b1b' },
  ENSA: { bg:'#ede9fe', text:'#4c1d95' },
  Faculté: { bg:'#fce7f3', text:'#9d174d' },
  default: { bg:'var(--gray-100)', text:'var(--navy)' },
}

export default function Etablissements() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [ville, setVille] = useState(searchParams.get('ville') || '')
  const [type, setType] = useState(searchParams.get('type') || '')
  const [villes, setVilles] = useState([])
  const [types, setTypes] = useState([])

  useEffect(() => {
    axios.get(`${API}/etablissements/villes`).then(r => setVilles(r.data)).catch(() => setVilles(['Tétouan','Tanger','Al Hoceima']))
    axios.get(`${API}/etablissements/types`).then(r => setTypes(r.data)).catch(() => setTypes(['EST','FST','ENCG','OFPPT','ENSA','Faculté']))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (q) params.q = q
    if (ville) params.ville = ville
    if (type) params.type = type
    const filiereId = searchParams.get('filiereId')
    if (filiereId) params.filiereId = filiereId

    axios.get(`${API}/etablissements`, { params })
      .then(r => setItems(r.data))
      .catch(() => {
        // Fallback filtering
        let f = FALLBACK
        if (q) f = f.filter(e => e.nom.toLowerCase().includes(q.toLowerCase()) || e.specialite.toLowerCase().includes(q.toLowerCase()))
        if (ville) f = f.filter(e => e.ville === ville)
        if (type) f = f.filter(e => e.type === type)
        if (filiereId) f = f.filter(e => e.filiere?.id === parseInt(filiereId))
        setItems(f)
      })
      .finally(() => setLoading(false))
  }, [q, ville, type, searchParams])

  function applyFilters(e) {
    e.preventDefault()
    setSearchParams({ ...(q && { q }), ...(ville && { ville }), ...(type && { type }) })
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
          <h1 style={{ color: 'white', marginBottom: 8 }}>🏛️ Formations & Établissements</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            Toutes les formations disponibles au Maroc du Nord
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>

        {/* Filters */}
        <div style={{
          background: 'white', borderRadius: 20, padding: '24px 28px',
          boxShadow: 'var(--shadow-md)', marginBottom: 32,
          border: '1px solid var(--gray-100)',
        }}>
          <form onSubmit={applyFilters} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 2, minWidth: 200 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.08em' }}>
                RECHERCHER
              </label>
              <input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Formation, établissement..."
                style={{ margin: 0 }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 140 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.08em' }}>
                VILLE
              </label>
              <select value={ville} onChange={e => setVille(e.target.value)} style={{ margin: 0 }}>
                <option value="">Toutes</option>
                {villes.map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div style={{ flex: 1, minWidth: 140 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted)', marginBottom: 6, letterSpacing: '0.08em' }}>
                TYPE
              </label>
              <select value={type} onChange={e => setType(e.target.value)} style={{ margin: 0 }}>
                <option value="">Tous</option>
                {types.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-blue btn-sm" style={{ whiteSpace: 'nowrap', height: 44 }}>
              🔍 Filtrer
            </button>
            {(q || ville || type) && (
              <button type="button" onClick={() => { setQ(''); setVille(''); setType(''); setSearchParams({}) }}
                style={{ height: 44, padding: '0 16px', borderRadius: 50, border: '1.5px solid var(--gray-200)', background: 'white', cursor: 'pointer', fontSize: 13, color: 'var(--muted)' }}>
                ✕ Effacer
              </button>
            )}
          </form>
        </div>

        {/* Count */}
        {!loading && (
          <div style={{ marginBottom: 24, color: 'var(--muted)', fontSize: 14 }}>
            <strong style={{ color: 'var(--navy)' }}>{items.length}</strong> établissement{items.length !== 1 ? 's' : ''} trouvé{items.length !== 1 ? 's' : ''}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="spinner" />
        ) : items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--muted)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔎</div>
            <h3>Aucun établissement trouvé</h3>
            <p>Essayez de modifier vos filtres.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {items.map(e => {
              const tc = TYPE_COLORS[e.type] || TYPE_COLORS.default
              const fColor = e.filiere?.couleur || '#2f4ed8'
              return (
                <div key={e.id} style={{
                  background: 'white', borderRadius: 20,
                  padding: '24px 28px', boxShadow: 'var(--shadow-sm)',
                  border: '1px solid var(--gray-100)',
                  display: 'flex', gap: 20, alignItems: 'center',
                  flexWrap: 'wrap',
                  transition: 'all 0.3s',
                }}
                  onMouseEnter={el => el.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                  onMouseLeave={el => el.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
                >
                  {/* Sigle box */}
                  <div style={{
                    width: 64, height: 64, borderRadius: 14, flexShrink: 0,
                    background: `${fColor}18`,
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    gap: 2,
                  }}>
                    <span style={{ fontSize: 24 }}>{e.filiere?.icone || '🏫'}</span>
                    <span style={{ fontSize: 10, fontWeight: 700, color: fColor }}>{e.sigle}</span>
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--navy)' }}>{e.nom}</span>
                      <span style={{
                        padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
                        background: tc.bg, color: tc.text,
                      }}>{e.type}</span>
                    </div>
                    <div style={{ color: fColor, fontWeight: 600, fontSize: 15, marginBottom: 8 }}>
                      {e.specialite}
                    </div>
                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        📍 {e.ville}
                      </span>
                      <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        🕑 {e.duree}
                      </span>
                      <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        🎓 {e.acces}
                      </span>
                      <span style={{ fontSize: 13, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        💰 {e.frais}
                      </span>
                    </div>
                    {e.pointsForts && (
                      <div style={{ marginTop: 8, fontSize: 13, color: 'var(--muted)' }}>
                        ✨ <em>{e.pointsForts}</em>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Link to={`/comparer?a=${e.id}`} className="btn btn-blue btn-sm">
                      Voir la fiche →
                    </Link>
                    {e.filiere && (
                      <Link
                        to={`/metiers?code=${e.filiere.code}`}
                        style={{
                          padding: '8px 18px', borderRadius: 50, fontSize: 13, fontWeight: 500,
                          border: '1.5px solid var(--gray-200)', background: 'white',
                          color: 'var(--text)', textDecoration: 'none', textAlign: 'center',
                        }}
                      >Métiers 💼</Link>
                    )}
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
