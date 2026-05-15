"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  DataTable,
  Dashboard,
  Education,
  Flow,
  IbmWatsonMachineLearning,
  ListBoxes,
  Model
} from "@carbon/icons-react";

const navItems = [
  { href: "/", label: "Overview", icon: Dashboard },
  { href: "/dataset", label: "Dataset Explorer", icon: DataTable },
  { href: "/column-dictionary", label: "Column Dictionary", icon: ListBoxes },
  { href: "/preprocessing", label: "Preprocessing Pipeline", icon: Flow },
  { href: "/model-lab", label: "Model Lab", icon: IbmWatsonMachineLearning },
  { href: "/results", label: "Model Results", icon: Model },
  { href: "/feature-importance", label: "Feature Importance", icon: Education }
];

export function AppShell({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          {icon}
          <span>EV Battery SoH</span>
        </div>
        <div className="app-header__title">Server-side machine learning dashboard for final engineering project presentation</div>
      </header>
      <aside className="app-sidebar">
        <div className="app-sidebar__section">Navigation</div>
        <nav className="app-nav" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <a key={item.href} className={`app-nav__link ${active ? "app-nav__link--active" : ""}`} href={item.href}>
                <Icon size={18} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </aside>
      <main className="app-main">{children}</main>
    </div>
  );
}
