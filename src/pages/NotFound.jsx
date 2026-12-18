import { Link } from "react-router-dom";
import SEO from "../components/SEO";

function NotFound() {
  return (
    <div className="state-box page-enter" style={{ minHeight: "55vh", justifyContent: "center" }}>
      <SEO title="Sahifa topilmadi" noindex />
      <img
        src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f50d/512.webp"
        alt=""
        width="64"
        height="64"
      />
      <h1 className="page-title">
        <span className="accent">404</span>
      </h1>
      <p>Siz qidirgan sahifa mavjud emas yoki ko'chirilgan.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}

export default NotFound;
