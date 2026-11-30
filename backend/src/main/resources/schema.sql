-- GENZPath PostgreSQL Schema
-- Discover. Choose. Grow. — North Morocco Edition

CREATE EXTENSION IF NOT EXISTS unaccent;

-- Drop tables if exist (safe reset)
DROP TABLE IF EXISTS evenements CASCADE;
DROP TABLE IF EXISTS metiers CASCADE;
DROP TABLE IF EXISTS etablissements CASCADE;
DROP TABLE IF EXISTS filieres CASCADE;
DROP TABLE IF EXISTS quiz_sessions CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users (optional, for future auth)
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(150) UNIQUE,
    nom VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Filieres (Tracks/Majors)
CREATE TABLE filieres (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(40) UNIQUE NOT NULL,
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    tags VARCHAR(255),
    populaire BOOLEAN DEFAULT false,
    icone VARCHAR(10),
    couleur VARCHAR(20) DEFAULT '#2f4ed8'
);

-- Etablissements (Institutions)
CREATE TABLE etablissements (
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
    longitude DECIMAL(9,6)
);

-- Metiers (Careers)
CREATE TABLE metiers (
    id BIGSERIAL PRIMARY KEY,
    filiere_id BIGINT REFERENCES filieres(id),
    titre VARCHAR(100) NOT NULL,
    description VARCHAR(300),
    salaire_min INT,
    salaire_max INT
);

-- Evenements (Events)
CREATE TABLE evenements (
    id BIGSERIAL PRIMARY KEY,
    jour INT,
    mois VARCHAR(10),
    titre VARCHAR(150),
    description VARCHAR(300),
    lieu VARCHAR(80),
    categorie VARCHAR(30),
    date_event DATE
);

-- Quiz sessions (tracking)
CREATE TABLE quiz_sessions (
    id BIGSERIAL PRIMARY KEY,
    session_token VARCHAR(80),
    matieres TEXT,
    interets TEXT,
    domaine TEXT,
    result_filiere VARCHAR(40),
    created_at TIMESTAMP DEFAULT NOW()
);

-- =====================
-- SEED DATA
-- =====================

INSERT INTO filieres (code,nom,description,tags,populaire,icone,couleur) VALUES
('cybersecurite','Cybersécurité','Logique, intérêt pour la technologie et la sécurité.','maths,informatique,logique,securite',true,'🛡️','#1a3a6b'),
('developpement','Développement informatique','Créer des applications, sites et logiciels.','informatique,maths,creativite,logique',true,'💻','#2f4ed8'),
('reseaux','Réseaux et télécommunications','Installer et gérer les réseaux.','informatique,physique,technique',false,'🌐','#22a58a'),
('administration','Administration des systèmes','Gérer serveurs et infrastructures.','informatique,technique,logique',false,'🗄️','#4f7bd9'),
('gestion','Commerce & Gestion','Management, finance, commerce.','economie,langues,gestion,contact',true,'📊','#c9960c'),
('sante','Santé','Médecine, pharmacie, paramédical.','svt,physique,contact',true,'❤️','#e63946'),
('ingenierie','Ingénierie','Concevoir et construire des systèmes techniques.','maths,physique,technique',true,'⚙️','#457b9d');

