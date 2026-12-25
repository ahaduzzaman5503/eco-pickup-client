"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Recycle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = navLinks.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={close}
      className={`text-sm font-medium hover:text-primary ${
        pathname === link.href ? "text-primary" : "text-muted-foreground"
      }`}
    >
      {link.label}
    </Link>
  ));

  const authButtons = (
    <>
      <Button variant="outline" nativeButton={false} render={<Link href="/login" onClick={close} />}>
        Login
      </Button>
      <Button nativeButton={false} render={<Link href="/register" onClick={close} />}>
        Register
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Recycle className="h-6 w-6 text-primary" />
          <span className="text-2xl font-bold text-primary">EcoPickup</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">{links}</div>
        <div className="hidden items-center gap-3 md:flex">{authButtons}</div>

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
              <Menu className="h-6 w-6" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="text-primary">EcoPickup</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4">
                {links}
                <hr />
                {authButtons}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}