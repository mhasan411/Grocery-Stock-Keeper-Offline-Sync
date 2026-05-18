import { NavLink, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function Layout({ children }: Props) {
  const navigate = useNavigate();

  const navItems = [
    { to: "/", icon: "fa-home", label: "হোম" },
    { to: "/products", icon: "fa-boxes-stacked", label: "পণ্য" },
    { to: "/reports", icon: "fa-chart-pie", label: "রিপোর্ট" },
    { to: "/settings", icon: "fa-cog", label: "সেটিংস" },
  ];

  return (
    <div className="max-w-[412px] mx-auto min-h-screen bg-gray-50 relative">
      {/* Main content area */}
      <main className="pb-24 min-h-screen">{children}</main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[412px] bg-white border-t border-gray-100 z-50">
        <div className="flex items-center justify-around h-16 relative">
          {navItems.slice(0, 2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 text-xs ${
                  isActive ? "text-brand" : "text-gray-400"
                }`
              }
            >
              <i className={`fa-solid ${item.icon} text-lg`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}

          {/* Center FAB */}
          <button
            onClick={() => navigate("/purchase")}
            className="absolute -top-5 left-1/2 -translate-x-1/2 w-14 h-14 bg-brand rounded-full flex items-center justify-center shadow-lg shadow-brand/30 text-white text-2xl active:scale-95 transition-transform"
          >
            <i className="fa-solid fa-plus"></i>
          </button>

          {/* Spacer for FAB */}
          <div className="w-14"></div>

          {navItems.slice(2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 text-xs ${
                  isActive ? "text-brand" : "text-gray-400"
                }`
              }
            >
              <i className={`fa-solid ${item.icon} text-lg`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
