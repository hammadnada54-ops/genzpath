import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/',               label: 'Accueil' },
  { to: '/test',           label: '🧭 Test' },
  { to: '/concours',       label: '🏆 Concours' },
  { to: '/opportunites',   label: '🚀 Opportunités' },
  { to: '/preparation',    label: '📚 Prépa' },
  { to: '/etablissements', label: '🏛️ Écoles' },
  { to: '/caravane',       label: '🚐 Caravane' },
  { to: '/communaute',     label: '🤝 Communauté' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, user, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [location])

  const isHome = location.pathname === '/'

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      transition: 'all 0.3s ease',
      background: scrolled || !isHome
        ? 'rgba(255,255,255,0.97)'
        : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      boxShadow: scrolled ? '0 2px 30px rgba(26,47,107,0.12)' : 'none',
      padding: '0 20px',
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        height: scrolled ? 64 : 78,
        transition: 'height 0.3s ease',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <img
            src="/logo.png"
            alt="GENZPath"
            style={{ height: scrolled ? 40 : 50, transition: 'height 0.3s ease', objectFit: 'contain' }}
            onError={e => { e.target.style.display='none' }}
          />
          <div>
            <div style={{
              fontWeight: 800, fontSize: scrolled ? 19 : 22, lineHeight: 1,
              color: scrolled || !isHome ? 'var(--navy)' : 'white',
              transition: 'all 0.3s',
            }}>
              GENZ<span style={{ color: 'var(--gold)' }}>Path</span>
            </div>
            <div style={{
              fontSize: 9, fontWeight: 500, letterSpacing: '0.08em',
              color: scrolled || !isHome ? 'var(--muted)' : 'rgba(255,255,255,0.75)',
              transition: 'all 0.3s',
            }}>
              Discover. Choose. Grow.
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: 2, alignItems: 'center' }} className="desktop-nav">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                padding: '7px 10px',
                borderRadius: 50,
                textDecoration: 'none',
                fontSize: 13,
                whiteSpace: 'nowrap',
                fontWeight: isActive ? 600 : 400,
                color: isActive
                  ? 'var(--blue)'
                  : scrolled || !isHome ? 'var(--text)' : 'rgba(255,255,255,0.9)',
                background: isActive ? 'rgba(47,78,216,0.1)' : 'transparent',
                transition: 'all 0.2s',
              })}
            >{l.label}</NavLink>
          ))}

          {isAuthenticated ? (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 6 }}>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm" style={{ padding: '7px 14px' }}>
                {isAdmin ? '🛡️ Admin' : `🎓 ${user?.nom?.split(' ')[0] || 'Espace'}`}
              </Link>
              <button
                onClick={() => { logout(); navigate('/') }}
                style={{
                  border: '1px solid rgba(140,150,180,0.4)', borderRadius: 50,
                  background: 'transparent', padding: '6px 10px', cursor: 'pointer',
                  fontSize: 12, color: scrolled || !isHome ? 'var(--muted)' : 'white',
                }}
                title="Déconnexion"
              >✕</button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" style={{ marginLeft: 8, padding: '8px 16px' }}>
              Connexion
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen(o => !o)}
          style={{
            display: 'none', background: 'none', border: 'none',
            cursor: 'pointer', padding: 8,
            color: scrolled || !isHome ? 'var(--navy)' : 'white',
            fontSize: 24,
          }}
          className="mobile-menu-btn"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div style={{
          background: 'white', padding: '16px 24px 24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          borderTop: '1px solid var(--gray-100)',
          maxHeight: '80vh', overflowY: 'auto',
        }}>
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                display: 'block', padding: '11px 0',
                color: isActive ? 'var(--blue)' : 'var(--text)',
                textDecoration: 'none', fontWeight: isActive ? 600 : 400,
                borderBottom: '1px solid var(--gray-100)',
              })}
            >{l.label}</NavLink>
          ))}
          <Link to="/metiers" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)' }}>💼 Métiers</Link>
          <Link to="/comparer" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)' }}>⚖️ Comparer</Link>
          <Link to="/evenements" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)' }}>📅 Événements</Link>
          {isAuthenticated ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}>
                {isAdmin ? '🛡️ Tableau Admin' : '🎓 Mon Espace Étudiant'}
              </Link>
              <button onClick={() => { logout(); navigate('/') }} className="btn" style={{ marginTop: 8, width: '100%', justifyContent: 'center', background: 'var(--gray-100)' }}>
                Déconnexion
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}>
              🔐 Connexion / Inscription
            </Link>
          )}
        </div>
      )}

      <style>{`
        @media(max-width: 1120px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  )
}
