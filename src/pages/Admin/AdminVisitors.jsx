import { useMemo, useState } from "react";
import {
  FiMonitor,
  FiSmartphone,
  FiTablet,
  FiSearch,
  FiRefreshCw,
  FiMapPin,
  FiGlobe,
  FiClock,
} from "react-icons/fi";
import {
  formatDuration,
  formatDateTime,
  formatNumber,
  isToday,
  timeAgo,
} from "./adminUtils";

const PAGE_SIZE = 30;

const DEVICE_FILTERS = [
  { id: "all", label: "Hammasi" },
  { id: "Desktop", label: "Kompyuter" },
  { id: "Mobile", label: "Telefon" },
  { id: "Tablet", label: "Planshet" },
];

const SORTS = [
  { id: "recent", label: "So'nggi faollik" },
  { id: "visits", label: "Ko'p tashrif" },
  { id: "time", label: "Ko'p vaqt" },
];

const DEVICE_META = {
  Mobile: { icon: FiSmartphone, label: "Telefon" },
  Tablet: { icon: FiTablet, label: "Planshet" },
  Desktop: { icon: FiMonitor, label: "Kompyuter" },
};

function DeviceBadge({ type }) {
  const meta = DEVICE_META[type] || DEVICE_META.Desktop;
  const Icon = meta.icon;
  return (
    <span className={`vs-device vs-device-${(type || "desktop").toLowerCase()}`}>
      <Icon aria-hidden="true" /> {meta.label}
    </span>
  );
}

// "Xiaomi Redmi Note 9" yoki "Samsung SM-A525F" yoki "iPhone"
function deviceLabel(v) {
  const name = v.deviceName || v.deviceModel;
  if (!name) return "";
  if (!v.deviceBrand || name.toLowerCase().startsWith(v.deviceBrand.toLowerCase()) || v.deviceBrand === "Apple")
    return name;
  return `${v.deviceBrand} ${name}`;
}

function osLabel(v) {
  const os = v.os && v.os !== "Unknown" ? v.os : "";
  return [os && v.osVersion ? `${os} ${v.osVersion}` : os, v.browser !== "Unknown" ? v.browser : ""]
    .filter(Boolean)
    .join(" · ");
}

function location(v) {
  return [v.city, v.region].filter(Boolean).join(", ");
}

function VisitorStats({ visitors }) {
  const stats = useMemo(() => {
    const total = visitors.length;
    const today = visitors.filter((v) => isToday(v.lastSeen)).length;
    const mobile = visitors.filter((v) => v.deviceType === "Mobile").length;
    const totalTime = visitors.reduce((s, v) => s + (v.totalDurationMs || 0), 0);
    return {
      total,
      today,
      mobilePct: total ? Math.round((mobile / total) * 100) : 0,
      avgTime: total ? totalTime / total : 0,
    };
  }, [visitors]);

  return (
    <div className="vs-stats">
      <div className="vs-stat">
        <span>Jami visitorlar</span>
        <strong>{formatNumber(stats.total)}</strong>
      </div>
      <div className="vs-stat">
        <span>Bugun faol</span>
        <strong>{formatNumber(stats.today)}</strong>
      </div>
      <div className="vs-stat">
        <span>Telefondan</span>
        <strong>{stats.mobilePct}%</strong>
      </div>
      <div className="vs-stat">
        <span>O'rtacha vaqt</span>
        <strong>{formatDuration(stats.avgTime)}</strong>
      </div>
    </div>
  );
}

