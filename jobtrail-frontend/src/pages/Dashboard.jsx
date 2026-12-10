import { useState, useEffect, useRef } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Plus, Search } from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import ApplicationCard from "../components/ApplicationCard";
import ApplicationModal from "../components/ApplicationModal";
import GrainOverlay from "../components/landing/GrainOverlay";
import RollingText from "../components/landing/RollingText";
import { useDeviceMotionPrefs } from "../hooks/useDeviceMotionPrefs";
import api from "../api/axios";

const FILTER_TABS = [
  "All",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Wishlist",
  "Rejected",
];

function StatIcon({ type }) {
  if (type === "total") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-5 h-5 text-cloud-muted"
        aria-hidden="true"
      >
        <rect
          x="3"
          y="5.5"
          width="14"
          height="11"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  if (type === "interview") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-5 h-5 text-cloud-muted"
        aria-hidden="true"
      >
        <circle
          cx="10"
          cy="10"
          r="7"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M10 6.5V10L12.5 11.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (type === "offer") {
    return (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="w-5 h-5 text-cloud-muted"
        aria-hidden="true"
      >
        <path
          d="M4.5 10.5L8 14L15.5 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className="w-5 h-5 text-cloud-muted"
      aria-hidden="true"
    >
      <path
        d="M3 14.5L7.5 10L10.5 12.5L17 5.5M17 5.5H12.5M17 5.5V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ModernDashboard({
  applications: propApps,
  onAdd,
  onEdit,
  onDelete,
}) {
  const { prefersReducedMotion } = useDeviceMotionPrefs();
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [internalApps, setInternalApps] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (propApps) return;

    api
      .get("/applications")
      .then((res) => {
        if (Array.isArray(res.data)) {
          setInternalApps(res.data);
        }
      })
      .catch((err) => {
        console.error("Could not fetch applications:", err);
      });
  }, [propApps]);

  const apps = propApps || internalApps;

  const handleAdd = () => {
    if (onAdd) {
      onAdd();
      return;
    }
    setEditingApp(null);
    setIsModalOpen(true);
  };

  const handleEdit = (app) => {
    if (onEdit) {
      onEdit(app);
      return;
    }
    setEditingApp(app);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (onDelete) {
      onDelete(id);
      return;
    }

    try {
      await api.delete(`/applications/${id}`);
      setInternalApps((prev) => prev.filter((app) => app._id !== id));
    } catch (err) {
      console.error("Could not delete application:", err);
    }
  };

  const handleMoveStage = async (app, nextStatus) => {
    if (propApps) return;
    try {
      const { data } = await api.put(`/applications/${app._id}`, {
        companyName: app.companyName || app.company || "",
        roleTitle: app.roleTitle || app.role || "",
        jobPostingUrl: app.jobPostingUrl || app.jobUrl || "",
        status: nextStatus,
        source: app.source || "",
        notes: app.notes || "",
      });
      setInternalApps((prev) =>
        prev.map((item) => (item._id === app._id ? data : item))
      );
    } catch (err) {
      console.error("Could not update application stage:", err);
    }
  };

  const handleSaveModal = async (form, id) => {
    try {
      if (id) {
        const { data } = await api.put(`/applications/${id}`, form);
        setInternalApps((prev) =>
          prev.map((item) => (item._id === id ? data : item))
        );
      } else {
        const { data } = await api.post("/applications", form);
        setInternalApps((prev) => [data, ...prev]);
      }
      setIsModalOpen(false);
      setEditingApp(null);
    } catch (err) {
      console.error("Could not save application:", err);
    }
  };

  const interviewCount = apps.filter(
    (a) => (a.status || "").toLowerCase() === "interview"
  ).length;
  const offersCount = apps.filter(
    (a) => (a.status || "").toLowerCase() === "offer"
  ).length;
  const responseRateNum = apps.length
    ? Math.round(
        (apps.filter((a) => (a.status || "").toLowerCase() !== "applied")
          .length /
          apps.length) *
          100
      )
    : 0;

  const stats = [
    {
      key: "total",
      label: "Total Applications",
      value: apps.length,
      highlight: false,
    },
    {
      key: "interview",
      label: "In Interviews",
      value: interviewCount,
      highlight: false,
    },
    {
      key: "offer",
      label: "Offers Received",
      value: offersCount,
      highlight: offersCount > 0,
    },
    {
      key: "rate",
      label: "Response Rate",
      value: `${responseRateNum}%`,
      highlight: responseRateNum > 0,
    },
  ];

  const filteredApps = apps.filter((app) => {
    const appStatus = (app.status || "").toLowerCase();
    const filterKey = filter.toLowerCase();

    const matchesFilter =
      filter === "All" ||
      appStatus === filterKey ||
      (filterKey === "assessment" && appStatus === "oa");

    const roleName = app.roleTitle || app.role || "";
    const companyName = app.companyName || app.company || "";

    const matchesSearch =
      roleName.toLowerCase().includes(search.toLowerCase()) ||
      companyName.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-graphite text-cloud flex flex-col justify-between relative">
      <GrainOverlay />

      <div>
        <Header
          quickStats={apps.length > 0 ? `${apps.length} Active` : "Pipeline Active"}
          onSearchClick={() => searchInputRef.current?.focus()}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-display font-semibold text-cloud tracking-[-0.03em] leading-[1.05]">
                Application Pipeline
              </h1>
              <p className="text-sm sm:text-base text-cloud-muted mt-1.5">
                Track stages, keep interview notes on each card, and review response rates.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="rolling-trigger h-12 px-6 rounded-full bg-sunshine text-graphite font-semibold text-sm hover:opacity-95 transition-opacity focus-sunshine inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <RollingText>New Application</RollingText>
            </button>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div
                key={stat.key}
                className="bg-[#242529] border border-cloud-border rounded-2xl p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted">
                    {stat.label}
                  </p>
                  <p
                    className={`text-3xl font-display font-semibold mt-2 tracking-[-0.02em] tabular-nums ${
                      stat.highlight ? "text-sunshine" : "text-cloud"
                    }`}
                  >
                    {stat.value}
                  </p>
                </div>
                <div className="pt-0.5">
                  <StatIcon type={stat.key} />
                </div>
              </div>
            ))}
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between bg-[#242529] p-3 rounded-2xl border border-cloud-border">
            <div className="relative w-full lg:w-80">
              <Search
                className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-cloud-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="dashboard-search-input"
                ref={searchInputRef}
                type="text"
                placeholder="Filter by role or company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-h-[44px] bg-graphite border border-cloud-border focus:border-sunshine rounded-full pl-10 pr-12 py-2 text-sm text-cloud placeholder:text-cloud-muted focus-sunshine transition-colors"
              />
              <kbd className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted pointer-events-none">
                ⌘K
              </kbd>
            </div>

            <LayoutGroup id="dashboard-filters">
              <div
                role="tablist"
                aria-label="Filter applications by stage"
                className="flex flex-wrap items-center gap-1 p-1 bg-graphite rounded-full border border-cloud-border w-full lg:w-auto overflow-x-auto no-scrollbar"
              >
                {FILTER_TABS.map((status) => {
                  const isActive = filter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setFilter(status)}
                      className={`relative min-h-[38px] px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap focus-sunshine cursor-pointer ${
                        isActive
                          ? "text-graphite font-semibold"
                          : "text-cloud-muted hover:text-cloud"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="dashboard-filter-pill"
                          transition={
                            prefersReducedMotion
                              ? { duration: 0.12 }
                              : { type: "spring", stiffness: 380, damping: 32 }
                          }
                          className="absolute inset-0 bg-sunshine rounded-full"
                        />
                      )}
                      <span className="relative z-10">{status}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Empty State or Cards Grid */}
          {filteredApps.length === 0 ? (
            <div className="text-center py-16 px-6 bg-[#242529] border border-dashed border-cloud-border rounded-2xl max-w-xl mx-auto my-6">
              <div className="w-12 h-12 mx-auto mb-5 rounded-xl bg-graphite border border-cloud-border text-cloud-muted flex items-center justify-center">
                <StatIcon type="total" />
              </div>

              <h3 className="text-xl font-display font-semibold text-cloud tracking-[-0.02em]">
                {search || filter !== "All"
                  ? "No matching applications"
                  : "No applications found"}
              </h3>
              <p className="text-sm text-cloud-muted mt-2 max-w-md mx-auto leading-relaxed">
                {search || filter !== "All"
                  ? "No applications match the active search or stage filter. Clear your filters or add a new role."
                  : "Add your first job application to track stages, notes, and follow-up dates."}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {(search || filter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("All");
                    }}
                    className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine font-medium text-sm transition-colors focus-sunshine cursor-pointer inline-flex items-center justify-center"
                  >
                    <RollingText>Clear filters</RollingText>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleAdd}
                  className="rolling-trigger h-12 px-6 rounded-full bg-sunshine text-graphite font-semibold text-sm hover:opacity-95 transition-opacity focus-sunshine inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <RollingText>Add first application</RollingText>
                </button>
              </div>
            </div>
          ) : (
            <LayoutGroup id="dashboard-cards">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence>
                  {filteredApps.map((app) => (
                    <ApplicationCard
                      key={app._id || `${app.roleTitle || app.role}-${app.companyName || app.company}`}
                      application={app}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onMoveStage={!propApps ? handleMoveStage : undefined}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </LayoutGroup>
          )}
        </main>
      </div>

      <Footer />

      <ApplicationModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingApp(null);
        }}
        onSave={handleSaveModal}
        initialData={editingApp}
      />
    </div>
  );
}
