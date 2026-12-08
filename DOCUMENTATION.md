# Documentation technique — Piesty Auto

## 1. État de l’application

Le dépôt contient un frontend React 19/Vite et un backend Laravel 13 sous `backend/`. Le backend expose JSON sous `/api/v1`; Laravel Sanctum fournit une authentification par cookie de session pour le frontend SPA. Le mode frontend autonome conserve les annonces de démonstration et les favoris locaux. Le mode API n’utilise pas de succès simulé pour les opérations persistantes.

Les paiements, commandes, messagerie temps réel, géolocalisation, email de vérification et récupération de mot de passe restent hors périmètre. Aucun serveur MySQL/MariaDB maintenu n’était actif lors de l’implémentation. Les tests exécutés utilisent SQLite en mémoire; ne pas en déduire une validation sur MySQL.

## 2. Modèle de données

| Table | Champs principaux | Relations et contraintes |
| --- | --- | --- |
| `users` | `name`, `email`, `phone`, `password`, `role`, `status`, `email_verified_at` | Email et téléphone uniques; rôles `buyer`, `seller`, `admin`; états `active`, `pending`, `suspended`. |
| `seller_shops` | `user_id`, `name`, `slug`, `description`, `phone`, `city`, `logo_path`, `status` | Une boutique par vendeur; `user_id` cascade à la suppression; `slug` unique. |
| `categories` | `parent_id`, `name`, `slug`, `is_active`, `sort_order` | Catégorie parente facultative; slug unique; suppression restreinte si annonces/enfants associés. |
| `listings` | vendeur/boutique, catégorie, titre/slug, description, prix, marque, référence, compatibilité, état, quantité, ville, statut, modération | FK boutique, catégorie et modérateur; prix `DECIMAL(12,2)`; statuts `draft`, `pending`, `active`, `unavailable`, `rejected`, `suspended`. |
| `listing_images` | `listing_id`, `path`, `sort_order` | Images gérées sur le disque Laravel `public`; suppression en cascade avec l’annonce. |
| `favorites` | `user_id`, `listing_id` | Suppression en cascade; unicité `(user_id, listing_id)`. |
| `listing_contacts` | annonce, expéditeur facultatif, nom/email/téléphone, message, état | Un message est lié à une annonce; états `new`, `read`, `closed`. |
| `listing_reports` | annonce, déclarant, motif, détails, état, modérateur, date de revue | Authentification requise; états `pending`, `reviewed`, `dismissed`, `actioned`. |
| `personal_access_tokens` | table standard Sanctum | Disponible pour les tokens Sanctum; le frontend de première partie utilise les cookies de session. |

Les clés étrangères protègent la cohérence; suppressions de comptes/boutiques et annonces suivent les cascades définies. Une catégorie associée à des annonces ne peut pas être supprimée. Les annonces créées ou modifiées par un vendeur repassent en `pending`; seul un administrateur peut les rendre `active`.

## 3. Rôles et autorisations

- **Buyer**: consulter les annonces et catégories, gérer ses favoris, contacter un vendeur et signaler une annonce.
- **Seller**: consulter et modifier uniquement sa boutique, ses annonces et les contacts reçus. Une boutique suspendue ne publie pas d’annonces. Le vendeur ne peut pas activer directement une annonce.
- **Admin**: consulter et suspendre/réactiver des comptes, approuver/refuser/suspendre les annonces, traiter les signalements et gérer les catégories.
- **Visiteur**: consulter les annonces actives et boutiques actives, envoyer un message de contact soumis à validation et limitation de débit.

Les comptes suspendus ne peuvent plus utiliser les endpoints authentifiés. Les inscriptions publiques acceptent uniquement `buyer` et `seller`. La création d’un administrateur est réservée à `php artisan app:create-admin`.

## 4. API `/api/v1`

### Authentification et données publiques

| Méthode | Route | Accès | Rôle |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public, limité | Créer buyer/seller; création atomique de la boutique pour un seller. |
| `POST` | `/auth/login` | Public, limité | Email ou téléphone + mot de passe; session régénérée. |
| `POST` | `/auth/logout` | Authentifié | Invalider la session et renouveler le jeton CSRF. |
| `GET` | `/auth/user` | Public | Retourne l’utilisateur actif courant ou `null`. |
| `PATCH` | `/auth/profile` | Authentifié | Modifier le nom ou le téléphone. |
| `GET` | `/categories` | Public | Catégories actives et nombre d’annonces actives. |
| `GET` | `/listings` | Public | Recherche, filtres, tri et pagination des annonces actives. |
| `GET` | `/listings/filters` | Public | Facettes disponibles (marques et villes). |
| `GET` | `/listings/{listing}` | Public | Détail actif d’une annonce. |
| `GET` | `/shops/{shop:slug}` | Public | Boutique active et annonces publiques. |
| `POST` | `/listings/{listing}/contact` | Public, limité | Valider et enregistrer un message au vendeur. |
| `POST` | `/listings/{listing}/reports` | Authentifié, limité | Créer un signalement. |

