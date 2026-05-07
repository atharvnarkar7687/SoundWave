import { useState } from "react";
import { CheckCircle2, Loader2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  function handleField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const payload = mode === "register"
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password };

      const user = mode === "login" ? await login(payload) : await register(payload);

      setStatus("success");
      // Auto-close after 1.5s
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error) {
      setStatus("error");
      setErrorMsg(error.message || "Something went wrong. Please try again.");
    }
  }

  function handleClose() {
    if (status === "loading") return;
    setForm({ name: "", email: "", password: "" });
    setStatus("idle");
    setErrorMsg("");
    onClose();
  }

  function switchMode(newMode) {
    setMode(newMode);
    setStatus("idle");
    setErrorMsg("");
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-xl">
      <div className="w-full max-w-md animate-slide-up rounded-[28px] border border-white/10 bg-zinc-950/95 p-6 shadow-glass">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-300">
              Account
            </p>
            <h2 className="text-2xl font-black">
              {mode === "login" ? "Welcome back" : "Create account"}
            </h2>
          </div>
          <button className="icon-button" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Success */}
        {status === "success" && (
          <div className="flex flex-col items-center gap-4 py-10 text-center animate-fade-in">
            <CheckCircle2 size={52} className="text-emerald-400" />
            <p className="text-xl font-black text-white">
              {mode === "login" ? "Welcome back!" : "Account created!"}
            </p>
            <p className="text-sm text-[var(--text-muted)]">Redirecting you in…</p>
          </div>
        )}

        {status !== "success" && (
          <>
            {/* Mode toggle */}
            <div className="mb-5 grid grid-cols-2 rounded-full bg-white/5 p-1">
              {["login", "register"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                    mode === item ? "bg-white text-black" : "text-zinc-300 hover:text-white"
                  }`}
                  onClick={() => switchMode(item)}
                >
                  {item === "login" ? "Login" : "Register"}
                </button>
              ))}
            </div>

            {/* Form */}
            <form className="space-y-3" onSubmit={handleSubmit}>
              {mode === "register" && (
                <input
                  className="input"
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleField}
                  required
                  autoComplete="name"
                />
              )}
              <input
                className="input"
                name="email"
                placeholder="Email address"
                type="email"
                value={form.email}
                onChange={handleField}
                required
                autoComplete="email"
              />
              <input
                className="input"
                name="password"
                placeholder="Password (min 6 characters)"
                type="password"
                minLength={6}
                value={form.password}
                onChange={handleField}
                required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />

              {/* Error */}
              {status === "error" && (
                <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="primary-button w-full gap-2"
                disabled={status === "loading"}
              >
                {status === "loading" ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Please wait…
                  </>
                ) : mode === "login" ? (
                  "Login"
                ) : (
                  "Create account"
                )}
              </button>
            </form>

            {mode === "login" && (
              <p className="mt-4 text-center text-xs text-[var(--text-muted)]">
                Don't have an account?{" "}
                <button
                  type="button"
                  className="font-bold text-[var(--accent)] hover:underline"
                  onClick={() => switchMode("register")}
                >
                  Sign up
                </button>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
