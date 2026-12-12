import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  BriefcaseBusiness,
  MessageSquareQuote,
  Newspaper,
  Users,
  RefreshCw,
  Menu,
  X,
  AlertCircle,
  CheckCircle2,
  LogOut,
  ExternalLink,
} from "lucide-react";

import {
  getProjects,
  getServices,
  getTestimonials,
  getBlogs,
  getEnquiries,
} from "../services/api";

import "./Admin.css";

const sections = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "services", label: "Services", icon: BriefcaseBusiness },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "blogs", label: "Blogs", icon: Newspaper },
  { id: "enquiries", label: "Enquiries", icon: Users },
];

const emptyData = {
  projects: [],
  services: [],
  testimonials: [],
  blogs: [],
  enquiries: [],
};

// Convert different Google Sheets row formats into objects.
const normalizeRows = (rows, type) => {
  if (!Array.isArray(rows)) return [];

  return rows.map((row, index) => {
    // If Apps Script returns an array instead of an object.
    if (Array.isArray(row)) {
      const fields = {
        projects: ["id", "title", "category", "location", "description", "image"],
        services: ["id", "name", "description", "image"],
        testimonials: ["id", "name", "place", "quote"],
        blogs: ["id", "title", "category", "date", "excerpt"],
        enquiries: ["id", "name", "email", "phone", "service", "message", "status", "createdAt"],
      };

      return Object.fromEntries(
        fields[type].map((key, i) => [key, row[i] ?? ""])
      );
    }

    return row && typeof row === "object"
      ? { ...row, id: row.id ?? index + 1 }
      : { id: index + 1, value: row };
  });
};

const columnsByType = {
  projects: [
    "title", "category", "location", "description", "image", "featured",
  ],
  services: [
    "name", "title", "description", "details", "image",
  ],
  testimonials: [
    "name", "place", "location", "quote", "review", "message", "published",
  ],
  blogs: [
    "title", "category", "date", "createdAt", "excerpt", "description", "published",
  ],
  enquiries: [
    "name", "email", "phone", "service", "message", "status", "date", "createdAt",
  ],
};

const formatHeading = (value) =>
  String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getCellValue = (item, key) => {
  const actualKey = Object.keys(item).find(
    (itemKey) => itemKey.toLowerCase() === key.toLowerCase()
  );

  const value = actualKey ? item[actualKey] : "";

  if (value === null || value === undefined || value === "") return "-";

  if (typeof value === "object") return JSON.stringify(value);

  if (typeof value === "boolean") return value ? "Yes" : "No";

  return String(value);
};

const getColumns = (items, type) => {
  if (!items.length) return [];

  const availableKeys = [
    ...new Set(items.flatMap((item) => Object.keys(item))),
  ].filter((key) => key.toLowerCase() !== "id");

  const preferred = columnsByType[type] || [];

  const matchedPreferred = preferred.filter((key) =>
    availableKeys.some((available) => available.toLowerCase() === key.toLowerCase())
  );

  const remaining = availableKeys.filter(
    (key) =>
      !matchedPreferred.some(
        (preferredKey) => preferredKey.toLowerCase() === key.toLowerCase()
      )
  );

  return [...matchedPreferred, ...remaining];
};

