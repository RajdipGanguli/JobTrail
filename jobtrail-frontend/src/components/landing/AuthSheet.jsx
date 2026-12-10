import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import SheetOverlay from "./SheetOverlay";
import RollingText from "./RollingText";

const TABS = [
  { id: "signin", label: "Sign in", path: "/login" },
  { id: "signup", label: "Create account", path: "/signup" },
];

export default function AuthSheet({
  mode = "signin",
  onClose,
  isDesktopModal,
  prefersReducedMotion,
}) {
  const { user, login, signup, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const activeTabIndex = mode === "signup" ? 1 : 0;

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  // Swipeable tab viewport geometry
  const viewportRef = useRef(null);
  const tabRefs = useRef([]);
  const touchRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    axisLock: null,
  });

  const [viewportWidth, setViewportWidth] = useState(0);
  const [tabRects, setTabRects] = useState([
    { left: 0, width: 64 },
    { left: 88, width: 112 },
  ]);

  const trackX = useMotionValue(0);

  const measureGeometry = useCallback(() => {
    const vp = viewportRef.current;
    if (vp) setViewportWidth(vp.clientWidth);

    const rects = TABS.map((_, i) => {
      const btn = tabRefs.current[i];
      if (!btn) return { left: 0, width: 64 };
      return { left: btn.offsetLeft, width: btn.offsetWidth };
    });
    if (rects.some((r) => r.width > 0)) {
      setTabRects(rects);
    }
  }, []);

  useEffect(() => {
    measureGeometry();
    window.addEventListener("resize", measureGeometry);
    document.fonts?.ready?.then(measureGeometry);
    return () => window.removeEventListener("resize", measureGeometry);
  }, [measureGeometry]);

  useEffect(() => {
    const target = -activeTabIndex * viewportWidth;
    if (prefersReducedMotion || viewportWidth === 0) {
      trackX.set(target);
      return undefined;
    }
    const controls = animate(trackX, target, {
      type: "spring",
      stiffness: 340,
      damping: 34,
    });
    return () => controls.stop();
  }, [activeTabIndex, viewportWidth, prefersReducedMotion, trackX]);

  const safeWidth = viewportWidth > 0 ? viewportWidth : 1;
  const underlineX = useTransform(
    trackX,
    [-safeWidth, 0],
    [tabRects[1].left, tabRects[0].left]
  );
  const baseWidth = tabRects[0].width > 0 ? tabRects[0].width : 64;
  const underlineScaleX = useTransform(
    trackX,
    [-safeWidth, 0],
    [tabRects[1].width / baseWidth, tabRects[0].width / baseWidth]
  );

  const switchTab = (nextIndex) => {
    setError("");
    const target = TABS[nextIndex];
    if (target && target.path !== location.pathname) {
      navigate(target.path, { replace: true, state: location.state });
    }
  };

  const handleTabKeyDown = (idx, e) => {
    let nextIdx = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TABS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      switchTab(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  // Touch swipe inside auth tabs (with 10px axis lock)
  const handleTouchStart = (e) => {
    if (prefersReducedMotion || e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      axisLock: null,
    };
  };

  const handleTouchMove = (e) => {
    const g = touchRef.current;
    if (!g.active || prefersReducedMotion || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;

    if (!g.axisLock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      g.axisLock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (g.axisLock !== "x") return;

    let clampedDx = dx;
    if (
      (activeTabIndex === 0 && dx > 0) ||
      (activeTabIndex === 1 && dx < 0)
    ) {
      clampedDx = dx * 0.25;
    }

    trackX.set(-activeTabIndex * viewportWidth + clampedDx);
  };

  const handleTouchEnd = (e) => {
    const g = touchRef.current;
    if (!g.active) return;
    g.active = false;
    if (g.axisLock !== "x" || prefersReducedMotion) return;

    const endTouch = e.changedTouches?.[0];
    const dx = endTouch ? endTouch.clientX - g.startX : 0;
    const dt = Math.max(1, performance.now() - g.startTime);
    const velocity = dx / dt;
    const threshold = Math.max(48, viewportWidth * 0.22);

    if ((dx < -threshold || velocity < -0.35) && activeTabIndex === 0) {
      switchTab(1);
    } else if ((dx > threshold || velocity > 0.35) && activeTabIndex === 1) {
      switchTab(0);
    } else {
      animate(trackX, -activeTabIndex * viewportWidth, {
        type: "spring",
        stiffness: 340,
        damping: 34,
      });
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(loginForm.email, loginForm.password);
    if (res.success) {
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } else {
      setError(res.message);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await signup(
      signupForm.name,
      signupForm.email,
      signupForm.password
    );
    if (res.success) {
      navigate("/dashboard", { replace: true });
    } else {
      setError(res.message);
    }
  };

  const headerTitle =
    activeTabIndex === 1 ? "Create your account" : "Sign in";

  return (
    <SheetOverlay
      title={headerTitle}
      onClose={onClose}
      isDesktopModal={isDesktopModal}
      prefersReducedMotion={prefersReducedMotion}
    >
      {user ? (
        <div className="space-y-6 py-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-semibold tracking-[-0.02em] text-cloud">
              Signed in as {user.name || "Account"}
            </h1>
            <p className="text-sm text-cloud-muted">{user.email}</p>
          </div>

          <div className="space-y-3">
            <Link
              to="/dashboard"
              className="rolling-trigger w-full h-12 px-6 rounded-full bg-sunshine text-graphite text-sm font-semibold inline-flex items-center justify-center focus-sunshine"
            >
              <RollingText>Go to dashboard</RollingText>
            </Link>

            <button
              type="button"
              onClick={logout}
              className="rolling-trigger w-full h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine text-sm font-medium inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer"
            >
              <RollingText>Sign out</RollingText>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Swipeable tab header */}
          <div
            data-no-swipe-back="true"
            role="tablist"
            aria-label="Authentication mode"
            className="relative flex items-center gap-6 border-b border-cloud-border pb-2"
          >
            {TABS.map((tab, idx) => {
              const isActive = activeTabIndex === idx;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => switchTab(idx)}
                  onKeyDown={(e) => handleTabKeyDown(idx, e)}
                  className={`min-h-[44px] text-sm font-medium transition-colors focus-sunshine cursor-pointer ${
                    isActive ? "text-cloud" : "text-cloud-muted hover:text-cloud"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            <motion.span
              aria-hidden="true"
              style={
                viewportWidth > 0 && !prefersReducedMotion
                  ? {
                      x: underlineX,
                      scaleX: underlineScaleX,
                      width: baseWidth,
                      transformOrigin: "left center",
                    }
                  : {
                      left: tabRects[activeTabIndex].left,
                      width: tabRects[activeTabIndex].width,
                    }
              }
              className="absolute bottom-[-1px] h-[2px] bg-sunshine rounded-full pointer-events-none will-change-transform"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 bg-graphite-surface border-l-2 border-sunshine text-cloud rounded-r-lg text-xs font-medium"
            >
              {error}
            </div>
          )}

          {/* Swipeable tab panes (swipe-back disabled here so tab swipe works cleanly) */}
          <div
            ref={viewportRef}
            data-no-swipe-back="true"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="overflow-hidden touch-pan-y"
          >
            <motion.div
              style={viewportWidth > 0 ? { x: trackX } : undefined}
              className="flex will-change-transform"
            >
              {/* Sign in pane */}
              <div
                aria-hidden={activeTabIndex !== 0}
                style={viewportWidth > 0 ? { width: viewportWidth } : undefined}
                className={`shrink-0 ${
                  viewportWidth === 0
                    ? activeTabIndex === 0
                      ? "w-full"
                      : "hidden"
                    : ""
                }`}
              >
                <div className="mb-6">
                  <h1 className="text-3xl font-display font-semibold tracking-[-0.02em] text-cloud">
                    Sign in
                  </h1>
                  <p className="mt-1.5 text-sm text-cloud-muted">
                    Pick up where you left off.
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="auth-login-email"
                      className="block text-sm font-medium text-cloud mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="auth-login-email"
                      type="email"
                      required
                      value={loginForm.email}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, email: e.target.value })
                      }
                      placeholder="you@domain.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-login-password"
                      className="block text-sm font-medium text-cloud mb-1.5"
                    >
                      Password
                    </label>
                    <input
                      id="auth-login-password"
                      type="password"
                      required
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="rolling-trigger w-full h-12 px-6 bg-sunshine hover:opacity-90 disabled:opacity-50 text-graphite text-sm font-semibold rounded-full transition-opacity focus-sunshine cursor-pointer inline-flex items-center justify-center"
                  >
                    <RollingText>
                      {loading ? "Signing in..." : "Sign in"}
                    </RollingText>
                  </button>
                </form>
              </div>

              {/* Create account pane */}
              <div
                aria-hidden={activeTabIndex !== 1}
                style={viewportWidth > 0 ? { width: viewportWidth } : undefined}
                className={`shrink-0 ${
                  viewportWidth === 0
                    ? activeTabIndex === 1
                      ? "w-full"
                      : "hidden"
                    : ""
                }`}
              >
                <div className="mb-6">
                  <h1 className="text-3xl font-display font-semibold tracking-[-0.02em] text-cloud">
                    Create your account
                  </h1>
                  <p className="mt-1.5 text-sm text-cloud-muted">
                    Free. Takes about a minute.
                  </p>
                </div>

                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="auth-signup-name"
                      className="block text-sm font-medium text-cloud mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-signup-name"
                      type="text"
                      required
                      value={signupForm.name}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, name: e.target.value })
                      }
                      placeholder="Alex Mercer"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-signup-email"
                      className="block text-sm font-medium text-cloud mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="auth-signup-email"
                      type="email"
                      required
                      value={signupForm.email}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, email: e.target.value })
                      }
                      placeholder="alex@domain.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="auth-signup-password"
                      className="block text-sm font-medium text-cloud mb-1.5"
                    >
                      Password — at least 6 characters
                    </label>
                    <input
                      id="auth-signup-password"
                      type="password"
                      required
                      minLength={6}
                      value={signupForm.password}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          password: e.target.value,
                        })
                      }
                      placeholder="••••••••"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-graphite border border-cloud-border rounded-lg text-cloud placeholder:text-cloud-muted focus-sunshine"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="rolling-trigger w-full h-12 px-6 bg-sunshine hover:opacity-90 disabled:opacity-50 text-graphite text-sm font-semibold rounded-full transition-opacity focus-sunshine cursor-pointer inline-flex items-center justify-center"
                  >
                    <RollingText>
                      {loading ? "Creating account..." : "Create account"}
                    </RollingText>
                  </button>
                </form>

                <p className="mt-4 text-xs text-cloud-muted text-center leading-relaxed">
                  By signing up you agree to the{" "}
                  <Link
                    to="/terms"
                    className="text-cloud underline underline-offset-4 hover:text-sunshine focus-sunshine rounded-sm"
                  >
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy"
                    className="text-cloud underline underline-offset-4 hover:text-sunshine focus-sunshine rounded-sm"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </SheetOverlay>
  );
}
