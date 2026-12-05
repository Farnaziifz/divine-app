import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, CalendarDays, Layers, Shirt, UserRound } from 'lucide-react';

const TABS = [
  { to: '/closet', label: 'کمد', icon: Shirt },
  { to: '/outfits', label: 'ست‌ها', icon: Layers },
  { to: '/calendar', label: 'تقویم', icon: CalendarDays },
  { to: '/stats', label: 'آمار', icon: BarChart3 },
  { to: '/profile', label: 'من', icon: UserRound },
];

export default function AppShell() {
  return (
    <div className="mx-auto min-h-dvh max-w-3xl bg-bg pb-24">
      <Outlet />
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
        <ul className="mx-auto flex h-16 max-w-3xl">
          {TABS.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex h-full flex-col items-center justify-center gap-1 text-[11px] transition ${
                    isActive ? 'font-bold text-accent' : 'text-muted'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
