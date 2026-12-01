import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Eye, EyeOff, Sparkles } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth-context";

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    name?: string;
    form?: string;
  }>({});
  const { isLoading, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? "/dashboard";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!email.trim()) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    else if (password.length < 8)
      nextErrors.password = "Use at least 8 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const error = isSignup
      ? await signup(name.trim(), email.trim(), password)
      : await login(email.trim(), password);
    if (error) {
      setErrors({ form: error });
      return;
    }
    navigate(destination, { replace: true });
  }

  const inputClass =
    "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[0.87fr_1.13fr]">
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-brand-600 px-10 py-8 text-white lg:flex xl:px-16">
        <Link
          to="/login"
          className="relative z-10 inline-flex items-center gap-2.5 text-lg font-bold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-white text-brand-600">
            <Sparkles size={17} strokeWidth={2.5} />
          </span>
          <span>
            taskflow<span className="text-brand-200">.</span>
          </span>
        </Link>
        <div className="relative z-10 mx-auto w-full max-w-md py-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-2 text-[10px] text-brand-50">
            <span className="size-1.5 rounded-full bg-emerald-300" />A calmer
            way to get things done
          </span>
          <h1 className="mt-7 text-5xl font-semibold leading-[1.05] tracking-tight xl:text-6xl">
            Make room
            <br />
            for <span className="text-brand-200">great work.</span>
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-brand-50/90">
            Bring your projects, plans, and people together. Then focus on what
            matters most.
          </p>
          <div className="mt-10 flex items-center gap-3 text-xs text-brand-50">
            <span className="grid size-7 place-items-center rounded-full bg-white/15">
              <Check size={15} />
            </span>
            Small steps add up to meaningful progress.
          </div>
        </div>
        <div className="relative z-10 flex justify-between text-[10px] text-brand-100/80">
          <span>Thoughtful work, together.</span>
          <span>© 2026 Taskflow</span>
        </div>
        <span className="pointer-events-none absolute -right-52 top-[15%] size-[440px] rounded-full border border-white/10" />
        <span className="pointer-events-none absolute -right-72 top-[5%] size-[620px] rounded-full border border-white/10" />
      </aside>

      <section className="flex min-h-screen flex-col px-6 py-6 sm:px-12 lg:justify-center lg:px-14 xl:px-20">
        <Link
          to="/login"
          className="mb-14 inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink lg:hidden"
        >
          <span className="grid size-8 place-items-center rounded-xl bg-brand-500 text-white">
            <Sparkles size={17} />
          </span>
          <span>
            taskflow<span className="text-brand-500">.</span>
          </span>
        </Link>
        <div className="mx-auto w-full max-w-sm">
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">
            {isSignup ? "YOUR NEXT CHAPTER STARTS HERE" : "WELCOME BACK"}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            {isSignup ? "Create your account" : "Sign in to your workspace"}
          </h2>
          <p className="mt-2 text-xs text-muted">
            {isSignup
              ? "Start with a clear head and a clean slate."
              : "Good to see you again. Let’s get back to it."}
          </p>
          {errors.form && (
            <div
              className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
              role="alert"
            >
              {errors.form}
            </div>
          )}
          <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
            {isSignup && (
              <label className="block text-xs font-semibold text-slate-700">
                Name
                <input
                  type="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      name: undefined,
                      form: undefined,
                    }));
                  }}
                  placeholder="Your name"
                  aria-invalid={Boolean(errors.name)}
                  className={`${inputClass} aria-[invalid=true]:border-rose-400`}
                />
                {errors.name && (
                  <small
                    className="mt-1.5 block text-[11px] font-medium text-rose-600"
                    role="alert"
                  >
                    {errors.name}
                  </small>
                )}
              </label>
            )}
            <label className="block text-xs font-semibold text-slate-700">
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrors((current) => ({
                    ...current,
                    email: undefined,
                    form: undefined,
                  }));
                }}
                placeholder="you@company.com"
                aria-invalid={Boolean(errors.email)}
                className={`${inputClass} aria-[invalid=true]:border-rose-400`}
              />
              {errors.email && (
                <small
                  className="mt-1.5 block text-[11px] font-medium text-rose-600"
                  role="alert"
                >
                  {errors.email}
                </small>
              )}
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Password
              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      password: undefined,
                      form: undefined,
                    }));
                  }}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className={`${inputClass} pr-11 aria-[invalid=true]:border-rose-400`}
                />
                <button
                  type="button"
                  className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-brand-600"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
              {errors.password && (
                <small
                  className="mt-1.5 block text-[11px] font-medium text-rose-600"
                  role="alert"
                >
                  {errors.password}
                </small>
              )}
            </label>
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-between rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-70"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  {isSignup ? "Creating account…" : "Signing in…"}
                </>
              ) : (
                <>
                  {isSignup ? "Create account" : "Sign in"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">
            {isSignup ? "Already have an account?" : "New to Taskflow?"}{" "}
            <Link
              className="ml-1 font-semibold text-brand-600 hover:text-brand-700"
              to={isSignup ? "/login" : "/signup"}
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
        <p className="mt-auto pt-10 text-center text-[10px] text-slate-400 lg:hidden">
          © 2026 Taskflow · Thoughtful work, together.
        </p>
      </section>
    </main>
  );
}
