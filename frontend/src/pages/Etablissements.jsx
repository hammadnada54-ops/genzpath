import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { FiMapPin, FiClock, FiAward, FiSearch, FiArrowRight, FiPlus, FiCheck, FiExternalLink } from 'react-icons/fi'

const API = '/api'

const FALLBACK = [
  { id:1, nom:'EST de Tétouan', sigle:'EST', ville:'Tétouan', type:'EST', sector:'PUBLIC', specialite:'Cybersécurité', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Proximité, encadrement', verificationStatus:'VERIFIED', filiere:{ id:1, nom:'Cybersécurité', couleur:'#1a3a6b' } },
  { id:2, nom:'FST Tanger', sigle:'FST', ville:'Tanger', type:'FST', sector:'PUBLIC', specialite:'Informatique', duree:'3 ans', acces:'Étude de dossier', frais:'≈ 12 000 DH/an', pointsForts:'Recherche, projets, stages', verificationStatus:'VERIFIED', filiere:{ id:2, nom:'Développement', couleur:'#2f4ed8' } },
  { id:3, nom:'ENCG Tanger', sigle:'ENCG', ville:'Tanger', type:'ENCG', sector:'PUBLIC', specialite:'Gestion et Management', duree:'3 ans', acces:'Concours', frais:'Public', pointsForts:'Réseau alumni, ouverture', verificationStatus:'VERIFIED', filiere:{ id:5, nom:'Gestion', couleur:'#c9960c' } },
  { id:4, nom:'BTS Informatique OFPPT', sigle:'OFPPT', ville:'Tétouan', type:'OFPPT', sector:'PUBLIC', specialite:"Développement d'applications", duree:'2 ans', acces:'Concours / Dossier', frais:'Gratuit', pointsForts:'Formation pratique', verificationStatus:'VERIFIED', filiere:{ id:2, nom:'Développement', couleur:'#2f4ed8' } },
  { id:5, nom:'ENSA Tétouan', sigle:'ENSA', ville:'Tétouan', type:'ENSA', sector:'PUBLIC', specialite:'Génie informatique', duree:'5 ans', acces:'Concours', frais:'Public', pointsForts:"Diplôme d'ingénieur", verificationStatus:'VERIFIED', filiere:{ id:7, nom:'Ingénierie', couleur:'#457b9d' } },
  { id:6, nom:'EST de Tétouan - Réseaux', sigle:'EST', ville:'Tétouan', type:'EST', sector:'PUBLIC', specialite:'Réseaux et télécoms', duree:'2 ans', acces:'Concours', frais:'≈ 10 000 DH/an', pointsForts:'Travaux pratiques', verificationStatus:'VERIFIED', filiere:{ id:3, nom:'Réseaux', couleur:'#22a58a' } },
  { id:7, nom:'FMPT Tanger', sigle:'FMPT', ville:'Tanger', type:'Faculté', sector:'PUBLIC', specialite:'Médecine / Pharmacie', duree:'7 ans', acces:'Concours', frais:'Public', pointsForts:'Formation clinique', verificationStatus:'VERIFIED', filiere:{ id:6, nom:'Santé', couleur:'#e63946' } },
]

export default function Etablissements() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [ville, setVille] = useState(searchParams.get('ville') || '')
  const [type, setType] = useState(searchParams.get('type') || '')
  const [sector, setSector] = useState(searchParams.get('sector') || '')
  const [level, setLevel] = useState(searchParams.get('level') || '')
  const [villes, setVilles] = useState([])
  const [types, setTypes] = useState([])
  const [compareIds, setCompareIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('genzpath_compare_ids') || '[]') } catch { return [] }
  })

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
    if (sector) params.sector = sector
    if (level) params.level = level
    const filiereId = searchParams.get('filiereId')
    if (filiereId) params.filiereId = filiereId

    axios.get(`${API}/etablissements`, { params })
      .then(r => setItems(r.data))
      .catch(() => setItems(FALLBACK))
      .finally(() => setLoading(false))
  }, [q, ville, type, sector, level, searchParams])

  function toggleCompare(id) {
    setCompareIds(prev => {
      let next
      if (prev.includes(id)) next = prev.filter(x => x !== id)
      else if (prev.length >= 3) next = [...prev.slice(1), id]
      else next = [...prev, id]
      localStorage.setItem('genzpath_compare_ids', JSON.stringify(next))
      return next
    })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Formations & Établissements</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Établissements publics et privés vérifiés au Maroc</p>
      </div>

      <div className="container" style={{ maxWidth: 1120, padding: '32px 16px 64px' }}>
        {compareIds.length > 0 && (
          <div className="card" style={{ marginBottom: 20, borderColor: 'var(--gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--navy)' }}>
              {compareIds.length} / 3 établissements sélectionnés pour comparaison
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to={`/comparer?ids=${compareIds.join(',')}`} className="btn btn-sm btn-primary">
                Comparer maintenant <FiArrowRight />
              </Link>
              <button onClick={() => { setCompareIds([]); localStorage.removeItem('genzpath_compare_ids') }} className="btn btn-sm" style={{ background: 'var(--gray-100)' }}>
                Vider
              </button>
            </div>
          </div>
        )}

        <div className="card" style={{ marginBottom: 24 }}>
          <div className="grid-4" style={{ gap: 12 }}>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Formation, établissement..." />
            <select value={sector} onChange={e => setSector(e.target.value)}>
              <option value="">Public & Privé</option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Privé</option>
            </select>
            <select value={ville} onChange={e => setVille(e.target.value)}>
              <option value="">Toutes villes</option>
              {villes.map(v => <option key={v}>{v}</option>)}
            </select>
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="">Toutes catégories</option>
              {types.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
            <select value={level} onChange={e => setLevel(e.target.value)} style={{ maxWidth: 220 }}>
              <option value="">Tous niveaux</option>
              <option value="Bac">Bac</option>
              <option value="Bac+2">Bac+2</option>
              <option value="Bac+3">Bac+3</option>
              <option value="Bac+5">Bac+5</option>
            </select>
            {(q || ville || type || sector || level) && (
              <button type="button" onClick={() => { setQ(''); setVille(''); setType(''); setSector(''); setLevel(''); setSearchParams({}) }}
                className="btn btn-sm" style={{ border: '1.5px solid var(--gray-200)', background: 'white', color: 'var(--muted)' }}>
                <FiSearch /> Réinitialiser
              </button>
            )}
          </div>
        </div>

        {loading ? <div className="spinner" /> : items.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
            <h3>Aucun établissement trouvé</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {items.map(e => {
              const fColor = e.filiere?.couleur || '#2f4ed8'
              const inCompare = compareIds.includes(e.id)
              const isVerified = e.verificationStatus === 'VERIFIED'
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

                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)' }}>{e.nom}</span>
                      <span className="badge badge-blue">{e.sector === 'PRIVATE' ? 'Privé' : 'Public'}</span>
                      <span className="badge badge-gold">{e.type}</span>
                      <span className={`badge ${isVerified ? 'badge-green' : 'badge-gold'}`}>
                        {isVerified ? 'Vérifié' : 'Information non encore vérifiée'}
                      </span>
                    </div>
                    <div style={{ color: fColor, fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{e.specialite}</div>
                    <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiMapPin /> {e.ville}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiClock /> {e.duree}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><FiAward /> {e.acces}</span>
                      <span>Frais : {e.frais || 'Consulter le site officiel'}</span>
                      {(e.sourceUrl || e.websiteUrl) && (
                        <a href={e.sourceUrl || e.websiteUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--blue)' }}>
                          Source officielle <FiExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button onClick={() => toggleCompare(e.id)} className={`btn btn-sm ${inCompare ? 'btn-primary' : 'btn-blue'}`}>
                      {inCompare ? <><FiCheck /> Ajouté</> : <><FiPlus /> Comparer</>}
                    </button>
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
