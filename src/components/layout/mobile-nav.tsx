"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { partnerLink, siteConfig } from "@/data/site";
import type { LinkItem } from "@/lib/sanity/types";

export function MobileNav({ navLinks }: { navLinks: LinkItem[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="xl:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <Menu aria-hidden="true" className="size-5" />
      </SheetTrigger>

      <SheetContent side="right" className="max-h-dvh max-w-full overflow-y-auto overscroll-contain bg-background data-[side=right]:w-80">
        <SheetHeader className="pr-14">
          <SheetTitle className="flex items-center gap-2 text-left">
            <Image src="/brand/beacon-symbol.png" alt="" width={40} height={40} unoptimized className="size-10 shrink-0 object-contain" />
            <span>
              <span className="block text-lg font-normal leading-tight">{siteConfig.name}</span>
              <span className="block text-xs leading-tight text-muted-foreground">
                {siteConfig.tagline}
              </span>
            </span>
          </SheetTitle>
        </SheetHeader>

        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 px-4 pb-4"
        >
          <Link
            href={partnerLink.href}
            onNavigate={close}
            className={buttonVariants({ className: "mb-2 min-h-11" })}
          >
            {partnerLink.label}
          </Link>

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={link.external ? close : undefined}
              onNavigate={close}
              className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/donate"
            onNavigate={close}
            className={buttonVariants({ variant: "outline", className: "mt-2 min-h-11" })}
          >
            Give Today
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
