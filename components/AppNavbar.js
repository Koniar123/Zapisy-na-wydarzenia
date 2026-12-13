'use client';
// Pasek nawigacji (komponent Bootstrap "navbar").
// Zwijanie menu na telefonie obsługujemy stanem Reacta zamiast skryptu
// Bootstrapa – dzięki temu nie trzeba ładować bootstrap.bundle.js.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const LINKS = [
  { href: '/', label: 'Start' },
  { href: '/wydarzenia', label: 'Wydarzenia' },
  { href: '/wydarzenia/nowe', label: 'Dodaj wydarzenie' },
];

export default function AppNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-semibold" href="/" onClick={() => setOpen(false)}>
          Zapisy na wydarzenia
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="main-menu"
          aria-expanded={open}
          aria-label="Przełącz menu"
          onClick={() => setOpen(!open)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse ${open ? 'show' : ''}`} id="main-menu">
          <ul className="navbar-nav ms-auto">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li className="nav-item" key={link.href}>
                  <Link
                    className={`nav-link ${active ? 'active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    href={link.href}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
