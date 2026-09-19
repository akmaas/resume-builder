"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export default function AccountMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoaded(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!loaded) {
    return <span className="w-16 h-8 inline-block" />;
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="font-mono text-[13px] px-4 py-2 border border-ink/20 hover:border-ink transition-colors"
      >
        log in
      </Link>
    );
  }

  const label = user.email ?? user.phone ?? "account";

  return (
    <div className="flex items-center gap-3">
      <span className="hidden sm:inline font-mono text-[12px] text-ink-soft max-w-[160px] truncate">
        {label}
      </span>
      <button
        onClick={async () => {
          await supabase.auth.signOut();
          router.push("/");
          router.refresh();
        }}
        className="font-mono text-[13px] px-3 py-2 border border-ink/20 hover:border-ink transition-colors"
      >
        log out
      </button>
    </div>
  );
}
