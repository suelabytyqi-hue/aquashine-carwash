"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplets, Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Ballina" },
  { href: "/#sherbimet", label: "Shërbimet" },
  { href: "/rezervimet", label: "Rezervimet e mia" },
  { href: "/admin", label: "Paneli i pronarit" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link href="/" className="brand" aria-label="AquaShine në fillim">
          <span className="brand-mark"><Droplets size={24} strokeWidth={2.5} /></span>
          <span>Aqua<span>Shine</span></span>
        </Link>
        <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Hap menynë">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/rezervim" className="nav-cta" onClick={() => setOpen(false)}>Rezervo tani</Link>
        </nav>
      </div>
    </header>
  );
}
