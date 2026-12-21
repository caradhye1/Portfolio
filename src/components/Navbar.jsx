import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const [scrollProgress, setScrollProgress] = useState(0);
  // The phone menu remembers where it was opened, so it closes itself on any navigation
  const here = location.pathname + location.hash;
  const [menuOpenAt, setMenuOpenAt] = useState(null);
  const menuOpen = menuOpenAt === here;
  const setMenuOpen = (open) => setMenuOpenAt(open ? here : null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpenAt(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min((scrollTop / docHeight) * 100, 100));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (isHome) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-progress" style={{ width: `${scrollProgress}%` }} />
      <div className="navbar-inner">
        <a href="/" onClick={handleLogoClick} className="navbar-logo">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="navbar-logo-icon">
            <circle cx="10" cy="10" r="9" stroke="#111" strokeWidth="1.5" fill="none" />
            <circle cx="10" cy="10" r="3" fill="#111" />
          </svg>
          <span className="navbar-logo-text">Chin-May</span>
        </a>
        <div className="navbar-links">
          <NavLinks isHome={isHome} />
        </div>
        <button
          type="button"
          className="navbar-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="navbar-panel"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          Menu
          <svg className="navbar-menu-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            {menuOpen
              ? <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              : <path d="M2 5h12M2 11h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
          </svg>
        </button>
      </div>
      {menuOpen && (
        <div className="navbar-panel" id="navbar-panel" onClick={(e) => e.target.closest('a') && setMenuOpen(false)}>
          <NavLinks isHome={isHome} />
        </div>
      )}
    </nav>
  );
}

// The same three links in the desktop bar and the phone menu
function NavLinks({ isHome }) {
  return (
    <>
      {isHome ? (
        <>
          <a href="#colleagues" className="navbar-link">Recommendations</a>
          <a href="#projects" className="navbar-link">Work</a>
        </>
      ) : (
        <>
          <Link to="/#colleagues" className="navbar-link">Recommendations</Link>
          <Link to="/#projects" className="navbar-link">Work</Link>
        </>
      )}
      <Link to="/publications" className="navbar-link">Publications</Link>
      {/* <Link to="/photography" className="navbar-link">Photography</Link> */}
    </>
  );
}
