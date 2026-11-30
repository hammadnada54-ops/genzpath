# GENZPath — Discover. Choose. Grow. 🌟

Plateforme créative d'orientation universitaire et professionnelle pour les lycéens et étudiants du **Maroc du Nord** (Tanger, Tétouan, Al Hoceima, Chefchaouen, Larache, Nador).

Inspirée de l'esthétique marocaine (Zellige, bleu de Chefchaouen, or & sarcelle) avec une scène **3D interactive** (Three.js / React Three Fiber), un backend **Java 21 / Spring Boot 3**, et une base de données **PostgreSQL**.

## Architecture

- **`backend/`** — API REST Java 21 + Spring Boot 3.2.5 + Spring Data JPA + PostgreSQL (`http://localhost:8080/api`)
  - `/api/filieres`, `/api/filieres/populaires`, `/api/filieres/code/{code}`
  - `/api/etablissements`, `/api/etablissements/compare`, `/api/etablissements/villes`, `/api/etablissements/types`
  - `/api/metiers`
  - `/api/evenements`, `/api/evenements/categories`
  - `/api/quiz/submit`
- **`frontend/`** — React 18 + Vite + React Three Fiber (`@react-three/fiber`, `@react-three/drei`, `three`) + Axios (`http://localhost:5173`)
  - Accueil avec scène 3D (étoiles marocaines à 8 branches, tuiles Zellige et orbes flottants)
  - Test d'orientation interactif multi-étapes & page de résultats
  - Annuaire des formations & établissements avec filtres (recherche, ville, type, filière)
  - Comparateur côte à côte d'établissements
  - Guide des métiers & fourchettes salariales au Maroc
  - Agenda des événements, concours et journées portes ouvertes

## Démarrage rapide

### 1. Base de données PostgreSQL
Créez la base de données `genzpath` (ou utilisez `docker-compose up -d db`):
```sql
CREATE DATABASE genzpath;
```
Le fichier `backend/src/main/resources/schema.sql` initialise automatiquement les tables et les données de démonstration au démarrage du backend.

### 2. Backend (Java 21 + Maven)
```bash
cd backend
mvn spring-boot:run
```
L'API démarre sur `http://localhost:8080/api`.

### 3. Frontend (Node.js + Vite)
```bash
cd frontend
npm install
npm run dev
```
L'application est accessible sur `http://localhost:5173`.
