import { Outlet } from "react-router-dom";
import { Header } from "./Header";

export default function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Header />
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
