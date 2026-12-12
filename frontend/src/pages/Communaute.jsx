import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiThumbsUp, FiMapPin } from 'react-icons/fi'

export default function Communaute() {
  const { isAuthenticated } = useAuth()
  const [tab, setTab] = useState('posts')
  const [posts, setPosts] = useState([])
  const [mentors, setMentors] = useState([])
  const [category, setCategory] = useState('')
  const [newPost, setNewPost] = useState({ category: 'ORIENTATION', title: '', content: '' })
  const [mentorModal, setMentorModal] = useState(null)
  const [mentorReq, setMentorReq] = useState({ subject: '', message: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    loadPosts()
    axios.get('/api/communaute/mentors').then(r => setMentors(r.data || [])).catch(() => {})
  }, [category])

  async function loadPosts() {
    const res = await axios.get('/api/communaute/posts', { params: category ? { category } : {} })
    setPosts(res.data || [])
  }

  async function submitPost(e) {
    e.preventDefault()
    await axios.post('/api/communaute/posts', newPost)
    setNewPost({ category: 'ORIENTATION', title: '', content: '' })
    setMsg('Ton message a été soumis et sera publié après validation par un administrateur.')
    setTimeout(() => setMsg(''), 5000)
  }

  async function likePost(id) {
    const res = await axios.post(`/api/communaute/posts/${id}/like`)
    setPosts(prev => prev.map(p => p.id === id ? res.data : p))
  }

  async function sendMentorReq(e) {
    e.preventDefault()
    await axios.post(`/api/communaute/mentors/${mentorModal.id}/request`, mentorReq)
    setMentorModal(null)
    setMentorReq({ subject: '', message: '' })
    setMsg('Ta demande de mentorat a été envoyée (soumise à modération).')
    setTimeout(() => setMsg(''), 4000)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '40px 20px', textAlign: 'center', color: 'white' }}>
        <h1 style={{ color: 'white', marginBottom: 8 }}>Communauté & Mentorat</h1>
        <p style={{ opacity: 0.85, maxWidth: 620, margin: '0 auto', fontSize: 14 }}>
          Échange avec d'autres étudiants du Nord, partage ton expérience et connecte-toi avec des mentors vérifiés
        </p>
      </div>

      <div className="container" style={{ padding: '32px 16px 64px' }}>
        {msg && <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: 14 }}>{msg}</div>}

        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          <button onClick={() => setTab('posts')} className={`btn btn-sm ${tab === 'posts' ? 'btn-blue' : ''}`} style={{ background: tab === 'posts' ? undefined : 'white', color: tab === 'posts' ? 'white' : 'var(--text)', border: '1.5px solid var(--gray-200)' }}>
            Discussions & Témoignages
          </button>
          <button onClick={() => setTab('mentors')} className={`btn btn-sm ${tab === 'mentors' ? 'btn-blue' : ''}`} style={{ background: tab === 'mentors' ? undefined : 'white', color: tab === 'mentors' ? 'white' : 'var(--text)', border: '1.5px solid var(--gray-200)' }}>
            Trouver un Mentor ({mentors.length})
          </button>
        </div>

        {tab === 'posts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {isAuthenticated ? (
              <div className="card">
                <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Publier une question ou un témoignage (modéré)</h3>
                <form onSubmit={submitPost} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <input required placeholder="Titre de votre publication" value={newPost.title} onChange={e => setNewPost({ ...newPost, title: e.target.value })} />
                    <select value={newPost.category} onChange={e => setNewPost({ ...newPost, category: e.target.value })}>
                      <option value="ORIENTATION">Orientation</option>
                      <option value="EXPERIENCE">Expérience & Témoignage</option>
                      <option value="Q_AND_A">Questions / Réponses</option>
                      <option value="CONCOURS">Concours</option>
                      <option value="ADVICE">Conseils d'études</option>
                    </select>
                  </div>
                  <textarea required rows={3} placeholder="Partagez votre question ou expérience..." value={newPost.content} onChange={e => setNewPost({ ...newPost, content: e.target.value })} />
                  <button type="submit" className="btn btn-sm btn-primary" style={{ alignSelf: 'flex-start' }}>Envoyer pour modération</button>
                </form>
              </div>
            ) : (
              <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <span style={{ color: 'var(--muted)' }}>Connecte-toi pour publier une question ou contacter un mentor.</span>
                <Link to="/login" className="btn btn-sm btn-blue">Se connecter</Link>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['', 'ORIENTATION', 'EXPERIENCE', 'Q_AND_A', 'CONCOURS', 'ADVICE'].map(c => (
                <button key={c} onClick={() => setCategory(c)} style={{
                  padding: '6px 14px', borderRadius: 50, fontSize: 12, cursor: 'pointer',
                  border: '1px solid var(--gray-200)', background: category === c ? 'var(--navy)' : 'white',
                  color: category === c ? 'white' : 'var(--text)',
                }}>{c || 'Toutes catégories'}</button>
              ))}
            </div>

            {posts.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>Aucune publication approuvée dans cette catégorie pour le moment.</div>
            ) : posts.map(p => (
              <div key={p.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                  <span className="badge badge-blue">{p.category}</span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>Par {p.authorName}</span>
                </div>
                <h3 style={{ color: 'var(--navy)', marginBottom: 6 }}>{p.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text)', marginBottom: 12 }}>{p.content}</p>
                <button onClick={() => likePost(p.id)} style={{ border: '1px solid var(--gray-200)', background: 'var(--gray-50)', padding: '6px 12px', borderRadius: 50, cursor: 'pointer', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FiThumbsUp /> Utile ({p.likesCount || 0})
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'mentors' && (
          <div className="grid-auto">
            {mentors.map(m => (
              <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <span className="badge badge-gold" style={{ marginBottom: 8 }}>{m.professionalField}</span>
                  <h3 style={{ color: 'var(--navy)', marginBottom: 4 }}>{m.fullName}</h3>
                  <div style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 600, marginBottom: 6 }}>{m.currentStatus}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span>{m.educationalBackground}</span> · <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}><FiMapPin /> {m.city}</span> · <span>{m.experienceYears} ans d'exp.</span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text)', marginBottom: 10 }}>{m.bio}</p>
                  <div style={{ fontSize: 12, color: 'var(--teal)' }}><strong>Accompagnement :</strong> {m.guidanceAreas}</div>
                </div>
                {isAuthenticated && (
                  <button onClick={() => setMentorModal(m)} className="btn btn-sm btn-primary" style={{ marginTop: 16 }}>
                    Demander un échange
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {mentorModal && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(13,31,92,0.55)', zIndex: 2000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}>
            <div className="card" style={{ maxWidth: 480, width: '100%' }}>
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Contacter {mentorModal.fullName}</h3>
              <form onSubmit={sendMentorReq} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input required placeholder="Sujet de votre demande" value={mentorReq.subject} onChange={e => setMentorReq({ ...mentorReq, subject: e.target.value })} />
                <textarea required rows={3} placeholder="Présentez votre parcours et votre question..." value={mentorReq.message} onChange={e => setMentorReq({ ...mentorReq, message: e.target.value })} />
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setMentorModal(null)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--text)' }}>Annuler</button>
                  <button type="submit" className="btn btn-sm btn-primary">Envoyer la demande</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
