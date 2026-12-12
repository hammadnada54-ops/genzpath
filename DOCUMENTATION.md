# GENZ Path — Discover. Choose. Grow.
## Documentation Complète de la Plateforme & Architecture des Services

---

## 1. Présentation Générale

**GENZ Path** est une plateforme complète d'orientation académique et professionnelle conçue pour accompagner les lycéens et étudiants du **Maroc du Nord** (Tanger, Tétouan, Al Hoceima, Chefchaouen, Larache, Nador) et de tout le Maroc : de la découverte de leur profil jusqu'au suivi de leurs candidatures, concours, opportunités et caravanes physiques.

### Stack Technique
- **Frontend :** React 18, Vite, React Router, Three.js (`@react-three/fiber`, `@react-three/drei`), Axios
- **Backend :** Java 17, Spring Boot 3.2.5, Spring Security (JWT), Spring Data JPA, Spring Scheduler (`@EnableScheduling`), Jsoup 1.18.1 (HTML/RSS), Apache PDFBox 3.0.3 (extraction PDF)
- **Base de données :** PostgreSQL (`genzpath`)

---

## 2. Services Cœur d'Orientation (Publics)

| Service | Route Frontend | API Backend | Description |
| :--- | :--- | :--- | :--- |
| **Accueil 3D Maroc du Nord** | `/` | `GET /api/filieres/populaires` | Scène 3D interactive (étoiles marocaines à 8 branches, tuiles Zellige, orbes), statistiques, filières populaires et mise en avant de Tanger, Tétouan et Al Hoceima. |
| **Test d'Orientation & Résultats** | `/test`, `/resultats` | `POST /api/quiz/submit` | Questionnaire en 3 étapes (matières, intérêts, domaine) avec calcul de compatibilité par tags, enregistrement en base (`quiz_sessions`) et redirection vers les métiers et écoles. |
| **Formations & Établissements** | `/etablissements` | `GET /api/etablissements`, `/villes`, `/types` | Annuaire filtrable par mot-clé, ville, type (`EST`, `FST`, `ENCG`, `OFPPT`, `ENSA`, `Faculté`) et filière. |
| **Comparateur d'Écoles** | `/comparer` | `GET /api/etablissements/compare?a=&b=` | Comparaison côte à côte de deux établissements sur 7 critères (spécialité, ville, type, durée, accès, frais, points forts). |
| **Métiers & Débouchés** | `/metiers` | `GET /api/metiers` | Fiches métiers par filière avec description et fourchette salariale estimée au Maroc (en DH). |
| **Événements & Actualités** | `/evenements` | `GET /api/evenements`, `/categories` | Agenda filtrable des journées portes ouvertes, webinaires, concours, forums et salons. |

---

## 3. Espace Étudiant & Suivi Académique

Protégé par authentification **JWT** (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) :

1. **Tableau de Bord Étudiant (`/dashboard` — `/api/student/*`) :**
   - **Profil Académique :** Niveau (Bac, Bac+2, Bac+3…), filière actuelle, ville/région, intérêts, domaines préférés, objectifs, notes et jalons.
   - **Mon Parcours :** Historique des tests d'orientation, filières recommandées, établissements/programmes/métiers sauvegardés.
   - **Mes Candidatures :** Suivi des candidatures (établissements & concours) avec dates limites, documents requis, notes et **6 statuts** (`À préparer`, `Dossier en préparation`, `Inscrit`, `En attente`, `Accepté`, `Refusé`).
   - **Tâches & Rappels :** Création, priorité, échéances et suivi des tâches personnelles.
   - **Favoris & Notifications :** Sauvegarde centralisée et notifications ciblées (`/api/notifications`).
2. **Mon Passeport d'Orientation (`/passeport` — `GET /api/passport`) :**
   - Synthèse unifiée du profil, tests, filières recommandées, plans A/B/C, candidatures et participations aux caravanes, avec **version imprimable** (`window.print()`) pour les caravanes physiques.
3. **Plan A / Plan B / Plan C (`/plans` — `/api/plans/*`) :**
   - Construction et comparaison de 3 parcours stratégiques (voie préférée, alternative solide, voie de secours) avec coûts, conditions d'admission, échéances et tâches.

---

## 4. GENZ Concours : Découverte & Collecte Automatisée des Données

**GENZ Concours** (`/concours`, `/concours/:id`) centralise automatiquement les concours marocains sans dépendre des extraits de moteurs de recherche (comme Google).

### 4.1 Sources Primaires de Découverte
La collecte cible en priorité **4 agrégateurs spécialisés marocains** préconfigurés dans la table `competition_sources` :
1. **Tawjihnet** (`https://www.tawjihnet.net/`) — adaptateur `TawjihnetAdapter`
2. **Maroc Concours** (`https://www.maroc-concour.com/`) — adaptateur `MarocConcoursAdapter`
3. **9rayti** (`https://www.9rayti.com/`) — adaptateur `QraytiAdapter`
4. **Maroc Candidat** (`https://maroccandidat.com/`) — adaptateur `MarocCandidatAdapter`

