import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Passeport() {
  const { isAuthenticated } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    axios.get('/api/passport')
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 140, textAlign: 'center', padding: '140px 24px' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🛂</div>
        <h2>Mon Passeport d'Orientation</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Connecte-toi pour accéder à ton passeport numérique et imprimable.</p>
        <Link to="/login" className="btn btn-primary">Se connecter →</Link>
      </div>
    )
  }

  if (loading) return <div style={{ paddingTop: 140 }}><div className="spinner" /></div>

  const p = data?.profile || {}

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      <div style={{ background: 'var(--g-hero)', padding: '44px 24px', color: 'white' }} className="no-print">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ color: 'white', marginBottom: 6 }}>🛂 Mon Passeport d'Orientation</h1>
            <p style={{ opacity: 0.8 }}>Synthèse complète de ton parcours académique GENZ Path (prêt pour les caravanes)</p>
          </div>
          <button onClick={() => window.print()} className="btn btn-primary btn-sm">🖨️ Imprimer mon Passeport</button>
        </div>
      </div>

      <div className="container" style={{ padding: '36px 24px 80px' }}>
        <div className="card" style={{ borderTop: '6px solid var(--gold)', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
            <div>
              <h2 style={{ color: 'var(--navy)' }}>{p.fullName || data?.user?.nom}</h2>
              <div style={{ color: 'var(--muted)', fontSize: 14 }}>{data?.user?.email} · {p.city || '—'}, {p.region || 'Maroc du Nord'}</div>
            </div>
            <span className="badge badge-blue" style={{ alignSelf: 'center', fontSize: 14, padding: '8px 16px' }}>
              {p.academicLevel || 'Niveau non précisé'} · {p.currentTrack || '—'}
            </span>
          </div>
          <div className="grid-2" style={{ fontSize: 14 }}>
            <div><strong>Objectifs :</strong> {p.objectives || 'Non précisé'}</div>
            <div><strong>Résultats / Notes :</strong> {p.gradesSummary || 'Non précisé'}</div>
            <div><strong>Jalons :</strong> {p.milestones || 'Non précisé'}</div>
            <div><strong>Intérêts :</strong> {p.interests || 'Non précisé'}</div>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🧭 Filières recommandées & Tests</h3>
            {data?.recommendedTracks?.length ? data.recommendedTracks.map(t => (
              <div key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
                {t.icone} <strong>{t.nom}</strong>
              </div>
            )) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>Aucun test effectué.</p>}
          </div>

          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🗺️ Mes Plans A / B / C</h3>
            {data?.plans?.length ? data.plans.map(pl => (
              <div key={pl.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13 }}>
                <strong style={{ color: 'var(--blue)' }}>{pl.planType} :</strong> {pl.targetInstitution} — {pl.targetProgram} ({pl.applicationStatus})
              </div>
            )) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>Aucun plan défini. <Link to="/plans">Créer mes plans</Link></p>}
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>📝 Candidatures ({data?.applications?.length || 0})</h3>
            {data?.applications?.map(a => (
              <div key={a.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13 }}>
                <strong>{a.targetName}</strong> · {a.status} · {a.deadline || 'Sans date'}
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🚐 Participations Caravane ({data?.caravaneHistory?.length || 0})</h3>
            {data?.caravaneHistory?.length ? data.caravaneHistory.map(c => (
              <div key={c.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13 }}>
                <strong>{c.city}</strong> — {c.orientationRecommendations || 'En attente de suivi'}
              </div>
            )) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>Aucune participation enregistrée.</p>}
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          nav, footer, .no-print { display: none !important; }
          body { background: white !important; }
        }
      `}</style>
    </div>
  )
}
