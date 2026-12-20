import { useState, useEffect } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { FiMapPin, FiCalendar, FiPrinter, FiX } from 'react-icons/fi'

const GALLERY_IMAGES = [
  '/images/caravane/event-1.jpg',
  '/images/caravane/event-2.jpg',
  '/images/caravane/event-3.jpg',
]

export default function Caravane() {
  const { t } = useTranslation()
  const { isAuthenticated, user } = useAuth()
  const [caravanes, setCaravanes] = useState([])
  const [myRegs, setMyRegs] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', academicLevel: 'Bac', city: '', orientationQuestion: '' })
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/caravanes').then(r => setCaravanes(r.data || [])).finally(() => setLoading(false))
    if (isAuthenticated) {
      axios.get('/api/caravanes/my-registrations').then(r => setMyRegs(r.data || [])).catch(() => {})
      setForm(f => ({ ...f, fullName: user?.nom || '', email: user?.email || '' }))
    }
  }, [isAuthenticated, user])

  async function register(e) {
    e.preventDefault()
    const res = await axios.post(`/api/caravanes/${selectedId}/register`, form)
    setMsg('Inscription à la caravane confirmée.')
    if (res.data?.registration) setMyRegs(prev => [res.data.registration, ...prev])
    setSelectedId(null)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }} className="no-print">
        <h1 style={{ color: 'white', marginBottom: 8 }}>GENZ Caravane Connect</h1>
        <p style={{ opacity: 0.85, maxWidth: 650, margin: '0 auto', fontSize: 14 }}>
          Caravanes physiques d'orientation dans les zones rurales et villes du Maroc — inscription, ateliers et suivi personnalisé
        </p>
      </div>

      <div className="container" style={{ padding: '32px 16px 64px' }}>
        {msg && <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: 14 }}>{msg}</div>}

        {loading ? <div className="spinner" /> : (
          <div className="grid-2" style={{ marginBottom: 32 }}>
            {caravanes.map(c => (
              <div key={c.id} className="card" style={{ borderTop: '4px solid var(--gold)' }}>
                <span className="badge badge-gold" style={{ marginBottom: 8 }}>{c.status}</span>
                <h2 style={{ color: 'var(--navy)', fontSize: '1.25rem', marginBottom: 8 }}>{c.title}</h2>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>{c.description}</p>
                <div style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiMapPin /> <strong>{c.city}</strong> ({c.region}) — {c.locationDetails}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiCalendar /> Du {c.startDate} au {c.endDate}</div>
                  <div><strong>Programme :</strong> {c.program}</div>
                  <div><strong>Ateliers :</strong> {c.workshops}</div>
                </div>
                <button onClick={() => setSelectedId(c.id)} className="btn btn-sm btn-primary">
                  S'inscrire à cette caravane
                </button>
              </div>
            ))}
          </div>
        )}

        {/* First Edition Photo Gallery */}
        <div className="card no-print" style={{ marginBottom: 32 }}>
          <h2 style={{ color: 'var(--navy)', marginBottom: 6 }}>{t('caravaneGallery.title')}</h2>
          <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 20 }}>{t('caravaneGallery.subtitle')}</p>
          <div className="grid-3" style={{ gap: 16 }}>
            {GALLERY_IMAGES.map((src, idx) => {
              const caption = (t('caravaneGallery.captions', { returnObjects: true }) || [])[idx] || ''
              return (
                <div
                  key={src}
                  onClick={() => setPreviewPhoto({ src, caption })}
                  style={{
                    cursor: 'pointer', borderRadius: 14, overflow: 'hidden',
                    border: '1px solid var(--gray-200)', background: 'var(--gray-50)',
                    transition: 'transform 0.2s',
                  }}
                >
                  <img
                    src={src}
                    alt={caption}
                    style={{ width: '100%', height: 220, objectFit: 'cover', display: 'block' }}
                  />
                  <div style={{ padding: '12px 14px', fontSize: 13, color: 'var(--navy)', fontWeight: 500 }}>
                    {caption}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {myRegs.length > 0 && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ color: 'var(--navy)' }}>Mes inscriptions & Suivi Post-Caravane</h3>
              <button onClick={() => window.print()} className="btn btn-sm btn-blue no-print"><FiPrinter /> Imprimer ma fiche</button>
            </div>
            {myRegs.map(r => (
              <div key={r.id} style={{ padding: 14, borderRadius: 12, background: 'var(--gray-50)', marginBottom: 10, fontSize: 13 }}>
                <div><strong>{r.fullName}</strong> ({r.city} · {r.academicLevel}) — Statut : {r.attended ? 'Présence confirmée' : 'Inscrit'}</div>
                {r.appointmentSlot && <div>Créneau rendez-vous : {r.appointmentSlot}</div>}
                {r.workshopsAttended && <div>Ateliers suivis : {r.workshopsAttended}</div>}
                {r.orientationRecommendations && <div>Recommandations : {r.orientationRecommendations}</div>}
                {r.followUpTasks && <div>Tâches de suivi : {r.followUpTasks}</div>}
              </div>
            ))}
          </div>
        )}

        {selectedId && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(13,31,92,0.55)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}>
            <div className="card" style={{ maxWidth: 500, width: '100%' }}>
              <h3 style={{ color: 'var(--navy)', marginBottom: 14 }}>Inscription à la Caravane</h3>
              <form onSubmit={register} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input required placeholder="Nom complet" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
                <input required type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                <input placeholder="Téléphone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                <select value={form.academicLevel} onChange={e => setForm({ ...form, academicLevel: e.target.value })}>
                  <option>Bac</option><option>Bac+1</option><option>Bac+2</option><option>Bac+3</option>
                </select>
                <input required placeholder="Ville / Commune" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
                <textarea rows={3} placeholder="Ta question d'orientation pour les conseillers..." value={form.orientationQuestion} onChange={e => setForm({ ...form, orientationQuestion: e.target.value })} />
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button type="button" onClick={() => setSelectedId(null)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--text)' }}>Annuler</button>
                  <button type="submit" className="btn btn-sm btn-primary">Confirmer l'inscription</button>
                </div>
              </form>
            </div>
          </div>
        )}
        {previewPhoto && (
          <div
            onClick={() => setPreviewPhoto(null)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(13,31,92,0.8)', zIndex: 2500,
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
            }}
          >
            <div className="card" style={{ maxWidth: 820, width: '100%', padding: 14, position: 'relative' }} onClick={e => e.stopPropagation()}>
              <button
                onClick={() => setPreviewPhoto(null)}
                aria-label="Close"
                style={{
                  position: 'absolute', top: 10, insetInlineEnd: 10,
                  background: 'var(--navy)', color: 'white', border: 'none',
                  borderRadius: '50%', width: 32, height: 32, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              ><FiX /></button>
              <img src={previewPhoto.src} alt={previewPhoto.caption} style={{ width: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 10 }} />
              <div style={{ padding: '10px 4px 2px', fontSize: 14, fontWeight: 600, color: 'var(--navy)', textAlign: 'center' }}>
                {previewPhoto.caption}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
