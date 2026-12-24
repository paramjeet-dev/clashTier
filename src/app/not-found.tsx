import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p aria-hidden="true" className="font-display text-8xl font-bold text-muted">4<span className="text-accent">▲</span>4</p>
      <h1 className="mt-3 text-3xl font-semibold">This page got demoted</h1>
      <p className="mt-2 text-muted">It isn’t in any league we track.</p>
      <Link href="/" className="mt-5 inline-block rounded-lg bg-accent px-5 py-3 font-semibold text-white">Back to search</Link>
    </div>
  );
}