INSERT INTO etablissements (nom,sigle,ville,type,filiere_id,specialite,duree,acces,frais,points_forts,latitude,longitude) VALUES
('EST de Tétouan','EST','Tétouan','EST',1,'Cybersécurité','2 ans','Concours','≈ 10 000 DH/an','Proximité, encadrement',35.5785,-5.3684),
('FST Tanger','FST','Tanger','FST',2,'Informatique','3 ans','Étude de dossier','≈ 12 000 DH/an','Recherche, projets, stages',35.7595,-5.8340),
('ENCG Tanger','ENCG','Tanger','ENCG',5,'Gestion et Management','3 ans','Concours','Public','Réseau alumni, ouverture',35.7673,-5.8019),
('BTS Informatique OFPPT','OFPPT','Tétouan','OFPPT',2,'Développement d''applications','2 ans','Concours / Dossier','Gratuit','Formation pratique',35.5785,-5.3684),
('ENSA Tétouan','ENSA','Tétouan','ENSA',7,'Génie informatique','5 ans','Concours','Public','Diplôme d''ingénieur',35.5726,-5.3797),
('EST de Tétouan - Réseaux','EST','Tétouan','EST',3,'Réseaux et télécoms','2 ans','Concours','≈ 10 000 DH/an','Travaux pratiques',35.5785,-5.3684),
('FMPT Tanger','FMPT','Tanger','Faculté',6,'Médecine / Pharmacie','7 ans','Concours','Public','Formation clinique',35.7634,-5.8356),
('EST Al Hoceima','EST','Al Hoceima','EST',2,'Informatique décisionnelle','2 ans','Concours','≈ 10 000 DH/an','Innovation, régional',35.2497,-3.9319),
('ENCG Al Hoceima','ENCG','Al Hoceima','ENCG',5,'Commerce International','3 ans','Concours','Public','Ouverture internationale',35.2497,-3.9319);

INSERT INTO metiers (filiere_id,titre,description,salaire_min,salaire_max) VALUES
(1,'Analyste SOC','Surveille et détecte les menaces de sécurité.',8000,20000),
(1,'Pentester','Teste la sécurité des systèmes et applications.',10000,30000),
(1,'Ingénieur en sécurité','Conçoit et met en place des solutions de protection.',12000,35000),
(1,'Administrateur réseau','Gère et sécurise les réseaux informatiques.',7000,18000),
(1,'Consultant en cybersécurité','Accompagne les entreprises dans leur stratégie de sécurité.',15000,40000),
(1,'GRC Expert','Veille au respect des normes et réglementations.',10000,25000),
(2,'Développeur web','Crée des sites et applications web.',6000,25000),
(2,'Développeur mobile','Crée des applications mobiles iOS et Android.',7000,28000),
(2,'Développeur fullstack','Développe frontend et backend complets.',8000,30000),
(3,'Technicien télécoms','Installe et maintient les infrastructures.',5000,14000),
(4,'Administrateur systèmes','Gère serveurs et services cloud.',6000,18000),
(5,'Responsable commercial','Développe les ventes et partenariats.',6000,22000),
(5,'Gestionnaire RH','Pilote budgets et équipes.',7000,20000),
(6,'Infirmier','Prodigue des soins aux patients.',4500,12000),
(6,'Pharmacien','Conseil pharmaceutique et dispensation.',8000,22000),
(7,'Ingénieur d''études','Conçoit des solutions techniques avancées.',10000,32000),
(7,'Ingénieur en génie civil','Planifie et supervise des projets de construction.',9000,28000);

INSERT INTO evenements (jour,mois,titre,description,lieu,categorie,date_event) VALUES
(15,'Nov','Journée portes ouvertes - EST Tétouan','Visite des locaux et rencontre avec les étudiants.','Tétouan','Portes ouvertes','2026-11-15'),
(22,'Nov','Webinaire : Les métiers du numérique','Avec des professionnels du secteur IT.','En ligne','Journées d''orientation','2026-11-22'),
(5,'Déc','Concours d''accès à l''ENCG Tanger','Inscriptions ouvertes jusqu''au 20 novembre.','Tanger','Concours','2026-12-05'),
(10,'Déc','Forum des métiers – Al Hoceima','Rencontres avec des professionnels du Nord.','Al Hoceima','Forum','2026-12-10'),
(18,'Jan','Salon de l''Étudiant Tanger','Toutes les formations en un lieu.','Tanger','Salon','2027-01-18'),
(25,'Jan','Webinaire : Bourses et financements','Tout savoir sur les aides aux études.','En ligne','Journées d''orientation','2027-01-25');
