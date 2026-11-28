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
import { isStockPhoto } from "@/components/stock-photo-label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getPublicPhone, siteConfig, sponsorshipSubject } from "@/data/site";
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

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string | string[] }>;
}) {
  const [content, settings, params] = await Promise.all([
    getContactPage(),
    getSiteSettings(),
    searchParams,
  ]);
  const sponsorshipInquiry = params.subject === sponsorshipSubject;
  const emailHref = `mailto:${siteConfig.email}${sponsorshipInquiry ? `?subject=${encodeURIComponent(sponsorshipSubject)}` : ""}`;
  const phone = getPublicPhone(settings.phone);
  const contactInfo = [
    ...(phone ? [{ icon: Phone, label: "Phone", value: phone.label, href: phone.href }] : []),
    { icon: MapPin, label: "Address", value: siteConfig.address, href: undefined },
    { icon: Clock, label: "Office Hours", value: siteConfig.officeHours, href: undefined },
  ];
  const enabled = contactFormEnabled();

  return (
    <div className="flex flex-col bg-background">
      <section className="border-b bg-muted py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[1fr_0.75fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
              <Mail className="h-3.5 w-3.5" />
              {content.hero.eyebrow}
            </p>
            <h1 className="mt-6 max-w-3xl font-heading text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              {content.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
              {content.hero.body}
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
            {!isStockPhoto(content.responseWindow.image.src) && (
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
            )}
            <div className="p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
                {content.responseWindow.label}
              </p>
              <p className="mt-3 font-heading text-3xl text-foreground">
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
          <section aria-labelledby="contact-direct" className="space-y-5">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
                Direct contact
              </p>
              <h2 id="contact-direct" className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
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
                  className="flex items-start gap-4 border border-border bg-card p-4 shadow-sm"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-foreground">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-1 block break-words font-semibold text-foreground hover:text-foreground"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-1 font-semibold text-foreground">
                        {item.value}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="border-l-2 border-primary pl-4 text-sm leading-6 text-muted-foreground">
              For urgent donation or receipt questions, include the Stripe
              checkout email and approximate donation date.
            </p>
          </section>

          <div>
            <Card className="border border-border bg-card p-0 shadow-sm">
              <CardContent className="p-6 md:p-9">
                <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
                  Message
                </p>
                <h2 className="font-heading text-3xl font-bold tracking-tight text-foreground">
                  Send Us a Message
                </h2>
                {enabled ? (
                  <Suspense fallback={null}>
                    <ContactForm />
                  </Suspense>
                ) : (
                  <div className="mt-2 space-y-2 leading-7 text-muted-foreground">
                    <p>
                      {sponsorshipInquiry
                        ? "Email us to start a sponsorship conversation."
                        : "The online contact form is currently unavailable. You can still reach us by email."}
                    </p>
                    <a href={emailHref} className="break-words font-semibold text-foreground underline underline-offset-4">
                      {siteConfig.email}
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Separator />

      <section className="bg-muted py-16 md:py-24">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
              Choose your lane
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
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
                  className="group border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-ring/35 hover:shadow-sm"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-3 min-h-24 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                    {item.ctaLabel}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-12 grid gap-6 border-t border-border pt-8 md:grid-cols-3">
            {content.trustNotes.map((note) => (
              <div key={note.title}>
                <p className="font-heading text-lg font-semibold text-foreground">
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

      <section className="bg-brand-teal px-4 py-14 text-brand-ivory">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Prefer to review first?
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold">
              See impact and transparency before you reach out.
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/impact"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-brand-ivory/20 px-5 text-sm font-semibold text-brand-ivory transition-colors hover:bg-brand-ivory/10"
            >
              View Impact
            </Link>
            <Link
              href="/transparency"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Donor Trust
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
