# Piesty Auto

Piesty Auto est une marketplace de pièces automobiles destinée au Maroc. Le dépôt contient un frontend React/Vite et une API Laravel versionnée. Le frontend reste utilisable en mode démonstration sans backend; les parcours persistants sont activés explicitement avec `VITE_API_ENABLED`.

## Fonctionnalités

- Catalogue public avec recherche, filtres, tri et pagination; annonces de démonstration en mode autonome, annonces persistées en mode API.
- Fiche annonce, contact vendeur, signalement et boutique publique.
- Authentification buyer/seller par session Laravel Sanctum; favoris synchronisés pour les comptes connectés.
- Espace vendeur: tableau de bord, profil de boutique, création/modification/suppression d’annonces, images, statuts et messages acheteurs.
- Espace admin: comptes, catégories, annonces et signalements; les comptes administrateurs sont créés uniquement en ligne de commande.
- Modération requise avant la première publication et après chaque modification d’annonce.

Les paiements, commandes, livraison, réinitialisation de mot de passe, vérification d’adresse email, géolocalisation et vérification d’identité des vendeurs ne sont pas implémentés. Les annonces dans `src/data/listings.js` sont des exemples et ne sont jamais présentées comme des données serveur lorsque l’API est activée.

## Architecture

```text
Piesty_Auto/
|-- src/                    # React, routes, pages, composants et client API
|-- public/
|-- backend/                # Laravel 13, API /api/v1, migrations et tests
|-- README.md
|-- DOCUMENTATION.md
`-- INTERNSHIP_DEFENSE.md
```

Le détail du schéma, des autorisations, des endpoints et du démarrage se trouve dans [DOCUMENTATION.md](./DOCUMENTATION.md). Des questions/réponses pour la soutenance sont dans [INTERNSHIP_DEFENSE.md](./INTERNSHIP_DEFENSE.md).

## Prérequis

- Node.js 22+ et npm.
- PHP 8.3+ avec `ctype`, `fileinfo`, `mbstring`, `openssl`, `pdo_mysql` et `zip`.
- Composer 2.
- MySQL 8+ ou une version maintenue de MariaDB, sur une base dédiée au projet.

Laravel 13 exige PHP 8.3 ou plus. Sur le poste de développement, PHP 8.4 portable a été installé côte-à-côte sous `%LOCALAPPDATA%\PiestyTools\php-8.4`; XAMPP n’a pas été remplacé. L’instance MariaDB 10.4 de XAMPP n’est pas utilisée: elle est arrêtée et ancienne. Aucun accès à une base XAMPP existante n’est requis.

## Installation locale

### Backend

Dans PowerShell:

```powershell
$phpDir = Join-Path $env:LOCALAPPDATA 'PiestyTools\php-8.4'
$env:PATH = "$phpDir;$env:PATH"
$env:PHPRC = Join-Path $phpDir 'php.ini'
Set-Location .\backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Créez une base et un utilisateur MySQL **dédiés**, puis configurez `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` et `DB_PASSWORD` dans `backend/.env`. Ne réutilisez pas une base personnelle ou existante. Exemple à adapter dans un serveur MySQL réservé au projet:

```sql
CREATE DATABASE piesty_auto CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'piesty_app'@'localhost' IDENTIFIED BY '<mot-de-passe-local-unique>';
GRANT ALL PRIVILEGES ON piesty_auto.* TO 'piesty_app'@'localhost';
```

Ne mettez jamais le mot de passe dans Git. Ensuite:

```powershell
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=localhost --port=8000
```

Créer un compte administrateur depuis la ligne de commande:

```powershell
php artisan app:create-admin admin@exemple.test
```

La commande demande le nom et un mot de passe d’au moins 12 caractères sans exposer de compte admin préconfiguré.

### Frontend

Dans un second terminal à la racine du dépôt:

```powershell
npm ci
Copy-Item .env.example .env
```

Pour connecter l’interface à Laravel, modifiez `.env`:

```dotenv
VITE_API_ENABLED=true
VITE_API_BASE_URL=http://localhost:8000
```

Gardez `VITE_API_ENABLED=false` pour utiliser le prototype autonome. Les origines frontend doivent correspondre à `FRONTEND_URLS` et `SANCTUM_STATEFUL_DOMAINS` dans `backend/.env`; la configuration d’exemple autorise `localhost:5173` et `127.0.0.1:5173`.

```powershell
npm run dev
```

## Vérifications

À la racine:

```powershell
npm run lint
npm run build
```

Dans `backend/` avec PHP 8.3+:

```powershell
php artisan test
vendor\bin\pint --test
```

Les tests Laravel utilisent SQLite en mémoire et ne touchent pas aux bases MySQL. La configuration MySQL réelle doit être vérifiée sur l’instance dédiée avant tout déploiement.

## Git et données sensibles

- Le travail reste sur `feature/marketplace-seller-flow`; aucun push, merge, reset ou changement de branche n’est effectué.
- Les fichiers `.env`, bases locales, `vendor/`, `node_modules/` et builds sont ignorés par Git.
- Ne commitez ni secrets, ni données personnelles de test, ni fichiers locaux de base de données.
