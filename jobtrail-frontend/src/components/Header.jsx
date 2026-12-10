import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAsk } from "../hooks/useAsk";
import {
  Search,
  ChevronDown,
  LogOut,
  MessageSquare,
} from "lucide-react";
import LogoWordmark from "./landing/LogoWordmark";
import RollingText from "./landing/RollingText";

export default function Header({
  quickStats = "Pipeline Active",
  onSearchClick,
}) {
  const { user, logout } = useAuth();
  const { toggleAsk } = useAsk();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
      // Keyboard shortcut ⌘K or Ctrl+K to trigger search
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (onSearchClick) {
          onSearchClick();
        } else {
          const searchInput = document.getElementById("dashboard-search-input");
          if (searchInput) {
            searchInput.focus();
          }
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onSearchClick]);

  const handleSearchBadgeClick = () => {
    if (onSearchClick) {
      onSearchClick();
    } else {
      const searchInput = document.getElementById("dashboard-search-input");
      if (searchInput) {
        searchInput.focus();
      }
    }
  };

  const userInitial = user?.name ? user.name.trim().charAt(0).toUpperCase() : "U";

  return (
    <header className="bg-graphite/92 backdrop-blur-md border-b border-cloud-border sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center min-h-[44px] rounded-full focus-sunshine"
        >
          <LogoWordmark className="text-xl" />
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleSearchBadgeClick}
            title="Search applications (⌘K / Ctrl+K)"
            className="hidden sm:inline-flex items-center gap-2 h-10 px-3.5 text-xs font-medium text-cloud-muted hover:text-cloud bg-[#242529] border border-cloud-border hover:border-sunshine rounded-full transition-colors focus-sunshine cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-cloud-muted" aria-hidden="true" />
            <span>Search</span>
            <kbd className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud tabular-nums">
              ⌘K
            </kbd>
          </button>

          {quickStats && (
            <div className="hidden md:inline-flex items-center gap-2 h-10 px-3.5 rounded-full bg-[#242529] border border-cloud-border">
              <span className="w-1.5 h-1.5 rounded-full bg-sunshine" aria-hidden="true" />
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted tabular-nums">
                {quickStats}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleAsk}
            aria-label="Open Ask panel"
            className="rolling-trigger inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-graphite text-cloud border border-cloud-border hover:border-sunshine text-xs font-medium transition-colors focus-sunshine cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <RollingText>Ask</RollingText>
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
              className="flex items-center gap-2.5 h-11 pl-1.5 pr-3 rounded-full bg-[#242529] border border-cloud-border hover:border-sunshine transition-colors focus-sunshine cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-graphite text-cloud font-mono font-semibold text-xs flex items-center justify-center ring-2 ring-sunshine">
                {userInitial}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs font-medium text-cloud leading-tight max-w-[120px] truncate">
                  {user?.name || "Account"}
                </span>
                <span className="text-[10px] font-mono text-cloud-muted leading-tight max-w-[120px] truncate">
                  {user?.email || "Signed in"}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-cloud-muted transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180 text-sunshine" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-[#242529] rounded-2xl shadow-2xl border border-cloud-border py-1.5 z-50">
                <div className="px-4 py-3 border-b border-cloud-border">
                  <p className="text-xs font-semibold text-cloud truncate">
                    {user?.name || "User"}
                  </p>
                  <p className="text-[11px] font-mono text-cloud-muted truncate mt-0.5">
                    {user?.email || "No email available"}
                  </p>
                </div>

                <div className="px-4 py-2.5 flex items-center justify-between text-xs text-cloud-muted">
                  <span>Role</span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-sunshine">
                    Job Seeker
                  </span>
                </div>

                <div className="border-t border-cloud-border my-1" />

                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 text-left text-xs font-medium text-cloud hover:text-sunshine hover:bg-graphite flex items-center gap-2.5 transition-colors focus-sunshine cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-cloud-muted" aria-hidden="true" />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
