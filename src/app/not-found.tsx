import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-2 text-5xl font-bold md:text-6xl">Page not found.</h1>
      <p className="mt-4 max-w-md text-lg text-on-secondary/75">
        This page doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-glass">Back to home</Link>
        <Link href="/#contact" className="btn-ghost">Contact us</Link>
      </div>
    </div>
  );
}
