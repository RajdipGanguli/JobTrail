import { useAuth } from "../context/AuthContext";
import { LogOut } from "lucide-react";
import LogoWordmark from "./landing/LogoWordmark";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-40 bg-graphite/92 backdrop-blur-md border-b border-cloud-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <LogoWordmark className="text-lg" />

        {user && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-cloud-muted hidden sm:inline-block">
              {user.name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium text-cloud border border-cloud-border hover:border-sunshine rounded-full transition-colors focus-sunshine cursor-pointer"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
