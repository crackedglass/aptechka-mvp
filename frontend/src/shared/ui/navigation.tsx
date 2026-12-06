import type { ReactNode } from "react";
import { Icon } from "./components";

export function AppHeader({
  homeHref,
  brand,
  children,
}: {
  homeHref: string;
  brand: ReactNode;
  children: ReactNode;
}) {
  return (
    <header id="header">
      <div className="between">
        <a className="brand" href={homeHref}>
          {brand}
        </a>
        <div className="header-account-actions">{children}</div>
      </div>
    </header>
  );
}

export function BottomNavigation<T extends string>({
  items,
  activeId,
  onSelect,
}: {
  items: readonly { id: T; label: string; icon: string }[];
  activeId: string;
  onSelect: (id: T) => void;
}) {
  return (
    <nav id="nav" aria-label="Основная навигация">
      {items.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          className={activeId === id ? "active" : undefined}
          aria-label={label}
          aria-current={activeId === id ? "page" : undefined}
          onClick={() => onSelect(id)}
        >
          <Icon name={icon} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