function AdminVisitors({ visitors, loading, error, onRefresh }) {
  const [query, setQuery] = useState("");
  const [device, setDevice] = useState("all");
  const [sort, setSort] = useState("recent");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = visitors.filter((v) => {
      if (device !== "all" && (v.deviceType || "Desktop") !== device) return false;
      if (!q) return true;
      return [
        v.ip,
        v.country,
        v.region,
        v.city,
        v.browser,
        v.os,
        v.lastPath,
        v.language,
        v.deviceModel,
        v.deviceBrand,
        v.deviceName,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q));
    });

    const sorters = {
      recent: (a, b) => new Date(b.lastSeen) - new Date(a.lastSeen),
      visits: (a, b) => (b.visitCount || 0) - (a.visitCount || 0),
      time: (a, b) => (b.totalDurationMs || 0) - (a.totalDurationMs || 0),
    };
    return [...list].sort(sorters[sort]);
  }, [visitors, query, device, sort]);

  const shown = filtered.slice(0, limit);

  if (loading && !visitors.length) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Visitorlar yuklanmoqda...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box">
        <h3>Ma'lumotlarni yuklab bo'lmadi</h3>
        <p>{error}</p>
        <button type="button" className="btn btn-ghost" onClick={onRefresh}>
          <FiRefreshCw /> Qayta urinish
        </button>
      </div>
    );
  }

  return (
    <div className="vs">
      <VisitorStats visitors={visitors} />

      <div className="vs-toolbar">
        <label className="vs-search">
          <FiSearch aria-hidden="true" />
          <input
            type="search"
            placeholder="IP, shahar, telefon modeli yoki sahifa bo'yicha qidirish"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
          />
        </label>

        <div className="admin-segment" role="group" aria-label="Qurilma turi">
          {DEVICE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={device === f.id ? "active" : ""}
              aria-pressed={device === f.id}
              onClick={() => {
                setDevice(f.id);
                setLimit(PAGE_SIZE);
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <select
          className="vs-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          aria-label="Saralash"
        >
          {SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="icon-btn vs-refresh"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Yangilash"
          title="Yangilash"
        >
          <FiRefreshCw className={loading ? "spin" : ""} />
        </button>
      </div>

      <p className="vs-count">
        {filtered.length === visitors.length
          ? `${formatNumber(visitors.length)} ta visitor`
          : `${formatNumber(filtered.length)} ta natija (${formatNumber(visitors.length)} tadan)`}
      </p>

      {filtered.length === 0 ? (
        <div className="state-box">
          <h3>Hech narsa topilmadi</h3>
          <p>Qidiruv yoki filtrni o'zgartirib ko'ring.</p>
        </div>
      ) : (
        <>
          {/* Kompyuter: jadval */}
          <div className="vs-table-wrap" data-lenis-prevent>
            <table className="vs-table">
              <thead>
                <tr>
                  <th>Visitor</th>
                  <th>Qurilma</th>
                  <th>Tashrif</th>
                  <th>Umumiy vaqt</th>
                  <th>So'nggi faollik</th>
                  <th>Oxirgi sahifa</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((v) => (
                  <tr key={v._id}>
                    <td>
                      <div className="vs-who">
                        {v.country && <span className="vs-flag">{v.country}</span>}
                        <div>
                          <code className="vs-ip">{v.ip}</code>
                          <small>{location(v) || v.timezone || "Joylashuv noma'lum"}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="vs-device-cell">
                        <DeviceBadge type={v.deviceType} />
                        {deviceLabel(v) && (
                          <strong className="vs-model" title={v.deviceModel}>
                            {deviceLabel(v)}
                          </strong>
                        )}
                      </div>
                      <small className="vs-sub">
                        {osLabel(v) || "—"}
                        {v.deviceName && v.deviceModel ? ` · ${v.deviceModel}` : ""}
                      </small>
                    </td>
                    <td>
                      <span className="vs-pill">{formatNumber(v.visitCount)}</span>
                    </td>
                    <td>{formatDuration(v.totalDurationMs)}</td>
                    <td>
                      <span title={formatDateTime(v.lastSeen)}>{timeAgo(v.lastSeen)}</span>
                      <small className="vs-sub">Birinchi: {formatDateTime(v.firstSeen)}</small>
                    </td>
                    <td>
                      <span className="vs-path">{v.lastPath || "/"}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Telefon: kartalar */}
          <ul className="vs-cards">
            {shown.map((v) => (
              <li key={v._id} className="vs-card">
                <div className="vs-card-top">
                  <div className="vs-who">
                    {v.country && <span className="vs-flag">{v.country}</span>}
                    <code className="vs-ip">{v.ip}</code>
                  </div>
                  <DeviceBadge type={v.deviceType} />
                </div>
                {deviceLabel(v) && (
                  <p className="vs-card-model">
                    <FiSmartphone aria-hidden="true" /> {deviceLabel(v)}
                    {v.deviceName && v.deviceModel && <small> ({v.deviceModel})</small>}
                  </p>
                )}
                <dl className="vs-card-grid">
                  <div>
                    <dt>
                      <FiMapPin /> Joylashuv
                    </dt>
                    <dd>{location(v) || "—"}</dd>
                  </div>
                  <div>
                    <dt>
                      <FiGlobe /> Tizim
                    </dt>
                    <dd>{osLabel(v) || "—"}</dd>
                  </div>
                  <div>
                    <dt>Tashrif</dt>
                    <dd>{formatNumber(v.visitCount)} marta</dd>
                  </div>
                  <div>
                    <dt>
                      <FiClock /> Vaqt
                    </dt>
                    <dd>{formatDuration(v.totalDurationMs)}</dd>
                  </div>
                </dl>
                <div className="vs-card-foot">
                  <span>{timeAgo(v.lastSeen)}</span>
                  <span className="vs-path">{v.lastPath || "/"}</span>
                </div>
              </li>
            ))}
          </ul>

          {limit < filtered.length && (
            <button
              type="button"
              className="btn btn-ghost vs-more"
              onClick={() => setLimit((l) => l + PAGE_SIZE)}
            >
              Yana ko'rsatish ({formatNumber(filtered.length - limit)} ta qoldi)
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default AdminVisitors;
