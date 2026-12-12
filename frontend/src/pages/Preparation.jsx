import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiCheck, FiFileText } from 'react-icons/fi'

export default function Preparation() {
  const { isAuthenticated } = useAuth()
  const [resources, setResources] = useState([])
  const [progressMap, setProgressMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [subject, setSubject] = useState('')
  const [institution, setInstitution] = useState('')
  const [activeQcm, setActiveQcm] = useState(null)
  const [qcmAnswers, setQcmAnswers] = useState({})
  const [qcmResult, setQcmResult] = useState(null)

  useEffect(() => {
    loadResources()
  }, [q, subject, institution])

  useEffect(() => {
    if (isAuthenticated) {
      axios.get('/api/preparation/progress').then(r => {
        const map = {}
        ;(r.data || []).forEach(p => { map[p.resourceId] = p })
        setProgressMap(map)
      }).catch(() => {})
    }
  }, [isAuthenticated])

  async function loadResources() {
    setLoading(true)
    try {
      const res = await axios.get('/api/preparation', {
        params: { ...(q && { q }), ...(subject && { subject }), ...(institution && { institution }) }
      })
      setResources(res.data || [])
    } catch {
      setResources([])
    } finally {
      setLoading(false)
    }
  }

  async function updateProgress(resourceId, status, score = null, revisionPlan = null) {
    if (!isAuthenticated) return
    const res = await axios.post(`/api/preparation/${resourceId}/progress`, {
      status,
      ...(score !== null && { score }),
      ...(revisionPlan !== null && { revisionPlan }),
    })
    setProgressMap(prev => ({ ...prev, [resourceId]: res.data }))
  }

  function openQcm(resource) {
    try {
      const questions = JSON.parse(resource.qcmData)
      setActiveQcm({ resource, questions })
      setQcmAnswers({})
      setQcmResult(null)
    } catch {
      alert('Format QCM invalide.')
    }
  }

  async function submitQcm() {
    let correct = 0
    activeQcm.questions.forEach((qu, idx) => {
      if (qcmAnswers[idx] === qu.correctIndex) correct++
    })
    const pct = Math.round((correct / activeQcm.questions.length) * 100)
    setQcmResult({ correct, total: activeQcm.questions.length, pct })
    await updateProgress(activeQcm.resource.id, 'COMPLETED', pct)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>GENZ Preparation Center</h1>
        <p style={{ opacity: 0.85, maxWidth: 620, margin: '0 auto', fontSize: 14 }}>
          Ressources de révision, guides méthodologiques, documents PDF et QCM d'entraînement pour réussir tes concours
        </p>
      </div>

      <div className="container" style={{ padding: '32px 16px 64px' }}>
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="grid-3" style={{ gap: 12 }}>
            <input placeholder="Rechercher par titre ou matière..." value={q} onChange={e => setQ(e.target.value)} />
            <input placeholder="Matière (Maths, Logique, Informatique...)" value={subject} onChange={e => setSubject(e.target.value)} />
            <input placeholder="Établissement (ENSA, ENCG, FST...)" value={institution} onChange={e => setInstitution(e.target.value)} />
          </div>
        </div>

        {loading ? <div className="spinner" /> : resources.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>Aucune ressource disponible.</div>
        ) : (
          <div className="grid-auto">
            {resources.map(r => {
              const prog = progressMap[r.id]
              return (
                <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                      <span className="badge badge-blue">{r.resourceType}</span>
                      {r.academicLevel && <span className="badge badge-gold">{r.academicLevel}</span>}
                      {prog?.status === 'COMPLETED' && <span className="badge badge-green">Terminé {prog.score != null ? `(${prog.score}%)` : ''}</span>}
                    </div>
                    <h3 style={{ color: 'var(--navy)', marginBottom: 8 }}>{r.title}</h3>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>{r.description}</p>
                    <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.7 }}>
                      <div>{r.institution || 'Général'} · {r.subject || '—'}</div>
                      {r.competitionName && <div>Concours : {r.competitionName}</div>}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                    {r.qcmData && (
                      <button onClick={() => openQcm(r)} className="btn btn-sm btn-primary">Lancer le QCM</button>
                    )}
                    {r.fileUrl && (
                      <a href={r.fileUrl} target="_blank" rel="noreferrer" className="btn btn-sm btn-blue"><FiFileText /> Ouvrir PDF</a>
                    )}
                    {isAuthenticated && (
                      <button
                        onClick={() => updateProgress(r.id, prog?.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED')}
                        className="btn btn-sm"
                        style={{ background: 'var(--gray-100)', color: 'var(--navy)' }}
                      >
                        {prog?.status === 'COMPLETED' ? <><FiCheck /> Acquis</> : 'Marquer révisé'}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {activeQcm && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(13,31,92,0.6)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}>
            <div className="card" style={{ maxWidth: 680, width: '100%', maxHeight: '88vh', overflow: 'auto' }}>
              <h2 style={{ color: 'var(--navy)', marginBottom: 16 }}>{activeQcm.resource.title}</h2>
              {activeQcm.questions.map((qu, qi) => (
                <div key={qi} style={{ marginBottom: 16, padding: 14, borderRadius: 12, background: 'var(--gray-50)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 10 }}>{qi + 1}. {qu.question}</div>
                  {qu.options.map((opt, oi) => (
                    <label key={oi} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', cursor: 'pointer', fontSize: 14 }}>
                      <input
                        type="radio"
                        name={`q-${qi}`}
                        checked={qcmAnswers[qi] === oi}
                        onChange={() => setQcmAnswers(prev => ({ ...prev, [qi]: oi }))}
                        style={{ width: 16, height: 16, flexShrink: 0 }}
                      />
                      <span>{opt}</span>
                      {qcmResult && oi === qu.correctIndex && <FiCheck color="var(--teal)" />}
                    </label>
                  ))}
                </div>
              ))}

              {qcmResult && (
                <div style={{ padding: 14, borderRadius: 12, background: '#d1fae5', color: '#065f46', fontWeight: 700, marginBottom: 16 }}>
                  Résultat : {qcmResult.correct} / {qcmResult.total} ({qcmResult.pct}%)
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                {!qcmResult && <button onClick={submitQcm} className="btn btn-sm btn-primary">Valider mes réponses</button>}
                <button onClick={() => setActiveQcm(null)} className="btn btn-sm btn-blue">Fermer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