function Admin() {
  const nav = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sectionErrors, setSectionErrors] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    setSectionErrors({});

    const requests = {
      projects: getProjects,
      services: getServices,
      testimonials: getTestimonials,
      blogs: getBlogs,
      enquiries: getEnquiries,
    };

    const entries = Object.entries(requests);

    const results = await Promise.allSettled(
      entries.map(([, request]) => request())
    );

    const updatedData = { ...emptyData };
    const failedSections = {};

    results.forEach((result, index) => {
      const sectionName = entries[index][0];

      if (result.status === "fulfilled") {
        updatedData[sectionName] = normalizeRows(
          result.value,
          sectionName
        );
      } else {
        failedSections[sectionName] =
          result.reason?.message || "Unable to load this section.";
      }
    });

    setData(updatedData);
    setSectionErrors(failedSections);
    setLastUpdated(new Date().toLocaleString("en-IN"));
    setLoading(false);

    if (Object.keys(failedSections).length === entries.length) {
      setError("Google Sheets data could not be loaded. Please check your API.");
    }
  }, []);

  const logout = () => {
    sessionStorage.removeItem("galaxy_admin");
    nav("/admin/login");
  };

  useEffect(() => {
    if (sessionStorage.getItem("galaxy_admin") !== "yes") {
      nav("/admin/login");
      return;
    }
    fetchData();
  }, [fetchData, nav]);

  const currentSection = sections.find(
    (item) => item.id === activeTab
  );

  const stats = [
    { label: "Projects",   value: data.projects.length,     icon: FolderKanban,       tab: "projects",     color: "#4a7bcb", bg: "#ebf0fb" },
    { label: "Services",   value: data.services.length,     icon: BriefcaseBusiness,  tab: "services",     color: "#7b5ec2", bg: "#ede9fb" },
    { label: "Testimonials", value: data.testimonials.length, icon: MessageSquareQuote, tab: "testimonials", color: "#2eaa72", bg: "#e6f9f0" },
    { label: "Blog Posts", value: data.blogs.length,        icon: Newspaper,          tab: "blogs",        color: "#c68a1a", bg: "#fef3e6" },
    { label: "Enquiries",  value: data.enquiries.length,    icon: Users,              tab: "enquiries",    color: "#cc4949", bg: "#fdeaea" },
  ];

  const renderTable = (items, type) => {
    if (!items.length) {
      return (
        <div className="admin-empty">
          <FolderKanban size={35} />
          <h3>No records found</h3>
          <p>There is currently no data available in this Google Sheet.</p>
        </div>
      );
    }

    const columns = getColumns(items, type);

    return (
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="admin-number-column">#</th>
              {columns.map((key) => (
                <th key={key}>{formatHeading(key)}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <tr key={item.id ?? index}>
                <td>{index + 1}</td>

                {columns.map((key) => (
                  <td key={key}>
                    <div className="admin-cell-content">
                      {getCellValue(item, key)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-logo">
          <div className="admin-logo-mark">G</div>

          <div className="admin-logo-text">
            <h2>Galaxy Interiors</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <p className="admin-menu-title">MAIN MENU</p>

        <nav className="admin-navigation">
          {sections.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-link ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.id !== "dashboard" && (
                  <span className="admin-nav-count">
                    {data[item.id].length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-view-site" target="_blank" rel="noreferrer">
            <ExternalLink size={14} />
            View Website
          </Link>
          <button className="admin-logout-btn" onClick={logout}>
            <LogOut size={14} />
            Sign Out
          </button>
          <div className="admin-status-row">
            <span className="admin-status-dot" />
            Connected to Google Sheets
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2>{currentSection?.label || "Dashboard"}</h2>
              <p>Galaxy Interiors / {currentSection?.label || "Dashboard"}</p>
            </div>
          </div>

          <div className="admin-header-right">
            {lastUpdated && (
              <span className="admin-last-updated">
                Updated: {lastUpdated}
              </span>
            )}

            <button
              className="admin-refresh"
              onClick={fetchData}
              disabled={loading}
            >
              <RefreshCw
                size={17}
                className={loading ? "admin-spin" : ""}
              />
              <span>{loading ? "Loading..." : "Refresh Data"}</span>
            </button>
          </div>
        </header>

        <section className="admin-content">
          {loading ? (
            <div className="admin-loading">
              <RefreshCw size={25} className="admin-spin" />
              <h3>Loading Google Sheets Data</h3>
              <p>Please wait while your records are being fetched.</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="admin-error">
                  <AlertCircle size={20} />
                  <span>{error}</span>
                  <button onClick={fetchData}>Try Again</button>
                </div>
              )}

              {activeTab === "dashboard" && (
                <>
                  {/* Hero banner */}
                  <div className="admin-hero">
                    <div className="admin-hero-left">
                      <span className="admin-eyebrow">GALAXY INTERIORS · ADMIN</span>
                      <h2>Welcome back!</h2>
                      <p>
                        {new Date().toLocaleDateString("en-IN", {
                          weekday: "long", day: "numeric", month: "long", year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="admin-hero-right">
                      <div className="admin-hero-kpi">
                        <strong>{data.enquiries.length}</strong>
                        <span>Enquiries</span>
                      </div>
                      <div className="admin-hero-kpi">
                        <strong>{data.projects.length}</strong>
                        <span>Projects</span>
                      </div>
                      <div className="admin-hero-kpi">
                        <strong>{data.blogs.length}</strong>
                        <span>Blogs</span>
                      </div>
                    </div>
                  </div>

                  {/* Stat cards */}
                  <div className="admin-stats">
                    {stats.map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <button
                          className="admin-stat-card"
                          key={stat.label}
                          onClick={() => setActiveTab(stat.tab)}
                          style={{ "--accent": stat.color, "--accent-bg": stat.bg }}
                        >
                          <div className="admin-stat-icon">
                            <Icon size={21} />
                          </div>
                          <h2>{stat.value}</h2>
                          <p>{stat.label}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Recent enquiries */}
                  <div className="admin-data-card">
                    <div className="admin-data-heading">
                      <div>
                        <h2>Recent Enquiries</h2>
                        <p>{data.enquiries.length} total received from contact form</p>
                      </div>
                      <button className="admin-btn-link" onClick={() => setActiveTab("enquiries")}>
                        View all →
                      </button>
                    </div>
                    {data.enquiries.length === 0 ? (
                      <div className="admin-empty" style={{ minHeight: 110 }}>
                        <p>No enquiries yet — they'll appear once someone submits the contact form.</p>
                      </div>
                    ) : (
                      <div className="admin-mini-list">
                        {data.enquiries.slice(0, 5).map((enq, i) => {
                          const name    = enq.name    || enq.Name    || "Unknown";
                          const email   = enq.email   || enq.Email   || "";
                          const service = enq.service || enq.Service || "—";
                          const status  = enq.status  || enq.Status  || "New";
                          return (
                            <div className="admin-mini-row" key={i}>
                              <div className="admin-mini-avatar">{name[0].toUpperCase()}</div>
                              <div className="admin-mini-info">
                                <strong>{name}</strong>
                                <span>{email}</span>
                              </div>
                              <span className="admin-mini-service">{service}</span>
                              <span className="admin-mini-badge">{status}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* API status strip */}
                  <div className="admin-status-strip">
                    <span className={Object.keys(sectionErrors).length === 0 ? "admin-connected" : "admin-failed"}>
                      {Object.keys(sectionErrors).length === 0
                        ? <><CheckCircle2 size={13} /> All APIs Connected</>
                        : <><AlertCircle size={13} /> Some APIs Failed</>}
                    </span>
                    <div className="admin-status-pills">
                      {sections.filter((s) => s.id !== "dashboard").map((s) => (
                        <span key={s.id} className={`admin-status-pill ${sectionErrors[s.id] ? "fail" : "ok"}`}>
                          {s.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab !== "dashboard" && (
                <div className="admin-data-card">
                  <div className="admin-data-heading">
                    <div>
                      <h2>{currentSection?.label}</h2>
                      <p>{data[activeTab]?.length || 0} records from Google Sheets</p>
                    </div>
                    <span className="admin-record-badge">{data[activeTab]?.length || 0}</span>
                  </div>

                  {sectionErrors[activeTab] ? (
                    <div className="admin-section-error">
                      <AlertCircle size={20} />
                      <div>
                        <strong>Unable to load {currentSection?.label}</strong>
                        <p>{sectionErrors[activeTab]}</p>
                        <button onClick={fetchData}>Try Again</button>
                      </div>
                    </div>
                  ) : (
                    renderTable(data[activeTab] || [], activeTab)
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Admin;