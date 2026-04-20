import Link from "next/link";

export default function Hero() {
  return (
    <section className="flex h-[calc(100vh-64px)] flex-col items-center justify-center bg-hero-light text-center text-black">
      <h1 className="mb-5 text-4xl font-bold md:text-5xl">
        Welcome to 2-bit Engineering
      </h1>
      <p className="mb-8 text-lg md:text-2xl">
        Building solutions from the BITS up
      </p>
      <Link href="/contact" className="btn-glass">
        Get Started
      </Link>
    </section>
  );
}
