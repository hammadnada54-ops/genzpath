import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FiCheck, FiArrowLeft, FiArrowRight } from 'react-icons/fi'

const API = '/api'

const questions = [
  {
    name: 'matieres',
    title: 'Quelles matières préfères-tu ?',
    subtitle: 'Tu peux choisir plusieurs réponses',
    options: [
      { value: 'maths', label: 'Mathématiques' },
      { value: 'informatique', label: 'Informatique' },
      { value: 'physique', label: 'Physique - Chimie' },
      { value: 'svt', label: 'Sciences de la vie' },
      { value: 'francais', label: 'Français / Langues' },
      { value: 'economie', label: 'Économie / Gestion' },
      { value: 'langues', label: 'Langues étrangères' },
      { value: 'histoire', label: 'Histoire - Géographie' },
    ],
  },
  {
    name: 'interets',
    title: 'Qu\'est-ce qui t\'attire le plus ?',
    subtitle: 'Sélectionne tout ce qui te correspond',
    options: [
      { value: 'logique', label: 'Résoudre des problèmes logiques' },
      { value: 'technique', label: 'Comprendre comment marchent les machines' },
      { value: 'creativite', label: 'Créer des choses nouvelles' },
      { value: 'contact', label: 'Aider et être en contact avec les gens' },
      { value: 'gestion', label: 'Organiser et diriger des projets' },
      { value: 'securite', label: 'Protéger et sécuriser des systèmes' },
    ],
  },
  {
    name: 'domaine',
    title: 'Quel domaine t\'intéresse ?',
    subtitle: 'Choisis ton domaine de prédilection',
    options: [
      { value: 'informatique', label: 'Le numérique & la tech' },
      { value: 'sante', label: 'La santé & médecine' },
      { value: 'economie', label: 'Le commerce & finance' },
      { value: 'technique', label: 'L\'industrie & ingénierie' },
    ],
  },
]

export default function Quiz() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({ matieres: [], interets: [], domaine: [] })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const q = questions[step]
  const progress = ((step) / questions.length) * 100

  function toggle(name, value) {
    setAnswers(prev => {
      const arr = prev[name]
      return {
        ...prev,
        [name]: arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]
      }
    })
  }

  async function submit() {
    setLoading(true)
    try {
      const res = await axios.post(`${API}/quiz/submit`, answers)
      navigate('/resultats', { state: { results: res.data.results } })
    } catch {
      navigate('/resultats', { state: { answers } })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '36px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Test d'orientation</h1>
        <p style={{ opacity: 0.85, fontSize: 15 }}>
          Réponds honnêtement pour obtenir les meilleures recommandations
        </p>
      </div>

      <div className="container" style={{ maxWidth: 720, padding: '32px 16px 64px' }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>
              Question {step + 1} sur {questions.length}
            </span>
            <span style={{ color: 'var(--blue)', fontSize: 13, fontWeight: 600 }}>
              {Math.round(progress)}% complété
            </span>
          </div>
          <div style={{ height: 8, background: 'var(--gray-200)', borderRadius: 50, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--blue), var(--teal))',
              borderRadius: 50, transition: 'width 0.4s ease',
            }} />
          </div>
        </div>

        <div className="card" style={{ padding: '28px 22px' }}>
          <div style={{ marginBottom: 24, textAlign: 'center' }}>
            <h2 style={{ color: 'var(--navy)', marginBottom: 6 }}>{q.title}</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{q.subtitle}</p>
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            {q.options.map(opt => {
              const selected = answers[q.name].includes(opt.value)
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggle(q.name, opt.value)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                    padding: '13px 16px',
                    border: selected ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
                    borderRadius: 12,
                    background: selected ? 'rgba(47,78,216,0.08)' : 'white',
                    cursor: 'pointer', textAlign: 'left',
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{
                    fontSize: 14, fontWeight: selected ? 600 : 400,
                    color: selected ? 'var(--blue)' : 'var(--text)',
                  }}>{opt.label}</span>
                  {selected && <FiCheck color="var(--blue)" size={18} />}
                </button>
              )
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28, gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn btn-sm"
              style={{
                border: '1.5px solid var(--gray-200)', background: 'white',
                color: 'var(--text)', opacity: step === 0 ? 0.4 : 1,
                cursor: step === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <FiArrowLeft /> Précédent
            </button>

            {step < questions.length - 1 ? (
              <button type="button" onClick={() => setStep(s => s + 1)} className="btn btn-blue">
                Suivant <FiArrowRight />
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={loading} className="btn btn-primary">
                {loading ? 'Analyse...' : 'Voir mes résultats'} <FiArrowRight />
              </button>
            )}
          </div>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginTop: 20 }}>
          Ce test est indicatif. Tu peux explorer d'autres filières selon tes envies.
        </p>
      </div>
    </div>
  )
}
