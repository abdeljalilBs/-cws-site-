import { useState, useEffect, useRef } from 'react';
import { LuChevronRight, LuMenu, LuX } from 'react-icons/lu';
import { Link, useLocation } from 'react-router-dom';
import LazyImage from '../LazyImage';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Détecter le scroll pour accentuer l'effet de la pilule (Glassmorphism)
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ─── Liens de navigation ───────────────────────────────────
  const navLinks = [
    { name: 'Accueil', to: '/' },
    { name: 'Le club', to: '/club' },
    { name: 'Les coachs', to: '/coachs' },
    { name: 'Les cours', to: '/activites' },
    { name: 'Planning', to: '/plannings' },
    { name: 'Tarifs', to: '/tarifs' },
  ];

  return (
    <nav
      aria-label="Navigation principale"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          menuButton.current?.focus();
        }
      }}
      className={`cws-header flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-full border ${isScrolled
        ? 'bg-[#0a0a0a]/90 lg:bg-[#0a0a0a]/80 lg:backdrop-blur-xl border-white/10 shadow-2xl'
        : 'bg-[#0a0a0a]/90 lg:bg-[#0a0a0a]/40 lg:backdrop-blur-md border-white/5'
      }`}
    >
      {/* Logo CWS */}
      <Link to="/" className="w-[54px] md:w-[60px] shrink-0 mr-4 sm:mr-6 md:mr-8" onClick={() => setIsOpen(false)}>
        <LazyImage
          publicId="cws-site/image-logo"
          width={600}
          eager={true}
          alt="Logo CWS"
          className="h-9 md:h-10 w-full"
          imgClassName="object-contain"
        />
      </Link>

      {/* Liens Desktop (Centrés dans la pilule) */}
      <div className="cws-wide-navigation items-center space-x-6 xl:space-x-8 flex-grow justify-center">
        {navLinks.map((link) => (
          <Link
            key={link.name}
            to={link.to}
            className="text-sm font-medium text-gray-300 hover:text-white transition-colors duration-300 flex items-center gap-1"
          >
            {link.name}
          </Link>
        ))}
      </div>

      {/* Actions à droite (Contact) */}
      <div className="cws-wide-navigation items-center gap-4 ml-8">
        <Link
          to="/contact"
          className="group flex items-center gap-2 bg-white hover:bg-gray-200 text-black px-5 py-2 rounded-full font-bold text-sm transition-all duration-300"
        >
          Contact
          <LuChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <button
        ref={menuButton}
        type="button"
        className="cws-menu-button"
        aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={isOpen}
        aria-controls="cws-mobile-links"
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <LuX size={24} aria-hidden="true" /> : <LuMenu size={24} aria-hidden="true" />}
      </button>
      <div id="cws-mobile-links" className="cws-mobile-links" hidden={!isOpen}>
        {[...navLinks, { name: 'Contact', to: '/contact' }].map((link) => (
          <Link key={link.to} to={link.to} onClick={() => setIsOpen(false)}>
            {link.name}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;
