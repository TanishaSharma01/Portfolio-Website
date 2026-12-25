import { useState, useEffect } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export default function Navigation({ night, onNightChange }: { night: boolean; onNightChange: (on: boolean) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const highlight = () => {
      let current = 'home';
      for (const { id } of navItems) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= 200) current = id;
      }
      // The last section can be too short to reach the top of the window.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
      setActiveSection(current);
    };
    window.addEventListener('scroll', highlight, { passive: true });
    highlight();
    return () => window.removeEventListener('scroll', highlight);
  }, []);

  const links = navItems.map((item) => (
    <a
      key={item.id}
      href={`#${item.id}`}
      onClick={() => setMenuOpen(false)}
      aria-current={activeSection === item.id ? 'true' : undefined}
      className={`rounded-full px-4 py-2 underline-offset-8 hover:underline ${
        activeSection === item.id ? 'underline decoration-[var(--koi)] decoration-2' : ''
      }`}
    >
      {item.label}
    </a>
  ));

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-end gap-2 p-4 text-base md:justify-center">
      <nav aria-label="Main" className="glass pointer-events-auto hidden h-11 items-center rounded-full px-2 md:flex">
        {links}
      </nav>
      <button
        type="button"
        onClick={() => onNightChange(!night)}
        aria-pressed={night}
        aria-label="Night pond"
        title="Night pond"
        className="glass glass-button pointer-events-auto"
      >
        {night ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        className="glass glass-button pointer-events-auto md:hidden"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      {menuOpen && (
        <nav
          aria-label="Main"
          className="pointer-events-auto absolute right-4 top-[4.25rem] flex w-52 flex-col rounded-2xl border bg-popover p-2 text-lg text-popover-foreground shadow-lg md:hidden"
        >
          {links}
        </nav>
      )}
    </header>
  );
}
