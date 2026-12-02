import Link from "next/link";
import { FaLinkedinIn, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { Logo } from "@/app/components/logo";
import { Container } from "@/app/features/landing/components/primitives";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Find internships", href: "/dashboard/listings" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Create account", href: "/sign-in?mode=register" },
      { label: "Log in", href: "/sign-in" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "For companies", href: "/contact-us" },
      { label: "Contact us", href: "/contact-us" },
      { label: "Waitlist", href: "/waitlist" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "SIWES guide", href: "/how-it-works" },
      { label: "FAQ", href: "#" },
      { label: "Privacy policy", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line">
      <Container className="py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.3fr]">
          <div className="flex flex-col">
            <Logo />
            <p className="mt-5 type-caption text-fg-caption">© {new Date().getFullYear()} InternStack. All rights reserved.</p>
            <p className="mt-1 type-caption text-fg-caption">
              <Link href="#" className="hover:text-fg-heading">
                Terms of service
              </Link>
              <span className="mx-1.5">·</span>
              <Link href="#" className="hover:text-fg-heading">
                Privacy
              </Link>
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="type-body-sm-semibold text-fg-heading">{column.title}</h4>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="type-body-sm text-fg-caption transition-colors hover:text-fg-heading">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="type-body-sm-semibold text-fg-heading">Get in touch</h4>
            <p className="mt-4 type-body-sm text-fg-caption">Questions or feedback? We&apos;d love to hear from you.</p>
            <Link
              href="mailto:hello@internstack.com.ng"
              className="mt-2 block type-body-sm-medium text-fg-heading hover:text-brand"
            >
              hello@internstack.com.ng
            </Link>
            <div className="mt-5 flex gap-4 text-fg-heading">
              <Link href="https://wa.me/2347075688609" aria-label="WhatsApp" className="transition-colors hover:text-brand">
                <FaWhatsapp className="size-4" />
              </Link>
              <Link href="#" aria-label="X (Twitter)" className="transition-colors hover:text-brand">
                <FaXTwitter className="size-4" />
              </Link>
              <Link href="#" aria-label="LinkedIn" className="transition-colors hover:text-brand">
                <FaLinkedinIn className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
