import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { FiCompass, FiBookOpen, FiSliders, FiBriefcase, FiArrowRight, FiMapPin } from 'react-icons/fi'

const API = '/api'

function Counter({ target, suffix = '' }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const duration = 1400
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

function ZelligeSVG({ size = 220, opacity = 0.06 }) {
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

function FeatureCard({ Icon, title, desc, to, color }) {
  return (
    <Link to={to} className="card" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: `${color}14`, color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22, marginBottom: 16,
        }}>
          <Icon />
        </div>
        <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--navy)', marginBottom: 8 }}>{title}</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{desc}</div>
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 6, color, fontSize: 13, fontWeight: 600 }}>
        Explorer <FiArrowRight />
      </div>
    </Link>
  )
}

function FiliereCard({ f }) {
  return (
    <Link
      to={`/etablissements?filiereId=${f.id}`}
      className="card"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: 10, padding: '22px 16px', textDecoration: 'none', textAlign: 'center',
        borderTop: `3px solid ${f.couleur || 'var(--blue)'}`,
      }}
    >
      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--navy)' }}>{f.nom}</span>
      <span style={{ fontSize: 12, color: 'var(--muted)' }}>Voir les formations</span>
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
        setFilieres([
          { id: 1, code: 'cybersecurite', nom: 'Cybersécurité', couleur: '#1a3a6b' },
          { id: 2, code: 'developpement', nom: 'Développement', couleur: '#2f4ed8' },
          { id: 5, code: 'gestion', nom: 'Commerce & Gestion', couleur: '#c9960c' },
          { id: 6, code: 'sante', nom: 'Santé', couleur: '#e63946' },
          { id: 7, code: 'ingenierie', nom: 'Ingénierie', couleur: '#457b9d' },
        ])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* HERO SECTION (Clean, Professional, No 3D) */}
      <section style={{
        position: 'relative',
        minHeight: '88vh',
        display: 'flex', alignItems: 'center',
        background: 'var(--g-hero)',
        overflow: 'hidden',
        paddingTop: 100,
        paddingBottom: 90,
      }}>
        <div style={{ position: 'absolute', top: 20, right: -40, color: 'white', pointerEvents: 'none' }}>
          <ZelligeSVG size={280} opacity={0.05} />
        </div>
        <div style={{ position: 'absolute', bottom: -40, left: -40, color: 'var(--gold)', pointerEvents: 'none' }}>
          <ZelligeSVG size={240} opacity={0.06} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 680 }}>
            <div style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.22)',
              borderRadius: 50, padding: '6px 16px',
              marginBottom: 24,
              color: 'rgba(255,255,255,0.92)',
              fontSize: 12, fontWeight: 600, letterSpacing: '0.04em',
            }}>
              Plateforme d'orientation — Maroc du Nord
            </div>

            <h1 style={{ color: 'white', fontWeight: 800, marginBottom: 20 }}>
              Après le bac...<br />
              <span className="text-gradient">Quelle direction </span>choisir ?
            </h1>

            <p style={{
              fontSize: 'clamp(15px, 2vw, 17px)', lineHeight: 1.75,
              color: 'rgba(255,255,255,0.86)',
              marginBottom: 32, maxWidth: 540,
            }}>
              GENZPath t'accompagne pour découvrir le parcours qui te correspond,
              explorer les formations, suivre les concours et bâtir ton avenir professionnel.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/test" className="btn btn-primary">
                Commencer mon test <FiArrowRight />
              </Link>
              <Link to="/concours" className="btn btn-outline">
                Explorer les concours
              </Link>
            </div>

            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: 20, marginTop: 44,
              borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: 28,
            }}>
              {[
                { n: 9, s: '+', label: 'Établissements' },
                { n: 7, s: '', label: 'Filières' },
                { n: 17, s: '+', label: 'Métiers' },
                { n: 3, s: '', label: 'Villes du Nord' },
              ].map(({ n, s, label }) => (
                <div key={label}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--gold-lt)', lineHeight: 1 }}>
                    <Counter target={n} suffix={s} />
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, pointerEvents: 'none' }}>
          <svg viewBox="0 0 1440 70" fill="var(--cream)" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: 48 }}>
            <path d="M0,35 C360,70 1080,0 1440,35 L1440,70 L0,70 Z" />
          </svg>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section zellige-bg" style={{ background: 'var(--cream)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ color: 'var(--gold)', fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', marginBottom: 10 }}>
              SERVICES PRINCIPAUX
            </div>
            <h2 style={{ color: 'var(--navy)', marginBottom: 12 }}>
              Tout pour réussir ton <span className="text-gradient-blue">orientation</span>
            </h2>
            <p style={{ color: 'var(--muted)', maxWidth: 520, margin: '0 auto', fontSize: 15 }}>
              De la découverte à la décision, GENZPath t'offre les outils pour prendre le bon chemin.
            </p>
          </div>

          <div className="grid-4">
            <FeatureCard Icon={FiCompass} title="Test d'orientation" desc="Réponds à quelques questions et découvre les filières qui te correspondent." to="/test" color="#2f4ed8" />
            <FeatureCard Icon={FiBookOpen} title="Formations & Écoles" desc="Explore les formations disponibles au Maroc du Nord avec filtres avancés." to="/etablissements" color="#0ea5a0" />
            <FeatureCard Icon={FiSliders} title="Comparer" desc="Compare deux établissements côte à côte pour prendre la meilleure décision." to="/comparer" color="#c9960c" />
            <FeatureCard Icon={FiBriefcase} title="Métiers & Débouchés" desc="Explore les opportunités professionnelles et les salaires par filière." to="/metiers" color="#e63946" />
          </div>
        </div>
      </section>

      {/* POPULAR TRACKS */}
      <section className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ color: 'var(--gold)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 10 }}>
              LES PLUS POPULAIRES
            </div>
            <h2 style={{ color: 'var(--navy)' }}>Filières les plus choisies</h2>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16 }}>
              {filieres.map(f => <FiliereCard key={f.id} f={f} />)}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 36 }}>
            <Link to="/etablissements" className="btn btn-blue">
              Voir toutes les formations <FiArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* NORTH MOROCCO SECTION */}
      <section className="section" style={{ background: 'var(--g-hero)', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="grid-2" style={{ alignItems: 'center', gap: 40 }}>
            <div>
              <div style={{ color: 'var(--gold-lt)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', marginBottom: 12 }}>
                MAROC DU NORD
              </div>
              <h2 style={{ color: 'white', marginBottom: 16 }}>
                Ton avenir commence <span className="text-gradient">ici, au Nord</span>
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, lineHeight: 1.75, marginBottom: 24 }}>
                De Tanger à Al Hoceima, en passant par Tétouan et Chefchaouen — le Maroc du Nord offre un écosystème universitaire et professionnel en pleine croissance.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { city: 'Tanger', desc: 'Hub économique et universitaire' },
                { city: 'Tétouan', desc: 'Centre technologique et culturel' },
                { city: 'Al Hoceima', desc: 'Pôle émergent du Rif' },
              ].map(({ city, desc }) => (
                <div key={city} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 12, padding: '14px 18px',
                }}>
                  <FiMapPin color="#f0c842" size={20} />
                  <div>
                    <div style={{ color: 'white', fontWeight: 600, fontSize: 15 }}>{city}</div>
                    <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="section" style={{ background: 'var(--cream)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ color: 'var(--navy)', marginBottom: 14 }}>Prêt à trouver ta voie ?</h2>
          <p style={{ color: 'var(--muted)', fontSize: 16, maxWidth: 500, margin: '0 auto 28px', lineHeight: 1.7 }}>
            En quelques minutes, découvre les filières, les formations et les métiers qui correspondent à ton profil.
          </p>
          <Link to="/test" className="btn btn-primary">
            Commencer le test maintenant <FiArrowRight />
          </Link>
          <div style={{ marginTop: 16, color: 'var(--muted)', fontSize: 12 }}>
            Gratuit · Sans inscription · Résultats immédiats
          </div>
        </div>
      </section>
    </div>
  )
}
