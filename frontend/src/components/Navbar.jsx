import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const links = [
  { to: '/',               label: 'Accueil' },
  { to: '/test',           label: '🧭 Mon Test' },
  { to: '/etablissements', label: '🏛️ Formations' },
  { to: '/metiers',        label: '💼 Métiers' },
  { to: '/comparer',       label: '⚖️ Comparer' },
  { to: '/evenements',     label: '📅 Événements' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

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
      padding: '0 24px',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        height: scrolled ? 64 : 80,
        transition: 'height 0.3s ease',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img
            src="/logo.png"
            alt="GENZPath"
            style={{ height: scrolled ? 44 : 56, transition: 'height 0.3s ease', objectFit: 'contain' }}
            onError={e => { e.target.style.display='none' }}
          />
          <div>
            <div style={{
              fontWeight: 800, fontSize: scrolled ? 20 : 24, lineHeight: 1,
              color: scrolled || !isHome ? 'var(--navy)' : 'white',
              transition: 'all 0.3s',
            }}>
              GENZ<span style={{ color: 'var(--gold)' }}>Path</span>
            </div>
            <div style={{
              fontSize: 10, fontWeight: 500, letterSpacing: '0.08em',
              color: scrolled || !isHome ? 'var(--muted)' : 'rgba(255,255,255,0.75)',
              transition: 'all 0.3s',
            }}>
              Discover. Choose. Grow.
            </div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} className="desktop-nav">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                padding: '8px 14px',
                borderRadius: 50,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                color: isActive
                  ? 'var(--blue)'
                  : scrolled || !isHome ? 'var(--text)' : 'rgba(255,255,255,0.9)',
                background: isActive ? 'rgba(47,78,216,0.1)' : 'transparent',
                transition: 'all 0.2s',
              })}
            >{l.label}</NavLink>
          ))}
          <Link to="/test" className="btn btn-primary btn-sm" style={{ marginLeft: 8 }}>
            Commencer →
          </Link>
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
        }}>
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                display: 'block', padding: '12px 0',
                color: isActive ? 'var(--blue)' : 'var(--text)',
                textDecoration: 'none', fontWeight: isActive ? 600 : 400,
                borderBottom: '1px solid var(--gray-100)',
              })}
            >{l.label}</NavLink>
          ))}
          <Link to="/test" className="btn btn-primary" style={{ marginTop: 16, width: '100%', justifyContent: 'center' }}>
            Commencer mon test →
          </Link>
        </div>
      )}

      <style>{`
        @media(max-width: 900px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  )
}
