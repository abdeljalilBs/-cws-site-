import { useState, useEffect, useRef } from 'react';
import { LuChevronRight } from 'react-icons/lu';
import { Link, useLocation } from 'react-router-dom';
import LazyImage from '../LazyImage';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const disclosure = useRef(null);
  const location = useLocation();

  // Détecter le scroll pour accentuer l'effet de la pilule (Glassmorphism)
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeNavigation = () => disclosure.current?.removeAttribute('open');

  useEffect(() => {
    closeNavigation();
  }, [location.pathname]);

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
      className={`cws-header flex items-center justify-between px-4 sm:px-6 py-2.5 rounded-full border ${isScrolled
        ? 'bg-[#0a0a0a]/90 lg:bg-[#0a0a0a]/80 lg:backdrop-blur-xl border-white/10 shadow-2xl'
        : 'bg-[#0a0a0a]/90 lg:bg-[#0a0a0a]/40 lg:backdrop-blur-md border-white/5'
      }`}
    >
      {/* Logo CWS */}
      <Link to="/" className="flex-shrink-0 mr-4 sm:mr-6 md:mr-8 flex items-center">
        <LazyImage
          publicId="cws-site/image-logo"
          width={600}
          eager={true}
          alt="Logo CWS"
          className="h-9 md:h-10 w-auto aspect-[3/2]"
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

      <details className="cws-disclosure" ref={disclosure}>
        <summary>Menu</summary>
        <div className="cws-navigation-links rounded-3xl border border-white/10 p-6 shadow-2xl">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              className="block py-2 border-b border-white/10 text-gray-200 hover:text-white"
              onClick={closeNavigation}
            >
              {link.name}
            </Link>
          ))}
          <Link
            to="/contact"
            className="flex items-center justify-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold mt-4"
            onClick={closeNavigation}
          >
            Contact <LuChevronRight size={16} />
          </Link>
        </div>
      </details>
    </nav>
  );
};

export default Navbar;
