import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { FiRefreshCw } from 'react-icons/fi'

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin } = useAuth()
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState({})
  const [sources, setSources] = useState([])
  const [logs, setLogs] = useState([])
  const [competitions, setCompetitions] = useState([])
  const [students, setStudents] = useState([])
  const [posts, setPosts] = useState([])
  const [caravanes, setCaravanes] = useState([])
  const [gpStats, setGpStats] = useState({})
  const [gpMembers, setGpMembers] = useState([])
  const [gpPlans, setGpPlans] = useState([])
  const [gpPartners, setGpPartners] = useState([])
  const [gpSearch, setGpSearch] = useState('')
  const [newPartner, setNewPartner] = useState({ name: '', category: '', city: '', confirmed: true, description: '', websiteUrl: '' })
  const [cmsEtabs, setCmsEtabs] = useState([])
  const [newEtab, setNewEtab] = useState({ nom: '', sigle: '', ville: '', type: 'EST', sector: 'PUBLIC', specialite: '', duree: '', frais: '', sourceUrl: '', published: false, verificationStatus: 'NEEDS_REVIEW' })
  const [msg, setMsg] = useState('')
  const [collecting, setCollecting] = useState(false)

  const [newSource, setNewSource] = useState({ name: '', url: '', category: 'Agrégateur Orientation & Concours', collectionMethod: 'HTML', adapterKey: 'generic', frequencyMinutes: 60 })
  const [newOpp, setNewOpp] = useState({ title: '', category: 'Bourses et aides financières', description: '', academicLevel: 'Bac', location: 'Maroc', applicationDeadline: '', applicationLink: '' })
  const [newPrep, setNewPrep] = useState({ title: '', resourceType: 'PDF', institution: '', subject: '', academicLevel: 'Bac', description: '', fileUrl: '', fileName: '' })
  const [newCaravane, setNewCaravane] = useState({ title: '', region: 'Tanger-Tétouan-Al Hoceïma', city: '', locationDetails: '', startDate: '', endDate: '', description: '', program: '', workshops: '' })
  const [broadcast, setBroadcast] = useState({ title: '', message: '', type: 'SYSTEM', link: '/concours' })

  useEffect(() => {
    if (isAuthenticated && isAdmin) loadAdminData()
  }, [isAuthenticated, isAdmin])

  async function loadAdminData() {
    try {
      const [st, src, lg, comp, stu, pst, car] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/concours/sources'),
        axios.get('/api/admin/concours/logs'),
        axios.get('/api/admin/concours'),
        axios.get('/api/admin/students'),
        axios.get('/api/admin/communaute/posts'),
        axios.get('/api/caravanes'),
      ])
      setStats(st.data || {})
      setSources(src.data || [])
      setLogs(lg.data || [])
      setCompetitions(comp.data || [])
      setStudents(stu.data || [])
      setPosts(pst.data || [])
      setCaravanes(car.data || [])
      const [gs, gm, gpl, gpt] = await Promise.all([
        axios.get('/api/admin/genzpass/stats'),
        axios.get('/api/admin/genzpass/members'),
        axios.get('/api/admin/genzpass/plans'),
        axios.get('/api/admin/genzpass/partners'),
      ])
      setGpStats(gs.data || {})
      setGpMembers(gm.data || [])
      setGpPlans(gpl.data || [])
      setGpPartners(gpt.data || [])
      const cmsE = await axios.get('/api/admin/cms/etablissements')
      setCmsEtabs(cmsE.data || [])
    } catch {
      setMsg('Erreur de chargement des données admin.')
    }
  }

  async function collectSource(id) {
    setCollecting(true)
    try {
      const res = await axios.post(`/api/admin/concours/sources/${id}/collect`)
      setMsg(`Collecte terminée (${res.data.status}) : ${res.data.itemsCreated} créés, ${res.data.itemsUpdated} mis à jour.`)
      await loadAdminData()
    } finally {
      setCollecting(false)
    }
  }

  async function collectAll() {
    setCollecting(true)
    try {
      await axios.post('/api/admin/concours/collect-all')
      setMsg('Collecte lancée sur toutes les sources actives.')
      await loadAdminData()
    } finally {
      setCollecting(false)
    }
  }

  async function toggleSource(s) {
    await axios.put(`/api/admin/concours/sources/${s.id}`, { active: !s.active })
    loadAdminData()
  }

  async function addSource(e) {
    e.preventDefault()
    await axios.post('/api/admin/concours/sources', newSource)
    setNewSource({ name: '', url: '', category: 'Agrégateur Orientation & Concours', collectionMethod: 'HTML', adapterKey: 'generic', frequencyMinutes: 60 })
    loadAdminData()
  }

  async function verifyComp(id, status) {
    await axios.post(`/api/admin/concours/${id}/verify?status=${status}`)
    loadAdminData()
  }

  async function uploadPrepFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    const res = await axios.post('/api/admin/preparation/upload', fd)
    setNewPrep(prev => ({ ...prev, fileUrl: res.data.fileUrl, fileName: res.data.fileName }))
  }

  async function createPrep(e) {
    e.preventDefault()
    await axios.post('/api/admin/preparation', newPrep)
    setNewPrep({ title: '', resourceType: 'PDF', institution: '', subject: '', academicLevel: 'Bac', description: '', fileUrl: '', fileName: '' })
    setMsg('Ressource ajoutée au Preparation Center.')
  }

  async function createOpp(e) {
    e.preventDefault()
    await axios.post('/api/admin/opportunites', newOpp)
    setNewOpp({ title: '', category: 'Bourses et aides financières', description: '', academicLevel: 'Bac', location: 'Maroc', applicationDeadline: '', applicationLink: '' })
    setMsg('Opportunité publiée.')
  }

  async function createCaravane(e) {
    e.preventDefault()
    await axios.post('/api/admin/caravanes', newCaravane)
    setNewCaravane({ title: '', region: 'Tanger-Tétouan-Al Hoceïma', city: '', locationDetails: '', startDate: '', endDate: '', description: '', program: '', workshops: '' })
    loadAdminData()
  }

  async function moderatePost(id, status) {
    await axios.put(`/api/admin/communaute/posts/${id}/moderate?status=${status}`)
    loadAdminData()
  }

  async function sendBroadcast(e) {
    e.preventDefault()
    const res = await axios.post('/api/admin/notifications/broadcast', broadcast)
    setMsg(`Notification envoyée à ${res.data.sent} étudiants.`)
    setBroadcast({ title: '', message: '', type: 'SYSTEM', link: '/concours' })
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)', padding: '130px 20px', textAlign: 'center' }}>
        <h2>Accès Administrateur Requis</h2>
        <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Connecte-toi avec un compte administrateur (ex: admin@genzpath.ma).</p>
        <Link to="/login" className="btn btn-primary">Se connecter</Link>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingTop: 90 }}>
      <div style={{ background: 'var(--g-hero)', padding: '36px 20px', color: 'white' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--gold-lt)', fontWeight: 600 }}>ADMINISTRATION GENZ PATH</div>
            <h1 style={{ color: 'white', margin: '4px 0' }}>Tableau de Bord Administrateur</h1>
          </div>
          <button onClick={collectAll} disabled={collecting} className="btn btn-primary btn-sm">
            <FiRefreshCw /> {collecting ? 'Collecte en cours...' : 'Collecter toutes les sources'}
          </button>
        </div>
      </div>

      <div className="container" style={{ padding: '28px 16px 64px' }}>
        {msg && <div className="card" style={{ borderColor: 'var(--teal)', marginBottom: 20, padding: 14 }}>{msg}</div>}

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {[
            ['overview', 'Statistiques'],
            ['sources', `Sources Concours (${sources.length})`],
            ['concours', `Annonces Concours (${competitions.length})`],
            ['resources', 'Opportunités & Prépa'],
            ['caravanes', `Caravanes (${caravanes.length})`],
            ['genzpass', `GENZpass (${gpMembers.length})`],
            ['cms', `CMS Écoles (${cmsEtabs.length})`],
            ['community', 'Modération & Étudiants'],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`btn btn-sm ${tab === k ? 'btn-blue' : ''}`}
              style={{ background: tab === k ? undefined : 'white', color: tab === k ? 'white' : 'var(--text)', border: '1.5px solid var(--gray-200)' }}>
              {label}
            </button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid-4">
            {[
              ['Étudiants inscrits', stats.totalStudents ?? 0],
              ['Concours vérifiés', stats.totalPublishedCompetitions ?? 0],
              ['Concours en attente', stats.pendingCompetitions ?? 0],
              ['Opportunités actives', stats.activeOpportunities ?? 0],
              ['Échéances (14j)', stats.upcomingDeadlines ?? 0],
              ['Participants Caravane', stats.caravaneParticipants ?? 0],
              ['Candidatures suivies', stats.totalApplications ?? 0],
              ['Posts à modérer', stats.pendingPosts ?? 0],
            ].map(([label, val]) => (
              <div key={label} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--navy)' }}>{val}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'sources' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Ajouter une source d'agrégation</h3>
              <form onSubmit={addSource} className="grid-3" style={{ gap: 10 }}>
                <input required placeholder="Nom de la source" value={newSource.name} onChange={e => setNewSource({ ...newSource, name: e.target.value })} />
                <input required placeholder="URL (https://...)" value={newSource.url} onChange={e => setNewSource({ ...newSource, url: e.target.value })} />
                <select value={newSource.collectionMethod} onChange={e => setNewSource({ ...newSource, collectionMethod: e.target.value })}>
                  <option value="HTML">HTML</option><option value="RSS">RSS</option><option value="API">API</option>
                </select>
                <button type="submit" className="btn btn-sm btn-primary" style={{ justifySelf: 'start' }}>Ajouter la source</button>
              </form>
            </div>

            {sources.map(s => (
              <div key={s.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ color: 'var(--navy)', fontSize: 16 }}>{s.name}</strong>{' '}
                  <span className={`badge ${s.active ? 'badge-green' : 'badge-gold'}`}>{s.active ? 'Active' : 'Inactive'}</span>
                  <div style={{ fontSize: 12, color: 'var(--muted)', wordBreak: 'break-all' }}>{s.url} · Méthode: {s.collectionMethod} · Découverts: {s.discoveredCount}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Dernier statut: {s.lastStatus} {s.lastError ? `(${s.lastError})` : ''}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => collectSource(s.id)} disabled={collecting} className="btn btn-sm btn-blue">Collecter</button>
                  <button onClick={() => toggleSource(s)} className="btn btn-sm" style={{ background: 'var(--gray-100)', color: 'var(--text)' }}>
                    {s.active ? 'Désactiver' : 'Activer'}
                  </button>
                </div>
              </div>
            ))}

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Journaux de collecte</h3>
              {logs.map(l => (
                <div key={l.id} style={{ fontSize: 12, padding: '8px 0', borderBottom: '1px solid var(--gray-100)' }}>
                  <strong>{l.sourceName}</strong> [{l.status}] — Trouvés: {l.itemsFound}, Créés: {l.itemsCreated}, Doublons: {l.duplicatesSkipped} {l.errorMessage && `— ${l.errorMessage}`}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'concours' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {competitions.map(c => (
              <div key={c.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <span className="badge badge-gold" style={{ marginRight: 8 }}>{c.verificationStatus}</span>
                  <strong style={{ color: 'var(--navy)' }}>{c.title}</strong>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                    {c.institutionName} · {c.academicLevel} · Source: {c.discoverySourceName} · Limite: {c.registrationDeadline || 'Non précisée'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => verifyComp(c.id, 'VERIFIED')} className="btn btn-sm btn-primary">Approuver</button>
                  <button onClick={() => verifyComp(c.id, 'NEEDS_REVIEW')} className="btn btn-sm btn-blue">À revoir</button>
                  <button onClick={() => verifyComp(c.id, 'REJECTED')} className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b' }}>Rejeter</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'resources' && (
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Publier une Opportunité</h3>
              <form onSubmit={createOpp} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input required placeholder="Titre" value={newOpp.title} onChange={e => setNewOpp({ ...newOpp, title: e.target.value })} />
                <input required placeholder="Catégorie" value={newOpp.category} onChange={e => setNewOpp({ ...newOpp, category: e.target.value })} />
                <input placeholder="Niveau (Bac, Bac+2...)" value={newOpp.academicLevel} onChange={e => setNewOpp({ ...newOpp, academicLevel: e.target.value })} />
                <input placeholder="Lieu" value={newOpp.location} onChange={e => setNewOpp({ ...newOpp, location: e.target.value })} />
                <input type="date" value={newOpp.applicationDeadline} onChange={e => setNewOpp({ ...newOpp, applicationDeadline: e.target.value })} />
                <input placeholder="Lien de candidature" value={newOpp.applicationLink} onChange={e => setNewOpp({ ...newOpp, applicationLink: e.target.value })} />
                <textarea rows={2} placeholder="Description" value={newOpp.description} onChange={e => setNewOpp({ ...newOpp, description: e.target.value })} />
                <button type="submit" className="btn btn-sm btn-primary">Publier</button>
              </form>
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Ajouter Ressource Prépa + Upload PDF</h3>
              <form onSubmit={createPrep} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input required placeholder="Titre de la ressource" value={newPrep.title} onChange={e => setNewPrep({ ...newPrep, title: e.target.value })} />
                <select value={newPrep.resourceType} onChange={e => setNewPrep({ ...newPrep, resourceType: e.target.value })}>
                  <option value="PDF">PDF</option><option value="COURSE">Cours</option><option value="QCM">QCM</option><option value="STUDY_GUIDE">Guide</option>
                </select>
                <input placeholder="Établissement (ENSA, ENCG...)" value={newPrep.institution} onChange={e => setNewPrep({ ...newPrep, institution: e.target.value })} />
                <input placeholder="Matière" value={newPrep.subject} onChange={e => setNewPrep({ ...newPrep, subject: e.target.value })} />
                <input type="file" accept=".pdf,.doc,.docx,.txt" onChange={uploadPrepFile} />
                {newPrep.fileUrl && <div style={{ fontSize: 12, color: 'var(--teal)' }}>Fichier prêt : {newPrep.fileName}</div>}
                <textarea rows={2} placeholder="Description" value={newPrep.description} onChange={e => setNewPrep({ ...newPrep, description: e.target.value })} />
                <button type="submit" className="btn btn-sm btn-blue">Enregistrer la ressource</button>
              </form>
            </div>
          </div>
        )}

        {tab === 'caravanes' && (
          <div className="card">
            <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Planifier une Caravane GENZ Path</h3>
            <form onSubmit={createCaravane} className="grid-2" style={{ gap: 10 }}>
              <input required placeholder="Titre de la caravane" value={newCaravane.title} onChange={e => setNewCaravane({ ...newCaravane, title: e.target.value })} />
              <input required placeholder="Ville" value={newCaravane.city} onChange={e => setNewCaravane({ ...newCaravane, city: e.target.value })} />
              <input type="date" value={newCaravane.startDate} onChange={e => setNewCaravane({ ...newCaravane, startDate: e.target.value })} />
              <input type="date" value={newCaravane.endDate} onChange={e => setNewCaravane({ ...newCaravane, endDate: e.target.value })} />
              <input placeholder="Ateliers prévus" value={newCaravane.workshops} onChange={e => setNewCaravane({ ...newCaravane, workshops: e.target.value })} style={{ gridColumn: '1 / -1' }} />
              <button type="submit" className="btn btn-sm btn-primary" style={{ justifySelf: 'start' }}>Créer la caravane</button>
            </form>
          </div>
        )}

        {tab === 'genzpass' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="grid-4">
              {[
                ['Total membres', gpStats.totalMembers ?? 0],
                ['Membres actifs', gpStats.activeMembers ?? 0],
                ['En attente', gpStats.pendingMembers ?? 0],
                ['Partenaires confirmés', gpStats.confirmedPartners ?? 0],
              ].map(([label, val]) => (
                <div key={label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--navy)' }}>{val}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Tarifs & Avantages GENZpass</h3>
              <div className="grid-2" style={{ gap: 14 }}>
                {gpPlans.map(pl => (
                  <div key={pl.id} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--gray-200)' }}>
                    <strong style={{ color: 'var(--navy)' }}>{pl.name} ({pl.code})</strong>
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <input type="number" defaultValue={pl.priceMad} onBlur={e => axios.put(`/api/admin/genzpass/plans/${pl.code}`, { priceMad: parseInt(e.target.value, 10) }).then(loadAdminData)} placeholder="Prix MAD" />
                      <input type="number" defaultValue={pl.durationDays} onBlur={e => axios.put(`/api/admin/genzpass/plans/${pl.code}`, { durationDays: parseInt(e.target.value, 10) }).then(loadAdminData)} placeholder="Durée (jours)" />
                    </div>
                    <textarea rows={2} defaultValue={pl.benefits} onBlur={e => axios.put(`/api/admin/genzpass/plans/${pl.code}`, { benefits: e.target.value }).then(loadAdminData)} style={{ marginTop: 8 }} />
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                <h3 style={{ color: 'var(--navy)', margin: 0 }}>Membres GENZpass</h3>
                <input placeholder="Rechercher par nom ou ID (GP-...)" value={gpSearch} onChange={e => {
                  setGpSearch(e.target.value)
                  axios.get('/api/admin/genzpass/members', { params: { q: e.target.value } }).then(r => setGpMembers(r.data || []))
                }} style={{ maxWidth: 260 }} />
              </div>
              {gpMembers.map(({ membership, fullName, email }) => (
                <div key={membership.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ fontSize: 13 }}>
                    <strong>{fullName || email}</strong> · {membership.membershipNumber} · <span className="badge badge-blue">{membership.planCode}</span> · <span className="badge badge-gold">{membership.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => axios.put(`/api/admin/genzpass/members/${membership.id}/status?status=ACTIVE`).then(loadAdminData)} className="btn btn-sm btn-primary">Activer</button>
                    <button onClick={() => axios.put(`/api/admin/genzpass/members/${membership.id}/status?status=SUSPENDED`).then(loadAdminData)} className="btn btn-sm btn-blue">Suspendre</button>
                    <button onClick={() => axios.put(`/api/admin/genzpass/members/${membership.id}/status?status=CANCELLED`).then(loadAdminData)} className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b' }}>Annuler</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Partenaires confirmés ({gpPartners.length})</h3>
              <form onSubmit={e => { e.preventDefault(); axios.post('/api/admin/genzpass/partners', newPartner).then(() => { setNewPartner({ name: '', category: '', city: '', confirmed: true, description: '', websiteUrl: '' }); loadAdminData() }) }} className="grid-3" style={{ gap: 10, marginBottom: 14 }}>
                <input required placeholder="Nom du partenaire" value={newPartner.name} onChange={e => setNewPartner({ ...newPartner, name: e.target.value })} />
                <input placeholder="Catégorie (Centre prépa, École...)" value={newPartner.category} onChange={e => setNewPartner({ ...newPartner, category: e.target.value })} />
                <input placeholder="Ville" value={newPartner.city} onChange={e => setNewPartner({ ...newPartner, city: e.target.value })} />
                <button type="submit" className="btn btn-sm btn-primary" style={{ justifySelf: 'start' }}>Ajouter partenaire</button>
              </form>
              {gpPartners.map(p => (
                <div key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span><strong>{p.name}</strong> ({p.city}) — {p.confirmed ? 'Confirmé' : 'Non confirmé'}</span>
                  <button onClick={() => axios.put(`/api/admin/genzpass/partners/${p.id}/confirm?confirmed=${!p.confirmed}`).then(loadAdminData)} className="btn btn-sm" style={{ background: 'var(--gray-100)' }}>
                    {p.confirmed ? 'Retirer confirmation' : 'Confirmer'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'cms' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>CMS Académique — Ajouter un Établissement</h3>
              <form onSubmit={e => { e.preventDefault(); axios.post('/api/admin/cms/etablissements', newEtab).then(() => { setNewEtab({ nom: '', sigle: '', ville: '', type: 'EST', sector: 'PUBLIC', specialite: '', duree: '', frais: '', sourceUrl: '', published: false, verificationStatus: 'NEEDS_REVIEW' }); loadAdminData() }) }} className="grid-3" style={{ gap: 10 }}>
                <input required placeholder="Nom officiel" value={newEtab.nom} onChange={e => setNewEtab({ ...newEtab, nom: e.target.value })} />
                <input placeholder="Sigle (ENSA, FST...)" value={newEtab.sigle} onChange={e => setNewEtab({ ...newEtab, sigle: e.target.value })} />
                <input required placeholder="Ville" value={newEtab.ville} onChange={e => setNewEtab({ ...newEtab, ville: e.target.value })} />
                <select value={newEtab.sector} onChange={e => setNewEtab({ ...newEtab, sector: e.target.value })}>
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Privé</option>
                </select>
                <input placeholder="Spécialité / Formation" value={newEtab.specialite} onChange={e => setNewEtab({ ...newEtab, specialite: e.target.value })} />
                <input placeholder="URL Source officielle" value={newEtab.sourceUrl} onChange={e => setNewEtab({ ...newEtab, sourceUrl: e.target.value })} />
                <button type="submit" className="btn btn-sm btn-primary" style={{ justifySelf: 'start' }}>Enregistrer (Brouillon)</button>
              </form>
            </div>

            {cmsEtabs.map(e => (
              <div key={e.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: 13 }}>
                  <strong>{e.nom}</strong> ({e.ville}) · <span className="badge badge-blue">{e.sector || 'PUBLIC'}</span> · <span className="badge badge-gold">{e.verificationStatus || 'VERIFIED'}</span> · {e.published ? 'Publié' : 'Brouillon'}
                  {e.sourceUrl && <div style={{ fontSize: 11, color: 'var(--muted)' }}>Source : {e.sourceUrl}</div>}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => axios.post(`/api/admin/cms/etablissements/${e.id}/verify`).then(loadAdminData)} className="btn btn-sm btn-primary">Valider & Publier</button>
                  <button onClick={() => axios.delete(`/api/admin/cms/etablissements/${e.id}`).then(loadAdminData)} className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b' }}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'community' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Envoyer une notification globale aux étudiants</h3>
              <form onSubmit={sendBroadcast} className="grid-3" style={{ gap: 10 }}>
                <input required placeholder="Titre" value={broadcast.title} onChange={e => setBroadcast({ ...broadcast, title: e.target.value })} />
                <input required placeholder="Message" value={broadcast.message} onChange={e => setBroadcast({ ...broadcast, message: e.target.value })} />
                <button type="submit" className="btn btn-sm btn-primary">Diffuser</button>
              </form>
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Modération des publications ({posts.length})</h3>
              {posts.map(p => (
                <div key={p.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <span className="badge badge-gold">{p.moderationStatus}</span> <strong>{p.title}</strong> — {p.authorName}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => moderatePost(p.id, 'APPROVED')} className="btn btn-sm btn-primary">Approuver</button>
                    <button onClick={() => moderatePost(p.id, 'REJECTED')} className="btn btn-sm" style={{ background: '#fee2e2', color: '#991b1b' }}>Rejeter</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <h3 style={{ color: 'var(--navy)', marginBottom: 12 }}>Comptes utilisateurs ({students.length})</h3>
              {students.map(u => (
                <div key={u.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', fontSize: 13, flexWrap: 'wrap', gap: 8 }}>
                  <span><strong>{u.nom || u.email}</strong> ({u.email}) — {u.role}</span>
                  <span>{u.enabled ? 'Actif' : 'Désactivé'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
