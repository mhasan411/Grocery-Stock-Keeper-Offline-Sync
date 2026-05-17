import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { IconChevronLeft } from "@/shared/icons";

interface TopBarProps {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: boolean;
  right?: ReactNode;
}

export function TopBar({ title, subtitle, back, right }: TopBarProps) {
  const nav = useNavigate();
  return (
    <div className="topbar">
      {back && (
        <button
          className="btn-icon btn btn-ghost"
          onClick={() => nav(-1)}
          aria-label="back"
          style={{ width: 40, height: 40, border: 0 }}
        >
          <IconChevronLeft />
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1>{title}</h1>
        {subtitle && <div className="sub">{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}
