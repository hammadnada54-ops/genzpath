import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FiMenu, FiX, FiLogOut, FiUser, FiShield, FiGlobe } from 'react-icons/fi'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, user, logout } = useAuth()

  const links = [
    { to: '/',               label: t('nav.home') },
    { to: '/test',           label: t('nav.test') },
    { to: '/concours',       label: t('nav.concours') },
    { to: '/opportunites',   label: t('nav.opportunites') },
    { to: '/preparation',    label: t('nav.preparation') },
    { to: '/etablissements', label: t('nav.etablissements') },
    { to: '/caravane',       label: t('nav.caravane') },
    { to: '/communaute',     label: t('nav.communaute') },
    { to: '/genzpass',       label: 'GENZpass' },
  ]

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
      background: scrolled || !isHome ? 'rgba(255,255,255,0.98)' : 'transparent',
      backdropFilter: scrolled ? 'blur(16px)' : 'none',
      boxShadow: scrolled ? '0 2px 24px rgba(26,47,107,0.1)' : 'none',
      padding: '0 16px',
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
        height: scrolled ? 64 : 76,
        transition: 'height 0.3s ease',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
          <img
            src="/logo.png"
            alt="GENZPath"
            style={{ height: scrolled ? 38 : 46, transition: 'height 0.3s ease', objectFit: 'contain' }}
            onError={e => { e.target.style.display = 'none' }}
          />
          <div>
            <div style={{
              fontWeight: 800, fontSize: scrolled ? 18 : 21, lineHeight: 1,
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

          {/* Language Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginInlineStart: 6 }}>
            <FiGlobe size={14} color={scrolled || !isHome ? 'var(--muted)' : 'white'} />
            <select
              aria-label="Language"
              value={i18n.language}
              onChange={e => i18n.changeLanguage(e.target.value)}
              style={{
                width: 'auto', padding: '5px 8px', fontSize: 12, fontWeight: 600,
                borderRadius: 8, cursor: 'pointer',
                background: scrolled || !isHome ? 'var(--gray-50)' : 'rgba(255,255,255,0.15)',
                color: scrolled || !isHome ? 'var(--navy)' : 'white',
                border: '1px solid rgba(140,150,180,0.35)',
              }}
            >
              <option value="fr" style={{ color: 'var(--navy)' }}>FR</option>
              <option value="ar" style={{ color: 'var(--navy)' }}>AR</option>
              <option value="en" style={{ color: 'var(--navy)' }}>EN</option>
            </select>
          </div>

          {isAuthenticated ? (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginInlineStart: 8 }}>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm" style={{ padding: '7px 14px' }}>
                {isAdmin ? <><FiShield /> {t('nav.admin')}</> : <><FiUser /> {user?.nom?.split(' ')[0] || t('nav.space')}</>}
              </Link>
              <button
                onClick={() => { logout(); navigate('/') }}
                style={{
                  border: '1px solid rgba(140,150,180,0.4)', borderRadius: 50,
                  background: 'transparent', padding: '7px 10px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center',
                  color: scrolled || !isHome ? 'var(--muted)' : 'white',
                }}
                title={t('nav.logout')}
              ><FiLogOut size={14} /></button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm" style={{ marginInlineStart: 8, padding: '8px 16px' }}>
              {t('nav.login')}
            </Link>
          )}
        </div>

        {/* Mobile controls */}
        <div style={{ display: 'none', alignItems: 'center', gap: 8 }} className="mobile-menu-btn">
          <select
            aria-label="Language"
            value={i18n.language}
            onChange={e => i18n.changeLanguage(e.target.value)}
            style={{
              width: 'auto', padding: '4px 6px', fontSize: 12, fontWeight: 600,
              borderRadius: 8,
              background: scrolled || !isHome ? 'var(--gray-50)' : 'rgba(255,255,255,0.18)',
              color: scrolled || !isHome ? 'var(--navy)' : 'white',
              border: '1px solid rgba(140,150,180,0.35)',
            }}
          >
            <option value="fr" style={{ color: 'var(--navy)' }}>FR</option>
            <option value="ar" style={{ color: 'var(--navy)' }}>AR</option>
            <option value="en" style={{ color: 'var(--navy)' }}>EN</option>
          </select>
          <button
            onClick={() => setOpen(o => !o)}
            aria-label="Menu"
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 6,
              color: scrolled || !isHome ? 'var(--navy)' : 'white', fontSize: 22, display: 'flex',
            }}
          >
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div style={{
          background: 'white', padding: '12px 20px 20px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
          borderTop: '1px solid var(--gray-100)',
          maxHeight: '80vh', overflowY: 'auto',
          borderRadius: '0 0 16px 16px',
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
                borderBottom: '1px solid var(--gray-100)', fontSize: 14,
              })}
            >{l.label}</NavLink>
          ))}
          <Link to="/metiers" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)', fontSize: 14 }}>{t('nav.metiers')}</Link>
          <Link to="/comparer" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)', fontSize: 14 }}>{t('nav.comparer')}</Link>
          <Link to="/evenements" style={{ display: 'block', padding: '11px 0', color: 'var(--text)', textDecoration: 'none', borderBottom: '1px solid var(--gray-100)', fontSize: 14 }}>{t('nav.evenements')}</Link>
          {isAuthenticated ? (
            <>
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary" style={{ marginTop: 14, width: '100%' }}>
                {isAdmin ? t('nav.admin') : t('nav.space')}
              </Link>
              <button onClick={() => { logout(); navigate('/') }} className="btn" style={{ marginTop: 8, width: '100%', background: 'var(--gray-100)', color: 'var(--navy)' }}>
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ marginTop: 14, width: '100%' }}>
              {t('nav.login')}
            </Link>
          )}
        </div>
      )}

      <style>{`
        @media(max-width: 1120px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </nav>
  )
}
