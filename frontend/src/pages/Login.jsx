import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nom, setNom] = useState('')
  const [academicLevel, setAcademicLevel] = useState('Bac')
  const [currentTrack, setCurrentTrack] = useState('Sciences Physiques')
  const [city, setCity] = useState('Tétouan')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') {
        const u = await login(email, password)
        navigate(u.role === 'ADMIN' ? '/admin' : '/dashboard')
      } else {
        await register({ email, password, nom, academicLevel, currentTrack, city })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Impossible de contacter le serveur. Vérifie que le backend est démarré.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 100 }}>
      <div style={{
        background: 'var(--g-hero)', padding: '44px 24px', textAlign: 'center',
      }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>
          {mode === 'login' ? '🔐 Connexion à GENZ Path' : '✨ Créer mon compte étudiant'}
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>
          Accède à ton tableau de bord, ton Passeport d'Orientation, tes candidatures et tes plans A/B/C
        </p>
      </div>

      <div style={{ maxWidth: 480, margin: '40px auto', padding: '0 24px' }}>
        <div className="card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError('') }}
              className={`btn btn-sm ${mode === 'login' ? 'btn-blue' : ''}`}
              style={{ flex: 1, justifyContent: 'center', background: mode === 'login' ? undefined : 'var(--gray-100)', color: mode === 'login' ? 'white' : 'var(--text)' }}
            >Connexion</button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError('') }}
              className={`btn btn-sm ${mode === 'register' ? 'btn-blue' : ''}`}
              style={{ flex: 1, justifyContent: 'center', background: mode === 'register' ? undefined : 'var(--gray-100)', color: mode === 'register' ? 'white' : 'var(--text)' }}
            >Inscription</button>
          </div>

          {error && (
            <div style={{
              background: '#fee2e2', color: '#991b1b', padding: '12px 14px',
              borderRadius: 10, fontSize: 13, marginBottom: 16,
            }}>{error}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>NOM COMPLET</label>
                <input required value={nom} onChange={e => setNom(e.target.value)} placeholder="Ex: Amina El Idrissi" />
              </div>
            )}

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>EMAIL</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="exemple@genzpath.ma" />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>MOT DE PASSE</label>
              <input required type="password" minLength={6} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>NIVEAU</label>
                    <select value={academicLevel} onChange={e => setAcademicLevel(e.target.value)}>
                      <option>Bac</option>
                      <option>Bac+1</option>
                      <option>Bac+2</option>
                      <option>Bac+3</option>
                      <option>Master</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>VILLE</label>
                    <select value={city} onChange={e => setCity(e.target.value)}>
                      <option>Tétouan</option>
                      <option>Tanger</option>
                      <option>Al Hoceima</option>
                      <option>Chefchaouen</option>
                      <option>Larache</option>
                      <option>Nador</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>FILIÈRE ACTUELLE</label>
                  <input value={currentTrack} onChange={e => setCurrentTrack(e.target.value)} placeholder="Ex: Sciences Physiques, DUT Informatique..." />
                </div>
              </>
            )}

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
              {busy ? '⏳ Chargement...' : (mode === 'login' ? 'Se connecter →' : 'Créer mon compte →')}
            </button>
          </form>

          {mode === 'login' && (
            <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--gray-100)', fontSize: 12, color: 'var(--muted)' }}>
              <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--navy)' }}>Comptes de démonstration :</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => { setEmail('student@genzpath.ma'); setPassword('Student@2026') }}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--gray-200)', background: 'var(--gray-50)', cursor: 'pointer', fontSize: 12 }}
                >
                  🎓 Étudiant démo
                </button>
                <button
                  type="button"
                  onClick={() => { setEmail('admin@genzpath.ma'); setPassword('Admin@2026') }}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--gray-200)', background: 'var(--gray-50)', cursor: 'pointer', fontSize: 12 }}
                >
                  🛡️ Admin démo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
