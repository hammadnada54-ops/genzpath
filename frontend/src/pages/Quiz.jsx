import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const API = '/api'

const questions = [
  {
    name: 'matieres',
    title: 'Quelles matières préfères-tu ?',
    emoji: '📚',
    subtitle: 'Tu peux choisir plusieurs réponses',
    options: [
      { value: 'maths', label: 'Mathématiques', emoji: '📐' },
      { value: 'informatique', label: 'Informatique', emoji: '💻' },
      { value: 'physique', label: 'Physique - Chimie', emoji: '⚗️' },
      { value: 'svt', label: 'Sciences de la vie', emoji: '🧬' },
      { value: 'francais', label: 'Français / Langues', emoji: '📖' },
      { value: 'economie', label: 'Économie / Gestion', emoji: '💹' },
      { value: 'langues', label: 'Langues étrangères', emoji: '🌍' },
      { value: 'histoire', label: 'Histoire - Géographie', emoji: '🗺️' },
    ],
  },
  {
    name: 'interets',
    title: 'Qu\'est-ce qui t\'attire le plus ?',
    emoji: '🎯',
    subtitle: 'Sélectionne tout ce qui te correspond',
    options: [
      { value: 'logique', label: 'Résoudre des problèmes logiques', emoji: '🧩' },
      { value: 'technique', label: 'Comprendre comment marchent les machines', emoji: '⚙️' },
      { value: 'creativite', label: 'Créer des choses nouvelles', emoji: '🎨' },
      { value: 'contact', label: 'Aider et être en contact avec les gens', emoji: '🤝' },
      { value: 'gestion', label: 'Organiser et diriger des projets', emoji: '📋' },
      { value: 'securite', label: 'Protéger et sécuriser des systèmes', emoji: '🛡️' },
    ],
  },
  {
    name: 'domaine',
    title: 'Quel domaine t\'intéresse ?',
    emoji: '🌐',
    subtitle: 'Choisis ton domaine de prédilection',
    options: [
      { value: 'informatique', label: 'Le numérique & la tech', emoji: '🖥️' },
      { value: 'sante', label: 'La santé & médecine', emoji: '🏥' },
      { value: 'economie', label: 'Le commerce & finance', emoji: '💼' },
      { value: 'technique', label: 'L\'industrie & ingénierie', emoji: '🏗️' },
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
      // Fallback: navigate with answers for client-side processing
      navigate('/resultats', { state: { answers } })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>

      {/* Header gradient */}
      <div style={{
        background: 'var(--g-hero)', padding: '40px 24px',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        {/* Zellige accent */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.05,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='white' stroke-width='0.6'%3E%3Cpolygon points='20,2 38,20 20,38 2,20'/%3E%3Cpolygon points='20,8 32,20 20,32 8,20'/%3E%3C/g%3E%3C/svg%3E")`,
        }} />
        <h1 style={{ color: 'white', marginBottom: 8, position: 'relative' }}>
          🧭 Test d'orientation
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.75)', position: 'relative' }}>
          Réponds honnêtement pour obtenir les meilleures recommandations
        </p>
      </div>

      <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px' }}>

        {/* Progress */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 500 }}>
              Question {step + 1} sur {questions.length}
            </span>
            <span style={{ color: 'var(--blue)', fontSize: 13, fontWeight: 600 }}>
              {Math.round(progress)}% complété
            </span>
          </div>
          <div style={{
            height: 8, background: 'var(--gray-200)', borderRadius: 50, overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--blue), var(--teal))',
              borderRadius: 50,
              transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
            }} />
          </div>
          {/* Step dots */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12 }}>
            {questions.map((_, i) => (
              <div key={i} style={{
                width: i === step ? 24 : 8, height: 8,
                borderRadius: 50,
                background: i <= step ? 'var(--blue)' : 'var(--gray-200)',
                transition: 'all 0.3s',
              }} />
            ))}
          </div>
        </div>

        {/* Question card */}
        <div style={{
          background: 'white', borderRadius: 24,
          padding: '36px 32px',
          boxShadow: 'var(--shadow-lg)',
          border: '1px solid var(--gray-100)',
        }}>
          {/* Question header */}
          <div style={{ marginBottom: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{q.emoji}</div>
            <h2 style={{ color: 'var(--navy)', marginBottom: 8 }}>{q.title}</h2>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{q.subtitle}</p>
          </div>

          {/* Options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
            {q.options.map(opt => {
              const selected = answers[q.name].includes(opt.value)
              return (
                <button
                  key={opt.value}
                  onClick={() => toggle(q.name, opt.value)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '14px 16px',
                    border: selected ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
                    borderRadius: 12,
                    background: selected
                      ? 'linear-gradient(135deg, rgba(47,78,216,0.08), rgba(14,165,160,0.05))'
                      : 'white',
                    cursor: 'pointer', textAlign: 'left',
                    transition: 'all 0.2s',
                    transform: selected ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: selected ? '0 4px 20px rgba(47,78,216,0.15)' : 'none',
                  }}
                >
                  <span style={{
                    width: 36, height: 36, borderRadius: 10, fontSize: 20,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: selected ? 'rgba(47,78,216,0.12)' : 'var(--gray-100)',
                    flexShrink: 0,
                    transition: 'all 0.2s',
                  }}>{opt.emoji}</span>
                  <span style={{
                    fontSize: 13, fontWeight: selected ? 600 : 400,
                    color: selected ? 'var(--blue)' : 'var(--text)',
                    transition: 'all 0.2s',
                  }}>{opt.label}</span>
                  {selected && (
                    <span style={{
                      marginLeft: 'auto', color: 'var(--blue)',
                      fontSize: 16, flexShrink: 0,
                    }}>✓</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, gap: 12 }}>
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              style={{
                padding: '12px 24px', borderRadius: 50, border: '1.5px solid var(--gray-200)',
                background: 'white', cursor: step === 0 ? 'not-allowed' : 'pointer',
                opacity: step === 0 ? 0.4 : 1, fontSize: 14, fontWeight: 500, color: 'var(--text)',
                transition: 'all 0.2s',
              }}
            >
              ← Précédent
            </button>

            {step < questions.length - 1 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                className="btn btn-blue"
                style={{ flex: 1, maxWidth: 220, justifyContent: 'center' }}
              >
                Suivant →
              </button>
            ) : (
              <button
                onClick={submit}
                disabled={loading}
                className="btn btn-primary"
                style={{ flex: 1, maxWidth: 260, justifyContent: 'center' }}
              >
                {loading ? '⏳ Analyse...' : '🎯 Voir mes résultats →'}
              </button>
            )}
          </div>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 13, marginTop: 24 }}>
          💡 Ce test est indicatif. Tu peux explorer d'autres filières selon tes envies.
        </p>
      </div>
    </div>
  )
}
