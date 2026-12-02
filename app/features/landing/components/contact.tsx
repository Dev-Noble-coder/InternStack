"use client";

import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import {
  ArrowPillClass,
  ArrowPillIcon,
  Container,
  SectionLabel,
} from "@/app/features/landing/components/primitives";
import { Reveal, RevealGroup, RevealItem } from "@/app/features/landing/components/motion";

/** Filled inputs, like the reference: soft grey fill, no border until focus. */
const filled = "border-transparent bg-surface-2 shadow-none hover:border-transparent focus-visible:bg-card";

export function Contact() {
  return (
    <section>
      <Container className="pt-14 pb-20 sm:pt-20 sm:pb-28 lg:pt-24">
        <div className="grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          {/* Left: heading and direct contact */}
          <RevealGroup immediate stagger={0.08} className="flex flex-col items-start">
            <RevealItem>
              <SectionLabel>Contact us</SectionLabel>
            </RevealItem>
            <RevealItem as="h1" className="mt-6 type-hero text-fg-heading">
              Get in —
              <br />
              <strong className="font-bold">touch</strong> with us
            </RevealItem>
            <RevealItem as="p" className="mt-6 max-w-md type-lead text-fg-body">
              Have questions about InternStack, partnerships, or the SIWES process? We&apos;re here to
              help you deploy your career.
            </RevealItem>

            <RevealItem className="mt-10 grid w-full max-w-md gap-7 sm:grid-cols-2">
              <div>
                <p className="type-body-sm text-fg-caption">Email</p>
                <a
                  href="mailto:hello@internstack.com.ng"
                  className="mt-1 block break-all type-h4 text-fg-heading underline-offset-4 hover:underline"
                >
                  hello@internstack.com.ng
                </a>
              </div>
              <div>
                <p className="type-body-sm text-fg-caption">Phone / WhatsApp</p>
                <a
                  href="https://wa.me/2347075688609"
                  className="mt-1 block type-h4 text-fg-heading underline-offset-4 hover:underline"
                >
                  +234 707 568 8609
                </a>
                <p className="mt-1 type-caption text-fg-caption">Based in Nigeria</p>
              </div>
            </RevealItem>

            <RevealItem className="mt-10">
              <a href="https://wa.me/2347075688609" className={ArrowPillClass()}>
                Chat on WhatsApp
                <ArrowPillIcon />
              </a>
            </RevealItem>
          </RevealGroup>

          {/* Right: the form */}
          <Reveal immediate delay={0.15} y={24}>
            <div className="rounded-2xl border border-line bg-card p-6 sm:p-8 lg:p-10">
              <h2 className="type-h3 text-fg-heading">Send a message</h2>
              <p className="mt-1 type-body-sm text-fg-caption">We usually reply within a working day.</p>

              <form className="mt-8 flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="name">
                    <Input type="text" id="name" placeholder="Enter your name…" className={filled} />
                  </Field>
                  <Field label="Email" htmlFor="email">
                    <Input type="email" id="email" placeholder="Enter your email…" className={filled} />
                  </Field>
                </div>
                <Field label="Subject" htmlFor="subject">
                  <Input type="text" id="subject" placeholder="What is this regarding?" className={filled} />
                </Field>
                <Field label="How can we help you?" htmlFor="message">
                  <Textarea id="message" rows={6} placeholder="Type your message…" className={filled} />
                </Field>

                <div className="mt-2 flex justify-end">
                  <button type="button" className={ArrowPillClass()}>
                    Send message
                    <ArrowPillIcon />
                  </button>
                </div>
              </form>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
