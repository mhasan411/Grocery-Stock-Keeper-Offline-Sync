import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { BottomNav } from "@/app/BottomNav";
import { HomePage } from "@/pages/Home";
import { InventoryPage } from "@/pages/Inventory";
import { SearchPage } from "@/pages/Search";
import { SyncPage } from "@/pages/Sync";
import { SettingsPage } from "@/pages/Settings";
import { ProductDetailPage } from "@/pages/ProductDetail";
import { useLang } from "@/i18n/useT";

export function App() {
  const lang = useLang();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/inventory/:id" element={<ProductDetailPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/sync" element={<SyncPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNav />
    </div>
  );
}
