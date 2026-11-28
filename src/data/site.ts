export const siteConfig = {
  name: "Beacon of Blessings",
  tagline: "Helping children stay in school in Nigeria",
  description:
    "Beacon of Blessings Charity Initiative helps children stay in school in Nigeria. Read about our first school supplies outreach and learn how to partner with us.",
  url: "https://www.blessedbeaconcharity.org",
  email: "info@blessedbeaconcharity.org",
  phone: "",
  address: "Lagos, Nigeria",
  officeHours: "Monday - Friday, 9:00 AM - 5:00 PM WAT",
  founded: 2024,
  legalName: "Beacon of Blessings Charity Initiative",
  registrationStatus:
    "Registered with the Corporate Affairs Commission (CAC), registration number 8271788",
  serviceArea: "Lagos communities, Nigeria",
} as const;

export const partnerLink = {
  label: "Partner with us",
  href: "/partner-with-us",
} as const;

export const sponsorshipSubject = "Corporate Sponsorship";

export function isPartnerLink({ href, label }: { href: string; label: string }) {
  return href === partnerLink.href || href === `${partnerLink.href}/` ||
    /^(partners?|partner with us)$/i.test(label.trim());
}

export function getPublicPhone(value?: string | null) {
  const label = value?.trim();
  if (!label) return null;
  const number = label.replace(/\(0\)|[\s().-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(number) ||
      number === "+2348123456789" || number === "+23408123456789") {
    return null;
  }
  return { label, href: `tel:${number}`, number };
}

export const navLinks = [
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Projects", href: "/projects" },
  { label: "Impact", href: "/impact" },
  { label: "Partners", href: "/partner-with-us" },
  { label: "Transparency", href: "/transparency" },
  { label: "Stories", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerTrustLinks = [
  { label: "Partner With Us", href: "/partner-with-us" },
  { label: "Project Archive", href: "/projects/archive" },
  { label: "Annual Reports", href: "/resources" },
  { label: "Financials", href: "/transparency#financials" },
  { label: "Donor Data", href: "/privacy#donor-data" },
  { label: "Registration Status", href: "/transparency#registration" },
] as const;

export const socialLinks = [
  { label: "Facebook", href: "https://facebook.com/beaconofblessings" },
  { label: "Instagram", href: "https://instagram.com/beaconofblessings" },
  { label: "X (Twitter)", href: "https://x.com/beaconofblessings" },
] as const;

export const impactStats = [
  { value: "92", label: "School Bags Purchased" },
  { value: "96", label: "Sandals Purchased" },
  { value: "N1.37M", label: "First Project Spend" },
  { value: "2024", label: "First Field Project" },
] as const;

export const coreValues = [
  {
    title: "Faith in Action",
    description:
      "We believe faith should be demonstrated through tangible acts of service and compassion.",
    verse: "James 2:17",
  },
  {
    title: "Education First",
    description:
      "We invest in education as the most powerful tool to break cycles of poverty.",
    verse: "Proverbs 22:6",
  },
  {
    title: "Community Partnership",
    description:
      "We work alongside local leaders and families, building lasting relationships.",
    verse: "Ecclesiastes 4:9",
  },
  {
    title: "Transparent Stewardship",
    description:
      "We honor every gift by ensuring resources reach those who need them most.",
    verse: "Luke 16:10",
  },
] as const;
