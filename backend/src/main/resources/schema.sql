-- GENZPath PostgreSQL Schema (Non-destructive Extension)
-- Discover. Choose. Grow. — North Morocco Edition

CREATE EXTENSION IF NOT EXISTS unaccent;

-- ==========================================
-- EXISTING CORE TABLES (Preserved)
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    nom VARCHAR(100),
    role VARCHAR(30) DEFAULT 'STUDENT',
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(30) DEFAULT 'STUDENT';
ALTER TABLE users ADD COLUMN IF NOT EXISTS enabled BOOLEAN DEFAULT true;

CREATE TABLE IF NOT EXISTS filieres (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(40) UNIQUE NOT NULL,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    tags VARCHAR(255),
    populaire BOOLEAN DEFAULT false,
    icone VARCHAR(10),
    couleur VARCHAR(20) DEFAULT '#2f4ed8'
);

CREATE TABLE IF NOT EXISTS etablissements (
    id BIGSERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    sigle VARCHAR(20),
    ville VARCHAR(50),
    type VARCHAR(30),
    filiere_id BIGINT REFERENCES filieres(id),
    specialite VARCHAR(100),
    duree VARCHAR(20),
    acces VARCHAR(30),
    frais VARCHAR(40),
    points_forts VARCHAR(200),
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    sector VARCHAR(20) DEFAULT 'PUBLIC',
    category VARCHAR(80),
    academic_level VARCHAR(60),
    diplomas VARCHAR(200),
    admission_requirements TEXT,
    required_bac_type VARCHAR(150),
    min_average VARCHAR(50),
    application_deadline DATE,
    website_url VARCHAR(500),
    contact_info VARCHAR(255),
    accreditation_status VARCHAR(150),
    source_url VARCHAR(500),
    verified_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW(),
    published BOOLEAN DEFAULT true,
    verification_status VARCHAR(30) DEFAULT 'VERIFIED'
);

ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS sector VARCHAR(20) DEFAULT 'PUBLIC';
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS category VARCHAR(80);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS academic_level VARCHAR(60);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS diplomas VARCHAR(200);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS admission_requirements TEXT;
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS required_bac_type VARCHAR(150);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS min_average VARCHAR(50);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS application_deadline DATE;
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS website_url VARCHAR(500);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS contact_info VARCHAR(255);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS accreditation_status VARCHAR(150);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS source_url VARCHAR(500);
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP;
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT true;
ALTER TABLE etablissements ADD COLUMN IF NOT EXISTS verification_status VARCHAR(30) DEFAULT 'VERIFIED';