Paramètres catalogue: `q`, `category` (ID, nom ou slug), `brand`, `city`, `condition`, `min_price`, `max_price`, `sort` (`latest`, `price_asc`, `price_desc`) et `per_page` (1–48).

### Favoris

- `GET /favorites` — liste des favoris du compte courant.
- `POST /favorites/{listing}` — ajout idempotent d’une annonce active.
- `DELETE /favorites/{listing}` — retrait du favori du compte courant.

### Vendeur (`role:seller`)

- `GET /seller/dashboard`, `GET|PUT /seller/shop`
- `GET|POST /seller/listings`
- `PUT|DELETE /seller/listings/{listing}`
- `PATCH /seller/listings/{listing}/status`
- `GET /seller/contacts`, `PATCH /seller/contacts/{contact}/status`

Les champs d’annonce sont validés côté serveur. Les images acceptées sont JPEG, PNG ou WebP, 5 Mo maximum chacune et six images maximum par annonce.

### Administration (`role:admin`)

- `GET /admin/dashboard`
- `GET /admin/users`, `PATCH /admin/users/{user}/status`
- `GET /admin/listings`, `PATCH /admin/listings/{listing}/moderation`
- `GET|POST /admin/categories`, `PUT|DELETE /admin/categories/{category}`
- `GET /admin/reports`, `PATCH /admin/reports/{report}/status`

## 5. Authentification SPA, CORS et images

Le frontend effectue d’abord `GET /sanctum/csrf-cookie`, garde les cookies via `credentials: include`, puis envoie `X-XSRF-TOKEN` pour les mutations. Les requêtes d’origine non autorisée ne doivent pas être ajoutées à CORS ou Sanctum. En local, utiliser le même nom d’hôte (`localhost`) pour Vite et Laravel; configurer les origines dans `FRONTEND_URLS` et `SANCTUM_STATEFUL_DOMAINS`.

Les fichiers uploadés sont enregistrés sur le disque `public`. `php artisan storage:link` est nécessaire pour les servir sous `/storage`. L’API ne renvoie pas de coordonnées privées du vendeur dans les annonces publiques; les acheteurs le contactent par le formulaire.

## 6. Structure importante

```text
src/
  components/       # Header, Footer, ProductCard, ProtectedRoute
  context/          # Authentification et favoris
  data/             # Données de démonstration du frontend autonome
  layouts/          # Layout public, vendeur et admin
  pages/            # Catalogue, détails, favoris, vendeur et admin
  services/         # Client HTTP/CSRF et stockage des favoris
  utils/            # Adaptation de données API et helpers
backend/
  app/Http/Controllers/Api/V1/
  app/Http/Middleware/
  app/Http/Resources/
  app/Models/
  database/migrations/
  database/seeders/
  routes/api.php
  tests/Feature/
```

## 7. Configuration de développement

1. Utiliser PHP 8.3+ et Composer 2 pour `backend/`; copier `.env.example`, générer `APP_KEY`, configurer une base MySQL dédiée et lancer `php artisan migrate --seed`.
2. Créer le compte admin par commande; aucune identité admin ou mot de passe par défaut n’est fourni.
3. Créer le lien `storage:link`.
4. À la racine, installer les dépendances npm et activer `VITE_API_ENABLED=true` avec `VITE_API_BASE_URL=http://localhost:8000`.
5. Démarrer Laravel et Vite dans deux terminaux.

Pour les tests automatisés, `php artisan test` utilise SQLite en mémoire (`phpunit.xml`) et `vendor\bin\pint --test` contrôle le format PHP. Pour le frontend, exécuter `npm run lint` et `npm run build`.

## 8. État de validation et limites

- Les tests feature couvrent catalogue public, inscription vendeur, rôles, modération, création/modification propriétaire, boutique publique, contact et favoris.
- Le parcours navigateur local a vérifié l’inscription vendeur, l’accès au dashboard, la création d’une annonce et sa modification, contre une base SQLite dédiée de test.
- Le schéma n’a pas été migré sur MySQL/MariaDB dans cet environnement; vérifier les migrations, sessions, index et stockage sur le serveur MySQL dédié avant déploiement.
- Il n’existe pas de paiement, panier/commande, suivi de livraison, emails sortants, vérification d’identité, pagination UI admin avancée ni gestion des photos déjà uploadées depuis le formulaire d’édition.
- Le runtime PHP portable local n’est pas un remplacement de XAMPP; le chemin standard à installer pour l’équipe est décrit dans le README.
