import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axios from 'axios'
import { FiArrowRight, FiExternalLink } from 'react-icons/fi'

const API = '/api'

const ROWS = [
  { key: 'ville', label: 'Ville' },
  { key: 'sector', label: 'Statut (Public/Privé)' },
  { key: 'specialite', label: 'Formation / Spécialité' },
  { key: 'academicLevel', label: 'Niveau académique' },
  { key: 'admissionRequirements', label: 'Conditions d\'admission' },
  { key: 'minAverage', label: 'Moyenne minimale' },
  { key: 'duree', label: 'Durée des études' },
  { key: 'applicationDeadline', label: 'Date limite' },
  { key: 'acces', label: 'Processus d\'admission' },
  { key: 'frais', label: 'Frais de scolarité' },
  { key: 'pointsForts', label: 'Débouchés & Points forts' },
]

export default function Comparer() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [all, setAll] = useState([])
  const [selectedIds, setSelectedIds] = useState(['', '', ''])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/etablissements`)
      .then(r => {
        const list = r.data || []
        setAll(list)
        const idsParam = searchParams.get('ids')
        if (idsParam) {
          const parts = idsParam.split(',').slice(0, 3)
          setSelectedIds([parts[0] || '', parts[1] || '', parts[2] || ''])
        } else {
          const a = searchParams.get('a') || (list[0] ? String(list[0].id) : '')
          const b = searchParams.get('b') || (list[1] ? String(list[1].id) : '')
          setSelectedIds([a, b, ''])
        }
      })
      .finally(() => setLoading(false))
  }, [])

  function updateSlot(index, val) {
    const next = [...selectedIds]
    next[index] = val
    setSelectedIds(next)
    const active = next.filter(Boolean)
    if (active.length) setSearchParams({ ids: active.join(',') })
  }

  const comparedItems = selectedIds
    .filter(Boolean)
    .map(id => all.find(e => String(e.id) === String(id)))
    .filter(Boolean)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Comparer les établissements</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>Compare jusqu'à 3 écoles ou formations côte à côte</p>
      </div>

      <div className="container" style={{ maxWidth: 1180, padding: '32px 16px 64px' }}>
        {loading ? <div className="spinner" /> : (
          <>
            <div className="card grid-3" style={{ marginBottom: 24, gap: 14 }}>
              {['ÉTABLISSEMENT 1', 'ÉTABLISSEMENT 2', 'ÉTABLISSEMENT 3 (OPTIONNEL)'].map((label, idx) => (
                <div key={label}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--blue)', marginBottom: 6 }}>{label}</label>
                  <select value={selectedIds[idx]} onChange={e => updateSlot(idx, e.target.value)}>
                    <option value="">-- Choisir --</option>
                    {all.map(o => <option key={o.id} value={o.id}>{o.nom} ({o.ville})</option>)}
                  </select>
                </div>
              ))}
            </div>

            {comparedItems.length > 0 && (
              <div className={comparedItems.length === 3 ? 'grid-3' : 'grid-2'}>
                {comparedItems.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="card" style={{ borderTop: `4px solid ${idx === 0 ? 'var(--blue)' : idx === 1 ? 'var(--teal)' : 'var(--gold)'}` }}>
                    <div style={{ marginBottom: 16 }}>
                      <span className="badge badge-blue" style={{ marginBottom: 6 }}>{item.sigle}</span>
                      <h2 style={{ fontSize: '1.2rem', color: 'var(--navy)', margin: 0 }}>{item.nom}</h2>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{item.filiere?.nom || item.specialite}</span>
                    </div>

                    {ROWS.map(r => (
                      <div key={r.key} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--gray-100)', gap: 10 }}>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>{r.label}</span>
                        <strong style={{ fontSize: 12, color: 'var(--navy)', textAlign: 'right' }}>
                          {item[r.key] || 'Information non encore vérifiée'}
                        </strong>
                      </div>
                    ))}

                    <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      {(item.sourceUrl || item.websiteUrl) && (
                        <a href={item.sourceUrl || item.websiteUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Source officielle <FiExternalLink />
                        </a>
                      )}
                      {item.filiere && (
                        <Link to={`/metiers?code=${item.filiere.code}`} className="btn btn-sm btn-blue">
                          Débouchés <FiArrowRight />
                        </Link>
                      )}
                    </div>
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
