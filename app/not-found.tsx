import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
      <h1 className="text-4xl font-extrabold tracking-tight text-spruce-deep">
        That page does not exist
      </h1>
      <p className="mt-4 text-xl text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
        The comparison may have moved, or the link is mistyped.
      </p>
      <Link
        href="/#comparisons"
        className="mt-8 inline-block font-bold text-spruce underline decoration-2 underline-offset-4"
      >
        Browse all comparisons
      </Link>
    </div>
  );
}
