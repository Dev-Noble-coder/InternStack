import { SignInForm } from "@/app/features/auth/sign-in-form";
import { firstParam, type SearchParams } from "@/app/features/auth/utils";

/**
 * `?mode=register` opens the "Create account" tab (the landing page links there). The param is
 * read on the server, so no `useSearchParams` / Suspense fallback flash; the `key` remounts the
 * form when the mode in the URL changes.
 */
export default async function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  const mode = firstParam((await searchParams).mode) === "register" ? "register" : "login";
  return <SignInForm key={mode} initialMode={mode} />;
}
