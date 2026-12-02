import { VerifyEmailForm } from "@/app/features/auth/verify-email-form";
import { firstParam, type SearchParams } from "@/app/features/auth/utils";

/** Reads `?email=` on the server (no Suspense needed); the key resets the form if it changes. */
export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const email = firstParam((await searchParams).email);
  return <VerifyEmailForm key={email} initialEmail={email} />;
}
