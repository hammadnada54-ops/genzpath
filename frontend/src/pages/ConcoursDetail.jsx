import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'

export default function ConcoursDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`/api/concours/${id}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={{ paddingTop: 140 }}><div className="spinner" /></div>
  if (!data?.competition) {
    return (
      <div style={{ paddingTop: 140, textAlign: 'center', padding: '140px 24px' }}>
        <h2>Concours introuvable</h2>
        <Link to="/concours" className="btn btn-blue" style={{ marginTop: 16 }}>← Retour aux concours</Link>
      </div>
    )
  }

  const c = data.competition
  const links = data.sourceLinks || []
  const history = data.history || []

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      <div style={{ background: 'var(--g-hero)', padding: '44px 24px', color: 'white' }}>
        <div className="container">
          <Link to="/concours" style={{ color: 'var(--gold-lt)', textDecoration: 'none', fontSize: 13 }}>← Retour à GENZ Concours</Link>
          <h1 style={{ color: 'white', marginTop: 12, marginBottom: 8, fontSize: 'clamp(1.5rem, 3.5vw, 2.4rem)' }}>{c.title}</h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <span className="badge badge-gold">{c.verificationStatus}</span>
            <span className="badge badge-blue">{c.academicLevel}</span>
            <span className="badge badge-green">{c.city}</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '36px 24px 80px' }}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h2 style={{ color: 'var(--navy)', marginBottom: 16 }}>📋 Informations du concours</h2>
            {[
              ['Établissement', c.institutionName],
              ['Type', c.institutionType],
              ['Niveau requis', c.academicLevel],
              ['Filière requise', c.requiredTrack],
              ['Spécialité', c.requiredSpecialty],
              ['Conditions d\'accès', c.eligibilityConditions || 'À vérifier'],
              ['Date de publication', c.publicationDate || 'Non précisé'],
              ['Ouverture des inscriptions', c.registrationOpenDate || 'Non précisé'],
              ['Date limite d\'inscription', c.registrationDeadline || 'À vérifier'],
              ['Date d\'examen', c.examDate || 'Non précisé'],
              ['Format d\'examen', c.examFormat],
              ['Matières d\'examen', c.examSubjects || 'Non précisé'],
              ['Pièces à fournir', c.requiredDocuments || 'À vérifier'],
              ['Frais d\'inscription', c.registrationFees],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-100)', gap: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>{k}</span>
                <strong style={{ fontSize: 13, color: 'var(--navy)', textAlign: 'right' }}>{v}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Source Verification Card */}
            <div className="card" style={{ borderTop: '4px solid var(--teal)' }}>
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🔍 Traçabilité & Vérification des sources</h3>
              <p style={{ fontSize: 13, marginBottom: 8 }}>
                <strong>Source de découverte :</strong> {c.discoverySourceName || 'Non précisé'}
                {c.discoverySourceUrl && (
                  <> — <a href={c.discoverySourceUrl} target="_blank" rel="noreferrer">Voir l'annonce</a></>
                )}
              </p>
              <p style={{ fontSize: 13, marginBottom: 8 }}>
                <strong>Source officielle :</strong>{' '}
                {c.officialUrl ? <a href={c.officialUrl} target="_blank" rel="noreferrer">{c.officialUrl}</a> : 'Non précisé (En attente de confirmation officielle)'}
              </p>
              <p style={{ fontSize: 13, marginBottom: 8 }}>
                <strong>Dernière vérification :</strong> {c.lastVerificationDate ? new Date(c.lastVerificationDate).toLocaleString('fr-FR') : 'Non encore vérifié'}
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
                {c.registrationUrl && <a href={c.registrationUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">Lien d'inscription officielle →</a>}
                {c.documentUrl && <a href={c.documentUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-blue">📄 Document PDF</a>}
              </div>
            </div>

            {links.length > 0 && (
              <div className="card">
                <h3 style={{ color: 'var(--navy)', marginBottom: 10 }}>🔗 Sources associées ({links.length})</h3>
                {links.map(l => (
                  <div key={l.id} style={{ fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <strong>{l.sourceName}</strong> — <a href={l.announcementUrl} target="_blank" rel="noreferrer">Lien</a>
                  </div>
                ))}
              </div>
            )}

            {history.length > 0 && (
              <div className="card">
                <h3 style={{ color: 'var(--navy)', marginBottom: 10 }}>🕒 Historique de vérification</h3>
                {history.map(h => (
                  <div key={h.id} style={{ fontSize: 12, padding: '6px 0', borderBottom: '1px solid var(--gray-100)', color: 'var(--muted)' }}>
                    <strong>{h.action}</strong> — {h.details} ({h.actor})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
