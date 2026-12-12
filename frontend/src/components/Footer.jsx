import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer style={{
      background: 'var(--navy)',
      color: 'rgba(255,255,255,0.75)',
      padding: '56px 24px 28px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: 'linear-gradient(90deg, var(--gold), var(--teal), var(--blue), var(--gold))',
      }} />

      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 36, marginBottom: 40 }}>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'white', marginBottom: 6 }}>
              GENZ<span style={{ color: 'var(--gold)' }}>Path</span>
            </div>
            <div style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--gold)', marginBottom: 14 }}>
              DISCOVER. CHOOSE. GROW.
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.7, color: 'rgba(255,255,255,0.65)' }}>
              Plateforme d'orientation universitaire et professionnelle pour les jeunes du Maroc du Nord.
            </p>
          </div>

          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 14 }}>Explorer</div>
            {[
              ['/', 'Accueil'],
              ['/test', 'Test d\'orientation'],
              ['/concours', 'GENZ Concours'],
              ['/opportunites', 'GENZ Opportunities'],
              ['/preparation', 'Preparation Center'],
              ['/etablissements', 'Formations & Écoles'],
              ['/metiers', 'Métiers & Débouchés'],
              ['/comparer', 'Comparer'],
            ].map(([to, label]) => (
              <Link key={to} to={to} style={{
                display: 'block', color: 'rgba(255,255,255,0.65)',
                textDecoration: 'none', fontSize: 13, marginBottom: 8,
              }}>{label}</Link>
            ))}
          </div>

          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 14 }}>Villes du Nord</div>
            {['Tétouan', 'Tanger', 'Al Hoceima', 'Chefchaouen', 'Larache', 'Nador'].map(v => (
              <div key={v} style={{ fontSize: 13, marginBottom: 8, color: 'rgba(255,255,255,0.65)' }}>
                {v}
              </div>
            ))}
          </div>

          <div>
            <div style={{ color: 'white', fontWeight: 600, marginBottom: 14 }}>Contact</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', lineHeight: 2 }}>
              <div>Maroc du Nord</div>
              <div>contact@genzpath.ma</div>
              <div>www.genzpath.ma</div>
            </div>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: 20,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 12,
          fontSize: 12, color: 'rgba(255,255,255,0.45)',
        }}>
          <div>© 2026 GENZPath — Discover. Choose. Grow.</div>
          <div>Maroc du Nord</div>
        </div>
      </div>
    </footer>
  )
}
