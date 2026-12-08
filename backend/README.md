# Piesty Auto API

Backend Laravel 13 de la marketplace Piesty Auto. L’API JSON est versionnée sous `/api/v1`; l’authentification SPA utilise Laravel Sanctum.

La documentation de démarrage, le schéma métier et les routes sont maintenus dans [`../DOCUMENTATION.md`](../DOCUMENTATION.md). Configurez une base MySQL dédiée dans `.env`; ne réutilisez pas une base personnelle ou existante.

Commandes principales depuis ce dossier:

```powershell
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=localhost --port=8000
php artisan test
vendor\bin\pint --test
```

Le compte admin est créé par `php artisan app:create-admin <email>`. Les tests automatisés utilisent SQLite en mémoire.
