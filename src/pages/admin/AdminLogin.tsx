import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import gsap from "gsap";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { login, passwordConfigured } from "./storage";

const MAX_TRIES = 5;
const LOCK_MS = 30_000;

export default function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [fails, setFails] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());

  const locked = lockedUntil > now;

  useEffect(() => {
    if (!locked) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [locked]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.from("[data-card]", { y: 28, opacity: 0, duration: 0.9, ease: "power3.out" });
      gsap.from("[data-card] > *", { y: 14, opacity: 0, duration: 0.6, stagger: 0.07, delay: 0.25, ease: "power2.out" });
      if (reduce) return;

      gsap.utils.toArray<HTMLElement>("[data-orb]").forEach((el, i) => {
        gsap.to(el, {
          x: gsap.utils.random(-140, 140),
          y: gsap.utils.random(-100, 100),
          scale: gsap.utils.random(0.9, 1.25),
          duration: gsap.utils.random(8, 13),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: i * 0.4,
        });
      });
      gsap.to("[data-mark]", { rotate: 360, duration: 160, ease: "none", repeat: -1 });
    }, root);

    const onMove = (e: MouseEvent) => {
      if (reduce) return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      gsap.to("[data-layer='far']", { x: nx * 30, y: ny * 30, duration: 1.4, ease: "power3.out", overwrite: "auto" });
      gsap.to("[data-layer='near']", { x: nx * -50, y: ny * -50, duration: 1.2, ease: "power3.out", overwrite: "auto" });
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      ctx.revert();
    };
  }, []);

  const fail = (msg: string) => {
    setError(msg);
    gsap.fromTo("[data-card]", { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.25)" });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (locked || !pw) return;
    if (login(pw)) {
      gsap.to("[data-card]", { y: -16, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: onSuccess });
      return;
    }
    const n = fails + 1;
    setPw("");
    if (n >= MAX_TRIES) {
      setFails(0);
      setLockedUntil(Date.now() + LOCK_MS);
      setNow(Date.now());
      fail("Too many attempts.");
    } else {
      setFails(n);
      fail(`Incorrect password. ${MAX_TRIES - n} ${MAX_TRIES - n === 1 ? "try" : "tries"} left.`);
    }
  };

  const secs = Math.ceil((lockedUntil - now) / 1000);

  return (
    <div ref={root} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5F5F6] px-4">
      {/* background */}
      <div className="pointer-events-none absolute inset-0">
        <div data-layer="far" className="absolute inset-0">
          <div data-orb className="absolute -left-24 top-[8%] h-[34rem] w-[34rem] rounded-full bg-[#DE0F3F]/25 blur-[110px]" />
          <div data-orb className="absolute -right-20 bottom-[2%] h-[30rem] w-[30rem] rounded-full bg-[#141414]/15 blur-[110px]" />
          <div data-orb className="absolute left-[45%] top-[55%] h-[22rem] w-[22rem] rounded-full bg-[#FF7A93]/25 blur-[100px]" />
        </div>
        <div
          className="absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(20,20,20,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,20,.06) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at center, black 20%, transparent 72%)",
          }}
        />
        <div data-layer="near" className="absolute inset-0 flex items-center justify-center">
          <img data-mark src="/x.svg" alt="" className="w-[860px] max-w-none opacity-[0.045]" />
        </div>
      </div>

      <form
        data-card
        onSubmit={submit}
        className="relative w-full max-w-[420px] rounded-3xl border border-black/5 bg-white/70 p-8 shadow-[0_40px_90px_-35px_rgba(20,20,20,0.35)] backdrop-blur-2xl"
      >
        <img src="/logo_alt.svg" alt="Xtoic Studio" className="h-8 w-auto" />
        <div>
          <h1 className="mt-8 text-3xl font-bold tracking-tight text-[#141414]">Admin sign in</h1>
          <p className="mt-2 text-sm text-black/55">Enter the admin password to manage proposals.</p>
        </div>

        {!passwordConfigured ? (
          <div className="rounded-[10px] border border-[#DE0F3F]/20 bg-[#DE0F3F]/5 p-3 text-sm text-[#B00B30]">
            No admin password is set. Add <code className="font-semibold">VITE_ADMIN_PASSWORD</code> to a <code className="font-semibold">.env</code> file in the project root, then restart the dev server.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-black/35" />
              <input
                autoFocus
                type={show ? "text" : "password"}
                value={pw}
                disabled={locked}
                onChange={(e) => {
                  setPw(e.target.value);
                  setError("");
                }}
                placeholder="Password"
                autoComplete="current-password"
                className="w-full rounded-2xl border border-black/10 bg-white py-3.5 pl-10 pr-12 text-sm outline-none transition placeholder:text-black/30 focus:border-[#DE0F3F] focus:ring-4 focus:ring-[#DE0F3F]/10 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl p-2 text-black/45 transition hover:bg-black/5 hover:text-black/80"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p role="alert" className="min-h-[1.25rem] text-sm text-[#DE0F3F]">
              {locked ? `Too many attempts. Try again in ${secs}s.` : error}
            </p>

            <button
              type="submit"
              disabled={locked || !pw}
              className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#DE0F3F] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#141414] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sign in
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
