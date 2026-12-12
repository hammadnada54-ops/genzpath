import { useLocation, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { FiArrowRight, FiRefreshCw } from 'react-icons/fi'

const FILIERES_FALLBACK = [
  { id:1, code:'cybersecurite', nom:'Cybersécurité', description:'Logique, intérêt pour la technologie et la sécurité.', couleur:'#1a3a6b', tags:'maths,informatique,logique,securite' },
  { id:2, code:'developpement', nom:'Développement informatique', description:'Créer des applications, sites et logiciels.', couleur:'#2f4ed8', tags:'informatique,maths,creativite,logique' },
  { id:3, code:'reseaux', nom:'Réseaux et télécommunications', description:'Installer et gérer les réseaux.', couleur:'#22a58a', tags:'informatique,physique,technique' },
  { id:5, code:'gestion', nom:'Commerce & Gestion', description:'Management, finance, commerce.', couleur:'#c9960c', tags:'economie,langues,gestion,contact' },
  { id:6, code:'sante', nom:'Santé', description:'Médecine, pharmacie, paramédical.', couleur:'#e63946', tags:'svt,physique,contact' },
  { id:7, code:'ingenierie', nom:'Ingénierie', description:'Concevoir et construire des systèmes techniques.', couleur:'#457b9d', tags:'maths,physique,technique' },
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
      label: ['Recommandé', 'Très adapté', 'Adapté', 'Adapté'][i],
    }))
}

const LABEL_COLORS = {
  'Recommandé': { bg: '#fef3c7', text: '#92400e', border: '#c9960c' },
  'Très adapté': { bg: '#d1fae5', text: '#065f46', border: '#10b981' },
  'Adapté': { bg: '#dbeafe', text: '#1e40af', border: '#3b82f6' },
}

export default function Resultats() {
  const { state } = useLocation()
  const [results, setResults] = useState([])

  useEffect(() => {
    if (state?.results) setResults(state.results)
    else if (state?.answers) setResults(clientScore(state.answers))
  }, [state])

  if (!results.length) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '100px 20px' }}>
        <h2>Aucun résultat</h2>
        <p style={{ color: 'var(--muted)' }}>Passe d'abord le test d'orientation.</p>
        <Link to="/test" className="btn btn-primary">Commencer le test</Link>
      </div>
    )
  }

  const top = results[0]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Tes résultats</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>
          D'après tes réponses, voici les filières qui te correspondent le mieux
        </p>
      </div>

      <div className="container" style={{ maxWidth: 820, padding: '36px 16px 64px' }}>
        <div style={{
          background: `linear-gradient(135deg, ${top.filiere.couleur || '#2f4ed8'}, ${top.filiere.couleur || '#2f4ed8'}dd)`,
          borderRadius: 20, padding: '28px 24px', marginBottom: 28, color: 'white',
        }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 10, opacity: 0.85 }}>
            RECOMMANDATION PRINCIPALE
          </div>
          <h2 style={{ color: 'white', marginBottom: 6 }}>{top.filiere.nom}</h2>
          <p style={{ opacity: 0.85, marginBottom: 20, fontSize: 15 }}>{top.filiere.description}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to={`/metiers?code=${top.filiere.code}`} className="btn btn-sm btn-outline">
              Voir les métiers
            </Link>
            <Link to={`/etablissements?filiereId=${top.filiere.id}`} className="btn btn-sm" style={{ background: 'white', color: top.filiere.couleur || '#2f4ed8' }}>
              Voir les formations <FiArrowRight />
            </Link>
          </div>
        </div>

        <h3 style={{ color: 'var(--navy)', marginBottom: 16 }}>Autres filières compatibles</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {results.slice(1).map((r) => {
            const lc = LABEL_COLORS[r.label] || LABEL_COLORS['Adapté']
            return (
              <div key={r.filiere.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--navy)' }}>{r.filiere.nom}</span>
                    <span className="badge" style={{ background: lc.bg, color: lc.text }}>{r.label}</span>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>{r.filiere.description}</p>
                </div>
                <Link to={`/metiers?code=${r.filiere.code}`} className="btn btn-sm btn-blue">
                  Détails <FiArrowRight />
                </Link>
              </div>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
          <Link to="/test" className="btn btn-sm" style={{ border: '1.5px solid var(--gray-200)', background: 'white', color: 'var(--text)' }}>
            <FiRefreshCw /> Refaire le test
          </Link>
          <Link to="/etablissements" className="btn btn-sm btn-blue">Explorer les formations</Link>
          <Link to="/comparer" className="btn btn-sm btn-primary">Comparer des écoles</Link>
        </div>
      </div>
    </div>
  )
}
