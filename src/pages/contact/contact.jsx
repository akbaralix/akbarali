import { useState } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "../../components/Button";
import SEO from "../../components/SEO";
import { useModal } from "../../hooks/useModal";
import { API_URL, SOCIALS } from "../../data/site";
import "./contact.css";

const emoji = (code) => `https://fonts.gstatic.com/s/e/notoemoji/latest/${code}/512`;

function AnimatedEmoji({ code, alt = "", size, className }) {
  return (
    <picture className={className}>
      <source srcSet={`${emoji(code)}.webp`} type="image/webp" />
      <img src={`${emoji(code)}.gif`} alt={alt} width={size} height={size} />
    </picture>
  );
}

function SuccessModal({ onClose }) {
  useModal(true, onClose);

  return createPortal(
    <div
      className="contact-message-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-success-title"
    >
      <div className="contact-message" onClick={(e) => e.stopPropagation()}>
        <CloseButton className="contact-message-close-btn" onClick={onClose} />
        <AnimatedEmoji code="1f680" className="success-tg-emoji" />
        <h2 id="contact-success-title">Xabaringiz yuborildi!</h2>
        <p>
          So'rovingiz qabul qilindi! Agar masalangiz shoshilinch bo'lsa,{" "}
          <a href={SOCIALS.telegram.url} target="_blank" rel="noopener noreferrer">
            Telegram orqali
          </a>{" "}
          to'g'ridan-to'g'ri yozishingiz ham mumkin — u yerda doim onlaynman. 📡
        </p>
      </div>
    </div>,
    document.body,
  );
}

const INITIAL_FORM = { name: "", email: "", message: "" };

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;

    setStatus("sending");
    setErrorMsg("");

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Xabarni yuborib bo'lmadi.");
      }

      setStatus("success");
      setFormData(INITIAL_FORM);
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof TypeError
          ? "Server bilan bog'lanib bo'lmadi. Internet aloqasini tekshiring."
          : err.message,
      );
    }
  };

  const sending = status === "sending";

  return (
    <div className="contact-container page-enter">
      <SEO
        title="Aloqa"
        description="Tursunboyev Akbarali bilan bog'lanish. Savollar, loyihalar va hamkorlik takliflari bo'yicha bu yerda xabar qoldirishingiz mumkin."
        keywords="Tursunboyev Akbarali aloqa, Akbarali bilan bog'lanish, dasturchi kontakt, hamkorlik"
      />
      {status === "success" && <SuccessModal onClose={() => setStatus("idle")} />}

      <header className="page-header">
        <span className="page-eyebrow">Aloqa</span>
        <h1 className="page-title contact-main-title">
          Men bilan <span className="accent">bog'laning</span>
          <AnimatedEmoji code="1f4a1" className="contact-tg-emoji" size="45" />
        </h1>
        <p className="page-subtitle">
          Yangi loyihalar, takliflar yoki shunchaki dasturlash haqida
          suhbatlashish uchun xabar qoldiring.
        </p>
      </header>

      <div className="contact-grid">
        <div className="contact-info">
          <a
            href={SOCIALS.telegram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card"
          >
            <AnimatedEmoji code="1f680" className="card-emoji" />
            <div className="card-text">
              <h4>Telegram</h4>
              <p>{SOCIALS.telegram.handle}</p>
              <span>Tezkor aloqa va g'oyalar suhbati ⚡</span>
            </div>
          </a>
          <a
            href={SOCIALS.github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-card"
          >
            <AnimatedEmoji code="1f4bb" className="card-emoji" />
            <div className="card-text">
              <h4>GitHub</h4>
              <p>{SOCIALS.github.handle}</p>
              <span>Yozgan kodlarim va ochiq manbalar 🚀</span>
            </div>
          </a>
          <div className="contact-card">
            <AnimatedEmoji code="2728" className="card-emoji" />
            <div className="card-text">
              <h4>Joylashuv</h4>
              <p>O'zbekiston, Andijon</p>
              <span>Masofadan (Remote) turib ishlash imkoniyati 🌍</span>
            </div>
          </div>
        </div>

        <div className="contact-form-wrapper">
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="contact-name">Ismingiz</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ismingiz"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Email manzilingiz</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                maxLength={150}
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="example@gmail.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Xabaringiz</label>
              <textarea
                id="contact-message"
                name="message"
                rows="5"
                required
                maxLength={3000}
                value={formData.message}
                onChange={handleChange}
                placeholder="Loyiha haqida batafsil yozishingiz mumkin..."
              />
            </div>

            {status === "error" && (
              <p className="form-error" role="alert">
                {errorMsg}
              </p>
            )}

            <button type="submit" className="btn btn-primary contact-submit-btn" disabled={sending}>
              {sending ? (
                <>
                  <span className="btn-spinner" aria-hidden="true" /> Yuborilmoqda...
                </>
              ) : (
                <>
                  Xabarni yuborish
                  <AnimatedEmoji code="1f680" className="btn-emoji" size="20" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Contact;
