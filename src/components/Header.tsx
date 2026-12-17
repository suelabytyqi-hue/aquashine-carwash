"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
  Droplets,
  House,
  Menu,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  { href: "/", label: "Ballina" },
  { href: "/#sherbimet", label: "Shërbimet" },
  { href: "/rezervimet", label: "Rezervimet e mia" },
  { href: "/admin", label: "Paneli i pronarit" },
];

const mobileLinks = [
  { href: "/", label: "Ballina", icon: House },
  { href: "/#sherbimet", label: "Shërbimet", icon: Wrench },
  { href: "/rezervimet", label: "Rezervimet e mia", icon: CalendarDays },
  { href: "/admin", label: "Paneli i pronarit", icon: ShieldCheck },
  { href: "/rezervim", label: "Rezervo tani", icon: CalendarCheck, primary: true },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" && (!hash || hash === "#");
    if (href === "/#sherbimet") return pathname === "/" && hash === "#sherbimet";
    return pathname === href;
  };

  return (
    <>
      <header className="site-header">
        <div className="nav-shell">
          <Link href="/" className="brand" aria-label="AquaShine në fillim">
            <span className="brand-mark"><Droplets size={24} strokeWidth={2.5} /></span>
            <span>Aqua<span>Shine</span></span>
          </Link>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-label={open ? "Mbyll menynë" : "Hap menynë"}>
            {open ? <X /> : <Menu />}
          </button>
          <nav className={open ? "nav-links open" : "nav-links"}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={isActive(link.href) ? "active" : ""}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/rezervim" className={pathname === "/rezervim" ? "nav-cta active" : "nav-cta"} onClick={() => setOpen(false)}>Rezervo tani</Link>
          </nav>
        </div>
      </header>
      <nav className="mobile-bottom-nav" aria-label="Navigimi kryesor">
        {mobileLinks.map((link) => {
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`${isActive(link.href) ? "active" : ""}${link.primary ? " primary" : ""}`}
            >
              <Icon aria-hidden="true" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
