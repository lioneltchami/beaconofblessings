import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Inter } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { siteConfig } from "@/data/site";
import { siteOrigin } from "@/lib/metadata";
import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	display: "swap",
	variable: "--font-sans",
});

const dmSerif = DM_Serif_Display({
	weight: "400",
	subsets: ["latin"],
	display: "swap",
	variable: "--font-heading",
});

export const metadata: Metadata = {
	metadataBase: new URL(siteOrigin),
	title: {
		default: siteConfig.legalName,
		template: `%s | ${siteConfig.name}`,
	},
	description: siteConfig.description,
};

export const viewport: Viewport = { themeColor: "#07343A" };

const organizationJsonLd = {
	"@context": "https://schema.org",
	"@type": "NGO",
	name: siteConfig.legalName,
	alternateName: siteConfig.name,
	url: siteOrigin,
	description: siteConfig.description,
	email: siteConfig.email,
	foundingDate: `${siteConfig.founded}`,
	address: {
		"@type": "PostalAddress",
		addressLocality: "Lagos",
		addressCountry: "NG",
	},
	areaServed: {
		"@type": "Place",
		name: siteConfig.serviceArea,
	},
	sameAs: [
		"https://facebook.com/beaconofblessings",
		"https://instagram.com/beaconofblessings",
		"https://x.com/beaconofblessings",
	],
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body
				className={`${inter.variable} ${dmSerif.variable} min-h-screen bg-background font-sans antialiased`}
			>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
					}}
				/>
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:font-semibold focus:text-foreground focus:outline-2 focus:outline-offset-2 focus:outline-ring"
				>
					Skip to content
				</a>
				<Header />
				<main id="main-content" tabIndex={-1} className="pt-16">
					{children}
				</main>
				<Footer />
			</body>
		</html>
	);
}
