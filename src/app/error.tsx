"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="h-display mt-2 text-5xl font-bold md:text-6xl">Unexpected error.</h1>
      <p className="mt-4 max-w-md text-lg text-on-secondary/75">
        Something on our end broke. We&apos;ve logged it — try again or come back shortly.
      </p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-glass">Try again</button>
        <Link href="/" className="btn-ghost">Back to home</Link>
      </div>
    </div>
  );
}
