# GENZPath — Discover. Choose. Grow.

Plateforme complète d'orientation universitaire et professionnelle pour les lycéens et étudiants du **Maroc du Nord** et de tout le Maroc.

## Stack Technique
- **Frontend :** React 18 + Vite + `react-i18next` (**FR / AR / EN** avec **RTL**) + Axios
- **Backend :** Java 17 + Spring Boot 3.2.5 + Spring Security (JWT / BCrypt) + Spring Data JPA + Spring Scheduler + Jsoup + Apache PDFBox
- **Base de données :** PostgreSQL (`genzpath`)
- **IA :** Pathy AI via **OpenRouter (`openrouter/free`)** avec contexte PostgreSQL en lecture seule

## Modules Principaux
- **Orientation & Roadmap :** Test d'orientation (`/test`), résultats (`/resultats`), tableau de bord étudiant (`/dashboard`) avec **Roadmap en 10 étapes**, candidatures, objectifs et **Passeport d'Orientation** imprimable (`/passeport`).
- **GENZ Concours (`/concours`) :** Collecte automatisée, vérification officielle et **Vue Calendrier** interactive.
- **GENZ Opportunities (`/opportunites`) :** Offres de stages automatisées au Maroc, bourses, bootcamps et hackathons.
- **Établissements & Comparateur (`/etablissements`, `/comparer`) :** Annuaire Public/Privé vérifié et comparaison côte à côte de **2 à 3 écoles**.
- **GENZ Caravane Connect (`/caravane`) :** Inscriptions, suivi terrain et galerie photo de la première édition.
- **GENZpass (`/genzpass`) :** Carte d'adhésion numérique (`Essentiel` / `Premium`) et gestion des partenaires confirmés.
- **Centre de Préparation (`/preparation`) & Communauté (`/communaute`) :** QCM interactifs, PDF et mentorat modéré.
- **Pathy AI & Admin CMS (`/admin`) :** Assistant flottant sécurisé + interface d'administration complète.

## Démarrage Rapide
1. **PostgreSQL :** Créer la base `genzpath` et configurer `POSTGRES_PASSWORD`.
2. **Backend (`backend/`) :**
   ```bash
   export OPENROUTER_API_KEY="votre_cle_openrouter"
   mvn spring-boot:run
   ```
3. **Frontend (`frontend/`) :**
   ```bash
   npm install
   npm run dev
   ```
   Ouvrir `http://localhost:5173/`.
