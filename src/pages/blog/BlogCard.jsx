import { Link } from "react-router-dom";
import { FaRegClock, FaEye } from "react-icons/fa";
import { formatDate } from "./format";

export function BlogCard({ post, actions }) {
  return (
    <article className="blog-card">
      <Link to={`/blog/${post.sluge}`} className="blog-card-link">
        {post.rasm ? (
          <div className="blog-img">
            <img src={post.rasm} alt="" loading="lazy" />
          </div>
        ) : (
          // Rasmsiz maqolalar uchun mavzuga mos zaxira ko'rinish
          <div className="blog-img blog-img-empty" aria-hidden="true">
            <span>{(post.sarlavha || "?").trim().charAt(0).toUpperCase()}</span>
          </div>
        )}
        <div className="blog-card-body">
          <div className="post-meta">
            <span>
              <FaRegClock aria-hidden="true" /> {formatDate(post.data)}
            </span>
            <span>
              <FaEye aria-hidden="true" /> {post.korildi ?? 0}
            </span>
          </div>
          <h2>{post.sarlavha}</h2>
        </div>
      </Link>
      {actions && <div className="blog-card-actions">{actions}</div>}
    </article>
  );
}

export function BlogGridSkeleton({ count = 6 }) {
  return (
    <div className="blog-grid" aria-busy="true" aria-label="Yuklanmoqda">
      {Array.from({ length: count }, (_, n) => (
        <div key={n} className="blog-card skeleton-card">
          <div className="skeleton skeleton-img" />
          <div className="blog-card-body">
            <div className="skeleton" style={{ width: "40%", height: 14 }} />
            <div className="skeleton" style={{ width: "90%", height: 24, marginTop: 12 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
