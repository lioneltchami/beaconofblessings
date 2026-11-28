import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { getPublicPhone, isPartnerLink, partnerLink, siteConfig } from "@/data/site";
import { getSiteSettings } from "@/lib/sanity/queries";

export async function Footer() {
  const siteSettings = await getSiteSettings();
  const navLinks = (siteSettings.navLinks ?? []).filter((link) => !isPartnerLink(link));
  const footerTrustLinks = (siteSettings.footerTrustLinks ?? []).filter((link) => !isPartnerLink(link));
  const socialLinks = siteSettings.socialLinks ?? [];
  const phone = getPublicPhone(siteSettings.phone);

  return (
    <footer className="border-t border-border">
      <div className="bg-card text-card-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {/* Main grid */}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Organization info */}
            <div className="space-y-4">
              <div>
                <h2 className="font-heading text-xl">{siteConfig.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{siteConfig.tagline}</p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We started with school supplies and community outreach. See what we have documented and how you can partner with us.
              </p>
              <Link href={partnerLink.href} className={buttonVariants({ className: "min-h-11" })}>
                {partnerLink.label}
              </Link>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {siteSettings.registrationStatus}. Serving {siteSettings.serviceArea}.
              </p>

              {/* Social links */}
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ExternalLink aria-hidden="true" className="size-3" />
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Column 2: Quick links */}
            <div className="space-y-4">
              <h3 className="font-heading text-base">
                Quick Links
              </h3>
              <nav aria-label="Footer navigation">
                <ul className="space-y-2">
                  {navLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/donate"
                      className="text-sm font-medium underline-offset-4 hover:underline"
                    >
                      Give Today
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Column 3: Trust links */}
            <div className="space-y-4">
              <h3 className="font-heading text-base">
                Donor Trust
              </h3>
              <nav aria-label="Donor trust links">
                <ul className="space-y-2">
                  {footerTrustLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/transparency"
                      className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Where Your Gift Goes
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Column 4: Contact info */}
            <div className="space-y-4">
              <h3 className="font-heading text-base">
                Contact Us
              </h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <a
                    href={`mailto:${siteSettings.email}`}
                    className="min-w-0 break-words text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {siteSettings.email}
                  </a>
                </li>
                {phone && (
                  <li className="flex items-start gap-3">
                    <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <a
                      href={phone.href}
                      className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      {phone.label}
                    </a>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {siteSettings.address}
                  </span>
                </li>
              </ul>
              <p className="text-xs text-muted-foreground">
                {siteSettings.officeHours}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} {siteConfig.legalName}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/privacy"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/transparency"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Transparency
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
