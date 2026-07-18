import Link from "next/link";

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain min-h-screen">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" className="font-display text-2xl font-black tracking-tight">
          Better You
        </Link>
        <nav className="flex items-center gap-3 text-sm font-bold">
          <Link className="rounded-full px-3 py-2 hover:bg-fog" href="/dashboard">
            Dashboard
          </Link>
          <Link className="rounded-full px-3 py-2 hover:bg-fog" href="/insights">
            Insights
          </Link>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 pb-12">{children}</main>
    </div>
  );
}
