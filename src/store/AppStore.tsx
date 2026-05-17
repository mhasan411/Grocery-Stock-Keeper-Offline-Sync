import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode
} from "react";
import type {
  DeviceInfo,
  Product,
  StockLevel,
  StockMovement,
  SyncState
} from "@/types/domain";
import type { Lang } from "@/i18n/strings";
import { seedDevices, seedMovements, seedProducts } from "@/data/seed";

// =========================================================
// In-memory mock store. In production, every mutation here
// would round-trip through PouchDB and the local-first sync
// engine. For demo we keep it pure-React state.
// =========================================================

const newId = (prefix: string) =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`;

const computeLevels = (movements: readonly StockMovement[]): Map<string, StockLevel> => {
  const map = new Map<string, StockLevel>();
  for (const m of movements) {
    const cur = map.get(m.productId);
    if (cur) {
      map.set(m.productId, {
        productId: m.productId,
        quantity: cur.quantity + m.delta,
        lastMovementAt:
          !cur.lastMovementAt || m.occurredAt > cur.lastMovementAt
            ? m.occurredAt
            : cur.lastMovementAt
      });
    } else {
      map.set(m.productId, {
        productId: m.productId,
        quantity: m.delta,
        lastMovementAt: m.occurredAt
      });
    }
  }
  return map;
};

interface AppState {
  readonly products: readonly Product[];
  readonly movements: readonly StockMovement[];
  readonly devices: readonly DeviceInfo[];
  readonly levels: Map<string, StockLevel>;
  readonly lang: Lang;
  readonly isHost: boolean;
  readonly syncState: SyncState;
  readonly currentUser: string;
}

interface AppActions {
  setLang(lang: Lang): void;
  setIsHost(host: boolean): void;
  addProduct(input: Omit<Product, "id" | "createdAt" | "updatedAt">): Product;
  updateProduct(id: string, patch: Partial<Omit<Product, "id" | "createdAt">>): void;
  deleteProduct(id: string): void;
  addMovement(input: Omit<StockMovement, "id" | "occurredAt" | "actor">): StockMovement;
  productById(id: string): Product | undefined;
  levelOf(id: string): number;
  movementsOf(id: string): StockMovement[];
}

type AppContextValue = AppState & AppActions;

const AppContext = createContext<AppContextValue | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<readonly Product[]>(seedProducts);
  const [movements, setMovements] = useState<readonly StockMovement[]>(seedMovements);
  const [devices] = useState<readonly DeviceInfo[]>(seedDevices);
  const [lang, setLang] = useState<Lang>("bn");
  const [isHost, setIsHost] = useState<boolean>(true); // demo defaults to manager
  const [syncState] = useState<SyncState>("synced");
  const currentUser = isHost ? "Manager" : "Asha";

  const levels = useMemo(() => computeLevels(movements), [movements]);

  const productById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const levelOf = useCallback(
    (id: string) => levels.get(id)?.quantity ?? 0,
    [levels]
  );

  const movementsOf = useCallback(
    (id: string) =>
      movements
        .filter((m) => m.productId === id)
        .slice()
        .sort((a, b) => (a.occurredAt < b.occurredAt ? 1 : -1)),
    [movements]
  );

  const addProduct: AppActions["addProduct"] = useCallback((input) => {
    const nowIso = new Date().toISOString();
    const product: Product = {
      ...input,
      id: newId("p"),
      createdAt: nowIso,
      updatedAt: nowIso
    };
    setProducts((prev) => [product, ...prev]);
    return product;
  }, []);

  const updateProduct: AppActions["updateProduct"] = useCallback((id, patch) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      )
    );
  }, []);

  const deleteProduct: AppActions["deleteProduct"] = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setMovements((prev) => prev.filter((m) => m.productId !== id));
  }, []);

  const addMovement: AppActions["addMovement"] = useCallback(
    (input) => {
      const movement: StockMovement = {
        ...input,
        id: newId("m"),
        actor: currentUser,
        occurredAt: new Date().toISOString()
      };
      setMovements((prev) => [movement, ...prev]);
      return movement;
    },
    [currentUser]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      products,
      movements,
      devices,
      levels,
      lang,
      isHost,
      syncState,
      currentUser,
      setLang,
      setIsHost,
      addProduct,
      updateProduct,
      deleteProduct,
      addMovement,
      productById,
      levelOf,
      movementsOf
    }),
    [
      products,
      movements,
      devices,
      levels,
      lang,
      isHost,
      syncState,
      currentUser,
      addProduct,
      updateProduct,
      deleteProduct,
      addMovement,
      productById,
      levelOf,
      movementsOf
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}
