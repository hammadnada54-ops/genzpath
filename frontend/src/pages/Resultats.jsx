import { useLocation, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

const FILIERES_FALLBACK = [
  { id:1, code:'cybersecurite', nom:'Cybersécurité', description:'Logique, intérêt pour la technologie et la sécurité.', icone:'🛡️', couleur:'#1a3a6b', tags:'maths,informatique,logique,securite' },
  { id:2, code:'developpement', nom:'Développement informatique', description:'Créer des applications, sites et logiciels.', icone:'💻', couleur:'#2f4ed8', tags:'informatique,maths,creativite,logique' },
  { id:3, code:'reseaux', nom:'Réseaux et télécommunications', description:'Installer et gérer les réseaux.', icone:'🌐', couleur:'#22a58a', tags:'informatique,physique,technique' },
  { id:5, code:'gestion', nom:'Commerce & Gestion', description:'Management, finance, commerce.', icone:'📊', couleur:'#c9960c', tags:'economie,langues,gestion,contact' },
  { id:6, code:'sante', nom:'Santé', description:'Médecine, pharmacie, paramédical.', icone:'❤️', couleur:'#e63946', tags:'svt,physique,contact' },
  { id:7, code:'ingenierie', nom:'Ingénierie', description:'Concevoir et construire des systèmes techniques.', icone:'⚙️', couleur:'#457b9d', tags:'maths,physique,technique' },
]

function clientScore(answers) {
  const tags = [
    ...(answers.matieres || []),
    ...(answers.interets || []),
    ...(answers.domaine || []),
  ]
  return FILIERES_FALLBACK
    .map(f => ({ ...f, score: tags.filter(t => f.tags.split(',').includes(t)).length }))
    .filter(f => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((f, i) => ({
      filiere: f,
      score: f.score,
      label: ['Recommandé ⭐', 'Très adapté', 'Adapté', 'Adapté'][i],
    }))
}

const LABEL_COLORS = {
  'Recommandé ⭐': { bg: '#fef3c7', text: '#92400e', border: '#c9960c' },
  'Très adapté': { bg: '#d1fae5', text: '#065f46', border: '#10b981' },
  'Adapté': { bg: '#dbeafe', text: '#1e40af', border: '#3b82f6' },
}

export default function Resultats() {
  const { state } = useLocation()
  const [results, setResults] = useState([])

  useEffect(() => {
    if (state?.results) {
      setResults(state.results)
    } else if (state?.answers) {
      setResults(clientScore(state.answers))
    }
  }, [state])

  if (!results.length) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, paddingTop: 80 }}>
        <div style={{ fontSize: 64 }}>🤔</div>
        <h2>Aucun résultat</h2>
        <p style={{ color: 'var(--muted)' }}>Passe d'abord le test d'orientation.</p>
        <Link to="/test" className="btn btn-primary">Commencer le test</Link>
      </div>
    )
  }

  const top = results[0]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>

      {/* Header */}
      <div style={{
        background: 'var(--g-hero)', padding: '48px 24px',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='20,2 38,20 20,38 2,20' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E")` }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🎯</div>
          <h1 style={{ color: 'white', marginBottom: 8 }}>Tes résultats</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            D'après tes réponses, voici les filières qui te correspondent le mieux
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>

        {/* Top recommendation highlight */}
        <div style={{
          background: `linear-gradient(135deg, ${top.filiere.couleur || '#2f4ed8'}, ${top.filiere.couleur || '#2f4ed8'}cc)`,
          borderRadius: 24, padding: '32px 36px', marginBottom: 32,
          position: 'relative', overflow: 'hidden', color: 'white',
        }}>
          <div style={{
            position: 'absolute', top: -20, right: -20, fontSize: 120, opacity: 0.1,
          }}>{top.filiere.icone}</div>
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 12, opacity: 0.8 }}>
              ⭐ RECOMMANDATION PRINCIPALE
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 48 }}>{top.filiere.icone}</span>
              <div>
                <h2 style={{ color: 'white', margin: 0 }}>{top.filiere.nom}</h2>
                <p style={{ opacity: 0.8, margin: '4px 0 0', fontSize: 15 }}>{top.filiere.description}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to={`/metiers?code=${top.filiere.code}`} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', borderRadius: 50,
                background: 'rgba(255,255,255,0.2)', color: 'white',
                textDecoration: 'none', fontSize: 14, fontWeight: 500,
                border: '1px solid rgba(255,255,255,0.3)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.2s',
              }}>💼 Voir les métiers</Link>
              <Link to={`/etablissements?filiereId=${top.filiere.id}`} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', borderRadius: 50,
                background: 'white', color: top.filiere.couleur || '#2f4ed8',
                textDecoration: 'none', fontSize: 14, fontWeight: 600,
                transition: 'all 0.2s',
              }}>🏛️ Voir les formations →</Link>
            </div>
          </div>
        </div>

        {/* Other results */}
        <h3 style={{ color: 'var(--navy)', marginBottom: 20 }}>Autres filières compatibles</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {results.slice(1).map((r, i) => {
            const lc = LABEL_COLORS[r.label] || LABEL_COLORS['Adapté']
            return (
              <div key={r.filiere.id} style={{
                background: 'white',
                borderRadius: 16, padding: '20px 24px',
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--gray-200)',
                display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
                transition: 'all 0.2s',
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: `${r.filiere.couleur || '#2f4ed8'}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, flexShrink: 0,
                }}>{r.filiere.icone}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)' }}>{r.filiere.nom}</span>
                    <span style={{
                      padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
                      background: lc.bg, color: lc.text,
                      border: `1px solid ${lc.border}44`,
                    }}>{r.label}</span>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>{r.filiere.description}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link to={`/metiers?code=${r.filiere.code}`} className="btn btn-sm btn-blue">
                    Détails →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>

        {/* Tip */}
        <div style={{
          marginTop: 32, padding: '20px 24px',
          background: 'linear-gradient(135deg, #fef3c7, #fef9e7)',
          border: '1px solid #f0c84233', borderRadius: 16,
          display: 'flex', gap: 12, alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 24 }}>💡</span>
          <div>
            <div style={{ fontWeight: 600, color: '#92400e', marginBottom: 4 }}>Conseil</div>
            <p style={{ color: '#78350f', fontSize: 14, margin: 0, lineHeight: 1.6 }}>
              Ces résultats sont une suggestion basée sur tes intérêts. 
              Prends le temps d'explorer toutes les options et de discuter avec 
              des professionnels de chaque domaine avant de décider.
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}>
          <Link to="/test" style={{
            padding: '12px 24px', borderRadius: 50, fontSize: 14, fontWeight: 500,
            border: '1.5px solid var(--gray-200)', background: 'white',
            color: 'var(--text)', textDecoration: 'none',
          }}>
            🔄 Refaire le test
          </Link>
          <Link to="/etablissements" className="btn btn-blue">
            🏛️ Explorer les formations →
          </Link>
          <Link to="/comparer" className="btn btn-primary">
            ⚖️ Comparer des écoles →
          </Link>
        </div>
      </div>
    </div>
  )
}
