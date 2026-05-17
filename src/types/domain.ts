// =========================================================
// Domain types (demo). These mirror the real domain model
// described in the architecture proposal but use plain
// strings/numbers — no PouchDB, no HLC, no validators.
// In production these would live in `packages/core-domain`.
// =========================================================

export type ProductId = string;
export type MovementId = string;
export type DeviceId = string;
export type Iso8601 = string;

export type Unit = "kg" | "g" | "L" | "mL" | "piece" | "pack" | "dozen";
export type Currency = "BDT";

export interface Money {
  readonly amount: number; // stored as decimal, demo only
  readonly currency: Currency;
}

export interface ProductNames {
  readonly bn: string;
  readonly en: string;
  readonly aliases: readonly string[]; // banglish + alternates
}

export interface Product {
  readonly id: ProductId;
  readonly sku: string;
  readonly names: ProductNames;
  readonly category: string; // e.g. "চাল ও ডাল", "মসলা", "তেল"
  readonly unit: Unit;
  readonly emoji: string; // demo: visual identity for the row
  readonly sellingPrice: Money;
  readonly costPrice?: Money;
  readonly reorderLevel: number;
  readonly createdAt: Iso8601;
  readonly updatedAt: Iso8601;
}

export type MovementReason =
  | "sale"
  | "purchase"
  | "adjustment"
  | "wastage"
  | "return";

export interface StockMovement {
  readonly id: MovementId;
  readonly productId: ProductId;
  readonly delta: number; // +received, -sold
  readonly reason: MovementReason;
  readonly note?: string;
  readonly actor: string; // device-user label (demo)
  readonly occurredAt: Iso8601;
}

// Computed view, not stored.
export interface StockLevel {
  readonly productId: ProductId;
  readonly quantity: number;
  readonly lastMovementAt?: Iso8601;
}

// =========================================================
// Sync / device topology (demo only — UI surface)
// =========================================================
export type DeviceRole = "host" | "client";
export type SyncState = "syncing" | "synced" | "offline" | "error";

export interface DeviceInfo {
  readonly id: DeviceId;
  readonly name: string;
  readonly role: DeviceRole;
  readonly user: string;
  readonly lastSeenAt: Iso8601;
  readonly online: boolean;
}

// =========================================================
// Search result (demo) — mirrors hybrid pipeline output
// =========================================================
export type SearchSource = "lexical" | "phonetic" | "alias" | "semantic";

export interface SearchResult {
  readonly product: Product;
  readonly score: number; // 0..1
  readonly sources: readonly SearchSource[];
}
