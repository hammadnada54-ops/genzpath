import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const PLAN_META = [
  { type: 'PLAN_A', title: 'Plan A — Voie Préférée', badge: 'Priorité 1 🌟', color: '#2f4ed8' },
  { type: 'PLAN_B', title: 'Plan B — Alternative Solide', badge: 'Priorité 2 🛡️', color: '#0ea5a0' },
  { type: 'PLAN_C', title: 'Plan C — Voie de Secours', badge: 'Sécurité 🎯', color: '#c9960c' },
]

export default function Plans() {
  const { isAuthenticated } = useAuth()
  const [plans, setPlans] = useState({})
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    axios.get('/api/plans').then(r => {
      const map = {}
      ;(r.data || []).forEach(p => { map[p.planType] = p })
      setPlans(map)
    }).finally(() => setLoading(false))
  }, [isAuthenticated])

  function updateField(type, field, val) {
    setPlans(prev => ({
      ...prev,
      [type]: { ...(prev[type] || { planType: type, applicationStatus: 'A_PREPARER' }), [field]: val }
    }))
  }

  async function savePlan(type) {
    const payload = plans[type] || { planType: type }
    const res = await axios.put(`/api/plans/${type}`, payload)
    setPlans(prev => ({ ...prev, [type]: res.data }))
    setMsg(`✅ ${type.replace('_', ' ')} enregistré !`)
    setTimeout(() => setMsg(''), 3000)
  }

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 140, textAlign: 'center', padding: '140px 24px' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🗺️</div>
        <h2>Plan A / Plan B / Plan C</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Connecte-toi pour construire et comparer tes 3 parcours d'orientation.</p>
        <Link to="/login" className="btn btn-primary">Se connecter →</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      <div style={{ background: 'var(--g-hero)', padding: '44px 24px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>🗺️ Plan A / Plan B / Plan C</h1>
        <p style={{ opacity: 0.85, maxWidth: 620, margin: '0 auto' }}>
          Ne mise pas tout sur une seule admission : prépare trois parcours stratégiques et compare-les
        </p>
      </div>

      <div className="container" style={{ padding: '36px 24px 80px' }}>
        {msg && <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: 14 }}>{msg}</div>}

        {loading ? <div className="spinner" /> : (
          <div className="grid-3" style={{ alignItems: 'start' }}>
            {PLAN_META.map(meta => {
              const p = plans[meta.type] || {}
              return (
                <div key={meta.type} className="card" style={{ borderTop: `5px solid ${meta.color}` }}>
                  <span className="badge" style={{ background: `${meta.color}18`, color: meta.color, marginBottom: 8 }}>{meta.badge}</span>
                  <h3 style={{ color: 'var(--navy)', marginBottom: 16 }}>{meta.title}</h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <input placeholder="Établissement cible" value={p.targetInstitution || ''} onChange={e => updateField(meta.type, 'targetInstitution', e.target.value)} />
                    <input placeholder="Filière / Programme cible" value={p.targetProgram || ''} onChange={e => updateField(meta.type, 'targetProgram', e.target.value)} />
                    <input placeholder="Niveau (Bac, Bac+2...)" value={p.academicLevel || ''} onChange={e => updateField(meta.type, 'academicLevel', e.target.value)} />
                    <input placeholder="Conditions d'admission" value={p.admissionRequirements || ''} onChange={e => updateField(meta.type, 'admissionRequirements', e.target.value)} />
                    <input placeholder="Dates limites importantes" value={p.deadlines || ''} onChange={e => updateField(meta.type, 'deadlines', e.target.value)} />
                    <input placeholder="Documents requis" value={p.requiredDocuments || ''} onChange={e => updateField(meta.type, 'requiredDocuments', e.target.value)} />
                    <input placeholder="Coût estimé (ex: Public / 10 000 DH)" value={p.estimatedCost || ''} onChange={e => updateField(meta.type, 'estimatedCost', e.target.value)} />
                    <input placeholder="Tâches de préparation" value={p.preparationTasks || ''} onChange={e => updateField(meta.type, 'preparationTasks', e.target.value)} />
                    <select value={p.applicationStatus || 'A_PREPARER'} onChange={e => updateField(meta.type, 'applicationStatus', e.target.value)}>
                      <option value="A_PREPARER">À préparer</option>
                      <option value="DOSSIER_EN_PREPARATION">Dossier en préparation</option>
                      <option value="INSCRIT">Inscrit</option>
                      <option value="EN_ATTENTE">En attente</option>
                      <option value="ACCEPTE">Accepté</option>
                      <option value="REFUSE">Refusé</option>
                    </select>
                    <textarea rows={2} placeholder="Notes personnelles" value={p.notes || ''} onChange={e => updateField(meta.type, 'notes', e.target.value)} />
                    <button onClick={() => savePlan(meta.type)} className="btn btn-sm btn-primary" style={{ justifyContent: 'center', marginTop: 6 }}>
                      Enregistrer {meta.type.replace('_', ' ')}
                    </button>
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
