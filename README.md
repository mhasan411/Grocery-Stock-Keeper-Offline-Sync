# Grocery Stock Keeper — Offline-First PWA

> **Status:** UI/UX demo (mock data, no real persistence or sync yet).
> The architecture is designed; this branch lets you preview screens before we
> implement PouchDB, sync, and AI search.

## What this is

A mobile-first Progressive Web App for managing a grocery store's inventory
with multi-device collaboration over local WiFi.

- **Topology:** Manager's Android phone runs a Capacitor-wrapped build that
  hosts a local CouchDB. Cashiers' phones/tablets run the same app as a pure
  PWA in the browser and sync via the manager's phone.
- **Scope (v1):** Product CRUD + stock movements (sale / purchase /
  adjustment / wastage / return) + history.
- **Roles:** Functionally equal — everyone can add and edit products. "Host"
  is just a technical role of the device that runs the LAN server.

## Demo features (mock data)

- **Home** — totals, today's sales, low-stock alerts, recent activity feed
- **Inventory** — search, category chips, low-stock filter, FAB to add
- **Smart Search** — Bangla / English / Banglish, voice input (Web Speech
  API), source chips (lexical / alias / phonetic / semantic), confidence %
- **Product detail** — current stock, 5-reason quick adjust grid, full
  movement history, edit / delete
- **Sync** — host vs client visualization, share code + QR placeholder,
  device list, sync state KV
- **Settings** — language toggle (BN/EN), host-mode toggle, voice toggle,
  storage card

## Try it

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build to dist/
npm run preview      # serve dist/
```

The demo deploys to GitHub Pages — see the PR for the live link.

## Tech (demo)

React 18, TypeScript (strict), Vite, vite-plugin-pwa, react-router-dom.
**No PouchDB / Transformers.js / Capacitor yet** — this is just the UI
preview. Real implementation lands in the next phase per the architecture
proposal.

## Project layout (demo)

```
src/
├── app/             # router, providers, bottom nav
├── pages/           # Home, Inventory, Search, ProductDetail, Sync, Settings
├── shared/          # ProductRow, Sheet, TopBar, sheets, icons
├── store/           # in-memory mock store (replaces PouchDB for now)
├── data/            # seed products + movements + devices
├── types/           # domain types + SpeechRecognition shims
├── lib/             # search engine (demo), formatters
├── i18n/            # BN/EN strings + useT hook
└── styles/          # global.css with tokens + components
```

The real architecture (clean architecture, ports + adapters, monorepo,
event-sourced stock, hybrid search pipeline, HLC timestamps, Capacitor host)
is documented in the chat thread that produced this branch and will land in
follow-up PRs.

## Languages

The UI defaults to বাংলা. Toggle to English from Settings → Language.
Search accepts বাংলা, English, or Banglish (e.g. `kacca moris` →
কাঁচা মরিচ).