CREATE TABLE IF NOT EXISTS formations (
    id BIGSERIAL PRIMARY KEY,
    etablissement_id BIGINT REFERENCES etablissements(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    academic_level VARCHAR(60),
    field_of_study VARCHAR(120),
    diploma VARCHAR(100),
    duration VARCHAR(50),
    admission_requirements TEXT,
    required_bac_type VARCHAR(150),
    min_average VARCHAR(50),
    application_deadline DATE,
    tuition_fees VARCHAR(100),
    career_prospects TEXT,
    source_url VARCHAR(500),
    verified_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT NOW(),
    published BOOLEAN DEFAULT true,
    verification_status VARCHAR(30) DEFAULT 'VERIFIED'
);

CREATE TABLE IF NOT EXISTS reminder_preferences (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notify_app_deadlines BOOLEAN DEFAULT true,
    notify_concours BOOLEAN DEFAULT true,
    notify_missing_docs BOOLEAN DEFAULT true,
    notify_incomplete_steps BOOLEAN DEFAULT true,
    days_before_deadline INT DEFAULT 7,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS metiers (
    id BIGSERIAL PRIMARY KEY,
    filiere_id BIGINT REFERENCES filieres(id),
    titre VARCHAR(100) NOT NULL,
    description VARCHAR(300),
    salaire_min INT,
    salaire_max INT
);

CREATE TABLE IF NOT EXISTS evenements (
    id BIGSERIAL PRIMARY KEY,
    jour INT,
    mois VARCHAR(10),
    titre VARCHAR(150),
    description VARCHAR(300),
    lieu VARCHAR(80),
    categorie VARCHAR(30),
    date_event DATE
);

CREATE TABLE IF NOT EXISTS quiz_sessions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    session_token VARCHAR(80),
    matieres TEXT,
    interets TEXT,
    domaine TEXT,
    result_filiere VARCHAR(40),
    created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE quiz_sessions ADD COLUMN IF NOT EXISTS user_id BIGINT REFERENCES users(id) ON DELETE SET NULL;

-- ==========================================
-- PART 2: STUDENT DASHBOARD & PASSPORT
-- ==========================================

CREATE TABLE IF NOT EXISTS student_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(150),
    photo_url VARCHAR(500),
    academic_level VARCHAR(50),
    current_track VARCHAR(120),
    city VARCHAR(80),
    region VARCHAR(100),
    interests TEXT,
    preferred_domains TEXT,
    objectives TEXT,
    grades_summary TEXT,
    milestones TEXT,
    explored_careers TEXT,
    updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE student_profiles ADD COLUMN IF NOT EXISTS photo_url VARCHAR(500);

CREATE TABLE IF NOT EXISTS student_applications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL,
    etablissement_id BIGINT,
    competition_id BIGINT,
    target_name VARCHAR(200) NOT NULL,
    program_name VARCHAR(200),
    deadline DATE,
    submission_date DATE,
    status VARCHAR(40) NOT NULL DEFAULT 'A_PREPARER',
    required_documents TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE student_applications ADD COLUMN IF NOT EXISTS submission_date DATE;

CREATE TABLE IF NOT EXISTS student_goals (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(40) DEFAULT 'ACADEMIC',
    target_date DATE,
    progress_percent INT DEFAULT 0,
    status VARCHAR(30) DEFAULT 'NOT_STARTED',
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- GENZPASS MEMBERSHIP SYSTEM
-- ==========================================

CREATE TABLE IF NOT EXISTS genzpass_plans (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    price_mad INT NOT NULL,
    duration_days INT DEFAULT 365,
    benefits TEXT,
    active BOOLEAN DEFAULT true,
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genzpass_memberships (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    membership_number VARCHAR(50) UNIQUE NOT NULL,
    plan_code VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_PAYMENT',
    activated_at TIMESTAMP,
    expires_at TIMESTAMP,
    authorization_accepted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genzpass_partners (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(80),
    city VARCHAR(80),
    confirmed BOOLEAN DEFAULT false,
    description TEXT,
    website_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genzpass_partner_benefits (
    id BIGSERIAL PRIMARY KEY,
    partner_id BIGINT NOT NULL REFERENCES genzpass_partners(id) ON DELETE CASCADE,
    plan_code VARCHAR(30) DEFAULT 'PREMIUM',
    title VARCHAR(200) NOT NULL,
    discount_details VARCHAR(200),
    conditions TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS genzpass_payments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    membership_id BIGINT REFERENCES genzpass_memberships(id) ON DELETE SET NULL,
    plan_code VARCHAR(30) NOT NULL,
    amount_mad INT NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'ONLINE_PENDING',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reference_code VARCHAR(80) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO genzpass_plans (code, name, price_mad, duration_days, benefits, active) VALUES
('ESSENTIEL', 'GENZpass Essentiel', 50, 365, 'Accompagnement aux procédures de candidature; Préparation et soumission assistée des dossiers selon disponibilité officielle et autorisation de l''étudiant; Suivi personnalisé des candidatures; Conseils sur les pièces requises et délais; Accès complet au Passeport d''Orientation', true),
('PREMIUM', 'GENZpass Premium', 100, 365, 'Tous les avantages GENZpass Essentiel; Accès aux enseignants et conseillers d''orientation participants; Réductions exclusives auprès des centres de préparation partenaires confirmés; Accès à des ateliers de préparation sélectionnés; Accès prioritaire à certains événements d''orientation; Ressources éducatives additionnelles', true)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS student_tasks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    deadline DATE,
    completed BOOLEAN DEFAULT false,
    priority VARCHAR(20) DEFAULT 'MEDIUM',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_favorites (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    item_type VARCHAR(40) NOT NULL,
    item_id BIGINT,
    item_title VARCHAR(255) NOT NULL,
    item_subtitle VARCHAR(255),
    item_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_plans (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_type VARCHAR(20) NOT NULL,
    target_institution VARCHAR(200),
    target_program VARCHAR(200),
    academic_level VARCHAR(60),
    admission_requirements TEXT,
    deadlines VARCHAR(255),
    required_documents TEXT,
    estimated_cost VARCHAR(100),
    preparation_tasks TEXT,
    application_status VARCHAR(50) DEFAULT 'A_PREPARER',
    notes TEXT,
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, plan_type)
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(40) DEFAULT 'SYSTEM',
    link VARCHAR(300),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- PART 3: GENZ CONCOURS
-- ==========================================

CREATE TABLE IF NOT EXISTS competition_sources (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(120) UNIQUE NOT NULL,
    url VARCHAR(500) NOT NULL,
    category VARCHAR(80) DEFAULT 'Agrégateur Orientation & Concours',
    collection_method VARCHAR(30) DEFAULT 'HTML',
    adapter_key VARCHAR(50) NOT NULL,
    active BOOLEAN DEFAULT true,
    frequency_minutes INT DEFAULT 60,
    last_checked_at TIMESTAMP,
    last_success_at TIMESTAMP,
    last_status VARCHAR(40) DEFAULT 'NEVER_RUN',
    last_error TEXT,
    discovered_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competitions (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    institution_name VARCHAR(200) DEFAULT 'Non précisé',
    institution_type VARCHAR(80) DEFAULT 'Non précisé',
    academic_level VARCHAR(80) DEFAULT 'Non précisé',
    required_track VARCHAR(150) DEFAULT 'Non précisé',
    required_specialty VARCHAR(150) DEFAULT 'Non précisé',
    eligibility_conditions TEXT,
    publication_date DATE,
    registration_open_date DATE,
    registration_deadline DATE,
    exam_date DATE,
    exam_format VARCHAR(150) DEFAULT 'Non précisé',
    exam_subjects TEXT,
    required_documents TEXT,
    admission_requirements TEXT,
    registration_fees VARCHAR(100) DEFAULT 'Non précisé',
    city VARCHAR(100) DEFAULT 'Non précisé',
    official_url VARCHAR(600),
    registration_url VARCHAR(600),
    document_url VARCHAR(600),
    discovery_source_name VARCHAR(120),
    discovery_source_url VARCHAR(600),
    last_verification_date TIMESTAMP,
    verification_status VARCHAR(40) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    competition_status VARCHAR(40) NOT NULL DEFAULT 'OPEN',
    fingerprint VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competition_source_links (
    id BIGSERIAL PRIMARY KEY,
    competition_id BIGINT NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
    source_id BIGINT REFERENCES competition_sources(id) ON DELETE SET NULL,
    source_name VARCHAR(120) NOT NULL,
    announcement_url VARCHAR(600),
    discovered_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS competition_history (
    id BIGSERIAL PRIMARY KEY,
    competition_id BIGINT NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
    action VARCHAR(80) NOT NULL,
    details TEXT,
    actor VARCHAR(150) DEFAULT 'SYSTEM',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS collection_logs (
    id BIGSERIAL PRIMARY KEY,
    source_id BIGINT REFERENCES competition_sources(id) ON DELETE SET NULL,
    source_name VARCHAR(120),
    started_at TIMESTAMP DEFAULT NOW(),
    finished_at TIMESTAMP,
    status VARCHAR(30),
    items_found INT DEFAULT 0,
    items_created INT DEFAULT 0,
    items_updated INT DEFAULT 0,
    duplicates_skipped INT DEFAULT 0,
    error_message TEXT
);

-- ==========================================
-- PART 4: GENZ OPPORTUNITIES
-- ==========================================

CREATE TABLE IF NOT EXISTS opportunities (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(250) NOT NULL,
    category VARCHAR(80) NOT NULL,
    company VARCHAR(150),
    duration VARCHAR(80),
    domain VARCHAR(120),
    description TEXT,
    eligibility_criteria TEXT,
    academic_level VARCHAR(80),
    location VARCHAR(120),
    publication_date DATE,
    application_deadline DATE,
    required_documents TEXT,
    source_url VARCHAR(500),
    application_link VARCHAR(500),
    verification_status VARCHAR(40) DEFAULT 'VERIFIED',
    created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS company VARCHAR(150);
ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS duration VARCHAR(80);
ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS domain VARCHAR(120);

-- ==========================================
-- PART 5: GENZ PREPARATION CENTER
-- ==========================================

CREATE TABLE IF NOT EXISTS prep_resources (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(250) NOT NULL,
    resource_type VARCHAR(40) NOT NULL,
    institution VARCHAR(150),
    competition_id BIGINT REFERENCES competitions(id) ON DELETE SET NULL,
    competition_name VARCHAR(200),
    academic_level VARCHAR(60),
    specialty VARCHAR(120),
    subject VARCHAR(120),
    academic_year VARCHAR(20),
    description TEXT,
    file_url VARCHAR(500),
    file_name VARCHAR(255),
    qcm_data TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prep_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    resource_id BIGINT NOT NULL REFERENCES prep_resources(id) ON DELETE CASCADE,
    status VARCHAR(30) DEFAULT 'NOT_STARTED',
    score INT,
    notes TEXT,
    revision_plan TEXT,
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, resource_id)
);

-- ==========================================
-- PART 8: GENZ CARAVANE CONNECT
-- ==========================================

CREATE TABLE IF NOT EXISTS caravanes (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    region VARCHAR(120),
    city VARCHAR(100),
    location_details VARCHAR(255),
    start_date DATE,
    end_date DATE,
    status VARCHAR(30) DEFAULT 'UPCOMING',
    description TEXT,
    program TEXT,
    workshops TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS caravane_registrations (
    id BIGSERIAL PRIMARY KEY,
    caravane_id BIGINT NOT NULL REFERENCES caravanes(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(40),
    academic_level VARCHAR(60),
    city VARCHAR(100),
    orientation_question TEXT,
    appointment_slot VARCHAR(100),
    attended BOOLEAN DEFAULT false,
    workshops_attended TEXT,
    orientation_recommendations TEXT,
    follow_up_tasks TEXT,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- PART 9: STUDENT COMMUNITY & MENTORSHIP
-- ==========================================

CREATE TABLE IF NOT EXISTS community_posts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_name VARCHAR(150),
    category VARCHAR(60) NOT NULL,
    title VARCHAR(250) NOT NULL,
    content TEXT NOT NULL,
    moderation_status VARCHAR(30) DEFAULT 'PENDING',
    likes_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS community_comments (
    id BIGSERIAL PRIMARY KEY,
    post_id BIGINT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_name VARCHAR(150),
    content TEXT NOT NULL,
    moderation_status VARCHAR(30) DEFAULT 'APPROVED',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mentors (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    educational_background VARCHAR(255),
    current_status VARCHAR(120),
    professional_field VARCHAR(120),
    experience_years INT DEFAULT 1,
    guidance_areas TEXT,
    bio TEXT,
    city VARCHAR(80),
    moderation_status VARCHAR(30) DEFAULT 'APPROVED',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mentor_requests (
    id BIGSERIAL PRIMARY KEY,
    mentor_id BIGINT NOT NULL REFERENCES mentors(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_name VARCHAR(150),
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT NOW()
);

-- ==========================================
-- SAFE SEED DATA (Idempotent)
-- ==========================================

INSERT INTO filieres (code,nom,description,tags,populaire,icone,couleur) VALUES
('cybersecurite','Cybersécurité','Logique, intérêt pour la technologie et la sécurité.','maths,informatique,logique,securite',true,'🛡️','#1a3a6b'),
('developpement','Développement informatique','Créer des applications, sites et logiciels.','informatique,maths,creativite,logique',true,'💻','#2f4ed8'),
('reseaux','Réseaux et télécommunications','Installer et gérer les réseaux.','informatique,physique,technique',false,'🌐','#22a58a'),
('administration','Administration des systèmes','Gérer serveurs et infrastructures.','informatique,technique,logique',false,'🗄️','#4f7bd9'),
('gestion','Commerce & Gestion','Management, finance, commerce.','economie,langues,gestion,contact',true,'📊','#c9960c'),
('sante','Santé','Médecine, pharmacie, paramédical.','svt,physique,contact',true,'❤️','#e63946'),
('ingenierie','Ingénierie','Concevoir et construire des systèmes techniques.','maths,physique,technique',true,'⚙️','#457b9d')
ON CONFLICT (code) DO NOTHING;

INSERT INTO etablissements (nom,sigle,ville,type,filiere_id,specialite,duree,acces,frais,points_forts,latitude,longitude)
SELECT v.nom, v.sigle, v.ville, v.type, (SELECT id FROM filieres WHERE code = v.fcode), v.specialite, v.duree, v.acces, v.frais, v.points_forts, v.lat, v.lng
FROM (VALUES
  ('EST de Tétouan','EST','Tétouan','EST','cybersecurite','Cybersécurité','2 ans','Concours','≈ 10 000 DH/an','Proximité, encadrement',35.5785,-5.3684),
  ('FST Tanger','FST','Tanger','FST','developpement','Informatique','3 ans','Étude de dossier','≈ 12 000 DH/an','Recherche, projets, stages',35.7595,-5.8340),
  ('ENCG Tanger','ENCG','Tanger','ENCG','gestion','Gestion et Management','3 ans','Concours','Public','Réseau alumni, ouverture',35.7673,-5.8019),
  ('BTS Informatique OFPPT','OFPPT','Tétouan','OFPPT','developpement','Développement d''applications','2 ans','Concours / Dossier','Gratuit','Formation pratique',35.5785,-5.3684),
  ('ENSA Tétouan','ENSA','Tétouan','ENSA','ingenierie','Génie informatique','5 ans','Concours','Public','Diplôme d''ingénieur',35.5726,-5.3797),
  ('EST de Tétouan - Réseaux','EST','Tétouan','EST','reseaux','Réseaux et télécoms','2 ans','Concours','≈ 10 000 DH/an','Travaux pratiques',35.5785,-5.3684),
  ('FMPT Tanger','FMPT','Tanger','Faculté','sante','Médecine / Pharmacie','7 ans','Concours','Public','Formation clinique',35.7634,-5.8356),
  ('EST Al Hoceima','EST','Al Hoceima','EST','developpement','Informatique décisionnelle','2 ans','Concours','≈ 10 000 DH/an','Innovation, régional',35.2497,-3.9319),
  ('ENCG Al Hoceima','ENCG','Al Hoceima','ENCG','gestion','Commerce International','3 ans','Concours','Public','Ouverture internationale',35.2497,-3.9319)
) AS v(nom,sigle,ville,type,fcode,specialite,duree,acces,frais,points_forts,lat,lng)
WHERE NOT EXISTS (SELECT 1 FROM etablissements e WHERE e.nom = v.nom);

INSERT INTO metiers (filiere_id,titre,description,salaire_min,salaire_max)
SELECT (SELECT id FROM filieres WHERE code = v.fcode), v.titre, v.description, v.smin, v.smax
FROM (VALUES
  ('cybersecurite','Analyste SOC','Surveille et détecte les menaces de sécurité.',8000,20000),
  ('cybersecurite','Pentester','Teste la sécurité des systèmes et applications.',10000,30000),
  ('cybersecurite','Ingénieur en sécurité','Conçoit et met en place des solutions de protection.',12000,35000),
  ('cybersecurite','Administrateur réseau','Gère et sécurise les réseaux informatiques.',7000,18000),
  ('cybersecurite','Consultant en cybersécurité','Accompagne les entreprises dans leur stratégie de sécurité.',15000,40000),
  ('cybersecurite','GRC Expert','Veille au respect des normes et réglementations.',10000,25000),
  ('developpement','Développeur web','Crée des sites et applications web.',6000,25000),
  ('developpement','Développeur mobile','Crée des applications mobiles iOS et Android.',7000,28000),
  ('developpement','Développeur fullstack','Développe frontend et backend complets.',8000,30000),
  ('reseaux','Technicien télécoms','Installe et maintient les infrastructures.',5000,14000),
  ('administration','Administrateur systèmes','Gère serveurs et services cloud.',6000,18000),
  ('gestion','Responsable commercial','Développe les ventes et partenariats.',6000,22000),
  ('gestion','Gestionnaire RH','Pilote budgets et équipes.',7000,20000),
  ('sante','Infirmier','Prodigue des soins aux patients.',4500,12000),
  ('sante','Pharmacien','Conseil pharmaceutique et dispensation.',8000,22000),
  ('ingenierie','Ingénieur d''études','Conçoit des solutions techniques avancées.',10000,32000),
  ('ingenierie','Ingénieur en génie civil','Planifie et supervise des projets de construction.',9000,28000)
) AS v(fcode,titre,description,smin,smax)
WHERE NOT EXISTS (SELECT 1 FROM metiers m WHERE m.titre = v.titre);

INSERT INTO evenements (jour,mois,titre,description,lieu,categorie,date_event)
SELECT v.jour, v.mois, v.titre, v.description, v.lieu, v.categorie, v.date_event
FROM (VALUES
  (15,'Nov','Journée portes ouvertes - EST Tétouan','Visite des locaux et rencontre avec les étudiants.','Tétouan','Portes ouvertes',DATE '2026-11-15'),
  (22,'Nov','Webinaire : Les métiers du numérique','Avec des professionnels du secteur IT.','En ligne','Journées d''orientation',DATE '2026-11-22'),
  (5,'Déc','Concours d''accès à l''ENCG Tanger','Inscriptions ouvertes jusqu''au 20 novembre.','Tanger','Concours',DATE '2026-12-05'),
  (10,'Déc','Forum des métiers – Al Hoceima','Rencontres avec des professionnels du Nord.','Al Hoceima','Forum',DATE '2026-12-10'),
  (18,'Jan','Salon de l''Étudiant Tanger','Toutes les formations en un lieu.','Tanger','Salon',DATE '2027-01-18'),
  (25,'Jan','Webinaire : Bourses et financements','Tout savoir sur les aides aux études.','En ligne','Journées d''orientation',DATE '2027-01-25')
) AS v(jour,mois,titre,description,lieu,categorie,date_event)
WHERE NOT EXISTS (SELECT 1 FROM evenements e WHERE e.titre = v.titre);

-- ==========================================
-- PART 3: PRIMARY COMPETITION DISCOVERY SOURCES
-- ==========================================

INSERT INTO competition_sources (name, url, category, collection_method, adapter_key, active, frequency_minutes) VALUES
('Tawjihnet', 'https://www.tawjihnet.net/', 'Portail National d''Orientation & Concours', 'HTML', 'tawjihnet', true, 60),
('Maroc Concours', 'https://www.maroc-concour.com/', 'Agrégateur de Concours Maroc', 'HTML', 'maroc_concours', true, 60),
('9rayti', 'https://www.9rayti.com/', 'Guide des Études & Concours au Maroc', 'HTML', 'qrayti', true, 60),
('Maroc Candidat', 'https://maroccandidat.com/', 'Portail Candidatures & Concours', 'HTML', 'maroc_candidat', true, 60)
ON CONFLICT (name) DO NOTHING;

-- Initial seed competitions (clearly marked PENDING_VERIFICATION or VERIFIED with official vs discovery source)
INSERT INTO competitions (
    title, institution_name, institution_type, academic_level, required_track, required_specialty,
    eligibility_conditions, publication_date, registration_open_date, registration_deadline, exam_date,
    exam_format, exam_subjects, required_documents, admission_requirements, registration_fees, city,
    official_url, registration_url, document_url, discovery_source_name, discovery_source_url,
    last_verification_date, verification_status, competition_status, fingerprint
)
SELECT v.*
FROM (VALUES
  (
    'Concours d''accès en 1ère année ENSA Tétouan (Cycle Préparatoire)',
    'ENSA Tétouan', 'ENSA', 'Bac', 'Sciences Mathématiques / Sciences Physiques', 'Génie Informatique & Génie Civil',
    'Titulaires du Baccalauréat scientifique ou technique de l''année en cours ou précédente.',
    DATE '2026-05-10', DATE '2026-05-15', DATE '2026-06-30', DATE '2026-07-18',
    'Épreuves écrites (QCM)', 'Mathématiques; Physique-Chimie',
    'Copie CIN; Relevé de notes du Bac; Fiche de candidature',
    'Présélection sur dossier (75% National + 25% Régional) puis concours écrit.',
    'Gratuit (plateforme nationale)', 'Tétouan',
    'https://www.ensa-tetouan.ac.ma/', 'https://www.cursussup.gov.ma/', NULL,
    'Tawjihnet', 'https://www.tawjihnet.net/',
    NOW(), 'VERIFIED', 'OPEN', 'ensa-tetouan-1ere-annee-bac'
  ),
  (
    'Concours d''accès TAFEM - ENCG Tanger',
    'ENCG Tanger', 'ENCG', 'Bac', 'Sciences Économiques / Gestion / Sciences', 'Commerce et Management',
    'Être titulaire du Baccalauréat avec une moyenne de présélection conforme au seuil national.',
    DATE '2026-05-12', DATE '2026-05-20', DATE '2026-07-05', DATE '2026-07-22',
    'Test TAFEM (QCM)', 'Mémorisation; Résolution de problèmes; Culture générale; Linguistique',
    'CIN; Attestation de réussite; Fiche TAFEM',
    'Présélection sur notes du Bac puis épreuve écrite TAFEM.',
    'Gratuit', 'Tanger',
    'https://encgt.ma/', 'https://www.tafem.ma/', NULL,
    '9rayti', 'https://www.9rayti.com/',
    NOW(), 'VERIFIED', 'OPEN', 'encg-tanger-tafem-bac'
  ),
  (
    'Accès Passerelle Bac+2 vers Cycle Ingénieur FST Tanger',
    'FST Tanger', 'FST', 'Bac+2', 'DEUST / DUT / BTS / DEUG', 'Génie Logiciel & Systèmes d''Information',
    'Titulaires d''un Bac+2 scientifique ou technique avec au moins 2 mentions.',
    DATE '2026-06-01', DATE '2026-06-05', DATE '2026-07-12', DATE '2026-07-26',
    'Étude de dossier + Entretien', 'Algorithmique; Bases de données; Mathématiques appliquées',
    'Relevés de notes S1-S4; Diplôme Bac+2; CV; Lettre de motivation',
    'Sélection sur dossier académique et entretien oral.',
    'Non précisé', 'Tanger',
    NULL, NULL, NULL,
    'Maroc Concours', 'https://www.maroc-concour.com/',
    NULL, 'PENDING_VERIFICATION', 'OPEN', 'fst-tanger-cycle-ingenieur-bac2'
  ),
  (
    'Concours d''accès DUT Cybersécurité & Réseaux - EST Tétouan',
    'EST de Tétouan', 'EST', 'Bac', 'Sciences Physiques / Sciences Mathématiques / Tech', 'Cybersécurité et Administration Réseaux',
    'Candidats titulaires du Baccalauréat de l''année en cours.',
    DATE '2026-05-25', DATE '2026-06-01', DATE '2026-07-20', NULL,
    'Sélection sur dossier', 'Non précisé',
    'CIN; Relevé de notes Bac; Fiche de préinscription',
    'Classement selon la moyenne pondérée du Baccalauréat.',
    'Public (Frais d''inscription universitaire)', 'Tétouan',
    NULL, NULL, NULL,
    'Maroc Candidat', 'https://maroccandidat.com/',
    NULL, 'PENDING_VERIFICATION', 'UPCOMING', 'est-tetouan-dut-cybersecurite-bac'
  )
) AS v(
    title, institution_name, institution_type, academic_level, required_track, required_specialty,
    eligibility_conditions, publication_date, registration_open_date, registration_deadline, exam_date,
    exam_format, exam_subjects, required_documents, admission_requirements, registration_fees, city,
    official_url, registration_url, document_url, discovery_source_name, discovery_source_url,
    last_verification_date, verification_status, competition_status, fingerprint
)
WHERE NOT EXISTS (SELECT 1 FROM competitions c WHERE c.fingerprint = v.fingerprint);

-- ==========================================
-- PART 4: SEED OPPORTUNITIES
-- ==========================================

INSERT INTO opportunities (title, category, description, eligibility_criteria, academic_level, location, publication_date, application_deadline, required_documents, source_url, application_link, verification_status)
SELECT v.*
FROM (VALUES
  ('Bourse d''Excellence Minhaty / Enseignement Supérieur', 'Bourses et aides financières', 'Aide financière annuelle destinée aux étudiants méritants inscrits dans les établissements publics marocains.', 'Bacheliers inscrits dans un établissement public marocain selon critères sociaux et mérite.', 'Bac', 'Maroc (National)', DATE '2026-05-01', DATE '2026-07-31', 'CIN; Attestation d''inscription; Justificatif de revenu parental', 'https://www.minhaty.ma/', 'https://www.minhaty.ma/', 'VERIFIED'),
  ('Stage PFE Développement Java / React - Tanger Med Zone', 'Stages et PFE', 'Opportunité de stage de fin d''études de 4 à 6 mois au sein de l''écosystème numérique de Tanger.', 'Étudiants en dernière année de DUT, Licence Pro ou Cycle Ingénieur en informatique.', 'Bac+2 / Bac+3 / Bac+5', 'Tanger', DATE '2026-11-01', DATE '2027-01-15', 'CV; Lettre de motivation; Convention de stage', 'https://www.tangermed.ma/', 'https://www.tangermed.ma/', 'VERIFIED'),
  ('Bootcamp Fullstack & Cloud Nord Morocco', 'Bootcamps', 'Programme intensif gratuit de 12 semaines pour former les jeunes développeurs du Nord du Maroc.', 'Jeunes diplômés ou étudiants motivés en informatique âgés de 18 à 28 ans.', 'Bac / Bac+2 / Bac+3', 'Tétouan / Tanger', DATE '2026-11-10', DATE '2026-12-20', 'CV; Formulaire de candidature en ligne', 'https://genzpath.ma/opportunites', 'https://genzpath.ma/opportunites', 'VERIFIED'),
  ('Hackathon Smart Rif & Digitalisation', 'Hackathons', '48 heures pour concevoir des solutions technologiques au service de l''éducation et du tourisme durable au Nord.', 'Équipes de 2 à 4 étudiants de toutes filières.', 'Tout niveau', 'Al Hoceima', DATE '2026-11-15', DATE '2026-12-18', 'Inscription d''équipe; Idée de projet', 'https://genzpath.ma/opportunites', 'https://genzpath.ma/opportunites', 'VERIFIED'),
  ('Programme d''Échange Universitaire Méditerranée', 'Programmes d''échange académique', 'Semestre d''études dans une université partenaire espagnole ou française pour les étudiants du Nord.', 'Étudiants inscrits en Licence ou Master avec bon niveau linguistique.', 'Bac+2 / Bac+3', 'International (Espagne / France)', DATE '2026-10-20', DATE '2027-02-01', 'Relevés de notes; Attestation de langue; Lettre de recommandation', 'https://www.uae.ma/', 'https://www.uae.ma/', 'VERIFIED')
) AS v(title, category, description, eligibility_criteria, academic_level, location, publication_date, application_deadline, required_documents, source_url, application_link, verification_status)
WHERE NOT EXISTS (SELECT 1 FROM opportunities o WHERE o.title = v.title);

-- ==========================================
-- PART 5: SEED PREPARATION RESOURCES
-- ==========================================

INSERT INTO prep_resources (title, resource_type, institution, competition_name, academic_level, specialty, subject, academic_year, description, qcm_data)
SELECT v.*
FROM (VALUES
  (
    'QCM Entraînement : Mathématiques - Analyse & Algèbre (Niveau Bac)',
    'QCM', 'ENSA / FST', 'Concours d''accès en 1ère année ENSA Tétouan (Cycle Préparatoire)',
    'Bac', 'Génie Informatique & Sciences', 'Mathématiques', '2026',
    'Série d''exercices QCM sur les limites, dérivées, suites et nombres complexes pour préparer les concours d''ingénieurs.',
    '[{"question":"Quelle est la dérivée de f(x) = ln(x^2 + 1) ?","options":["2x / (x^2 + 1)","1 / (x^2 + 1)","2 / (x^2 + 1)","x / (x^2 + 1)"],"correctIndex":0},{"question":"La limite quand x tend vers +∞ de (3x^2 + 1) / (x^2 - 5) est :","options":["0","1","3","+∞"],"correctIndex":2},{"question":"Si z = 1 + i, quel est le module |z| ?","options":["1","√2","2","√3"],"correctIndex":1}]'
  ),
  (
    'QCM Entraînement : Culture Générale & Logique TAFEM',
    'PRACTICE_TEST', 'ENCG Tanger', 'Concours d''accès TAFEM - ENCG Tanger',
    'Bac', 'Commerce et Management', 'Logique & Culture Générale', '2026',
    'Test blanc interactif pour s''entraîner aux épreuves de logique et résolution de problèmes du TAFEM.',
    '[{"question":"Si un produit coûte 200 DH après une réduction de 20%, quel était son prix initial ?","options":["240 DH","250 DH","220 DH","260 DH"],"correctIndex":1},{"question":"Complétez la suite : 2, 6, 12, 20, 30, ...","options":["40","42","44","38"],"correctIndex":1}]'
  ),
  (
    'Guide Méthodologique : Algorithmique & Structures de Données (Passerelle Bac+2)',
    'STUDY_GUIDE', 'FST Tanger', 'Accès Passerelle Bac+2 vers Cycle Ingénieur FST Tanger',
    'Bac+2', 'Génie Logiciel', 'Informatique', '2026',
    'Fiche de révision complète sur la complexité algorithmique, les arbres, les graphes et les requêtes SQL.',
    NULL
  )
) AS v(title, resource_type, institution, competition_name, academic_level, specialty, subject, academic_year, description, qcm_data)
WHERE NOT EXISTS (SELECT 1 FROM prep_resources p WHERE p.title = v.title);

-- ==========================================
-- PART 8: SEED CARAVANES
-- ==========================================

INSERT INTO caravanes (title, region, city, location_details, start_date, end_date, status, description, program, workshops)
SELECT v.*
FROM (VALUES
  (
    'Caravane GENZ Path — Édition Rif & Chefchaouen',
    'Tanger-Tétouan-Al Hoceïma', 'Chefchaouen', 'Lycée Qualifiant & Maison des Jeunes de Chefchaouen',
    DATE '2026-12-12', DATE '2026-12-13', 'UPCOMING',
    'Rencontre d''orientation gratuite pour les lycéens de Chefchaouen et des communes rurales voisines.',
    '09h00 Accueil & Passeport d''Orientation | 10h30 Conférence Filières Post-Bac | 14h00 Ateliers & Entretiens individuels',
    'Atelier Choix de Filière; Préparation aux Concours ENSA/ENCG; Bourses et Logement Universitaire'
  ),
  (
    'Caravane GENZ Path — Édition Al Hoceima & Imzouren',
    'Tanger-Tétouan-Al Hoceïma', 'Al Hoceima', 'Centre Culturel d''Al Hoceima',
    DATE '2027-02-20', DATE '2027-02-21', 'UPCOMING',
    'Accompagnement personnalisé pour la préparation des candidatures et plans A/B/C.',
    '09h30 Ouverture | 11h00 Tables rondes Métiers du Numérique & Santé | 15h00 Coaching Dossier',
    'Atelier Plan A/B/C; Simulation Entretien; Découverte des Métiers IT'
  )
) AS v(title, region, city, location_details, start_date, end_date, status, description, program, workshops)
WHERE NOT EXISTS (SELECT 1 FROM caravanes c WHERE c.title = v.title);

-- ==========================================
-- PART 9: SEED MENTORS
-- ==========================================

INSERT INTO mentors (full_name, educational_background, current_status, professional_field, experience_years, guidance_areas, bio, city, moderation_status)
SELECT v.*
FROM (VALUES
  ('Youssef El Amrani', 'Ingénieur d''État ENSA Tétouan', 'Ingénieur Cybersécurité Senior', 'Cybersécurité & Cloud', 5, 'Préparation ENSA; Choix de spécialité IT; Stages PFE', 'Diplômé de l''ENSA Tétouan, j''accompagne les lycéens et étudiants Bac+2 du Nord dans leur orientation vers les métiers de la cybersécurité.', 'Tétouan', 'APPROVED'),
  ('Salma Benali', 'Master Finance ENCG Tanger', 'Analyste Financière', 'Commerce, Gestion & Finance', 4, 'Préparation TAFEM; Vie associative; Entretiens', 'Ancienne lauréate de l''ENCG Tanger, ravie d''aider les bacheliers à préparer le concours TAFEM et à construire leur projet professionnel.', 'Tanger', 'APPROVED'),
  ('Dr. Karim Tazi', 'Doctorat en Médecine FMPT Tanger', 'Médecin Résident', 'Santé & Sciences Médicales', 6, 'Concours Médecine; Méthodologie de révision; Gestion du stress', 'Je partage mon expérience des études de santé à Tanger et les stratégies efficaces pour réussir le concours d''accès.', 'Tanger', 'APPROVED')
) AS v(full_name, educational_background, current_status, professional_field, experience_years, guidance_areas, bio, city, moderation_status)
WHERE NOT EXISTS (SELECT 1 FROM mentors m WHERE m.full_name = v.full_name);
