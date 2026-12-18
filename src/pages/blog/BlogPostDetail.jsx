import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { IoArrowBackOutline } from "react-icons/io5";
import { FaRegClock, FaEye, FaBookOpen } from "react-icons/fa";
import { usePostDetail } from "./usePosts.js";
import { formatDate, readingTime } from "./format";
import SEO from "../../components/SEO";
import ImageZoom from "../../components/ImageZoom";
import { API_URL } from "../../data/site";

import "react-quill-new/dist/quill.bubble.css";
import "./blog.css";

const viewedKey = (id) => `viewed_${id}`;

function BlogPostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [isZoomed, setIsZoomed] = useState(false);
  const [extraView, setExtraView] = useState(0);
  const { post, isLoading, error } = usePostDetail(slug);

  useEffect(() => {
    if (!post?._id) return;

    let alreadyViewed = false;
    try {
      const ts = Number(localStorage.getItem(viewedKey(post._id)));
      alreadyViewed = ts && Date.now() - ts < 86_400_000;
    } catch {
      /* storage yo'q */
    }
    if (alreadyViewed) return;

    fetch(`${API_URL}/api/post/view/${post._id}`, { method: "POST" })
      .then((res) => {
        if (res.ok) setExtraView(1);
      })
      .catch(() => {});

    try {
      localStorage.setItem(viewedKey(post._id), String(Date.now()));
    } catch {
      /* storage yo'q */
    }
  }, [post?._id]);

  if (isLoading) {
    return (
      <div className="state-box" style={{ minHeight: "50vh", justifyContent: "center" }}>
        <div className="spinner" />
        <p>Maqola yuklanmoqda...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="state-box page-enter" style={{ minHeight: "50vh", justifyContent: "center" }}>
        <SEO title="Maqola topilmadi" noindex />
        <h3>Maqola topilmadi</h3>
        <p>Bu maqola o'chirilgan yoki manzil noto'g'ri bo'lishi mumkin.</p>
        <Link to="/blog" className="btn btn-ghost" style={{ marginTop: 12 }}>
          Blog sahifasiga qaytish
        </Link>
      </div>
    );
  }

  const plain = (post.matn || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");
  const cleanDesc = plain.replace(/\s+/g, " ").trim().slice(0, 155) || undefined;
  const hasContent =
    Boolean(plain.trim()) || /<(img|iframe)\b/i.test(post.matn || "");

  return (
    <article className="blog-post page-enter">
      <SEO title={post.sarlavha} description={cleanDesc} image={post.rasm} type="article" />

      <button
        type="button"
        className="icon-btn back-btn"
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/blog"))}
        aria-label="Orqaga qaytish"
      >
        <IoArrowBackOutline />
      </button>

      <header className="blog-post-header">
        <h1>{post.sarlavha}</h1>
        <div className="post-meta">
          <span>
            <FaRegClock aria-hidden="true" /> {formatDate(post.data)}
          </span>
          {hasContent && (
            <span>
              <FaBookOpen aria-hidden="true" /> {readingTime(post.matn)} daqiqa o'qish
            </span>
          )}
          <span>
            <FaEye aria-hidden="true" /> {(post.korildi || 0) + extraView}
          </span>
        </div>
      </header>

      {/* Rasm ixtiyoriy — bo'lmasa blok umuman ko'rsatilmaydi */}
      {post.rasm && (
        <>
          <button
            type="button"
            className="post-img"
            onClick={() => setIsZoomed(true)}
            aria-label="Rasmni kattalashtirish"
          >
            <img src={post.rasm} alt={post.sarlavha} />
          </button>
          <ImageZoom
            src={post.rasm}
            alt={post.sarlavha}
            isOpen={isZoomed}
            onClose={() => setIsZoomed(false)}
          />
        </>
      )}

      {/* Matn ixtiyoriy; serverda sanitize-html orqali tozalangan */}
      {hasContent && (
        <div
          className="post-content ql-editor"
          dangerouslySetInnerHTML={{ __html: post.matn.replace(/&nbsp;/g, " ") }}
        />
      )}
    </article>
  );
}

export default BlogPostDetail;
