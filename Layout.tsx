import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Bell, BookOpen, CalendarDays, Camera, FileText, Home, Settings as SettingsIcon } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { Modal } from "@/components/ui";

const NAV = [
  { to: "/", label: "Today", icon: Home },
  { to: "/students", label: "Students", icon: BookOpen },
  { to: "/attendance", label: "Attendance", icon: CalendarDays },
  { to: "/portfolio", label: "Portfolio", icon: Camera },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
];

export function Layout() {
  const { state, markNotificationsRead, setSettings } = useStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur no-print">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="font-display text-xl font-semibold text-pine">
            Morning Loop
          </NavLink>

          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `rounded-pill px-3.5 py-1.5 text-sm font-bold transition-colors ${
                    isActive ? "bg-pine text-card" : "text-ink-soft hover:bg-moss-soft hover:text-pine"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-moss-soft hover:text-pine"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-card">
                  {unread}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettings({ kidMode: !state.settings.kidMode })}
              className={`rounded-pill px-3 py-1.5 text-xs font-bold transition-colors ${
                state.settings.kidMode
                  ? "bg-gold text-card"
                  : "bg-moss-soft text-pine hover:bg-moss/40"
              }`}
              title="Kid mode hides all editing — safe to hand the device over"
            >
              {state.settings.kidMode ? "Kid mode on" : "Kid mode"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-line bg-card/95 backdrop-blur md:hidden no-print">
        <div className="flex justify-around px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-bold ${
                  isActive ? "text-pine" : "text-ink-soft"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`rounded-pill px-3 py-0.5 ${isActive ? "bg-moss-soft" : ""}`}>
                    <Icon size={18} />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      <Modal
        open={showNotifications}
        onClose={() => {
          setShowNotifications(false);
          markNotificationsRead();
        }}
        title="Notifications"
      >
        {state.notifications.length === 0 ? (
          <p className="text-sm text-ink-soft">Nothing here yet.</p>
        ) : (
          <ul className="space-y-3">
            {state.notifications.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl px-4 py-3 ${n.read ? "bg-paper" : "bg-gold-soft"}`}
              >
                <p className="text-sm font-bold text-ink">{n.title}</p>
                <p className="text-sm text-ink-soft mt-0.5">{n.body}</p>
                <p className="text-[11px] text-ink-soft mt-1.5">
                  {new Date(n.dateISO).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </div>
  );
}
