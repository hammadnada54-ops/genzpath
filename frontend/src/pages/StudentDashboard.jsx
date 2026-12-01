import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

const APP_STATUSES = [
  { value: 'A_PREPARER', label: 'À préparer', bg: '#f1f5f9', color: '#475569' },
  { value: 'DOSSIER_EN_PREPARATION', label: 'Dossier en préparation', bg: '#fef3c7', color: '#92400e' },
  { value: 'INSCRIT', label: 'Inscrit', bg: '#dbeafe', color: '#1e40af' },
  { value: 'EN_ATTENTE', label: 'En attente', bg: '#ede9fe', color: '#5b21b6' },
  { value: 'ACCEPTE', label: 'Accepté', bg: '#d1fae5', color: '#065f46' },
  { value: 'REFUSE', label: 'Refusé', bg: '#fee2e2', color: '#991b1b' },
]

export default function StudentDashboard() {
  const { user, isAuthenticated } = useAuth()
  const [tab, setTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  // State
  const [profile, setProfile] = useState({})
  const [journey, setJourney] = useState({ quizHistory: [], recommendedTracks: [], savedInstitutions: [], savedPrograms: [], savedCareers: [] })
  const [applications, setApplications] = useState([])
  const [tasks, setTasks] = useState([])
  const [favorites, setFavorites] = useState([])
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Forms
  const [newApp, setNewApp] = useState({ type: 'INSTITUTION', targetName: '', programName: '', deadline: '', status: 'A_PREPARER', requiredDocuments: '', notes: '' })
  const [newTask, setNewTask] = useState({ title: '', description: '', deadline: '', priority: 'MEDIUM' })

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return }
    loadAll()
  }, [isAuthenticated])

  async function loadAll() {
    setLoading(true)
    try {
      const [p, j, a, t, f, n] = await Promise.all([
        axios.get('/api/student/profile'),
        axios.get('/api/student/journey'),
        axios.get('/api/student/applications'),
        axios.get('/api/student/tasks'),
        axios.get('/api/student/favorites'),
        axios.get('/api/notifications'),
      ])
      setProfile(p.data || {})
      setJourney(j.data || {})
      setApplications(a.data || [])
      setTasks(t.data || [])
      setFavorites(f.data || [])
      setNotifications(n.data?.notifications || [])
      setUnreadCount(n.data?.unreadCount || 0)
    } catch (e) {
      setMsg('Erreur lors du chargement du tableau de bord.')
    } finally {
      setLoading(false)
    }
  }

  async function saveProfile(e) {
    e.preventDefault()
    try {
      const res = await axios.put('/api/student/profile', profile)
      setProfile(res.data)
      setMsg('✅ Profil mis à jour avec succès !')
      setTimeout(() => setMsg(''), 3000)
    } catch {
      setMsg('❌ Erreur lors de la sauvegarde du profil.')
    }
  }

  async function addApplication(e) {
    e.preventDefault()
    const res = await axios.post('/api/student/applications', newApp)
    setApplications(prev => [...prev, res.data])
    setNewApp({ type: 'INSTITUTION', targetName: '', programName: '', deadline: '', status: 'A_PREPARER', requiredDocuments: '', notes: '' })
  }

  async function updateAppStatus(app, status) {
    const res = await axios.put(`/api/student/applications/${app.id}`, { ...app, status })
    setApplications(prev => prev.map(x => x.id === app.id ? res.data : x))
  }

  async function deleteApp(id) {
    await axios.delete(`/api/student/applications/${id}`)
    setApplications(prev => prev.filter(x => x.id !== id))
  }

  async function addTask(e) {
    e.preventDefault()
    const res = await axios.post('/api/student/tasks', newTask)
    setTasks(prev => [res.data, ...prev])
    setNewTask({ title: '', description: '', deadline: '', priority: 'MEDIUM' })
  }

  async function toggleTask(task) {
    const res = await axios.put(`/api/student/tasks/${task.id}`, { completed: !task.completed })
    setTasks(prev => prev.map(x => x.id === task.id ? res.data : x))
  }

  async function deleteTask(id) {
    await axios.delete(`/api/student/tasks/${id}`)
    setTasks(prev => prev.filter(x => x.id !== id))
  }

  async function removeFavorite(id) {
    await axios.delete(`/api/student/favorites/${id}`)
    setFavorites(prev => prev.filter(x => x.id !== id))
  }

  async function markAllRead() {
    await axios.put('/api/notifications/read-all')
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
    setUnreadCount(0)
  }

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 140, textAlign: 'center', padding: '140px 24px 60px' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🎓</div>
        <h2 style={{ color: 'var(--navy)', marginBottom: 10 }}>Espace Étudiant GENZ Path</h2>
        <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto 24px' }}>
          Connecte-toi ou crée un compte pour gérer ton profil, ton parcours, tes candidatures, tes tâches et tes favoris.
        </p>
        <Link to="/login" className="btn btn-primary">Se connecter / S'inscrire →</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      {/* Header */}
      <div style={{ background: 'var(--g-hero)', padding: '44px 24px', color: 'white' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: '0.12em', color: 'var(--gold-lt)', fontWeight: 600 }}>ESPACE ÉTUDIANT</div>
            <h1 style={{ color: 'white', margin: '4px 0' }}>Bonjour, {profile.fullName || user?.nom} 👋</h1>
            <p style={{ opacity: 0.8, fontSize: 14 }}>
              {profile.academicLevel || 'Niveau non précisé'} · {profile.currentTrack || 'Filière non précisée'} · {profile.city || 'Maroc du Nord'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/passeport" className="btn btn-primary btn-sm">🛂 Mon Passeport</Link>
            <Link to="/plans" className="btn btn-outline btn-sm">🗺️ Plan A / B / C</Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '32px 24px 80px' }}>
        {msg && (
          <div style={{ background: 'white', border: '1.5px solid var(--teal)', padding: '12px 18px', borderRadius: 12, marginBottom: 20, fontWeight: 500 }}>
            {msg}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
          {[
            ['profile', '👤 Mon Profil'],
            ['parcours', '🧭 Mon Parcours'],
            ['candidatures', `📝 Mes Candidatures (${applications.length})`],
            ['tasks', `✅ Tâches & Rappels (${tasks.filter(t => !t.completed).length})`],
            ['favorites', `⭐ Favoris (${favorites.length})`],
            ['notifications', `🔔 Notifications (${unreadCount})`],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              style={{
                padding: '10px 18px', borderRadius: 50, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                border: tab === k ? '2px solid var(--blue)' : '1.5px solid var(--gray-200)',
                background: tab === k ? 'var(--blue)' : 'white',
                color: tab === k ? 'white' : 'var(--text)',
              }}
            >{label}</button>
          ))}
        </div>

        {loading ? <div className="spinner" /> : (
          <>
            {/* 2.1 PROFILE */}
            {tab === 'profile' && (
              <div className="card">
                <h2 style={{ color: 'var(--navy)', marginBottom: 20 }}>👤 Profil Académique</h2>
                <form onSubmit={saveProfile} className="grid-2" style={{ gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>NOM COMPLET</label>
                    <input value={profile.fullName || ''} onChange={e => setProfile({ ...profile, fullName: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>EMAIL</label>
                    <input disabled value={user?.email || ''} style={{ background: 'var(--gray-50)' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>NIVEAU ACADÉMIQUE</label>
                    <select value={profile.academicLevel || 'Bac'} onChange={e => setProfile({ ...profile, academicLevel: e.target.value })}>
                      <option>Bac</option>
                      <option>Bac+1</option>
                      <option>Bac+2</option>
                      <option>Bac+3</option>
                      <option>Master</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>FILIÈRE ACTUELLE</label>
                    <input value={profile.currentTrack || ''} onChange={e => setProfile({ ...profile, currentTrack: e.target.value })} placeholder="Ex: Sciences Physiques, DUT Informatique" />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>VILLE</label>
                    <input value={profile.city || ''} onChange={e => setProfile({ ...profile, city: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>RÉGION</label>
                    <input value={profile.region || ''} onChange={e => setProfile({ ...profile, region: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>INTÉRÊTS ACADÉMIQUES</label>
                    <input value={profile.interests || ''} onChange={e => setProfile({ ...profile, interests: e.target.value })} placeholder="Ex: Cybersécurité, IA, Management..." />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>DOMAINES PRÉFÉRÉS</label>
                    <input value={profile.preferredDomains || ''} onChange={e => setProfile({ ...profile, preferredDomains: e.target.value })} placeholder="Ex: Informatique, Ingénierie" />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>OBJECTIFS ÉDUCATIFS</label>
                    <textarea rows={2} value={profile.objectives || ''} onChange={e => setProfile({ ...profile, objectives: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>NOTES / RÉSULTATS (OPTIONNEL)</label>
                    <input value={profile.gradesSummary || ''} onChange={e => setProfile({ ...profile, gradesSummary: e.target.value })} placeholder="Ex: Bac 15.8 | S1-S3 14.9" />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>JALONS IMPORTANTS</label>
                    <input value={profile.milestones || ''} onChange={e => setProfile({ ...profile, milestones: e.target.value })} placeholder="Ex: Bac obtenu 2024; Stage PFE 2026" />
                  </div>
                  <div style={{ gridColumn: '1 / -1', textAlign: 'right' }}>
                    <button type="submit" className="btn btn-primary">Enregistrer mon profil</button>
                  </div>
                </form>
              </div>
            )}

            {/* 2.2 MON PARCOURS */}
            {tab === 'parcours' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ color: 'var(--navy)' }}>🎯 Résultats de mes tests d'orientation</h3>
                    <Link to="/test" className="btn btn-sm btn-blue">Passer un nouveau test →</Link>
                  </div>
                  {journey.quizHistory?.length ? (
                    <div className="grid-auto">
                      {journey.quizHistory.map(q => (
                        <div key={q.id} style={{ padding: 16, borderRadius: 12, background: 'var(--gray-50)', border: '1px solid var(--gray-200)' }}>
                          <div style={{ fontWeight: 700, color: 'var(--blue)' }}>Filière recommandée : {q.resultFiliere}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>Matières : {q.matieres || '—'}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>Intérêts : {q.interets || '—'}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--muted)' }}>Aucun test enregistré pour le moment. <Link to="/test">Faire le test maintenant</Link>.</p>
                  )}
                </div>

                <div className="grid-2">
                  <div className="card">
                    <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🏛️ Établissements & Programmes sauvegardés</h3>
                    {[...(journey.savedInstitutions || []), ...(journey.savedPrograms || [])].length ? (
                      [...(journey.savedInstitutions || []), ...(journey.savedPrograms || [])].map(f => (
                        <div key={f.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                          <strong>{f.itemTitle}</strong>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{f.itemSubtitle}</div>
                        </div>
                      ))
                    ) : <p style={{ color: 'var(--muted)', fontSize: 14 }}>Aucun établissement sauvegardé.</p>}
                  </div>
                  <div className="card">
                    <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>🚀 Objectifs & Jalons</h3>
                    <p style={{ fontSize: 14, marginBottom: 8 }}><strong>Objectifs :</strong> {profile.objectives || 'Non précisé'}</p>
                    <p style={{ fontSize: 14, marginBottom: 8 }}><strong>Jalons :</strong> {profile.milestones || 'Non précisé'}</p>
                    <p style={{ fontSize: 14 }}><strong>Métiers explorés :</strong> {profile.exploredCareers || 'Non précisé'}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 2.3 MES CANDIDATURES */}
            {tab === 'candidatures' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 16 }}>➕ Ajouter une candidature</h3>
                  <form onSubmit={addApplication} className="grid-3" style={{ gap: 12 }}>
                    <select value={newApp.type} onChange={e => setNewApp({ ...newApp, type: e.target.value })}>
                      <option value="INSTITUTION">Établissement</option>
                      <option value="COMPETITION">Concours</option>
                    </select>
                    <input required placeholder="Nom de l'école / concours" value={newApp.targetName} onChange={e => setNewApp({ ...newApp, targetName: e.target.value })} />
                    <input placeholder="Filière / Programme" value={newApp.programName} onChange={e => setNewApp({ ...newApp, programName: e.target.value })} />
                    <input type="date" value={newApp.deadline} onChange={e => setNewApp({ ...newApp, deadline: e.target.value })} />
                    <input placeholder="Documents requis (CIN, Relevés...)" value={newApp.requiredDocuments} onChange={e => setNewApp({ ...newApp, requiredDocuments: e.target.value })} />
                    <input placeholder="Notes personnelles" value={newApp.notes} onChange={e => setNewApp({ ...newApp, notes: e.target.value })} />
                    <button type="submit" className="btn btn-primary btn-sm" style={{ gridColumn: '1 / -1', justifySelf: 'start' }}>
                      Ajouter la candidature
                    </button>
                  </form>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {applications.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>Aucune candidature suivie pour le moment.</div>
                  ) : applications.map(app => {
                    const st = APP_STATUSES.find(s => s.value === app.status) || APP_STATUSES[0]
                    return (
                      <div key={app.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                        <div style={{ flex: 1, minWidth: 220 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                            <span className="badge badge-blue">{app.type === 'COMPETITION' ? 'Concours' : 'Établissement'}</span>
                            <strong style={{ color: 'var(--navy)', fontSize: 16 }}>{app.targetName}</strong>
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                            {app.programName || 'Programme non précisé'} · 📅 Date limite : {app.deadline || 'Non précisée'}
                          </div>
                          {app.requiredDocuments && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>📄 Docs : {app.requiredDocuments}</div>}
                          {app.notes && <div style={{ fontSize: 12, color: 'var(--teal)', marginTop: 4 }}>📝 {app.notes}</div>}
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <select
                            value={app.status}
                            onChange={e => updateAppStatus(app, e.target.value)}
                            style={{ width: 'auto', background: st.bg, color: st.color, fontWeight: 600 }}
                          >
                            {APP_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                          <button onClick={() => deleteApp(app.id)} style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: 8, cursor: 'pointer' }}>🗑️</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 2.4 TASKS & REMINDERS */}
            {tab === 'tasks' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card">
                  <h3 style={{ color: 'var(--navy)', marginBottom: 14 }}>➕ Nouvelle tâche / rappel</h3>
                  <form onSubmit={addTask} className="grid-3" style={{ gap: 12 }}>
                    <input required placeholder="Titre de la tâche" value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
                    <input type="date" value={newTask.deadline} onChange={e => setNewTask({ ...newTask, deadline: e.target.value })} />
                    <select value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                      <option value="HIGH">Priorité Haute</option>
                      <option value="MEDIUM">Priorité Moyenne</option>
                      <option value="LOW">Priorité Basse</option>
                    </select>
                    <input placeholder="Description..." value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                    <button type="submit" className="btn btn-blue btn-sm" style={{ justifySelf: 'start' }}>Créer la tâche</button>
                  </form>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {tasks.map(t => (
                    <div key={t.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, opacity: t.completed ? 0.65 : 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <input type="checkbox" checked={!!t.completed} onChange={() => toggleTask(t)} style={{ width: 20, height: 20, cursor: 'pointer' }} />
                        <div>
                          <div style={{ fontWeight: 600, textDecoration: t.completed ? 'line-through' : 'none', color: 'var(--navy)' }}>{t.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--muted)' }}>{t.description} · 📅 {t.deadline || 'Sans échéance'} · {t.priority}</div>
                        </div>
                      </div>
                      <button onClick={() => deleteTask(t.id)} style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '8px 12px', borderRadius: 8, cursor: 'pointer' }}>✕</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2.5 FAVORITES */}
            {tab === 'favorites' && (
              <div className="grid-auto">
                {favorites.length === 0 ? (
                  <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--muted)' }}>
                    Aucun favori enregistré. Explore les concours, opportunités et établissements pour les ajouter ici !
                  </div>
                ) : favorites.map(f => (
                  <div key={f.id} className="card">
                    <span className="badge badge-gold" style={{ marginBottom: 8 }}>{f.itemType}</span>
                    <h3 style={{ color: 'var(--navy)', marginBottom: 6 }}>{f.itemTitle}</h3>
                    <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>{f.itemSubtitle}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      {f.itemUrl ? <Link to={f.itemUrl} className="btn btn-sm btn-blue">Ouvrir →</Link> : <span />}
                      <button onClick={() => removeFavorite(f.id)} style={{ border: 'none', background: '#fee2e2', color: '#991b1b', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>Retirer</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* NOTIFICATIONS */}
            {tab === 'notifications' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ color: 'var(--navy)' }}>🔔 Mes Notifications</h3>
                  <button onClick={markAllRead} className="btn btn-sm btn-blue">Tout marquer comme lu</button>
                </div>
                {notifications.length === 0 ? (
                  <p style={{ color: 'var(--muted)' }}>Aucune notification.</p>
                ) : notifications.map(n => (
                  <div key={n.id} style={{
                    padding: '14px 16px', borderRadius: 12, marginBottom: 10,
                    background: n.isRead ? 'var(--gray-50)' : '#eef2ff',
                    border: n.isRead ? '1px solid var(--gray-200)' : '1.5px solid var(--blue)',
                  }}>
                    <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{n.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0' }}>{n.message}</div>
                    {n.link && <Link to={n.link} style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue)' }}>Voir les détails →</Link>}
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
