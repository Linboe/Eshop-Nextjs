import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-32 text-center">
      <p className="label-small">404</p>
      <h1 className="heading mt-3 text-4xl md:text-5xl">This page could not be found</h1>
      <p className="mt-4 text-muted">The page you are looking for does not exist.</p>
      <Link href="/products" className="btn mt-8">
        Back to the shop
      </Link>
    </div>
  );
}