import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiCheck, FiShield, FiCreditCard } from 'react-icons/fi'

export default function GenzPass() {
  const { user, isAuthenticated } = useAuth()
  const [plans, setPlans] = useState([])
  const [partners, setPartners] = useState([])
  const [membership, setMembership] = useState(null)
  const [payments, setPayments] = useState([])
  const [authAccepted, setAuthAccepted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    loadData()
  }, [isAuthenticated])

  async function loadData() {
    setLoading(true)
    try {
      const [pl, pt] = await Promise.all([
        axios.get('/api/genzpass/plans'),
        axios.get('/api/genzpass/partners'),
      ])
      setPlans(pl.data || [])
      setPartners(pt.data || [])
      if (isAuthenticated) {
        const me = await axios.get('/api/genzpass/me')
        if (me.data?.membership?.id) setMembership(me.data.membership)
        setPayments(me.data?.payments || [])
      }
    } catch {
      setMsg('Erreur lors du chargement de GENZpass.')
    } finally {
      setLoading(false)
    }
  }

  async function subscribe(planCode) {
    if (!isAuthenticated) {
      setMsg('Veuillez vous connecter pour souscrire à GENZpass.')
      return
    }
    if (!authAccepted) {
      setMsg('Veuillez accepter l\'autorisation de traitement de vos dossiers avant de souscrire.')
      return
    }
    try {
      const res = await axios.post('/api/genzpass/subscribe', {
        planCode,
        authorizationAccepted: true,
        paymentMethod: 'ONLINE_PENDING',
      })
      setMembership(res.data.membership)
      setPayments(prev => [res.data.payment, ...prev])
      setMsg(res.data.message || 'Demande enregistrée.')
    } catch (err) {
      setMsg(err.response?.data?.error || 'Erreur lors de la souscription.')
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '44px 20px', textAlign: 'center', color: 'white' }}>
        <div style={{ fontSize: 11, letterSpacing: '0.15em', color: 'var(--gold-lt)', fontWeight: 600, marginBottom: 6 }}>
          CARTE D'ADHÉSION NUMÉRIQUE
        </div>
        <h1 style={{ color: 'white', marginBottom: 8 }}>GENZpass</h1>
        <p style={{ opacity: 0.85, maxWidth: 640, margin: '0 auto', fontSize: 14 }}>
          Votre carte d'orientation numérique pour un accompagnement personnalisé dans vos candidatures et votre préparation aux concours.
        </p>
      </div>

      <div className="container" style={{ padding: '36px 16px 64px' }}>
        {msg && (
          <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 24, padding: '12px 16px', fontWeight: 600 }}>
            {msg}
          </div>
        )}

        {loading ? <div className="spinner" /> : (
          <>
            {/* Digital Membership Card */}
            {isAuthenticated && membership?.id && (
              <div style={{ maxWidth: 460, margin: '0 auto 36px' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #0d1f5c 0%, #1a3a9f 65%, #c9960c 100%)',
                  borderRadius: 20, padding: '24px', color: 'white',
                  boxShadow: '0 20px 50px rgba(13,31,92,0.28)',
                  border: '1.5px solid rgba(240,200,66,0.5)',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <div style={{ fontWeight: 800, fontSize: 20 }}>
                      GENZ<span style={{ color: 'var(--gold-lt)' }}>pass</span>
                    </div>
                    <span className="badge" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>
                      {membership.planCode}
                    </span>
                  </div>

                  <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{user?.nom}</div>
                  <div style={{ fontSize: 13, opacity: 0.85, letterSpacing: '0.08em', marginBottom: 18 }}>
                    ID : {membership.membershipNumber}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.9, flexWrap: 'wrap', gap: 8 }}>
                    <div>Statut : <strong>{membership.status}</strong></div>
                    <div>Activation : {membership.activatedAt ? new Date(membership.activatedAt).toLocaleDateString('fr-FR') : 'En attente'}</div>
                    {membership.expiresAt && <div>Expiration : {new Date(membership.expiresAt).toLocaleDateString('fr-FR')}</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Authorization Notice */}
            <div className="card" style={{ marginBottom: 28, borderLeft: '4px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <FiShield size={20} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13, color: 'var(--text)', lineHeight: 1.6 }}>
                  <strong>Information importante :</strong> La soumission assistée des candidatures dépend de la disponibilité du processus officiel de chaque établissement et de votre autorisation explicite. Aucun paiement en ligne n'est débité automatiquement sur cette interface tant que la passerelle de paiement n'est pas activée.
                  {isAuthenticated && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, cursor: 'pointer', fontWeight: 600 }}>
                      <input type="checkbox" checked={authAccepted} onChange={e => setAuthAccepted(e.target.checked)} style={{ width: 16, height: 16 }} />
                      J'autorise GENZ Path à m'assister dans la préparation et le dépôt de mes dossiers sélectionnés.
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid-2" style={{ marginBottom: 36, alignItems: 'stretch' }}>
              {plans.map(plan => {
                const isPremium = plan.code === 'PREMIUM'
                const isCurrent = membership?.planCode === plan.code
                const benefitsList = (plan.benefits || '').split(';').map(s => s.trim()).filter(Boolean)
                return (
                  <div key={plan.id} className="card" style={{
                    borderTop: `5px solid ${isPremium ? 'var(--gold)' : 'var(--blue)'}`,
                    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                  }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <h2 style={{ color: 'var(--navy)', margin: 0 }}>{plan.name}</h2>
                        {isCurrent && <span className="badge badge-green">{membership.status}</span>}
                      </div>
                      <div style={{ fontSize: 32, fontWeight: 800, color: isPremium ? 'var(--gold)' : 'var(--blue)', marginBottom: 18 }}>
                        {plan.priceMad} MAD <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--muted)' }}>/ {plan.durationDays} jours</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                        {benefitsList.map((b, idx) => (
                          <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13 }}>
                            <FiCheck color="var(--teal)" style={{ flexShrink: 0, marginTop: 3 }} />
                            <span>{b}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {isAuthenticated ? (
                      <button
                        onClick={() => subscribe(plan.code)}
                        className={`btn ${isPremium ? 'btn-primary' : 'btn-blue'}`}
                        style={{ width: '100%' }}
                      >
                        <FiCreditCard /> {isCurrent ? 'Renouveler / Changer' : `Souscrire à ${plan.name}`}
                      </button>
                    ) : (
                      <Link to="/login" className="btn btn-blue" style={{ width: '100%' }}>
                        Se connecter pour souscrire
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Confirmed Partners (only shown if confirmed partners exist) */}
            {partners.length > 0 && (
              <div className="card" style={{ marginBottom: 28 }}>
                <h3 style={{ color: 'var(--navy)', marginBottom: 14 }}>Partenaires confirmés</h3>
                <div className="grid-auto">
                  {partners.map(({ partner, benefits }) => (
                    <div key={partner.id} style={{ padding: 14, borderRadius: 12, background: 'var(--gray-50)', border: '1px solid var(--gray-200)' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{partner.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{partner.category} · {partner.city}</div>
                      {benefits?.map(b => (
                        <div key={b.id} style={{ fontSize: 12, color: 'var(--teal)', fontWeight: 600 }}>
                          {b.title} — {b.discountDetails}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment History */}
            {payments.length > 0 && (
              <div className="card">
                <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Historique des demandes de paiement</h3>
                {payments.map(pay => (
                  <div key={pay.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--gray-100)', fontSize: 13, flexWrap: 'wrap', gap: 8 }}>
                    <span><strong>{pay.referenceCode}</strong> — {pay.planCode} ({pay.amountMad} MAD)</span>
                    <span className="badge badge-gold">{pay.paymentStatus}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
