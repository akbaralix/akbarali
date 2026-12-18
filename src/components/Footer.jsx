import { Link, useLocation } from "react-router-dom";
import SocialLinks from "./SocialLinks";
import { NAV_LINKS } from "../data/site";
import "./Footer.css";

function Footer() {
  const { pathname } = useLocation();

  // Maqola o'qish sahifasida (/blog/:slug) footer ko'rsatilmaydi
  if (/^\/blog\/[^/]+/.test(pathname)) return null;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <p className="footer-name">Akbarali Tursunboyev</p>
          <p className="footer-role">Full-Stack dasturchi · Andijon, O'zbekiston</p>
        </div>

        <nav aria-label="Footer">
          <ul className="footer-nav">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <SocialLinks showTooltip={false} />
      </div>
      <p className="footer-copy">© {new Date().getFullYear()} Akbarali. Barcha huquqlar himoyalangan.</p>
    </footer>
  );
}

export default Footer;
