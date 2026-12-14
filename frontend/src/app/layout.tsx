import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Numera | Computational Mathematics Lab",
  description:
    "An interactive platform for numerical optimization, " +
    "mathematical modeling and scientific computing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>

        <nav className="border-b border-slate-800 bg-slate-950 text-slate-100">
          <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-3">

            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold"
            >
              <span className="text-2xl text-blue-400">
                ∑
              </span>

              Numera
            </Link>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <Link
                href="/"
                className="text-slate-400 hover:text-white"
              >
                Laboratory
              </Link>

              <Link
                href="/optimization"
                className="text-slate-400 hover:text-white"
              >
                Optimization
              </Link>

              <Link
                href="/dashboard"
                className="text-slate-400 hover:text-white"
              >
                Dashboard
              </Link>

              <Link
                href="/experiments"
                className="text-slate-400 hover:text-white"
              >
                Experiments
              </Link>

              <Link
                href="/compare"
                className="text-slate-400 hover:text-white"
              >
                Compare
              </Link>

              <Link
                href="/login"
                className="text-slate-400 hover:text-white"
              >
                Sign in
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-500"
              >
                Register
              </Link>
            </div>

          </div>
        </nav>

        {children}

      </body>
    </html>
  );
}
