import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiTrash2, FiPlus, FiArrowRight, FiCheckCircle, FiClock, FiCircle } from 'react-icons/fi'

const APP_STATUSES = [
  { value: 'A_PREPARER', label: 'À préparer', bg: '#f1f5f9', color: '#475569' },
  { value: 'DOCUMENTS_MANQUANTS', label: 'Documents manquants', bg: '#fef3c7', color: '#92400e' },
  { value: 'DEPOSEE', label: 'Déposée', bg: '#dbeafe', color: '#1e40af' },
  { value: 'EN_ATTENTE', label: 'En attente', bg: '#ede9fe', color: '#5b21b6' },
  { value: 'ACCEPTEE', label: 'Acceptée', bg: '#d1fae5', color: '#065f46' },
  { value: 'REFUSEE', label: 'Refusée', bg: '#fee2e2', color: '#991b1b' },
]

export default function StudentDashboard() {
  const { user, isAuthenticated } = useAuth()
  const [tab, setTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  const [profile, setProfile] = useState({})
  const [journey, setJourney] = useState({ steps: [], completedSteps: 0, remainingSteps: 9, completionPercentage: 0, quizHistory: [], savedInstitutions: [], savedPrograms: [] })
  const [applications, setApplications] = useState([])
  const [myConcours, setMyConcours] = useState([])
  const [goals, setGoals] = useState([])
  const [membership, setMembership] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [reminders, setReminders] = useState([])
  const [reminderPref, setReminderPref] = useState({ notifyAppDeadlines: true, notifyConcours: true, notifyMissingDocs: true, notifyIncompleteSteps: true, daysBeforeDeadline: 7 })

  const [newApp, setNewApp] = useState({ type: 'INSTITUTION', targetName: '', programName: '', deadline: '', submissionDate: '', status: 'A_PREPARER', requiredDocuments: '', notes: '' })
  const [newGoal, setNewGoal] = useState({ title: '', category: 'ACADEMIC', targetDate: '', progressPercent: 0, status: 'IN_PROGRESS', notes: '' })

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    loadAll()
  }, [isAuthenticated])

  async function loadAll() {
    setLoading(true)
    try {
      const [p, j, a, c, g, gp, n, rem] = await Promise.all([
        axios.get('/api/student/profile'),
        axios.get('/api/student/journey'),
        axios.get('/api/student/applications'),
        axios.get('/api/student/concours'),
        axios.get('/api/student/goals'),
        axios.get('/api/genzpass/me'),
        axios.get('/api/notifications'),
        axios.get('/api/notifications/reminders'),
      ])
      setProfile(p.data || {})
      setJourney(j.data || {})
      setApplications(a.data || [])
      setMyConcours(c.data || [])
      setGoals(g.data || [])
      if (gp.data?.membership?.id) setMembership(gp.data.membership)
      setNotifications(n.data?.notifications || [])
      setReminders(rem.data?.reminders || [])
      if (rem.data?.preferences) setReminderPref(rem.data.preferences)
    } catch {
      setMsg('Erreur lors du chargement du tableau de bord.')
    } finally {
      setLoading(false)
    }
  }

  async function saveProfile(e) {
    e.preventDefault()
    const res = await axios.put('/api/student/profile', profile)
    setProfile(res.data)
    setMsg('Profil mis à jour avec succès.')
    loadAll()
    setTimeout(() => setMsg(''), 3000)
  }

  async function uploadPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await axios.post('/api/student/profile/photo', fd)
    setProfile(prev => ({ ...prev, photoUrl: res.data.photoUrl }))
    setMsg('Photo de profil mise à jour.')
    setTimeout(() => setMsg(''), 3000)
  }

  async function addApplication(e) {
    e.preventDefault()
    const res = await axios.post('/api/student/applications', newApp)
    setApplications(prev => [...prev, res.data])
    setNewApp({ type: 'INSTITUTION', targetName: '', programName: '', deadline: '', submissionDate: '', status: 'A_PREPARER', requiredDocuments: '', notes: '' })
    loadAll()
  }

  async function updateAppStatus(app, status) {
    const res = await axios.put(`/api/student/applications/${app.id}`, { ...app, status })
    setApplications(prev => prev.map(x => x.id === app.id ? res.data : x))
    loadAll()
  }

  async function deleteApp(id) {
    await axios.delete(`/api/student/applications/${id}`)
    setApplications(prev => prev.filter(x => x.id !== id))
    loadAll()
  }

  async function addGoal(e) {
    e.preventDefault()
    const res = await axios.post('/api/student/goals', newGoal)
    setGoals(prev => [...prev, res.data])
    setNewGoal({ title: '', category: 'ACADEMIC', targetDate: '', progressPercent: 0, status: 'IN_PROGRESS', notes: '' })
  }

  async function updateGoalProgress(g, progressPercent) {
    const status = progressPercent >= 100 ? 'COMPLETED' : (progressPercent > 0 ? 'IN_PROGRESS' : 'NOT_STARTED')
    const res = await axios.put(`/api/student/goals/${g.id}`, { ...g, progressPercent, status })
    setGoals(prev => prev.map(x => x.id === g.id ? res.data : x))
  }

  async function deleteGoal(id) {
    await axios.delete(`/api/student/goals/${id}`)
    setGoals(prev => prev.filter(x => x.id !== id))
  }

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)', padding: '130px 20px 60px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--navy)', marginBottom: 10 }}>Espace Étudiant GENZ Path</h2>
        <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto 24px' }}>
          Connecte-toi ou crée un compte pour accéder à ton tableau de bord personnalisé.
        </p>
        <Link to="/login" className="btn btn-primary">Se connecter / S'inscrire</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '32px 20px', color: 'white' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {profile.photoUrl ? (
              <img src={profile.photoUrl} alt={profile.fullName} style={{ width: 58, height: 58, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--gold-lt)' }} />
            ) : (
              <div style={{ width: 58, height: 58, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20 }}>
                {(profile.fullName || user?.nom || 'E')[0]}
              </div>
            )}
            <div>
              <div style={{ fontSize: 11, letterSpacing: '0.12em', color: 'var(--gold-lt)', fontWeight: 600 }}>MON TABLEAU DE BORD</div>
              <h1 style={{ color: 'white', margin: '2px 0', fontSize: 'clamp(1.3rem, 3vw, 1.9rem)' }}>Bonjour, {profile.fullName || user?.nom}</h1>
              <p style={{ opacity: 0.85, fontSize: 13 }}>
                {profile.academicLevel || 'Niveau non précisé'} · {profile.currentTrack || 'Filière non précisée'} · {profile.city || 'Maroc du Nord'}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/passeport" className="btn btn-primary btn-sm">Mon Passeport</Link>
            <Link to="/plans" className="btn btn-outline btn-sm">Plan A / B / C</Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '28px 16px 64px' }}>
        {msg && (
          <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: '12px 16px', fontWeight: 500 }}>
            {msg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            ['dashboard', 'Mon Dashboard'],
            ['profile', 'Mon Profil'],
            ['passport', 'Mon Passeport'],
            ['candidatures', `Mes Candidatures (${applications.length})`],
            ['concours', `Mes Concours (${myConcours.length})`],
            ['goals', `Mes Objectifs (${goals.length})`],
            ['genzpass', 'GENZpass'],
            ['settings', 'Paramètres'],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`btn btn-sm ${tab === k ? 'btn-blue' : ''}`}
              style={{
                border: tab === k ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
                background: tab === k ? 'var(--blue)' : 'white',
                color: tab === k ? 'white' : 'var(--text)',
              }}
            >{label}</button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : (
          <>
            {/* MON DASHBOARD / MON PARCOURS */}
            {tab === 'dashboard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                    <div>
                      <h2 style={{ color: 'var(--navy)', margin: 0 }}>Mon Parcours d'Orientation</h2>
                      <p style={{ color: 'var(--muted)', fontSize: 13, margin: '4px 0 0' }}>
                        {journey.completedSteps || 0} étapes terminées · {journey.remainingSteps ?? 9} étapes restantes
                      </p>
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--blue)' }}>
                      {journey.completionPercentage || 0}%
                    </div>
                  </div>

                  <div style={{ height: 10, background: 'var(--gray-200)', borderRadius: 50, overflow: 'hidden', marginBottom: 20 }}>
                    <div style={{
                      height: '100%',
                      width: `${journey.completionPercentage || 0}%`,
                      background: 'linear-gradient(90deg, var(--blue), var(--teal))',
                      transition: 'width 0.4s ease',
                    }} />
                  </div>

                  <div className="grid-2" style={{ gap: 12 }}>
                    {(journey.steps || []).map(st => {
                      const isDone = st.status === 'COMPLETED'
                      const isProg = st.status === 'IN_PROGRESS'
                      return (
                        <div key={st.order} style={{
                          padding: 14, borderRadius: 12,
                          border: `1.5px solid ${isDone ? '#a7f3d0' : isProg ? '#fde68a' : 'var(--gray-200)'}`,
                          background: isDone ? '#ecfdf5' : isProg ? '#fffbeb' : 'var(--gray-50)',
                          display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 10,
                        }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                            {isDone ? <FiCheckCircle color="#059669" size={18} style={{ flexShrink: 0, marginTop: 2 }} /> : isProg ? <FiClock color="#d97706" size={18} style={{ flexShrink: 0, marginTop: 2 }} /> : <FiCircle color="#94a3b8" size={18} style={{ flexShrink: 0, marginTop: 2 }} />}
                            <div>
                              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--navy)' }}>{st.order}. {st.title}</div>
                              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{st.explanation}</div>
                              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                                {isDone ? `Terminée${st.completedAt ? ` (${st.completedAt})` : ''}` : isProg ? 'En cours' : 'Non commencée'}
                              </div>
                            </div>
                          </div>
                          {st.actionUrl && (
                            <Link to={st.actionUrl} className="btn btn-sm btn-blue" style={{ alignSelf: 'flex-start' }}>
                              {st.actionLabel || 'Ouvrir'} <FiArrowRight />
                            </Link>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* MON PROFIL */}
            {tab === 'profile' && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: 18 }}>Mon Profil Académique</h2>
                <div style={{ marginBottom: 18 }}>
                  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>PHOTO DE PROFIL</label>
                  <input type="file" accept=".png,.jpg" onChange={uploadPhoto} style={{ maxWidth: 320 }} />
                </div>
                <form onSubmit={saveProfile} className="grid-2" style={{ gap: 14 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>NOM COMPLET</label>
                    <input value={profile.fullName || ''} onChange={e => setProfile({ ...profile, fullName: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>VILLE</label>
                    <input value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>NIVEAU ACADÉMIQUE</label>
                    <select value={profile.academicLevel || 'Bac'} onChange={e => setProfile({ ...profile, academicLevel: e.target.value })}>
                      <option>Bac</option><option>Bac+1</option><option>Bac+2</option><option>Bac+3</option><option>Master</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>BRANCHE / FILIÈRE ACTUELLE</label>
                    <input value={profile.currentTrack || ''} onChange={e => setProfile({ ...profile, currentTrack: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>MOYENNE ACADÉMIQUE (OPTIONNEL)</label>
                    <input value={profile.gradesSummary || ''} onChange={e => setProfile({ ...profile, gradesSummary: e.target.value })} placeholder="Ex: 15.40 / 20" />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>DOMAINES D'ÉTUDE PRÉFÉRÉS</label>
                    <input value={profile.preferredDomains || ''} onChange={e => setProfile({ ...profile, preferredDomains: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>INTÉRÊTS ACADÉMIQUES ET PROFESSIONNELS</label>
                    <input value={profile.interests || ''} onChange={e => setProfile({ ...profile, interests: e.target.value })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                    <button type="submit" className="btn btn-primary">Enregistrer mon profil</button>
                  </div>
                </form>
              </div>
            )}

            {/* MON PASSEPORT */}
            {tab === 'passport' && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: 10 }}>Mon Passeport d'Orientation</h2>
                <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 18 }}>
                  Consulte et imprime la synthèse complète de ton profil, tes résultats de tests, tes plans A/B/C et tes candidatures.
                </p>
                <Link to="/passeport" className="btn btn-primary">Ouvrir mon Passeport d'Orientation <FiArrowRight /></Link>
              </div>
            )}

            {/* MES CANDIDATURES */}
            {tab === 'candidatures' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 14 }}>Ajouter une candidature</h3>
                  <form onSubmit={addApplication} className="grid-3" style={{ gap: 10 }}>
                    <input required placeholder="Nom de l'école / établissement" value={newApp.targetName} onChange={e => setNewApp({ ...newApp, targetName: e.target.value })} />
                    <input required placeholder="Formation" value={newApp.programName} onChange={e => setNewApp({ ...newApp, programName: e.target.value })} />
                    <input type="date" title="Date limite" value={newApp.deadline} onChange={e => setNewApp({ ...newApp, deadline: e.target.value })} />
                    <input type="date" title="Date de soumission" value={newApp.submissionDate} onChange={e => setNewApp({ ...newApp, submissionDate: e.target.value })} />
                    <input placeholder="Documents requis" value={newApp.requiredDocuments} onChange={e => setNewApp({ ...newApp, requiredDocuments: e.target.value })} />
                    <input placeholder="Notes" value={newApp.notes} onChange={e => setNewApp({ ...newApp, notes: e.target.value })} />
                    <button type="submit" className="btn btn-primary btn-sm" style={{ gridColumn: '1 / -1', justifySelf: 'start' }}>
                      <FiPlus /> Ajouter la candidature
                    </button>
                  </form>
                </div>

                {applications.map(app => {
                  const st = APP_STATUSES.find(s => s.value === app.status) || APP_STATUSES[0]
                  return (
                    <div key={app.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <strong style={{ color: 'var(--navy)', fontSize: 15 }}>{app.targetName}</strong>
                        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                          {app.programName || 'Formation'} · Limite : {app.deadline || '—'} · Soumise : {app.submissionDate || '—'}
                        </div>
                        {app.requiredDocuments && <div style={{ fontSize: 12, color: 'var(--muted)' }}>Docs : {app.requiredDocuments}</div>}
                        {app.notes && <div style={{ fontSize: 12, color: 'var(--teal)' }}>Notes : {app.notes}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <select value={app.status} onChange={e => updateAppStatus(app, e.target.value)} style={{ width: 'auto', background: st.bg, color: st.color, fontWeight: 600 }}>
                          {APP_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <button onClick={() => deleteApp(app.id)} style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}><FiTrash2 /></button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* MES CONCOURS */}
            {tab === 'concours' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ color: 'var(--navy)', margin: 0 }}>Mes Concours Sauvegardés</h3>
                  <Link to="/concours" className="btn btn-sm btn-blue">Explorer les concours <FiArrowRight /></Link>
                </div>
                {myConcours.length === 0 ? (
                  <p style={{ color: 'var(--muted)' }}>Aucun concours sauvegardé pour le moment.</p>
                ) : myConcours.map(item => (
                  <div key={item.favoriteId} style={{ padding: '12px 0', borderBottom: '1px solid var(--gray-100)' }}>
                    <strong style={{ color: 'var(--navy)' }}>{item.title}</strong>
                    <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                      {item.competition?.institutionName || '—'} · Limite : {item.competition?.registrationDeadline || 'À vérifier'} · Examen : {item.competition?.examDate || 'Non précisé'}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* MES OBJECTIFS */}
            {tab === 'goals' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h3 style={{ color: 'var(--navy)', margin: 0 }}>Plan A / Plan B / Plan C</h3>
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 0' }}>Définis tes 3 parcours stratégiques d'orientation.</p>
                  </div>
                  <Link to="/plans" className="btn btn-sm btn-blue">Gérer mes Plans A / B / C <FiArrowRight /></Link>
                </div>

                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Nouvel objectif académique ou professionnel</h3>
                  <form onSubmit={addGoal} className="grid-3" style={{ gap: 10 }}>
                    <input required placeholder="Titre de l'objectif" value={newGoal.title} onChange={e => setNewGoal({ ...newGoal, title: e.target.value })} />
                    <select value={newGoal.category} onChange={e => setNewGoal({ ...newGoal, category: e.target.value })}>
                      <option value="ACADEMIC">Académique</option>
                      <option value="CAREER">Professionnel</option>
                    </select>
                    <input type="date" value={newGoal.targetDate} onChange={e => setNewGoal({ ...newGoal, targetDate: e.target.value })} />
                    <button type="submit" className="btn btn-sm btn-primary" style={{ justifySelf: 'start' }}><FiPlus /> Ajouter</button>
                  </form>
                </div>

                {goals.map(g => (
                  <div key={g.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <span className="badge badge-blue" style={{ marginRight: 8 }}>{g.category}</span>
                      <strong style={{ color: 'var(--navy)' }}>{g.title}</strong>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Échéance : {g.targetDate || '—'} · Progression : {g.progressPercent}%</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input type="range" min={0} max={100} value={g.progressPercent || 0} onChange={e => updateGoalProgress(g, parseInt(e.target.value, 10))} style={{ width: 120 }} />
                      <button onClick={() => deleteGoal(g.id)} style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '8px 10px', borderRadius: 8, cursor: 'pointer' }}><FiTrash2 /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* GENZPASS */}
            {tab === 'genzpass' && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: 12 }}>Ma Carte GENZpass</h2>
                {membership?.id ? (
                  <div style={{ marginBottom: 16 }}>
                    <p><strong>Numéro :</strong> {membership.membershipNumber}</p>
                    <p><strong>Formule :</strong> {membership.planCode}</p>
                    <p><strong>Statut :</strong> {membership.status}</p>
                  </div>
                ) : (
                  <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Vous n'avez pas encore de carte GENZpass active.</p>
                )}
                <Link to="/genzpass" className="btn btn-primary">Gérer mon abonnement GENZpass <FiArrowRight /></Link>
              </div>
            )}

            {/* PARAMÈTRES & RAPPELS INTELLIGENTS */}
            {tab === 'settings' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="card">
                  <h2 style={{ color: 'var(--navy)', marginBottom: 12 }}>Rappels & Notifications intelligentes</h2>
                  {reminders.length === 0 ? (
                    <p style={{ color: 'var(--muted)', fontSize: 13 }}>Aucun rappel urgent pour le moment.</p>
                  ) : reminders.map(r => (
                    <div key={r.id} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--gray-50)', border: '1px solid var(--gray-200)', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <strong style={{ fontSize: 13, color: 'var(--navy)' }}>{r.title}</strong>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{r.details} · {r.date}</div>
                      </div>
                      <span className="badge" style={{
                        background: r.indicator === 'OVERDUE' ? '#fee2e2' : r.indicator === 'DUE_SOON' ? '#fef3c7' : '#dbeafe',
                        color: r.indicator === 'OVERDUE' ? '#991b1b' : r.indicator === 'DUE_SOON' ? '#92400e' : '#1e40af',
                      }}>
                        {r.indicator === 'OVERDUE' ? 'En retard' : r.indicator === 'DUE_SOON' ? 'Bientôt dû' : 'À venir'}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Préférences de rappels</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                    {[
                      ['notifyAppDeadlines', 'Rappels des dates limites de candidature'],
                      ['notifyConcours', 'Rappels des concours et examens'],
                      ['notifyMissingDocs', 'Alertes de documents manquants'],
                      ['notifyIncompleteSteps', 'Rappels des étapes d\'orientation incomplètes'],
                    ].map(([key, label]) => (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input type="checkbox" checked={!!reminderPref[key]} onChange={e => {
                          const updated = { ...reminderPref, [key]: e.target.checked }
                          setReminderPref(updated)
                          axios.put('/api/notifications/preferences', updated)
                        }} style={{ width: 16, height: 16 }} />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 10 }}>Informations du compte</h3>
                  <p style={{ fontSize: 14 }}><strong>Email :</strong> {user?.email}</p>
                  <p style={{ fontSize: 14 }}><strong>Rôle :</strong> {user?.role}</p>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>Notifications reçues : {notifications.length}</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
