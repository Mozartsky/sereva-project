import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { auth } from "@/lib/auth";

async function AuthStatus() {
  let session: Awaited<ReturnType<typeof auth.api.getSession>> = null;
  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    session = null;
  }

  if (session?.user) {
    return (
      <div className="flex flex-col gap-6">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
            Signed in as
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            {session.user.name}
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {session.user.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <SignOutButton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row">
      <Link
        href="/login"
        className="inline-flex min-h-12 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-100"
      >
        Sign in
      </Link>
      <Link
        href="/register"
        className="inline-flex min-h-12 items-center justify-center rounded-lg border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:outline-zinc-100"
      >
        Create account
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-12 font-sans text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <main className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Serefa
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Welcome
        </h1>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Sign in to an existing account or create a new one to get started.
        </p>

        <div className="mt-6">
          <Suspense
            fallback={
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Checking session…
              </p>
            }
          >
            <AuthStatus />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
