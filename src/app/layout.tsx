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
		default: "Beacon of Blessings — Illuminating Futures Through Education",
		template: "%s | Beacon of Blessings",
	},
	description: siteConfig.description,
};

export const viewport: Viewport = { themeColor: "#2F7D5A" };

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
				<Header />
				<main className="pt-16">{children}</main>
				<Footer />
			</body>
		</html>
	);
}
