import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { FiMapPin, FiClock, FiAward, FiSearch, FiArrowRight } from 'react-icons/fi'

const API = '/api'

const FALLBACK = [
  { id:1, nom:'EST de Tétouan', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Cybersécurité', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Proximité, encadrement', filiere:{ id:1, nom:'Cybersécurité', couleur:'#1a3a6b' } },
  { id:2, nom:'FST Tanger', sigle:'FST', ville:'Tanger', type:'FST', specialite:'Informatique', duree:'3 ans', acces:'Étude de dossier', frais:'≈ 12 000 DH/an', pointsForts:'Recherche, projets, stages', filiere:{ id:2, nom:'Développement', couleur:'#2f4ed8' } },
  { id:3, nom:'ENCG Tanger', sigle:'ENCG', ville:'Tanger', type:'ENCG', specialite:'Gestion et Management', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Réseau alumni, ouverture', filiere:{ id:5, nom:'Gestion', couleur:'#c9960c' } },
  { id:4, nom:'BTS Informatique OFPPT', sigle:'OFPPT', ville:'Tétouan', type:'OFPPT', specialite:"Développement d'applications", duree:'2 ans', acces:'Concours / Dossier', frais:'Gratuit', pointsForts:'Formation pratique', filiere:{ id:2, nom:'Développement', couleur:'#2f4ed8' } },
  { id:5, nom:'ENSA Tétouan', sigle:'ENSA', ville:'Tétouan', type:'ENSA', specialite:'Génie informatique', duree:'5 ans', acces:'Concours', frais:'Public', pointsForts:"Diplôme d'ingénieur", filiere:{ id:7, nom:'Ingénierie', couleur:'#457b9d' } },
  { id:6, nom:'EST de Tétouan - Réseaux', sigle:'EST', ville:'Tétouan', type:'EST', specialite:'Réseaux et télécoms', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Travaux pratiques', filiere:{ id:3, nom:'Réseaux', couleur:'#22a58a' } },
  { id:7, nom:'FMPT Tanger', sigle:'FMPT', ville:'Tanger', type:'Faculté', specialite:'Médecine / Pharmacie', duree:'7 ans', acces:'Concours', frais:'Public', pointsForts:'Formation clinique', filiere:{ id:6, nom:'Santé', couleur:'#e63946' } },
  { id:8, nom:'EST Al Hoceima', sigle:'EST', ville:'Al Hoceima', type:'EST', specialite:'Informatique décisionnelle', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Innovation, régional', filiere:{ id:2, nom:'Développement', couleur:'#2f4ed8' } },
  { id:9, nom:'ENCG Al Hoceima', sigle:'ENCG', ville:'Al Hoceima', type:'ENCG', specialite:'Commerce International', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Ouverture internationale', filiere:{ id:5, nom:'Gestion', couleur:'#c9960c' } },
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
        let f = FALLBACK
        if (q) f = f.filter(e => e.nom.toLowerCase().includes(q.toLowerCase()) || e.specialite.toLowerCase().includes(q.toLowerCase()))
        if (ville) f = f.filter(e => e.ville === ville)
        if (type) f = f.filter(e => e.type === type)
        if (filiereId) f = f.filter(e => e.filiere?.id === parseInt(filiereId, 10))
        setItems(f)
      })
      .finally(() => setLoading(false))
  }, [q, ville, type, searchParams])

  function applyFilters(e) {
    e.preventDefault()
    setSearchParams({ ...(q && { q }), ...(ville && { ville }), ...(type && { type }) })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Formations & Établissements</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Toutes les formations disponibles au Maroc du Nord</p>
      </div>

      <div className="container" style={{ maxWidth: 1100, padding: '32px 16px 64px' }}>
        <div className="card" style={{ marginBottom: 24 }}>
          <form onSubmit={applyFilters} className="grid-4" style={{ gap: 12, alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted)', marginBottom: 6 }}>RECHERCHER</label>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Formation, établissement..." />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted)', marginBottom: 6 }}>VILLE</label>
              <select value={ville} onChange={e => setVille(e.target.value)}>
                <option value="">Toutes</option>
                {villes.map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted)', marginBottom: 6 }}>TYPE</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option value="">Tous</option>
                {types.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-blue btn-sm" style={{ flex: 1 }}>
                <FiSearch /> Filtrer
              </button>
              {(q || ville || type) && (
                <button type="button" onClick={() => { setQ(''); setVille(''); setType(''); setSearchParams({}) }}
                  className="btn btn-sm" style={{ border: '1.5px solid var(--gray-200)', background: 'white', color: 'var(--muted)' }}>
                  Effacer
                </button>
              )}
            </div>
          </form>
        </div>

        {!loading && (
          <div style={{ marginBottom: 18, color: 'var(--muted)', fontSize: 14 }}>
            <strong style={{ color: 'var(--navy)' }}>{items.length}</strong> établissement{items.length !== 1 ? 's' : ''} trouvé{items.length !== 1 ? 's' : ''}
          </div>
        )}

        {loading ? <div className="spinner" /> : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            <h3>Aucun établissement trouvé</h3>
            <p>Essayez de modifier vos filtres.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {items.map(e => {
              const tc = TYPE_COLORS[e.type] || TYPE_COLORS.default
              const fColor = e.filiere?.couleur || '#2f4ed8'
              return (
                <div key={e.id} className="card" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{
                    width: 60, height: 60, borderRadius: 14, flexShrink: 0,
                    background: `${fColor}14`, color: fColor,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, fontWeight: 800,
                  }}>
                    {e.sigle}
                  </div>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)' }}>{e.nom}</span>
                      <span className="badge" style={{ background: tc.bg, color: tc.text }}>{e.type}</span>
                    </div>
                    <div style={{ color: fColor, fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{e.specialite}</div>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiMapPin /> {e.ville}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiClock /> {e.duree}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiAward /> {e.acces}</span>
                      <span>Frais : {e.frais}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/comparer?a=${e.id}`} className="btn btn-blue btn-sm">
                      Comparer <FiArrowRight />
                    </Link>
                    {e.filiere && (
                      <Link to={`/metiers?code=${e.filiere.code}`} className="btn btn-sm" style={{ border: '1.5px solid var(--gray-200)', background: 'white', color: 'var(--text)' }}>
                        Métiers
                      </Link>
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
