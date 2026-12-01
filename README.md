# GENZPath — Discover. Choose. Grow. 🌟

Plateforme complète d'orientation universitaire, de découverte de concours et d'accompagnement pour les jeunes du **Maroc du Nord** et de tout le Maroc.

## Architecture Technique
- **Frontend :** React 18 + Vite + Three.js (`@react-three/fiber`, `@react-three/drei`) + Axios
- **Backend :** Java 17 + Spring Boot 3.2.5 + Spring Security (JWT) + Spring Data JPA + Jsoup + Apache PDFBox + Spring Scheduler
- **Base de données :** PostgreSQL (`genzpath`)

## Modules Disponibles
1. **Orientation & Exploration (Cœur existant préservé) :**
   - Accueil immersif 3D (`/`)
   - Test d'orientation & résultats (`/test`, `/resultats`)
   - Annuaire des établissements (`/etablissements`), comparateur (`/comparer`), métiers (`/metiers`), événements (`/evenements`)
2. **Espace Étudiant (`/dashboard`) & Authentification (`/login`) :**
   - Profil académique complet, **Mon Parcours**, **Mes Candidatures** (6 statuts), **Tâches & Rappels**, **Favoris**, **Notifications**
3. **GENZ Concours (`/concours`, `/concours/:id`) :**
   - Agrégation automatisée (`@Scheduled` + déclenchement manuel) depuis les 4 sources primaires :
     - **Tawjihnet** (`https://www.tawjihnet.net/`)
     - **Maroc Concours** (`https://www.maroc-concour.com/`)
     - **9rayti** (`https://www.9rayti.com/`)
     - **Maroc Candidat** (`https://maroccandidat.com/`)
   - Architecture modulaire par adaptateurs (`CompetitionSourceAdapter`), normalisation, détection de doublons, extraction PDF, traçabilité *Source de découverte* vs *Source officielle*, et workflow de vérification admin (`VERIFIED`, `PENDING_VERIFICATION`, `NEEDS_REVIEW`, `EXPIRED`, `REJECTED`).
4. **GENZ Opportunities (`/opportunites`) :** 10 catégories d'opportunités (bourses, stages/PFE, bootcamps, hackathons, échanges...).
5. **GENZ Preparation Center (`/preparation`) :** Ressources, PDF (upload sécurisé), guides et QCM interactifs avec suivi de progression.
6. **Mon Passeport d'Orientation (`/passeport`) :** Synthèse numérique et imprimable pour les caravanes physiques.
7. **Plan A / Plan B / Plan C (`/plans`) :** Planification stratégique de 3 parcours alternatifs.
8. **GENZ Caravane Connect (`/caravane`) :** Gestion des caravanes physiques (avant, pendant, après) et fiches imprimables.
9. **Communauté & Mentorat (`/communaute`) :** Discussions modérées, témoignages et mise en relation encadrée avec des mentors.
10. **Tableau de Bord Administrateur (`/admin`) :** Statistiques, gestion des sources et journaux de collecte, validation des concours, opportunités, ressources PDF, caravanes, modération et notifications.

## Comptes de Démonstration (initialisés au démarrage du backend)
- **Étudiant :** `student@genzpath.ma` / `Student@2026`
- **Administrateur :** `admin@genzpath.ma` / `Admin@2026`

## Démarrage
1. **PostgreSQL :** Créer la base `genzpath` et configurer `POSTGRES_PASSWORD` (ou `spring.datasource.password` dans `backend/src/main/resources/application.properties`).
2. **Backend :**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. **Frontend :**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Ouvrir `http://localhost:5173/`.
