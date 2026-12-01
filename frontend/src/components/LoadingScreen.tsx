export default function LoadingScreen() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-canvas text-xs text-muted"
      role="status"
      aria-label="Loading workspace"
    >
      <span className="size-6 animate-spin rounded-full border-2 border-brand-100 border-t-brand-500" />
      <span>Getting your workspace ready…</span>
    </div>
  );
}
