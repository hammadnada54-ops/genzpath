# Rapport d'audit AppSec — frontend

**Date :** 2026-12-21  
**Périmètre :** code React/Vite sous `frontend/src`, configuration Vite, traductions et dépendances frontend. Revue statique défensive; le backend et son application des autorisations n'ont pas été audités.

## Synthèse

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | `src/pages/ConcoursDetail.jsx` | 78, 83, 90-91, 100 | Schéma non validé pour des URL API rendues comme liens | 8/10 |
| 2 | 🟡 MEDIUM | `src/context/AuthContext.jsx` | 15, 20-21, 64-66 | JWT persistant dans `localStorage`, lisible par tout script de même origine | 9/10 |

## 1. URL API utilisées comme destinations de liens sans validation

**Fichier principal :** `src/pages/ConcoursDetail.jsx:78,83,90-91,100`  
**Sévérité :** Élevé  
**Confiance :** 8/10

Les valeurs issues de l'API (`discoverySourceUrl`, `officialUrl`, `registrationUrl`, `documentUrl`, `announcementUrl`) sont passées directement à `href`. Si une source externe ou une donnée enregistrée fournit un schéma de script, l'utilisateur qui suit le lien peut être exposé à une exécution de script dans le navigateur. `rel="noreferrer"` ne valide pas le schéma.

Des destinations API similaires sont rendues dans :

- `src/pages/Etablissements.jsx:161` (`sourceUrl` / `websiteUrl`)
- `src/pages/Comparer.jsx:102` (`sourceUrl` / `websiteUrl`)
- `src/pages/Opportunites.jsx:138` (`applicationLink`)
- `src/pages/Preparation.jsx:122` (`fileUrl`)

**Correction recommandée :** utiliser un helper commun et n'afficher le lien que si l'URL est HTTP(S). Pour des liens externes, préférer HTTPS seulement si le produit n'a pas besoin de destinations HTTP.

```jsx
function safeHttpHref(value) {
  if (typeof value !== 'string' || value.trim() === '') return null

  try {
    const url = new URL(value, window.location.origin)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null
  } catch {
    return null
  }
}

const href = safeHttpHref(discoverySourceUrl)
return href
  ? <a href={href} target="_blank" rel="noopener noreferrer">Voir l'annonce</a>
  : null
```

Appliquer la validation à chacun des liens concernés, idéalement via un helper partagé plutôt qu'une validation isolée dans une seule page.

## 2. JWT accessible au JavaScript via `localStorage`

**Fichier :** `src/context/AuthContext.jsx:15,20-21,64-66`  
**Sévérité :** Moyen  
**Confiance :** 9/10

Le jeton bearer est stocké durablement dans `localStorage`, puis ajouté à l'en-tête Axios `Authorization`. Tout script exécuté dans l'origine — notamment à la suite d'une XSS — peut lire ce jeton et l'exfiltrer. La déconnexion met à jour l'état; l'effet associé supprime ensuite le jeton du stockage et de l'en-tête Axios.

**Correction recommandée :** si l'architecture backend le permet, transmettre le jeton dans un cookie `HttpOnly; Secure; SameSite` configuré côté serveur, puis configurer le client pour les cookies et les protections CSRF nécessaires. Un cookie `HttpOnly` ne peut pas être créé de façon sûre par le code React. Si l'application conserve un bearer token côté client, réduire sa durée de vie, appliquer une politique CSP stricte et traiter les liens dynamiques du constat 1 en priorité.

## Autres contrôles effectués

- **HTML dynamique :** aucun usage de `dangerouslySetInnerHTML`, `innerHTML` ou `eval` trouvé dans `src`.
- **Traductions :** `i18n.js` désactive `escapeValue`, configuration courante avec React; les chaînes sont rendues comme texte via React. Ne pas injecter les traductions dans des sinks HTML non échappés.
- **Routes et autorisations :** `App.jsx` déclare les routes sans garde globale. `AdminDashboard.jsx:154-156` limite son interface selon le rôle côté client, mais cette vérification n'est pas une autorisation de sécurité. Le backend doit authentifier et autoriser chaque opération et chaque ressource; cette revue frontend ne peut pas le confirmer.
- **API :** les appels observés utilisent des chemins relatifs `/api/...`; aucun token n'est inclus dans une URL. Les endpoints `/pipeline`, `/ai`, `/threats`, `/incidents` et `/reports` mentionnés dans la demande ne figurent pas dans ce frontend. Les fonctions de chat utilisent notamment `/api/pathy/chat`.
- **Vite et secrets :** le proxy de développement cible `http://localhost:8080`; aucun secret frontend ni usage de `import.meta.env` n'a été relevé. Le proxy est une configuration de développement, pas une frontière de sécurité en production.
- **Dépendances :** `package.json` et `package-lock.json` doivent être suivis avec un audit npm régulier. Des avis concernant React Router et Vite/esbuild ont été signalés pendant la revue, mais les chemins SSR/serveur de développement visés ne correspondent pas aux usages frontend observés; aucun impact exploitable sur cette SPA n'a été confirmé. Vérifier les versions résolues et les avis actuels lors des mises à jour.

## Limites

Cette analyse statique ne démontre ni l'absence de vulnérabilité dans le backend, ni la protection des endpoints, ni les en-têtes HTTP de production (CSP, HSTS, cookies), ni le comportement des services externes qui alimentent les URL.
