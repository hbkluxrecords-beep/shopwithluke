import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-[90rem] flex-col justify-center px-5 sm:px-8 lg:px-14">
      <p className="type-section">This page isn&apos;t here.</p>
      <p className="mt-6 max-w-[40ch] font-serif text-read text-scrim">
        The link may be old or mistyped. Everything lives on the main page.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 w-fit items-center bg-bounce px-5 text-ui font-medium text-duvetyne hover:bg-white"
      >
        Go to the main page
      </Link>
    </main>
  );
}
