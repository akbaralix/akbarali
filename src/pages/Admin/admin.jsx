import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import {
  FiLogOut,
  FiFileText,
  FiPlus,
  FiUsers,
  FiEye,
  FiClock,
  FiTrash2,
  FiExternalLink,
  FiCheckCircle,
  FiAlertCircle,
  FiImage,
} from "react-icons/fi";
import { usePosts } from "../blog/usePosts";
import { formatDate } from "../blog/format";

// Soat:daqiqa (masalan, 14:05)
const formatTime = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
import SEO from "../../components/SEO";
import { useModal } from "../../hooks/useModal";
import { API_URL as api } from "../../data/site";
import AdminVisitors from "./AdminVisitors";
import { formatNumber, isToday, timeAgo } from "./adminUtils";

import "./admin.css";
import "react-quill-new/dist/quill.snow.css";

const EMPTY_POST = { sarlavha: "", rasm: "", matn: "" };

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "clean"],
  ],
};

const storage = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k) || "";
    } catch {
      return "";
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
  remove: (k) => {
    try {
      sessionStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  },
};

/* ── Kichik UI bo'laklari ─────────────────────────────── */

function Toast({ toast }) {
  if (!toast) return null;
  const Icon = toast.type === "error" ? FiAlertCircle : FiCheckCircle;
  return createPortal(
    <div className={`admin-toast admin-toast-${toast.type}`} role="status" key={toast.id}>
      <Icon aria-hidden="true" /> {toast.message}
    </div>,
    document.body,
  );
}

function ConfirmDialog({ title, text, confirmLabel, onConfirm, onCancel, busy }) {
  useModal(true, onCancel);
  return createPortal(
    <div className="admin-dialog-backdrop" onClick={onCancel}>
      <div
        className="admin-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="admin-dialog-icon">
          <FiTrash2 />
        </div>
        <h3 id="confirm-title">{title}</h3>
        <p>{text}</p>
        <div className="admin-dialog-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Bekor qilish
          </button>
          <button type="button" className="btn admin-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "O'chirilmoqda..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="admin-stat">
      <span className="admin-stat-icon">
        <Icon />
      </span>
      <div>
        <p className="admin-stat-label">{label}</p>
        <p className="admin-stat-value">{value}</p>
        {hint && <p className="admin-stat-hint">{hint}</p>}
      </div>
    </div>
  );
}

/* ── Asosiy komponent ─────────────────────────────────── */

function Admin() {
  const [token, setToken] = useState(() => storage.get("admin_token"));
  const [isAuthorized, setIsAuthorized] = useState(false);
  // Saqlangan token bo'lsagina tekshiruv kerak
  const [verifying, setVerifying] = useState(() => Boolean(storage.get("admin_token")));

  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState("posts"); // posts | new | visitors
  const [newPost, setNewPost] = useState(EMPTY_POST);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [visitors, setVisitors] = useState([]);
  const [visitorsLoading, setVisitorsLoading] = useState(false);
  const [visitorsError, setVisitorsError] = useState("");

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const { posts, isLoading, error: postsError, refetch } = usePosts();

  const showToast = useCallback((message, type = "success") => {
    clearTimeout(toastTimer.current);
    setToast({ message, type, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const logout = useCallback((message) => {
    storage.remove("admin_token");
    setToken("");
    setIsAuthorized(false);
    setVisitors([]);
    if (message) setLoginError(message);
  }, []);

  const authFetch = useCallback(
    async (path, options = {}) => {
      const response = await fetch(`${api}${path}`, {
        ...options,
        headers: {
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        logout("Seans muddati tugadi. Qaytadan kiring.");
        throw new Error("unauthorized");
      }
      if (!response.ok) throw new Error(data.message || "Xatolik yuz berdi");
      return data;
    },
    [token, logout],
  );

  // Sahifa ochilganda saqlangan tokenni tekshirish
  useEffect(() => {
    if (!token) return;
    fetch(`${api}/api/admin/verify`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (res.ok) setIsAuthorized(true);
        else logout();
      })
      .catch(() => setLoginError("Server bilan bog'lanib bo'lmadi."))
      .finally(() => setVerifying(false));
    // faqat birinchi ochilishda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadVisitors = useCallback(async () => {
    setVisitorsLoading(true);
    setVisitorsError("");
    try {
      const data = await authFetch("/api/visitor");
      setVisitors(data.data || []);
    } catch (err) {
      if (err.message !== "unauthorized") setVisitorsError(err.message);
    } finally {
      setVisitorsLoading(false);
    }
  }, [authFetch]);

  // Kirgandan keyin statistikalar uchun visitorlarni bir marta yuklaymiz
  useEffect(() => {
    if (!isAuthorized) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadVisitors();
  }, [isAuthorized, loadVisitors]);

  const stats = useMemo(() => {
    const list = posts || [];
    return {
      posts: list.length,
      views: list.reduce((s, p) => s + (p.korildi || 0), 0),
      visitors: visitors.length,
      today: visitors.filter((v) => isToday(v.lastSeen)).length,
    };
  }, [posts, visitors]);

  /* ── Handlerlar ─────────────────────────────────────── */

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const response = await fetch(`${api}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.token) {
        storage.set("admin_token", data.token);
        setToken(data.token);
        setIsAuthorized(true);
        setPassword("");
      } else {
        setLoginError(data.message || "Xato parol!");
      }
    } catch {
      setLoginError("Server bilan bog'lanib bo'lmadi.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!newPost.sarlavha.trim()) {
      setFormError("Sarlavha kiritilishi shart.");
      return;
    }
    setSaving(true);
    try {
      await authFetch("/api/post", {
        method: "POST",
        body: JSON.stringify({
          sarlavha: newPost.sarlavha.trim(),
          rasm: newPost.rasm.trim(),
          matn: newPost.matn,
        }),
      });
      setNewPost(EMPTY_POST);
      await refetch();
      showToast("Maqola muvaffaqiyatli chop etildi");
      setTab("posts");
    } catch (err) {
      if (err.message !== "unauthorized") setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await authFetch(`/api/post/${toDelete._id}`, { method: "DELETE" });
      await refetch();
      showToast("Maqola o'chirildi");
    } catch (err) {
      if (err.message !== "unauthorized") showToast(err.message, "error");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  /* ── Holatlar ───────────────────────────────────────── */

  if (verifying) {
    return (
      <div className="state-box" style={{ minHeight: "50vh", justifyContent: "center" }}>
        <SEO title="Admin" noindex />
        <div className="spinner" />
        <p>Avtorizatsiya tekshirilmoqda...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="admin-page admin-login-wrapper page-enter">
        <SEO title="Admin" noindex />
        <div className="ad-sticker">
          <img src="https://cdn2.cdnstep.com/c3GC7J6TTfnVDjyJufA4/26.thumb128.webp" alt="" />
        </div>
        <form onSubmit={handleLogin} className="admin-login">
          <h1>Admin panel</h1>
          <p className="admin-login-sub">Davom etish uchun parolni kiriting</p>
          <input
            type="password"
            autoComplete="current-password"
            aria-label="Parol"
            placeholder="Parol"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loginLoading}
            autoFocus
          />
          {loginError && <p className="admin-error">{loginError}</p>}
          <button type="submit" className="btn btn-primary" disabled={loginLoading}>
            {loginLoading ? "Tekshirilmoqda..." : "Kirish"}
          </button>
        </form>
      </div>
    );
  }

  const TABS = [
    { id: "posts", label: "Maqolalar", icon: FiFileText, count: stats.posts },
    { id: "new", label: "Yangi maqola", icon: FiPlus },
    { id: "visitors", label: "Visitorlar", icon: FiUsers, count: stats.visitors },
  ];

  return (
    <div className="admin-page page-enter">
      <SEO title="Admin" noindex />

      {/* Sarlavha */}
      <header className="admin-header">
        <div>
          <h1>Admin panel</h1>
          <p>Maqolalarni boshqarish va sayt statistikasini kuzatish</p>
        </div>
        <button type="button" className="btn admin-logout" onClick={() => logout()}>
          <FiLogOut /> Chiqish
        </button>
      </header>

      {/* Umumiy statistika */}
      <section className="admin-stats" aria-label="Umumiy statistika">
        <StatCard icon={FiFileText} label="Maqolalar" value={formatNumber(stats.posts)} />
        <StatCard icon={FiEye} label="Jami ko'rishlar" value={formatNumber(stats.views)} />
        <StatCard
          icon={FiUsers}
          label="Visitorlar"
          value={visitorsLoading && !visitors.length ? "…" : formatNumber(stats.visitors)}
          hint={visitors.length ? `Bugun: ${formatNumber(stats.today)}` : null}
        />
      </section>

      {/* Bo'limlar */}
      <nav className="admin-tabs" role="tablist" aria-label="Bo'limlar">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={tab === t.id ? "active" : ""}
            onClick={() => setTab(t.id)}
          >
            <t.icon aria-hidden="true" />
            <span>{t.label}</span>
            {typeof t.count === "number" && <em>{t.count}</em>}
          </button>
        ))}
      </nav>

      <section className="admin-panel" role="tabpanel">
        {/* ── Maqolalar ro'yxati ── */}
        {tab === "posts" && (
          <>
            <div className="admin-panel-head">
              <h2>Barcha maqolalar</h2>
              <button type="button" className="btn btn-primary" onClick={() => setTab("new")}>
                <FiPlus /> Yangi maqola
              </button>
            </div>

            {isLoading ? (
              <div className="state-box">
                <div className="spinner" />
              </div>
            ) : postsError ? (
              <div className="state-box">
                <h3>Maqolalarni yuklab bo'lmadi</h3>
                <button type="button" className="btn btn-ghost" onClick={() => refetch()}>
                  Qayta urinish
                </button>
              </div>
            ) : !posts?.length ? (
              <div className="state-box">
                <h3>Hali maqola yo'q</h3>
                <p>Birinchi maqolangizni yozing.</p>
              </div>
            ) : (
              <ul className="admin-post-list">
                {posts.map((post) => (
                  <li key={post._id} className="admin-post-row">
                    <div className="admin-post-thumb">
                      {post.rasm ? (
                        <img src={post.rasm} alt="" loading="lazy" />
                      ) : (
                        <FiImage aria-hidden="true" />
                      )}
                    </div>
                    <div className="admin-post-info">
                      <h3>{post.sarlavha}</h3>
                      <p>
                        <span title={timeAgo(post.data)}>
                          <FiClock aria-hidden="true" /> {formatDate(post.data)}
                          {" · "}
                          <b className="admin-post-time">{formatTime(post.data)}</b>
                        </span>
                        <span>
                          <FiEye aria-hidden="true" /> {formatNumber(post.korildi)}
                        </span>
                        <code>/blog/{post.sluge}</code>
                      </p>
                    </div>
                    <div className="admin-post-actions">
                      <Link
                        to={`/blog/${post.sluge}`}
                        target="_blank"
                        className="icon-btn"
                        aria-label="Saytda ochish"
                        title="Saytda ochish"
                      >
                        <FiExternalLink />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn admin-delete"
                        onClick={() => setToDelete(post)}
                        aria-label="O'chirish"
                        title="O'chirish"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {/* ── Yangi maqola ── */}
        {tab === "new" && (
          <form onSubmit={handleCreate} className="admin-form">
            <div className="admin-panel-head">
              <h2>Yangi maqola</h2>
            </div>

            <div className="form-group">
              <label htmlFor="post-title">
                Sarlavha <span className="required-mark">*</span>
              </label>
              <input
                id="post-title"
                type="text"
                maxLength={200}
                required
                placeholder="Maqola sarlavhasi"
                value={newPost.sarlavha}
                onChange={(e) => setNewPost((p) => ({ ...p, sarlavha: e.target.value }))}
              />
              <small className="field-hint">{newPost.sarlavha.length}/200</small>
            </div>

            <div className="form-group">
              <label htmlFor="post-image">
                Rasm manzili <span className="optional-hint">(ixtiyoriy)</span>
              </label>
              <input
                id="post-image"
                type="url"
                pattern="https://.*"
                title="Manzil https:// bilan boshlanishi kerak"
                placeholder="https://example.com/image.jpg"
                value={newPost.rasm}
                onChange={(e) => setNewPost((p) => ({ ...p, rasm: e.target.value }))}
              />
              {newPost.rasm.startsWith("https://") && (
                <img className="admin-image-preview" src={newPost.rasm} alt="Rasm ko'rinishi" />
              )}
            </div>

            <div className="form-group">
              <label>
                Matn <span className="optional-hint">(ixtiyoriy)</span>
              </label>
              <ReactQuill
                theme="snow"
                modules={QUILL_MODULES}
                value={newPost.matn}
                onChange={(content) => setNewPost((p) => ({ ...p, matn: content }))}
                placeholder="Maqola matnini yozing..."
              />
            </div>

            {formError && <p className="admin-error">{formError}</p>}

            <div className="admin-form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setNewPost(EMPTY_POST);
                  setFormError("");
                }}
                disabled={saving}
              >
                Tozalash
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saqlanmoqda..." : "Chop etish"}
              </button>
            </div>
          </form>
        )}

        {/* ── Visitorlar ── */}
        {tab === "visitors" && (
          <>
            <div className="admin-panel-head">
              <h2>Visitor ma'lumotlari</h2>
            </div>
            <AdminVisitors
              visitors={visitors}
              loading={visitorsLoading}
              error={visitorsError}
              onRefresh={loadVisitors}
            />
          </>
        )}
      </section>

      {toDelete && (
        <ConfirmDialog
          title="Maqolani o'chirasizmi?"
          text={`"${toDelete.sarlavha}" butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.`}
          confirmLabel="O'chirish"
          busy={deleting}
          onConfirm={handleDelete}
          onCancel={() => !deleting && setToDelete(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
}

export default Admin;
