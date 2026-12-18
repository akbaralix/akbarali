import { FaTelegram, FaInstagram, FaLinkedin, FaGithub } from "react-icons/fa";
import { SOCIALS } from "../data/site";
import "./SocialLinks.css";

const ICONS = {
  telegram: FaTelegram,
  instagram: FaInstagram,
  github: FaGithub,
  linkedin: FaLinkedin,
};

function SocialLinks({ className = "", showTooltip = true }) {
  return (
    <ul className={`social-list ${className}`}>
      {Object.entries(SOCIALS).map(([key, social]) => {
        const Icon = ICONS[key];
        return (
          <li key={key}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`social-btn social-${key}`}
              aria-label={social.label}
            >
              <Icon aria-hidden="true" />
              {showTooltip && <span className="social-tooltip">{social.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export default SocialLinks;
