import { Navbar } from "@/app/features/landing/components/navbar";
import { Footer } from "@/app/features/landing/components/footer";
import { LandingMotion } from "@/app/features/landing/components/motion";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <LandingMotion>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </LandingMotion>
  );
}