*(Des sources supplémentaires peuvent être ajoutées depuis l'interface Admin via l'adaptateur générique `GenericRssHtmlAdapter`.)*

### 4.2 Architecture Modulaire & Pipeline Automatisé (`ma.genzpath.concours`)
Le processus de collecte fonctionne de façon périodique via **Spring Scheduler** (`@Scheduled` dans `CompetitionCollectionService`) et peut aussi être déclenché manuellement par un administrateur :

1. **Adaptateurs de Source (`CompetitionSourceAdapter` / `BaseHtmlRssAdapter`) :**
   - Récupèrent les flux RSS ou pages HTML publiques via **Jsoup** avec un `User-Agent` identifié (`GENZPath-Concours-Bot/1.0`) et des délais de politesse.
   - Respectent les restrictions d'accès : si un CAPTCHA ou une protection anti-bot (`cf-turnstile`, `g-recaptcha`) ou une erreur HTTP 403/429 est détecté, la collecte s'arrête proprement et journalise l'incident sans jamais contourner les protections.
   - Explorent les pages de détail et extraient le texte des documents **PDF publics** liés grâce à **Apache PDFBox** (`PDFTextStripper`).
2. **Normalisation (`CompetitionNormalizationService`) :**
   - Standardise le titre, l'établissement, le type, le niveau (`Bac`, `Bac+2`, `Bac+3`), la ville, les dates et le statut (`OPEN`, `UPCOMING`, `CLOSING_SOON`, `CLOSED`).
   - **Règle d'intégrité :** aucune donnée n'est inventée ; les champs absents reçoivent `"Non précisé"` ou `"À vérifier"`.
3. **Détection de Doublons & Multi-Sources (`DuplicateDetectionService`) :**
   - Calcule une empreinte normalisée (`fingerprint`) et une similarité de Jaccard sur les titres.
   - Si un concours existe déjà depuis un autre agrégateur, aucun doublon n'est créé : la nouvelle source est simplement associée dans `competition_source_links`.
4. **Traçabilité & Vérification Officielle :**
   - Distingue clairement la **Source de découverte** (Tawjihnet, 9rayti, etc.) de la **Source officielle** (site de l'école/ministère `.ac.ma` / `.gov.ma`).
   - Toute annonce nouvellement collectée démarre en statut `PENDING_VERIFICATION` et entre dans l'interface de révision administrateur (`VERIFIED`, `PENDING_VERIFICATION`, `NEEDS_REVIEW`, `EXPIRED`, `REJECTED`).
5. **Journalisation & Notifications :**
   - Chaque exécution est enregistrée dans `collection_logs` (trouvés, créés, mis à jour, doublons, erreurs).
   - Les nouveaux concours correspondant au niveau ou à la ville d'un étudiant génèrent automatiquement une notification dans `notifications`.

---

## 5. Écosystème Complémentaire & Administration

- **GENZ Opportunities (`/opportunites` — `/api/opportunites`) :** 10 catégories (bourses, stages PFE, études à l'international, échanges, formations gratuites, bootcamps, hackathons, compétitions académiques, bénévolat, forums) avec filtres et favoris.
- **GENZ Preparation Center (`/preparation` — `/api/preparation`) :** Ressources de révision, guides, upload sécurisé de fichiers PDF (`FileStorageService` + `/api/files/{filename}`), **QCM interactifs** avec calcul de score et suivi de progression (`prep_progress`).
- **GENZ Caravane Connect (`/caravane` — `/api/caravanes`) :** Gestion des caravanes physiques (3 éditions/an) : inscription en ligne, questions d'orientation, ateliers, suivi post-caravane et fiche imprimable.
- **Communauté & Mentorat (`/communaute` — `/api/communaute`) :** Discussions catégorisées, témoignages et demandes de mentorat **soumis à modération administrateur** avant publication.
- **Tableau de Bord Administrateur (`/admin` — `/api/admin/*`) :**
  - Statistiques globales en temps réel.
  - Gestion des sources d'agrégation, déclenchement manuel de collecte et consultation des `collection_logs`.
  - Révision, édition, approbation, rejet et fusion de doublons pour les concours.
  - Publication d'opportunités, ajout/upload de ressources Prépa, gestion des caravanes, modération communauté/mentors et diffusion de notifications.

---

## 6. Comptes de Démonstration & Démarrage

- **Étudiant :** `student@genzpath.ma` / `Student@2026`
- **Administrateur :** `admin@genzpath.ma` / `Admin@2026`
- **Frontend local :** `http://localhost:5173/`
- **Backend API :** `http://localhost:8080/api` (nécessite PostgreSQL avec la base `genzpath` et le mot de passe configuré dans `backend/src/main/resources/application.properties`).
