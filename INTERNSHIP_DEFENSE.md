# Préparation de soutenance — Piesty Auto

## 1. Quel est le but de Piesty Auto?

**Réponse :** Faciliter la découverte et la publication d’annonces de pièces automobiles au Maroc, avec des parcours acheteur, vendeur et administrateur.

## 2. Quelle architecture a été choisie?

**Réponse :** Un frontend React/Vite indépendant et un backend Laravel séparé dans `backend/`. Le frontend peut rester en mode démonstration ou appeler l’API versionnée `/api/v1`.

## 3. Pourquoi séparer le frontend et le backend?

**Réponse :** Cela permet de développer et tester l’interface sans dépendre de l’API, tout en séparant les règles métier, les accès aux données et les vues.

## 4. Quelles technologies sont utilisées?

**Réponse :** React 19, JavaScript/JSX, Vite, React Router et CSS pour l’interface; Laravel 13, PHP 8.3+, Eloquent et Sanctum côté serveur.

## 5. Pourquoi Laravel 13 demande-t-il un environnement PHP spécifique?

**Réponse :** Laravel 13 exige PHP 8.3 ou plus. Un runtime PHP 8.4 portable a été installé côte-à-côte pour le développement; XAMPP n’a pas été remplacé.

## 6. Est-ce que le backend utilise réellement MySQL en ce moment?

**Réponse :** Les migrations ciblent MySQL/MariaDB, mais aucun serveur MySQL/MariaDB maintenu n’était actif au moment des tests. Les tests backend ont donc utilisé SQLite en mémoire; MySQL doit être vérifié sur une instance dédiée.

## 7. Comment les deux applications communiquent-elles?

**Réponse :** Le client HTTP React utilise `VITE_API_BASE_URL`, envoie les requêtes vers `/api/v1` et gère cookies de session et jeton CSRF.

## 8. Pourquoi l’API est-elle versionnée?

**Réponse :** `/api/v1` fournit une frontière stable; les évolutions futures peuvent introduire une nouvelle version sans casser immédiatement les clients existants.

## 9. Comment l’application reste-t-elle utilisable sans API?

**Réponse :** `VITE_API_ENABLED=false` laisse les annonces d’exemple et les favoris `localStorage` actifs. Les formulaires indiquent clairement qu’il s’agit d’une démonstration.

## 10. Quels rôles sont prévus?

**Réponse :** `buyer`, `seller` et `admin`. Les inscriptions publiques ne permettent pas de choisir le rôle admin.

## 11. Comment un administrateur est-il créé?

**Réponse :** Par la commande locale `php artisan app:create-admin`, qui demande un nom et un mot de passe sans compte admin préconfiguré.

## 12. Comment l’authentification SPA fonctionne-t-elle?

**Réponse :** Sanctum utilise des cookies de session pour le frontend de première partie. Le client obtient d’abord le cookie CSRF, puis envoie le jeton sur les mutations.

## 13. Pourquoi ne pas stocker le token dans localStorage?

**Réponse :** Les sessions Sanctum évitent de conserver un bearer token JavaScript persistant; la protection CSRF et la portée des cookies gèrent les requêtes du navigateur.

## 14. Quelles protections sont en place pour l’accès aux pages?

**Réponse :** Les routes vendeurs et admins sont protégées côté React pour l’expérience utilisateur et côté Laravel par middleware de session, statut de compte et rôle.

## 15. Les annonces sont-elles publiques dès leur création?

**Réponse :** Non. Une annonce créée est en `pending`; l’admin doit l’approuver. Une modification la remet en attente.

## 16. Comment un vendeur peut-il gérer ses annonces?

**Réponse :** Depuis son dashboard, il peut créer, modifier, mettre en pause ou supprimer une annonce. Il ne peut pas la passer lui-même en ligne.

## 17. Comment le système empêche-t-il la modification d’une annonce d’un autre vendeur?

**Réponse :** Les contrôleurs vérifient que l’annonce appartient à la boutique de l’utilisateur connecté; sinon l’API renvoie une réponse 404.

## 18. Quelles validations sont faites pour une annonce?

**Réponse :** Le serveur vérifie titre, description, catégorie active, prix, état, ville, quantité et fichiers images. Il ne se fie pas uniquement à la validation du navigateur.

## 19. Comment les photos sont-elles gérées?

**Réponse :** Les fichiers JPEG, PNG et WebP sont enregistrés sur le disque public Laravel, avec six fichiers maximum et 5 Mo par image. `storage:link` expose les fichiers via `/storage`.

## 20. Quelles tables représentent les entités principales?

**Réponse :** `users`, `seller_shops`, `categories`, `listings`, `listing_images`, `favorites`, `listing_contacts` et `listing_reports`.

## 21. Comment les favoris évitent-ils les doublons?

**Réponse :** Une contrainte unique sur `(user_id, listing_id)` impose l’unicité en base; `firstOrCreate` rend l’ajout idempotent.

## 22. Comment fonctionne la recherche?

**Réponse :** L’API accepte un mot-clé sur titre, description, marque, référence et compatibilité, ainsi que catégorie, ville, état, prix, tri et pagination.

## 23. Le contact vendeur révèle-t-il ses coordonnées au public?

**Réponse :** Non. Les coordonnées sont saisies par l’acheteur dans un formulaire et enregistrées comme demande liée à l’annonce; elles ne figurent pas dans la ressource publique.

## 24. Comment l’administration modère-t-elle?

**Réponse :** Le dashboard admin permet de lister et modifier les statuts d’utilisateurs, annonces, catégories et signalements. Les actions sensibles restent protégées par le rôle admin côté serveur.

## 25. Que se passe-t-il quand un compte est suspendu?

**Réponse :** Les routes authentifiées le bloquent. Si le compte est vendeur, la boutique est suspendue et ses annonces actives sont retirées du catalogue.

## 26. Comment les erreurs API sont-elles affichées?

**Réponse :** Laravel renvoie les erreurs de validation ou d’autorisation; le client React les transforme en erreurs explicites affichées dans la page concernée.

## 27. Quels tests ont été exécutés?

**Réponse :** Les tests PHPUnit couvrent les parcours API et les permissions; Pint vérifie le format PHP; Oxlint et le build Vite valident le frontend. Un parcours navigateur a vérifié inscription, dashboard vendeur et gestion d’annonce.

## 28. Les migrations ont-elles été testées sur la base de production?

**Réponse :** Non. Elles ont été exécutées sur SQLite de test. Aucune base de production ou base préexistante n’a été modifiée; une validation sur MySQL dédié reste à faire.

## 29. Le projet permet-il déjà d’acheter et payer une pièce?

**Réponse :** Non. Il permet de découvrir les annonces et de contacter un vendeur. Panier, commandes, paiement, livraison et remboursements ne sont pas implémentés.

## 30. La géolocalisation par proximité fonctionne-t-elle?

**Réponse :** Non. Le bouton indique que cette fonction nécessite des coordonnées pour les annonces; le catalogue filtre actuellement par ville.

## 31. L’adresse email est-elle vérifiée?

**Réponse :** Pas encore. Les champs sont validés, mais aucun email de confirmation ou flux de récupération de mot de passe n’est configuré.

## 32. Quelles sont les prochaines étapes importantes?

**Réponse :** Provisionner un MySQL/MariaDB maintenu et isolé, vérifier les migrations et fichiers uploadés sur cette base, configurer email et récupération de compte, puis concevoir commandes/paiements avec les règles métier et tests adaptés.
