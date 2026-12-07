# Piesty Auto

Piesty Auto is an early-stage React frontend prototype for an automotive parts marketplace in Morocco. It currently provides client-side pages and sample listing data; it is not connected to a backend and does not provide real accounts, messaging, or transactions.

## Current functionality

- Shared header and footer with client-side navigation.
- Home page with category links, sample listings, search, and a location control.
- Product catalogue with local search and category, city, condition, and price filters.
- Product detail pages using the sample catalogue.
- Favorites can be added from product cards or detail pages, viewed at `/favorites`, and persisted in browser `localStorage`.
- Product details display validated seller contact actions when contact information is provided; otherwise, they explain that no valid contact details are available.
- Login and registration forms that demonstrate client-side validation and messaging only.
- Responsive layouts styled with page/component CSS.

The catalogue is static demo data. Favorites are local to the current browser and are not an account-backed database. The login/register flows do not authenticate users or create accounts. Reporting and other marketplace workflows are not connected to services.

## Technology

| Technology | Purpose |
| --- | --- |
| React and React DOM | UI and rendering |
| Vite | Development server and production build |
| React Router DOM | Client-side routes |
| Font Awesome | Icons |
| Oxlint | Linting |

The project uses JavaScript and JSX. TypeScript type packages are installed, but the application does not currently use TypeScript.

## Project structure

```text
Piesty_Auto/
|-- index.html
|-- package.json
|-- package-lock.json
|-- vite.config.js
|-- public/
`-- src/
    |-- App.jsx                 # Router and route definitions
    |-- main.jsx                # React entry point
    |-- components/
    |   |-- Header.jsx / Header.css
    |   |-- Footer.jsx / Footer.css
    |   `-- ProductCard.jsx / ProductCard.css
    |-- context/
    |   |-- FavoritesContext.jsx
    |   `-- FavoritesProvider.jsx
    |-- data/
    |   `-- listings.js         # Static demonstration data
    |-- layouts/
    |   `-- MainLayout.jsx      # Shared header, outlet, and footer
    |-- pages/
    |   |-- Home.jsx / Home.css
    |   |-- Products.jsx / Products.css
    |   |-- ProductDetails.jsx / ProductDetails.css
    |   |-- Favorites.jsx / Favorites.css
    |   `-- Login.jsx, Register.jsx / Auth.css
    |-- services/
    |   `-- favoriteStorage.js  # localStorage adapter for favorites
    |-- hooks/
    |   `-- useFavorites.js
    |-- utils/
    |   `-- contact.js          # Contact detail validation and link creation
    `-- styles/
        `-- global.css
```

`src/hooks/useFavorites.js` exposes the favorites context, and `src/services/favoriteStorage.js` isolates browser storage operations. `src/index.css` is empty, while `src/App.css` contains unused Vite starter styles.

## Routes

| Path | Page | Notes |
| --- | --- | --- |
| `/` | Home | Sample categories and listings |
| `/products` | Product catalogue | Filters the local sample data |
| `/products/:id` | Product details | Uses a sample listing |
| `/favorites` | Favorites | Saved in this browser's localStorage |
| `/login` | Login | Frontend demonstration only |
| `/register` | Registration | Frontend demonstration only |
| Other paths | Home | The catch-all route currently displays the home page |

## Setup and development

Use a Node.js release supported by the installed Vite version.

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

There is no test script or automated test suite configured yet. The build output is written to `dist/`, which is ignored by Git.

## Known limitations

- No backend, API client, or database is present; only favorite IDs are persisted locally in the browser.
- Listing information is static sample data; search and filters only operate on that data.
- Favorites use localStorage through a small storage adapter and are not synchronized between users or devices.
- Current sample listings contain no seller phone or email, so product contact actions show the unavailable-contact message. No fabricated seller phone numbers are included.
- The geolocation control does not translate browser coordinates into a supported city or distance filter.
- An unknown product ID currently displays the first sample listing.
- Authentication, seller accounts, listing management, account-synced favorites, messaging, reporting, and transactions are not implemented.
- Several calls to action are visual/demo links rather than completed marketplace workflows.
- The HTML document still uses the default English language declaration and generic title although the interface is primarily French.

Do not treat the sample content or frontend-only flows as real marketplace data or functionality.

## Suggested next steps

1. Agree on product, account, and seller API contracts before implementing persistent workflows.
2. Decide the desired behavior for unsupported product IDs, search synchronization, and geolocation.
3. Add focused tests and accessibility/responsive checks as user-facing workflows are completed.
4. Replace placeholder content and static sample data when a verified data source is available.

## Git workflow

- Keep feature work on a focused feature branch rather than directly on the shared integration branch.
- Keep commits focused and run `npm run lint` and `npm run build` before opening a pull request.
- Describe the user-visible changes, validation performed, and any demo/backend limitations in the pull request.
