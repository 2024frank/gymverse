import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center px-4 py-10 sm:px-6">
      <section className="retro-panel w-full px-6 py-8 sm:px-8 sm:py-10">
        <p className="scan-text text-[11px]">404 Signal Lost</p>
        <h1 className="pixel-heading mt-4 text-[16px] sm:text-[20px]">
          That Exercise Cartridge Is Missing
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-[var(--muted)]">
          The requested exercise could not be found in the normalized library. Head back to the
          mission board and choose another move.
        </p>
        <Link
          href="/"
          className="retro-button mt-6 inline-flex items-center justify-center px-5 py-4 text-[11px] uppercase tracking-[0.22em]"
        >
          Return Home
        </Link>
      </section>
    </main>
  );
}
