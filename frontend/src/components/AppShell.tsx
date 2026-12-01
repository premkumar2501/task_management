import { LayoutDashboard, LogOut, PanelsTopLeft, Sparkles } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/auth-context";

export default function AppShell() {
  const { user, logout } = useAuth();
  const initials = user?.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navClass = (isActive: boolean) =>
    `inline-flex h-full items-center justify-center gap-2 border-b-2 px-3 text-xs font-medium transition sm:px-4 ${isActive ? "border-brand-500 text-brand-600" : "border-transparent text-slate-500 hover:text-brand-600"}`;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/90 backdrop-blur sm:h-[72px]">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center px-4 sm:px-7">
          <NavLink
            to="/dashboard"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink"
          >
            <span className="grid size-8 place-items-center rounded-xl bg-brand-500 text-white shadow-md shadow-brand-500/25">
              <Sparkles size={17} strokeWidth={2.5} />
            </span>
            <span>
              taskflow<span className="text-brand-500">.</span>
            </span>
          </NavLink>
          <nav
            className="ml-auto flex h-full items-center gap-1 sm:ml-12"
            aria-label="Main navigation"
          >
            <NavLink
              to="/dashboard"
              className={({ isActive }) => navClass(isActive)}
            >
              <LayoutDashboard size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </NavLink>
            <NavLink
              to="/projects"
              className={({ isActive }) => navClass(isActive)}
            >
              <PanelsTopLeft size={16} />
              <span className="hidden sm:inline">Projects</span>
            </NavLink>
          </nav>
          <div className="ml-2 flex items-center gap-3 sm:ml-auto sm:gap-4">
            <span
              className="grid size-8 place-items-center rounded-full bg-brand-100 text-[10px] font-bold text-brand-700"
              title={user ? `Signed in as ${user.name}` : "Signed in"}
            >
              {initials}
            </span>
            <button
              onClick={logout}
              className="inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 sm:h-9 sm:w-auto sm:gap-2 sm:px-2"
              aria-label="Log out"
            >
              <LogOut size={16} />
              <span className="hidden text-xs sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 overflow-x-hidden px-4 py-7 sm:px-7 sm:py-11">
        <Outlet />
      </main>
      <footer className="mx-auto flex w-full max-w-6xl justify-between border-t border-slate-200/80 px-4 py-4 text-[10px] text-slate-400 sm:px-7">
        <span className="font-semibold text-slate-500">Taskflow</span>
        <span>Make space for your best work.</span>
      </footer>
    </div>
  );
}
