import {
  ArrowRight,
  Clock,
  Handshake,
  Heart,
  Mail,
  MapPin,
  Phone,
  Share2,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact-form";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getPublicPhone, siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";
import { contactFormEnabled } from "@/lib/resend";
import { getContactPage, getSiteSettings } from "@/lib/sanity/queries";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact Us",
  description: `Get in touch with ${siteConfig.name}. We would love to hear from you about donations, volunteering, partnerships, or general inquiries.`,
});

const involvementIcons = {
  handshake: Handshake,
  heart: Heart,
  share: Share2,
  users: Users,
} as const;

export default async function ContactPage() {
  const [content, settings] = await Promise.all([getContactPage(), getSiteSettings()]);
  const phone = getPublicPhone(settings.phone);
  const contactInfo = [
    ...(phone ? [{ icon: Phone, label: "Phone", value: phone.label, href: phone.href }] : []),
    { icon: MapPin, label: "Address", value: siteConfig.address, href: undefined },
    { icon: Clock, label: "Office Hours", value: siteConfig.officeHours, href: undefined },
  ];
  const enabled = contactFormEnabled();

  return (
    <div className="flex flex-col bg-[#FAF6F1]">
      <section className="relative isolate overflow-hidden bg-[#EAF6EF] py-20 md:py-28">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(circle at 78% 24%, rgba(232,168,37,0.18), transparent 34%), linear-gradient(120deg, rgba(234,246,239,0.96), rgba(250,246,241,0.98) 58%, rgba(238,240,248,0.92))",
          }}
        />
        <div
          className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[#2F7D5A] via-[#E8A825] to-[#2D3A6E]"
          aria-hidden="true"
        />
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[1fr_0.75fr] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#2F7D5A]/20 bg-white/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#256B4B]">
              <Mail className="h-3.5 w-3.5" />
              {content.hero.eyebrow}
            </p>
            <h1 className="mt-6 max-w-3xl font-heading text-4xl font-bold tracking-tight text-[#21352B] sm:text-6xl">
              {content.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#21352B]/75">
              {content.hero.body}
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#2F7D5A]/10 bg-white/85 shadow-[0_24px_80px_-56px_rgba(33,53,43,0.45)] backdrop-blur">
            <div className="relative h-64">
              <Image
                src={content.responseWindow.image.src}
                alt={content.responseWindow.image.alt}
                fill
                priority
                sizes="(min-width: 1024px) 32vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9A6A12]">
                {content.responseWindow.label}
              </p>
              <p className="mt-3 font-heading text-3xl text-[#256B4B]">
                {content.responseWindow.value}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {content.responseWindow.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="space-y-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Direct contact
              </p>
              <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#256B4B]">
                Reach the team without friction.
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                For program questions, donor verification, volunteering,
                and partnership inquiries.
              </p>
            </div>

            <div className="grid gap-3">
              {contactInfo.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-4 border border-[#2F7D5A]/10 bg-white/80 p-4 shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF6EF] text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-1 block break-words font-semibold text-[#256B4B] hover:text-primary"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-1 font-semibold text-[#256B4B]">
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="border-l-2 border-[#E8A825] pl-4 text-sm leading-6 text-muted-foreground">
              For urgent donation or receipt questions, include the Stripe
              checkout email and approximate donation date.
            </p>
          </aside>

          <div>
            <Card className="border border-[#2F7D5A]/10 bg-white/90 p-0 shadow-[0_24px_80px_-56px_rgba(33,53,43,0.45)]">
              <CardContent className="p-6 md:p-9">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                  Message
                </p>
                <h2 className="font-heading text-3xl font-bold tracking-tight text-[#256B4B]">
                  Send Us a Message
                </h2>
                {enabled ? (
                  <Suspense fallback={null}>
                    <ContactForm />
                  </Suspense>
                ) : (
                  <p className="mt-2 leading-7 text-muted-foreground">
                    The online contact form is currently unavailable.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator />

      <section className="bg-[#F5EFE6] py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Choose your lane
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#256B4B]">
              Four useful ways to move the mission forward.
            </h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Each path leads to a clear next action, from giving today to
              starting a partnership conversation.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {content.getInvolved.map((item) => {
              const Icon =
                involvementIcons[item.iconKey as keyof typeof involvementIcons] ??
                Heart;

              return (
                <Link
                  key={item.title}
                  href={item.href ?? "/contact"}
                  className="group border border-[#2F7D5A]/10 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[#2F7D5A]/25 hover:shadow-[0_22px_60px_-44px_rgba(33,53,43,0.45)]"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E8A825]/12 text-[#9A6A12]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-[#256B4B]">
                    {item.title}
                  </h3>
                  <p className="mt-3 min-h-24 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    {item.ctaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-12 grid gap-6 border-t border-[#2F7D5A]/10 pt-8 md:grid-cols-3">
            {content.trustNotes.map((note) => (
              <div key={note.title}>
                <p className="font-heading text-lg font-semibold text-[#256B4B]">
                  {note.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {note.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#21352B] px-4 py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#F5D060]">
              Prefer to review first?
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold">
              See impact and transparency before you reach out.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/impact"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              View Impact
            </Link>
            <Link
              href="/transparency"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-[#E8A825] px-5 text-sm font-semibold text-[#21352B] transition-colors hover:bg-[#F5D060]"
            >
              Donor Trust
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
