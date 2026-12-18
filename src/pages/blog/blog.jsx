import { usePosts } from "./usePosts";
import SEO from "../../components/SEO";
import { BlogCard, BlogGridSkeleton } from "./BlogCard";
import "./blog.css";

function Blog() {
  const { posts, isLoading, error, refetch } = usePosts();

  let content;
  if (isLoading) {
    content = <BlogGridSkeleton />;
  } else if (error) {
    content = (
      <div className="state-box">
        <h3>Maqolalarni yuklab bo'lmadi</h3>
        <p>Server bilan bog'lanishda muammo yuz berdi.</p>
        <button type="button" className="btn btn-ghost" onClick={() => refetch()}>
          Qayta urinish
        </button>
      </div>
    );
  } else if (!posts?.length) {
    content = (
      <div className="state-box">
        <img
          src="https://fonts.gstatic.com/s/e/notoemoji/latest/270d_fe0f/512.webp"
          alt=""
          width="64"
          height="64"
        />
        <h3>Hozircha maqolalar yo'q</h3>
        <p>Tez orada birinchi maqolalar shu yerda paydo bo'ladi.</p>
      </div>
    );
  } else {
    content = (
      <div className="blog-grid">
        {posts.map((post) => (
          <BlogCard key={post._id} post={post} />
        ))}
      </div>
    );
  }

  return (
    <div className="blog-container page-enter">
      <SEO
        title="Blog"
        description="Tursunboyev Akbarali - Dasturlash, sun'iy intellekt va veb-texnologiyalar haqidagi shaxsiy fikrlar va maqolalar blogi."
        keywords="Tursunboyev Akbarali blogi, dasturlash maqolalari, python maqola, javascript uzbek, IT blog uzbek"
      />
      <header className="page-header">
        <span className="page-eyebrow">Blog</span>
        <h1 className="page-title">
          Fikrlar va <span className="accent">maqolalar</span>
        </h1>
        <p className="page-subtitle">
          Bu yerda o'zim, dasturlash va o'rganayotgan narsalarim haqida yozaman.
        </p>
      </header>
      {content}
    </div>
  );
}

export default Blog;
