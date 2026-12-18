import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CloseButton } from "../../components/Button";
import SocialLinks from "../../components/SocialLinks";
import { useModal } from "../../hooks/useModal";
import { NAV_LINKS } from "../../data/site";
import logo from "../../assets/logo.png";
import "./navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  const closeMenu = () => setMenuOpen(false);

  // Mobil menyu ochiq bo'lsa skroll bloklanadi, Escape bilan yopiladi
  useModal(menuOpen, closeMenu);

  // Sahifa almashganda menyu yopiladi
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <Link to="/" className="logo" aria-label="Bosh sahifa">
          <img src={logo} alt="Akbarali" width="130" height="34" />
        </Link>

        <nav className="nav-links" aria-label="Asosiy menyu">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          className="menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Menyuni ochish"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
        >
          <span className="hamburger" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </header>

      <div
        className={`mn-backdrop ${menuOpen ? "open" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      <div
        id="mobile-nav"
        className={`mn-nav ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="mn-header">
          <Link to="/" className="logo" onClick={closeMenu} aria-label="Bosh sahifa">
            <img src={logo} alt="Akbarali" />
          </Link>
          <CloseButton onClick={closeMenu} label="Menyuni yopish" />
        </div>

        <nav aria-label="Mobil menyu">
          <ul>
            {NAV_LINKS.map((link, i) => (
              <li key={link.to} style={{ "--i": i }}>
                <NavLink to={link.to} end={link.end} onClick={closeMenu}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <SocialLinks className="mn-social" showTooltip={false} />
      </div>
    </>
  );
}

export default Navbar;
