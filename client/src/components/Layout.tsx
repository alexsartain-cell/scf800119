import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Sun, Moon, ArrowLeftRight, Pill, BookOpen, MapPin, PawPrint, Menu, X } from "lucide-react";

function FarmLogo() {
  return (
    <svg aria-label="Stone Cross Farm" viewBox="0 0 32 32" width="28" height="28" fill="none">
      <path d="M4 26 L16 8 L28 26 Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
      <line x1="16" y1="8" x2="16" y2="22" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="11" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M4 26 Q10 24 16 26 Q22 28 28 26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

const NAV = [
  { href: "/", label: "Animals", icon: PawPrint },
  { href: "/movements", label: "Movements", icon: ArrowLeftRight },
  { href: "/medicine", label: "Medicine", icon: Pill },
  { href: "/records", label: "Records", icon: BookOpen },
  { href: "/fields", label: "Fields", icon: MapPin },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  }

  // Active route: exact match for "/" else startsWith
  function isActive(href: string) {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  }

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-primary flex-shrink-0">
            <FarmLogo />
            <span className="font-semibold text-sm hidden sm:block" style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1rem" }}>
              Stone Cross Farm
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  isActive(href)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}>
                <Icon size={14} />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Toggle theme" data-testid="button-theme-toggle">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-md text-muted-foreground hover:bg-muted transition-colors" data-testid="button-mobile-menu">
              {menuOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="md:hidden border-t bg-card px-4 py-2 grid grid-cols-3 gap-1">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                className={`flex flex-col items-center gap-1 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive(href) ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}>
                <Icon size={18} />
                {label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Bottom nav for mobile (persistent) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-sm border-t grid grid-cols-5">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors ${
              isActive(href) ? "text-primary" : "text-muted-foreground"
            }`}>
            <Icon size={20} />
            <span className="text-[10px]">{label}</span>
          </Link>
        ))}
      </nav>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5 pb-24 md:pb-6">
        {children}
      </main>
    </div>
  );
}
