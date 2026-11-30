import { useState, useEffect, Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const Hero3D = lazy(() => import('../components/Hero3D'))

const API = '/api'

// ── Animated counter ──
function Counter({ target, suffix = '' }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const duration = 1800
    const step = target / (duration / 16)
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(timer) }
      else setVal(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target])
  return <span>{val}{suffix}</span>
}

// ── Zellige pattern SVG ──
function ZelligeSVG({ size = 200, opacity = 0.08 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ opacity }}>
      <defs>
        <pattern id="zellige" x="0" y="0" width="25" height="25" patternUnits="userSpaceOnUse">
          <polygon points="12.5,0 25,12.5 12.5,25 0,12.5" fill="none" stroke="currentColor" strokeWidth="0.8"/>
          <polygon points="12.5,4 21,12.5 12.5,21 4,12.5" fill="none" stroke="currentColor" strokeWidth="0.5"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#zellige)" />
    </svg>
  )
}

// ── Feature Card ──
function FeatureCard({ icon, title, desc, to, color, delay = 0 }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Link
      to={to}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'block', textDecoration: 'none',
        background: hovered ? `linear-gradient(135deg, ${color}15, ${color}08)` : 'white',
        border: hovered ? `1.5px solid ${color}40` : '1.5px solid var(--gray-200)',
        borderRadius: 20, padding: '28px 24px',
        transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
        transform: hovered ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
        boxShadow: hovered ? `0 20px 50px ${color}22` : 'var(--shadow-sm)',
        animationDelay: `${delay}ms`,
        cursor: 'pointer',
      }}
    >
      <div style={{
        width: 56, height: 56, borderRadius: 14,
        background: `${color}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 26, marginBottom: 16,
        transition: 'transform 0.3s',
        transform: hovered ? 'scale(1.1) rotate(5deg)' : 'scale(1)',
      }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--navy)', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{desc}</div>
      <div style={{
        marginTop: 16, display: 'flex', alignItems: 'center', gap: 4,
        color, fontSize: 13, fontWeight: 600,
        opacity: hovered ? 1 : 0, transform: hovered ? 'translateX(0)' : 'translateX(-8px)',
        transition: 'all 0.3s',
      }}>
        Explorer <span>→</span>
      </div>
    </Link>
  )
}

// ── Filiere pill card ──
function FiliereCard({ f }) {
  const [hov, setHov] = useState(false)
  return (
    <Link
      to={`/etablissements?filiereId=${f.id}`}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 10, padding: '20px 16px',
        background: hov ? f.couleur || 'var(--blue)' : 'white',
        border: `2px solid ${hov ? (f.couleur||'var(--blue)') : 'var(--gray-200)'}`,
        borderRadius: 16, textDecoration: 'none', cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: hov ? 'translateY(-6px)' : 'none',
        boxShadow: hov ? `0 15px 40px ${f.couleur||'#2f4ed8'}33` : 'var(--shadow-sm)',
      }}
    >
      <span style={{ fontSize: 32, lineHeight: 1 }}>{f.icone}</span>
      <span style={{
        fontSize: 13, fontWeight: 600, textAlign: 'center',
        color: hov ? 'white' : 'var(--navy)',
        transition: 'color 0.3s',
      }}>{f.nom}</span>
    </Link>
  )
}

export default function Home() {
  const [filieres, setFilieres] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get(`${API}/filieres/populaires`)
      .then(r => setFilieres(r.data))
      .catch(() => {
        // Fallback data for demo
        setFilieres([
          { id:1, code:'cybersecurite', nom:'Cybersécurité', icone:'🛡️', couleur:'#1a3a6b' },
          { id:2, code:'developpement', nom:'Développement', icone:'💻', couleur:'#2f4ed8' },
          { id:5, code:'gestion', nom:'Commerce & Gestion', icone:'📊', couleur:'#c9960c' },
          { id:6, code:'sante', nom:'Santé', icone:'❤️', couleur:'#e63946' },
          { id:7, code:'ingenierie', nom:'Ingénierie', icone:'⚙️', couleur:'#457b9d' },
        ])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* ═══════════════════════════════
          HERO SECTION — Full 3D immersive
          ═══════════════════════════════ */}
      <section style={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex', alignItems: 'center',
        background: 'var(--g-hero)',
        overflow: 'hidden',
        paddingTop: 80,
      }}>
        {/* 3D Background canvas */}
        <Suspense fallback={null}>
          <Hero3D />
        </Suspense>

        {/* Zellige overlays */}
        <div style={{ position: 'absolute', top: 20, right: -40, color: 'white' }}>
          <ZelligeSVG size={300} opacity={0.06} />
        </div>
        <div style={{ position: 'absolute', bottom: -40, left: -60, color: 'var(--gold)' }}>
          <ZelligeSVG size={280} opacity={0.07} />
        </div>

        {/* Hero content */}
        <div style={{
          position: 'relative', zIndex: 10,
          maxWidth: 1200, margin: '0 auto', padding: '0 24px',
          width: '100%',
        }}>
          <div style={{ maxWidth: 680 }}>
            {/* Tagline badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.12)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 50, padding: '8px 16px',
              marginBottom: 28,
              color: 'rgba(255,255,255,0.9)',
              fontSize: 13, fontWeight: 500,
            }}>
              <span style={{ fontSize: 16 }}>🌟</span>
              Plateforme d'orientation pour les lycéens du Maroc du Nord
            </div>

            {/* Main title */}
            <h1 style={{
              color: 'white', fontWeight: 900, lineHeight: 1.1,
              fontSize: 'clamp(2.2rem, 6vw, 4rem)',
              marginBottom: 24,
              textShadow: '0 2px 20px rgba(0,0,0,0.3)',
            }}>
              Après le bac...<br />
              <span style={{
                background: 'linear-gradient(135deg, #f0c842, #c9960c)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Quelle direction{' '}
              </span>
              choisir ?
            </h1>

            <p style={{
              fontSize: 18, lineHeight: 1.8,
              color: 'rgba(255,255,255,0.85)',
              marginBottom: 36, maxWidth: 540,
            }}>
              GENZPath t'accompagne pour découvrir le parcours qui te correspond,
              explorer les formations, comparer les établissements du Nord du Maroc et 
              bâtir ton avenir professionnel.
            </p>

            {/* CTA buttons */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <Link to="/test" className="btn btn-primary" style={{ fontSize: 16, padding: '16px 32px' }}>
                🧭 Commencer mon test
              </Link>
              <Link to="/etablissements" className="btn btn-outline">
                Voir les formations →
              </Link>
            </div>

            {/* Stats */}
            <div style={{
              display: 'flex', gap: 36, marginTop: 48,
              borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 32,
              flexWrap: 'wrap',
            }}>
              {[
                { n: 9, s: '+', label: 'Établissements' },
                { n: 7, s: '', label: 'Filières' },
                { n: 17, s: '+', label: 'Métiers' },
                { n: 3, s: '', label: 'Villes du Nord' },
              ].map(({ n, s, label }) => (
                <div key={label}>
                  <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--gold-lt)', lineHeight: 1 }}>
                    <Counter target={n} suffix={s} />
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 80" fill="var(--cream)" preserveAspectRatio="none" style={{ display: 'block' }}>
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* ═══════════════════════════════
          FEATURES SECTION
          ═══════════════════════════════ */}
      <section className="section zellige-bg" style={{ background: 'var(--cream)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ color: 'var(--gold)', fontSize: 13, fontWeight: 600, letterSpacing: '0.15em', marginBottom: 12 }}>
              ✦ TOUT CE QU'IL VOUS FAUT ✦
            </div>
            <h2 style={{ color: 'var(--navy)', marginBottom: 16 }}>
              Tout pour réussir ton{' '}
              <span className="text-gradient-blue">orientation</span>
            </h2>
            <p style={{ color: 'var(--muted)', maxWidth: 500, margin: '0 auto', fontSize: 16 }}>
              De la découverte à la décision, GENZPath t'offre les outils pour prendre le bon chemin.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 20 }}>
            {[
              { icon: '🧭', title: 'Test d\'orientation', desc: 'Répondez à quelques questions et découvrez les filières qui vous correspondent le mieux.', to: '/test', color: '#2f4ed8', delay: 0 },
              { icon: '🏛️', title: 'Formations & Écoles', desc: 'Explorez toutes les formations disponibles au Maroc du Nord avec filtres avancés.', to: '/etablissements', color: '#0ea5a0', delay: 100 },
              { icon: '⚖️', title: 'Comparer', desc: 'Comparez deux établissements côte à côte pour prendre la meilleure décision.', to: '/comparer', color: '#c9960c', delay: 200 },
              { icon: '💼', title: 'Métiers & Débouchés', desc: 'Explorez les opportunités professionnelles et les salaires par filière.', to: '/metiers', color: '#e63946', delay: 300 },
            ].map(f => (
              <FeatureCard key={f.to} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          POPULAR TRACKS SECTION
          ═══════════════════════════════ */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 50 }}>
            <div style={{ color: 'var(--gold)', fontSize: 13, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 12 }}>
              ✦ LES PLUS POPULAIRES ✦
            </div>
            <h2 style={{ color: 'var(--navy)' }}>
              Filières les plus choisies
            </h2>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
              {filieres.map(f => <FiliereCard key={f.id} f={f} />)}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/etablissements" className="btn btn-blue">
              Voir toutes les formations →
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════
          NORTH MOROCCO SECTION — Visual map
          ═══════════════════════════════ */}
      <section className="section" style={{
        background: 'linear-gradient(135deg, #0d1f5c 0%, #1a3a9f 60%, #0ea5a0 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: 0, right: 0, color: 'white' }}>
          <ZelligeSVG size={350} opacity={0.05} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="north-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center' }}>
            <div>
              <div style={{ color: 'var(--gold)', fontSize: 13, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 16 }}>
                ✦ MAROC DU NORD ✦
              </div>
              <h2 style={{ color: 'white', marginBottom: 20 }}>
                Ton avenir commence<br />
                <span style={{
                  background: 'linear-gradient(135deg, #f0c842, #c9960c)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>ici, au Nord</span>
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 16, lineHeight: 1.8, marginBottom: 32 }}>
                De Tanger à Al Hoceima, en passant par Tétouan et Chefchaouen —
                le Maroc du Nord regorge d'opportunités académiques et professionnelles 
                pour les jeunes de la région.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { city: 'Tanger', desc: 'Hub économique et universitaire', icon: '🏙️' },
                  { city: 'Tétouan', desc: 'Centre technologique et culturel', icon: '🎓' },
                  { city: 'Al Hoceima', desc: 'Pôle émergeant du Rif', icon: '🌊' },
                ].map(({ city, desc, icon }) => (
                  <div key={city} style={{
                    display: 'flex', alignItems: 'center', gap: 16,
                    background: 'rgba(255,255,255,0.08)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: 12, padding: '14px 20px',
                  }}>
                    <span style={{ fontSize: 24 }}>{icon}</span>
                    <div>
                      <div style={{ color: 'white', fontWeight: 600 }}>{city}</div>
                      <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Decorative side */}
            <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
              {/* Animated decorative circles */}
              {[
                { size: 280, color: 'rgba(14,165,160,0.15)', delay: 0 },
                { size: 200, color: 'rgba(201,150,12,0.12)', delay: 1 },
                { size: 140, color: 'rgba(47,78,216,0.2)', delay: 2 },
              ].map(({ size, color, delay }, i) => (
                <div key={i} style={{
                  position: 'absolute',
                  width: size, height: size,
                  borderRadius: '50%',
                  background: color,
                  border: '1px solid rgba(255,255,255,0.1)',
                  animation: `float ${6 + delay}s ease-in-out infinite`,
                  animationDelay: `${delay * 0.5}s`,
                }} />
              ))}
              {/* Center star */}
              <div style={{
                position: 'relative', zIndex: 1,
                width: 100, height: 100,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 60,
                animation: 'float 5s ease-in-out infinite',
              }}>
                ⭐
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-15px); }
          }
          @media(max-width: 768px) {
            .north-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </section>

      {/* ═══════════════════════════════
          CTA SECTION
          ═══════════════════════════════ */}
      <section className="section" style={{ background: 'var(--cream)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          {/* Gold star divider */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 48 }}>
            <div style={{ height: 1, width: 80, background: 'linear-gradient(to right, transparent, var(--gold))' }} />
            <span style={{ color: 'var(--gold)', fontSize: 20 }}>✦</span>
            <div style={{ height: 1, width: 80, background: 'linear-gradient(to left, transparent, var(--gold))' }} />
          </div>

          <h2 style={{ color: 'var(--navy)', marginBottom: 20 }}>
            Prêt à trouver ta voie ?
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: 17, maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
            En seulement 3 minutes, découvrez les filières, les formations et les métiers 
            qui correspondent à ton profil.
          </p>
          <Link to="/test" className="btn btn-primary" style={{ fontSize: 17, padding: '18px 40px' }}>
            🎯 Commencer le test maintenant
          </Link>
          <div style={{ marginTop: 20, color: 'var(--muted)', fontSize: 13 }}>
            Gratuit · Sans inscription · Résultats immédiats
          </div>
        </div>
      </section>
    </div>
  )
}
