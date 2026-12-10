import { useCallback } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { AskProvider } from "./context/AskContext";
import { useAsk } from "./hooks/useAsk";
import { useDeviceMotionPrefs } from "./hooks/useDeviceMotionPrefs";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import AiAssistant from "./components/AiAssistant";
import AuthSheet from "./components/landing/AuthSheet";
import LegalSheet from "./components/landing/LegalSheet";

const SHEET_MAP = {
  "/login": "signin",
  "/signup": "signup",
  "/terms": "terms",
  "/privacy": "privacy",
};

function LandingWithSheets() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDesktopWidth, isFinePointer, prefersReducedMotion } =
    useDeviceMotionPrefs();

  const sheetType = SHEET_MAP[location.pathname] || null;
  const isDesktopModal = isDesktopWidth && isFinePointer;

  const handleCloseSheet = useCallback(() => {
    if (typeof window !== "undefined" && window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  return (
    <>
      <LandingPage isSheetOpen={Boolean(sheetType)} />

      <AnimatePresence>
        {(sheetType === "signin" || sheetType === "signup") && (
          <AuthSheet
            key="auth-sheet"
            mode={sheetType}
            onClose={handleCloseSheet}
            isDesktopModal={isDesktopModal}
            prefersReducedMotion={prefersReducedMotion}
          />
        )}

        {(sheetType === "terms" || sheetType === "privacy") && (
          <LegalSheet
            key={`legal-${sheetType}`}
            type={sheetType}
            onClose={handleCloseSheet}
            isDesktopModal={isDesktopModal}
            prefersReducedMotion={prefersReducedMotion}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function AppShell() {
  const { isOpen, closeAsk } = useAsk();
  const { prefersReducedMotion, isDesktopWidth } = useDeviceMotionPrefs();

  const pushX = isOpen && !prefersReducedMotion
    ? isDesktopWidth
      ? -280
      : -220
    : 0;
  const pushScale = isOpen && !prefersReducedMotion ? 0.94 : 1;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <motion.div
        animate={
          isOpen
            ? { x: pushX, scale: pushScale, opacity: 0.72 }
            : { x: 0, scale: 1, opacity: 1 }
        }
        transition={{
          duration: prefersReducedMotion ? 0.15 : 0.34,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={
          isOpen
            ? { transformOrigin: "left center" }
            : { transform: "none" }
        }
        className={`min-h-screen ${
          isOpen ? "rounded-[20px] overflow-hidden will-change-transform" : ""
        }`}
      >
        <Routes>
          <Route element={<LandingWithSheets />}>
            <Route path="/" element={null} />
            <Route path="/login" element={null} />
            <Route path="/signup" element={null} />
            <Route path="/terms" element={null} />
            <Route path="/privacy" element={null} />
          </Route>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>

      {/* Transparent click-to-close shield over pushed page when Ask drawer is open */}
      {isOpen && (
        <div
          onClick={closeAsk}
          aria-hidden="true"
          className="fixed inset-0 z-40 cursor-pointer"
        />
      )}

      <AiAssistant />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AskProvider>
          <AppShell />
        </AskProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
