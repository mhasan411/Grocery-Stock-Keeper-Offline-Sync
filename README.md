# Grocery Stock Keeper — Offline-First PWA

An offline-first inventory management PWA for grocery stores with multi-device
LAN collaboration, AI-powered semantic search, and Bangla / English / Banglish
voice input.

> **Status:** Architecture approved. UI/UX demo lives on the `feat/ui-ux-demo`
> branch. See the open PR for the live preview link.

## Roadmap

1. **UI/UX demo** _(in PR)_ — mobile-first React + TS + Vite preview with
   mock data
2. **Domain layer + tests** — event-sourced stock movements, HLC clock,
   property-based tests
3. **Local persistence** — PouchDB adapter, IndexedDB
4. **LAN sync** — Capacitor wrapper for manager's Android phone with embedded
   CouchDB; cashier devices sync over WiFi
5. **AI search** — Fuse.js lexical + Bangla phonetic + Transformers.js
   multilingual embeddings with reciprocal rank fusion
6. **Voice search** — Web Speech API now, Whisper-WASM fallback later

## Topology

```
Cashier phones (browser PWA) ── WiFi ──▶ Manager Android phone (Capacitor + CouchDB) ── (future) ─▶ Cloud
```
