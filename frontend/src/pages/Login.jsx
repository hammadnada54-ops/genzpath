import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiArrowRight } from 'react-icons/fi'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[?#@!$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]).{8,}$/

function sanitizeInput(value) {
  return String(value || '').replace(/<[^>]*>/g, '').replace(/[<>"']/g, '').trim()
}

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nom, setNom] = useState('')
  const [academicLevel, setAcademicLevel] = useState('Bac')
  const [currentTrack, setCurrentTrack] = useState('')
  const [city, setCity] = useState('Tétouan')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()

  function validateForm() {
    const cleanEmail = email.trim()
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return 'Veuillez saisir une adresse email valide (ex: nom@domaine.ma).'
    }

    if (mode === 'register') {
      if (sanitizeInput(nom).length < 2) {
        return 'Veuillez saisir votre nom complet (au moins 2 caractères).'
      }
      if (!PASSWORD_REGEX.test(password)) {
        return 'Le mot de passe doit contenir au moins 8 caractères, 1 majuscule, 1 chiffre et 1 caractère spécial (?, #, @, !, $...).'
      }
    } else if (!password) {
      return 'Veuillez saisir votre mot de passe.'
    }

    return ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setBusy(true)
    try {
      if (mode === 'login') {
        const u = await login(email.trim(), password)
        navigate(u.role === 'ADMIN' ? '/admin' : '/dashboard')
      } else {
        await register({
          email: email.trim().toLowerCase(),
          password,
          nom: sanitizeInput(nom),
          academicLevel: sanitizeInput(academicLevel),
          currentTrack: sanitizeInput(currentTrack) || 'Non précisé',
          city: sanitizeInput(city),
        })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Impossible de contacter le serveur. Vérifie que le backend est démarré.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>
          {mode === 'login' ? 'Connexion à GENZ Path' : 'Créer un compte étudiant'}
        </h1>
        <p style={{ opacity: 0.85, fontSize: 14 }}>
          Accède à ton tableau de bord, ton Passeport d'Orientation, tes candidatures et tes plans A/B/C
        </p>
      </div>

      <div className="container" style={{ maxWidth: 480, padding: '32px 16px 64px' }}>
        <div className="card">
          <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setPassword('') }}
              className={`btn btn-sm ${mode === 'login' ? 'btn-blue' : ''}`}
              style={{ flex: 1, background: mode === 'login' ? undefined : 'var(--gray-100)', color: mode === 'login' ? 'white' : 'var(--text)' }}
            >Connexion</button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); setPassword('') }}
              className={`btn btn-sm ${mode === 'register' ? 'btn-blue' : ''}`}
              style={{ flex: 1, background: mode === 'register' ? undefined : 'var(--gray-100)', color: mode === 'register' ? 'white' : 'var(--text)' }}
            >Inscription</button>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '12px 14px', borderRadius: 10, fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>NOM COMPLET</label>
                <input
                  required
                  value={nom}
                  onChange={e => setNom(e.target.value)}
                  placeholder="Nom et prénom"
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>EMAIL</label>
              <input
                required
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="nom@exemple.ma"
                autoComplete="email"
              />
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>MOT DE PASSE</label>
              <input
                required
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Min. 8 car., 1 majuscule, 1 chiffre, 1 spécial' : 'Votre mot de passe'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              />
              {mode === 'register' && (
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                  Minimum 8 caractères, 1 majuscule, 1 chiffre et 1 caractère spécial (?, #, @, !, $...).
                </div>
              )}
            </div>

            {mode === 'register' && (
              <>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>NIVEAU</label>
                    <select value={academicLevel} onChange={e => setAcademicLevel(e.target.value)}>
                      <option>Bac</option><option>Bac+1</option><option>Bac+2</option><option>Bac+3</option><option>Master</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>VILLE</label>
                    <select value={city} onChange={e => setCity(e.target.value)}>
                      <option>Tétouan</option><option>Tanger</option><option>Al Hoceima</option><option>Chefchaouen</option><option>Larache</option><option>Nador</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)' }}>FILIÈRE ACTUELLE</label>
                  <input
                    value={currentTrack}
                    onChange={e => setCurrentTrack(e.target.value)}
                    placeholder="Ex: Sciences Physiques, DUT Informatique..."
                  />
                </div>
              </>
            )}

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%', marginTop: 6 }}>
              {busy ? 'Chargement...' : (mode === 'login' ? 'Se connecter' : 'Créer mon compte')} <FiArrowRight />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
