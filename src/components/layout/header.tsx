import Image from "next/image";
import Link from "next/link";
import { MobileNav } from "@/components/layout/mobile-nav";
import { buttonVariants } from "@/components/ui/button-variants";
import { isPartnerLink, partnerLink, siteConfig } from "@/data/site";
import { getSiteSettings } from "@/lib/sanity/queries";

export async function Header() {
	const siteSettings = await getSiteSettings();
	const navLinks = (siteSettings.navLinks ?? []).filter((link) => !isPartnerLink(link));

	return (
		<header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background">
			<div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
				<Link href="/" className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
					<Image src="/brand/beacon-symbol.png" alt="" width={40} height={40} unoptimized className="size-10 shrink-0 object-contain" />
					<span className="min-w-0">
						<span className="block font-heading text-base font-normal leading-tight text-foreground sm:text-lg">
							{siteConfig.name}
						</span>
						<span className="block text-xs leading-tight text-muted-foreground">
							{siteConfig.tagline}
						</span>
					</span>
				</Link>

				{/* Desktop navigation */}
				<nav
					aria-label="Main navigation"
					className="hidden min-w-0 flex-wrap items-center justify-center xl:flex"
				>
					{navLinks.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className="rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
						>
							{link.label}
						</Link>
					))}
				</nav>

				{/* Actions */}
				<div className="hidden shrink-0 items-center gap-2 xl:flex">
					<Link href="/donate" className={buttonVariants({ variant: "ghost" })}>
						Give Today
					</Link>
					<Link href={partnerLink.href} className={buttonVariants()}>
						{partnerLink.label}
					</Link>
				</div>
				<MobileNav navLinks={navLinks} />
			</div>
		</header>
	);
}
