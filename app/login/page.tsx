"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [error, setError] = useState("");

  const supabase = createClient();

  const sendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  };

  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Link href="/" className="flex items-center gap-2 w-fit">
            <span className="w-2.5 h-2.5 bg-signal inline-block" />
            <span className="font-mono text-[15px] font-semibold tracking-tight">
              passage
            </span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <h1 className="font-mono text-2xl font-semibold text-center">
            Log in
          </h1>
          <p className="text-[14px] text-ink-soft text-center mt-2">
            No password to remember — we&apos;ll email you a link.
          </p>

          <button
            onClick={signInWithGoogle}
            className="mt-8 w-full flex items-center justify-center gap-2.5 border border-ink/20 hover:border-ink transition-colors px-4 py-3 font-mono text-[13.5px]"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-line" />
            <span className="font-mono text-[11px] text-ink-soft">OR</span>
            <div className="flex-1 h-px bg-line" />
          </div>

          {status === "sent" ? (
            <div className="border border-signal/40 bg-signal-dim px-4 py-4 text-center">
              <p className="font-mono text-[13px] text-signal">
                Check your email
              </p>
              <p className="text-[13px] text-ink-soft mt-1.5">
                We sent a sign-in link to {email}. It&apos;ll expire soon, so
                use it within a few minutes.
              </p>
            </div>
          ) : (
            <form onSubmit={sendMagicLink} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full border border-line bg-white px-3 py-3 text-[14.5px] placeholder:text-ink-soft/50 focus:border-scan focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full font-mono text-[13.5px] px-4 py-3 bg-ink text-paper hover:bg-scan transition-colors disabled:opacity-50"
              >
                {status === "sending" ? "sending…" : "send magic link"}
              </button>
              {status === "error" && (
                <p className="font-mono text-[12.5px] text-redact">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.4-1.9 14.1-5.1l-6.6-5.4C29.6 35.5 26.9 36.4 24 36.4c-5.2 0-9.6-3.3-11.3-8l-6.6 5.1C9.6 39.6 16.3 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4 5.5l6.6 5.4C41.7 35.9 44 30.5 44 24c0-1.2-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
