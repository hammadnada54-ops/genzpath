import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--navy)',
      color: 'rgba(255,255,255,0.75)',
      padding: '60px 24px 30px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Zellige accent top border */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        background: 'linear-gradient(90deg, var(--gold), var(--teal), var(--blue), var(--gold))',
        backgroundSize: '200% 100%',
        animation: 'shimmer 3s linear infinite',
      }} />

      {/* Decorative stars */}
      {['10%','30%','55%','80%','95%'].map((left, i) => (
        <div key={i} style={{
          position: 'absolute', top: 20, left,
          color: 'var(--gold)', opacity: 0.15,
          fontSize: [24,16,20,14,18][i],
          animation: `float ${[6,8,7,9,6.5][i]}s ease-in-out infinite`,
        }}>✦</div>
      ))}

      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, marginBottom: 48 }}>

          {/* Brand */}
          <div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'white', marginBottom: 8 }}>
              GENZ<span style={{ color: 'var(--gold)' }}>Path</span>
            </div>
            <div style={{ fontSize: 12, letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 16 }}>
              DISCOVER. CHOOSE. GROW.
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.6)' }}>
              Ton compagnon d'orientation au Maroc du Nord. 
              Trouve la voie qui correspond à tes passions.
            </p>
          </div>

          {/* Nav links */}
          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 16 }}>Explorer</div>
            {[
              ['/', 'Accueil'],
              ['/test', 'Test d\'orientation'],
              ['/etablissements', 'Formations & Écoles'],
              ['/metiers', 'Métiers & Débouchés'],
              ['/comparer', 'Comparer'],
              ['/evenements', 'Événements'],
            ].map(([to, label]) => (
              <Link key={to} to={to} style={{
                display: 'block', color: 'rgba(255,255,255,0.65)',
                textDecoration: 'none', fontSize: 14, marginBottom: 8,
                transition: 'color 0.2s',
              }}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.65)'}
              >{label}</Link>
            ))}
          </div>

          {/* Cities */}
          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 16 }}>Villes du Nord 🗺️</div>
            {['Tétouan', 'Tanger', 'Al Hoceima', 'Chefchaouen', 'Larache', 'Nador'].map(v => (
              <div key={v} style={{ fontSize: 14, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: 'var(--gold)' }}>◆</span>
                <span style={{ color: 'rgba(255,255,255,0.65)' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 16 }}>Contact</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', lineHeight: 2 }}>
              <div>📍 Maroc du Nord</div>
              <div>📧 contact@genzpath.ma</div>
              <div>🌐 www.genzpath.ma</div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              {['instagram', 'tiktok', 'linkedin'].map(s => (
                <div key={s} style={{
                  width: 36, height: 36, borderRadius: '50%',
                  border: '1px solid rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all 0.2s',
                  color: 'rgba(255,255,255,0.65)', fontSize: 16,
                }}>
                  {s === 'instagram' ? '📸' : s === 'tiktok' ? '🎵' : '💼'}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 12,
          fontSize: 13, color: 'rgba(255,255,255,0.4)',
        }}>
          <div>© 2026 GENZPath — Discover. Choose. Grow. 🌟</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>Fait avec ❤️ pour les jeunes du Maroc du Nord</span>
            <span style={{
              background: 'linear-gradient(135deg, #c9960c, #f0c842)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>✦</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </footer>
  )
}
