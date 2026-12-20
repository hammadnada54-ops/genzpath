# GENZPath — Discover. Choose. Grow.
## Documentation Complète de la Plateforme

---

## 1. Vision & Public Cible
**GENZPath** est une plateforme complète d'orientation académique et professionnelle destinée aux **lycéens et étudiants marocains**, avec un ancrage fort dans le **Maroc du Nord** (Tanger, Tétouan, Al Hoceima, Chefchaouen, Larache, Nador). Elle accompagne l'étudiant de la découverte de son profil jusqu'à la soumission de ses candidatures et la préparation aux concours.

---

## 2. Architecture Technique
- **Frontend :** React 18, Vite, React Router, `react-i18next` (**FR / AR / EN** avec support **RTL** complet pour l'arabe), Axios, `react-icons`.
- **Backend :** Java 17, Spring Boot 3.2.5, Spring Security (JWT + RBAC), Spring Data JPA, Spring Scheduler (`@EnableScheduling`), Jsoup 1.18.1, Apache PDFBox 3.0.3.
- **Base de données :** PostgreSQL (`genzpath`).

---

## 3. Modules & Services Principaux

1. **Test d'Orientation & Roadmap en 10 Étapes (`/test`, `/resultats`, `/dashboard`) :**
   - Questionnaire multi-critères (`matieres`, `interets`, `domaine`) avec recommandations de filières et métiers.
   - **Mon Parcours (10 étapes)** calculé dynamiquement depuis les activités réelles de l'étudiant en base de données (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`, pourcentage global, barre de progression et liens d'action).
2. **GENZ Concours & Calendrier Interactif (`/concours`, `/concours/:id`) :**
   - Collecte automatisée (`@Scheduled`) depuis les agrégateurs marocains (Tawjihnet, Maroc Concours, 9rayti, Maroc Candidat), détection de doublons, extraction PDF, traçabilité *Source de découverte* vs *Source officielle*.
   - **Vue Calendrier** mensuelle interactive affichant les dates limites d'inscription et dates d'examen depuis PostgreSQL.
3. **GENZ Opportunities — Stages & Opportunités Automatisées (`/opportunites`) :**
   - Collecte automatisée d'offres de stages au Maroc (`OpportunityCollectionService`) + 10 catégories (bourses, stages PFE, bootcamps, hackathons, échanges).
4. **Comparateur 2 à 3 Écoles & Annuaire Vérifié (`/etablissements`, `/comparer`) :**
   - Filtres avancés (Public / Privé, ville, catégorie, niveau) et comparaison côte à côte de **2 ou 3 établissements/formations**.
5. **Rappels Intelligents & Notifications (`/dashboard`, `/api/notifications/reminders`) :**
   - Calcul des échéances réelles (`OVERDUE`, `DUE_SOON`, `UPCOMING`), alertes de documents manquants et préférences configurables.
6. **GENZ Caravane Connect (`/caravane`) :**
   - Gestion des caravanes physiques d'orientation, inscriptions en ligne, suivi post-caravane, fiche imprimable et **Galerie Photo de la Première Édition** avec aperçu agrandi.
7. **GENZpass (`/genzpass`) :**
   - Carte d'adhésion numérique (`Essentiel 50 MAD` / `Premium 100 MAD`), gestion des partenaires confirmés et interface d'administration des tarifs et membres.
8. **Centre de Préparation (`/preparation`) & Communauté / Mentorat (`/communaute`) :**
   - Ressources PDF, QCM interactifs avec suivi de progression, discussions modérées et mise en relation avec des mentors.
9. **Pathy AI Assistant (`PathyChat.jsx`, `/api/pathy/chat`) :**
   - Widget flottant multilingue (Français, Darija, Arabe, Anglais) propulsé par **OpenRouter (`openrouter/free`)** avec contexte PostgreSQL en lecture seule et liens directs vers les pages de la plateforme.
10. **CMS Administrateur (`/admin`) :**
    - Gestion complète des écoles, formations, concours, sources de collecte, opportunités, ressources PDF, caravanes, GENZpass et modération.

---

## 4. Mesures de Sécurité Implémentées
- **RBAC (Role-Based Access Control) :** Séparation stricte `STUDENT` vs `ADMIN` via Spring Security (`@PreAuthorize` / `/api/admin/**` réservé à `ROLE_ADMIN`).
- **Politique de Mots de Passe & Hachage :** Minimum 8 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial ; hachage **BCrypt (force 12)** ; aucun mot de passe retourné dans les réponses JSON.
- **Protection SQLi & XSS :** Requêtes paramétrées JPA/Hibernate exclusivement, en-têtes de sécurité HTTP (`X-XSS-Protection`, `X-Frame-Options: DENY`, `Content-Security-Policy`) et assainissement des entrées.
- **Rate Limiting :** Limitation par IP sur `/api/auth/login`, `/api/auth/register` et `/api/pathy/chat`.
- **Garde-fous Anti-Prompt Injection (Pathy AI) :** Prompt système immuable, filtrage des tentatives de jailbreak/off-topic, accès strictement en lecture seule aux tables publiques, et secrets stockés dans `application-local.properties` (strictement ignoré par `.gitignore`).
