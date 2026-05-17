import { NavLink } from "react-router-dom";
import { useT } from "@/i18n/useT";
import {
  IconHome,
  IconBox,
  IconSearch,
  IconSync,
  IconSettings
} from "@/shared/icons";

export function BottomNav() {
  const t = useT();
  const items = [
    { to: "/", end: true, icon: <IconHome />, label: t("navHome") },
    { to: "/inventory", icon: <IconBox />, label: t("navInventory") },
    { to: "/search", icon: <IconSearch />, label: t("navSearch") },
    { to: "/sync", icon: <IconSync />, label: t("navSync") },
    { to: "/settings", icon: <IconSettings />, label: t("navSettings") }
  ];
  return (
    <nav className="bottom-nav" aria-label="primary">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.end}
          className={({ isActive }) => (isActive ? "active" : "")}
        >
          {it.icon}
          <span>{it.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
