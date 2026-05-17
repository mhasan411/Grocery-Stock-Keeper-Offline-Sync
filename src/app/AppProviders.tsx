import type { ReactNode } from "react";
import { AppStoreProvider } from "@/store/AppStore";

export function AppProviders({ children }: { children: ReactNode }) {
  return <AppStoreProvider>{children}</AppStoreProvider>;
}
