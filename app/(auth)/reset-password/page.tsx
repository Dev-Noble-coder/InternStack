import { ResetPasswordForm } from "@/app/features/auth/reset-password-form";
import { firstParam, type SearchParams } from "@/app/features/auth/utils";

/** Reads `?email=` on the server (no Suspense needed); the key resets the form if it changes. */
export default async function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const email = firstParam((await searchParams).email);
  return <ResetPasswordForm key={email} initialEmail={email} />;
}
