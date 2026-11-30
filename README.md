# Pokémon Evolution Explorer

A Pokémon lookup and evolution explorer built with the Next.js App Router. Search for a Pokémon to view its HP, elemental types, Pokédex description, official artwork, and available evolution stages.

## Tech stack

- **Next.js 16** — App Router, Server Components, server rendering, caching, and image optimization
- **React 19** — interactive Client Components
- **TypeScript** — typed API responses and component data
- **Tailwind CSS 4** — responsive styling
- **PokéAPI** — Pokémon, species, and evolution-chain data

## Requirements

- Node.js **20.9.0 or newer**
- npm (the version bundled with your Node.js installation is generally suitable)

Check your installed versions:

```bash
node --version
npm --version
```

## Install and run locally

Run these commands from the project root:

```bash
npm ci
npm run dev
```

`npm ci` installs the exact dependency versions recorded in `package-lock.json`. If you intentionally change dependencies, use `npm install` and commit the updated lockfile.

Open <http://localhost:3000> in your browser.

The homepage attempts to load Charizard's initial evolution data on the server. That server-fetched data is configured to revalidate after one hour. If PokéAPI is temporarily unavailable, the page shell still renders and the client-side search remains available.

Search for a Pokémon by name. The autocomplete catalogue is loaded when you first focus or edit the search field. Choose a suggestion with the mouse or use the Up/Down arrow keys and Enter. Select an available evolution-stage button to change the displayed Pokémon.

## Project structure

```text
app/
  globals.css                    Global theme and animations
  layout.tsx                     Root HTML document and metadata (Server Component)
  page.tsx                       Initial data loading and page shell (Server Component)

components/
  pokemon-explorer.tsx            Interactive state and event coordination (Client Component)
  pokemon/
    pokemon-search.tsx            Search box and accessible autocomplete
    pokemon-details-card.tsx      Selected Pokémon details and evolution controls
    pokemon-artwork.tsx           Artwork loading and fallback presentation
    loading-card.tsx              Loading skeleton

lib/
  pokemon/
    api.ts                        PokéAPI requests, evolution logic, and data mapping
    storage.ts                    localStorage validation and persistence
    types.ts                      Shared TypeScript data types
```

## Rendering architecture

This project uses a hybrid architecture: Server Components handle the initial page and server-side data loading, while Client Components handle browser-dependent interaction.

1. **`app/layout.tsx` — Server Component.** Defines the root HTML document, global stylesheet, and page metadata.
2. **`app/page.tsx` — Server Component.** Loads the initial Charizard evolution data from PokéAPI and sets the route's revalidation interval to one hour. It renders the page shell and passes serializable initial data to the interactive explorer.
3. **`components/pokemon-explorer.tsx` — Client Component.** Owns interactive search state, suggestions, evolution-stage selection, request cancellation, and browser-storage restoration/persistence.
4. **`components/pokemon/` — UI components.** Separates search, Pokémon details, artwork, and loading presentation. Components that use browser hooks or event handlers are Client Components.
5. **`lib/pokemon/api.ts` — shared data logic.** Contains PokéAPI request helpers, response mapping, evolution-path logic, and formatting utilities. The initial request is made by the server; subsequent searches are initiated by the browser.
6. **`lib/pokemon/storage.ts` — browser persistence validation.** Checks saved data before the explorer restores it from `localStorage`.

### Important rendering terms

- **Server Component (RSC):** A React component that is rendered on the server. It can access server-side resources and does not send its component JavaScript to the browser as a Client Component bundle.
- **Client Component:** A component marked with the `"use client"` directive. It can use state, effects, event handlers, and browser APIs. In Next.js, it can still be pre-rendered into HTML on the server for the initial response.
- **SSR (Server-Side Rendering):** Generating HTML on the server for a request. This describes a rendering process, not a synonym for Server Components.
- **Hydration:** React attaches client-side behavior to the pre-rendered HTML so interactive parts can respond to user input.
- **Revalidation:** Next.js can reuse cached server-fetched data and refresh it according to the configured interval.

The `"use client"` directive does **not** mean that a component is rendered exclusively in the browser. It marks a client boundary for interactivity.

## Data and interaction flow

1. The server calls `loadPokemonExplorerData("charizard")` from `app/page.tsx`. The helper fetches the Pokémon, species, evolution-chain, and related stage data from PokéAPI.
2. The server passes the resulting plain data to `PokemonExplorer` as `initialData`.
3. After hydration, the explorer checks `localStorage`. Valid saved state can replace the initial example; invalid or outdated data is discarded.
4. The Pokémon-name catalogue is fetched lazily when the user first interacts with the search field, then filtered locally as the user types.
5. Submitting a search fetches the selected Pokémon, species, evolution chain, and stage data from PokéAPI.
6. A newer search aborts the previous request. A request counter also prevents an older response from overwriting newer results.
7. Successful results and the selected stage are saved in `localStorage`. If browser storage is unavailable, searching and stage selection still work for the current session.

Pokémon with branching evolution families can have multiple valid paths. The three stage slots preview an available path or alternate forms from that family. When a specific evolved Pokémon is searched, the selected Pokémon remains visible in the sequence.

## Useful commands

```bash
npm run dev        # Start the development server
npm run typecheck  # Run TypeScript checks without emitting files
npm run build      # Create an optimized production build
npm start          # Serve the production build
npm run check      # Run typecheck followed by the production build
```

Before deploying, run:

```bash
npm ci
npm run check
```


## Pokémon artwork loading

Pokémon artwork is loaded directly by the browser from the external sprite host. The `PokemonArtwork` component uses Next.js `Image` with `unoptimized` so the Next.js image optimizer does not need to fetch GitHub-hosted images on the server. This avoids optimizer-side `upstream image response timed out` errors. The browser still needs network access to the image host; if images remain unavailable, check DevTools → Network for a blocked request or an image-host outage.

## Deployment

This is a Next.js application; it does not produce the Vite-style `dist` directory used by the old GitHub Pages deployment command. Deploy it to a platform that supports Next.js, such as Vercel or a compatible Node.js host.

A static export is a separate deployment mode. Do not enable it without first reviewing whether the app's server-side data fetching, caching, and runtime behavior are compatible with static hosting.

## Upload this project to GitHub (Windows PowerShell)

1. Create an empty repository on GitHub, for example `pokemon-evolution-explorer`.
2. Open PowerShell in the extracted project folder and run:

```powershell
git init
git add .
git status
git commit -m "Initial Pokémon Evolution Explorer"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/pokemon-evolution-explorer.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username. Review `git status` before committing. Do not commit passwords, private files, or API keys. This project does not require a PokéAPI key.

For later changes:

```powershell
git add .
git commit -m "Describe what you changed"
git push
```

## Official documentation

- [Next.js App Router](https://nextjs.org/docs/app)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js data fetching and caching](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Next.js Image component](https://nextjs.org/docs/app/api-reference/components/image)
- [React documentation](https://react.dev/learn)
- [Tailwind CSS with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs)
- [PokéAPI documentation](https://pokeapi.co/docs/v2)

## Visual details

- Pokémon artwork fades in over a rotating placeholder while the image loads.
- Remote artwork is rendered with Next.js `Image`; the allowed PokéAPI image host is configured in `next.config.ts`.
- The application uses a dark black, gold, and crimson theme.
- CSS animations respect the user's reduced-motion preference.
