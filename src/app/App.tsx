import { useCallback, useEffect, useState, type ReactNode } from "react";
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { Splash } from "../components/Splash";
import { About } from "../pages/About";
import { AiStudioPage } from "../pages/AiStudio";
import { PROJECT_INFO } from "./project";
import { AmbientBackground } from "./AmbientBackground";
import { AudioSync } from "../audio/AudioControl";
import { More } from "../pages/More";
import { SettingsPage } from "../pages/Settings";
import { ToastProvider } from "./Toasts";
import { SettingsProvider, useSettings } from "./SettingsContext";
import {
  LoginPage,
  RecoverPage, ResetPasswordPage, LocalSignUpPage,
  RequireAuth,
  SetupPage,
  SignUpPage,
} from "../auth/AuthPages";
import { AccountPage, UsersPage } from "../auth/UsersPages";
import { StudentLoginPage } from "../secure/StudentLogin";
import { CoverPage } from "../secure/Cover";
import { JoinPage } from "../secure/Join";
import { VoicesPage } from "../secure/VoicesPage";
import { BattlePage } from "../secure/Battle";
import { BagPage, GoalsPage, HookPage, MapPage } from "../secure/Mission";
import { JourneyHome, SecureLayout } from "../secure/Journey";
import { StationRoute } from "../secure/Station";
import { PostTestPage, PreTestPage } from "../secure/Tests";
import { CertificatePage, CreatorPage, GamesPage } from "../secure/Extras";
import { ClassDashboard, ClassListPage, ReceivePage, StudentDetailPage, TeacherGuidePage } from "../secure/teacher";
import { getPrefs } from "../secure/prefs";

function Root() {
  const { settings, ready } = useSettings();
  const [splashDone, setSplashDone] = useState(false);
  const done = useCallback(() => setSplashDone(true), []);
  // The splash shows at launch; once settings load it is skipped if disabled.
  // the SECURE ME intro replaces the splash on a new visit
  const [introNext] = useState(() => {
    try {
      return getPrefs().intro && !sessionStorage.getItem("secureme.intro");
    } catch {
      return false;
    }
  });
  const showSplash = !introNext && !splashDone && (!ready || settings.showSplash);

  return (
    <>
      <AudioSync />
      <HashRouter>
        <AmbientBackground />
        <CoverFirst>
        <Routes>
          {/* 1.5.0: sign-in screens are the only pages open without an account */}
          {/* sign-in screens are the only pages open without an account */}
          <Route path="login" element={<LoginPage />} />
          <Route path="welcome" element={<CoverPage />} />
          <Route path="start" element={<JoinPage />} />
          <Route path="student-login" element={<StudentLoginPage />} />
          <Route path="setup" element={<SetupPage />} />
          <Route path="recover" element={<RecoverPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="signup" element={<SignUpPage />} />
          <Route path="local-signup" element={<LocalSignUpPage />} />
          <Route
            element={
              <RequireAuth>
                <Outlet />
              </RequireAuth>
            }
          >
            {/* the student's journey: its own frame, no teacher navigation */}
            <Route path="learn" element={<SecureLayout />}>
              <Route index element={<JourneyHome />} />
              <Route path="pre" element={<PreTestPage />} />
              <Route path="goals" element={<GoalsPage />} />
              <Route path="hook" element={<HookPage />} />
              <Route path="map" element={<MapPage />} />
              <Route path="bag" element={<BagPage />} />
              <Route path="station/:id" element={<StationRoute />} />
              <Route path="games" element={<GamesPage />} />
              <Route path="post" element={<PostTestPage />} />
              <Route path="certificate" element={<CertificatePage />} />
              <Route path="creator" element={<CreatorPage />} />
            </Route>
            <Route path="battle" element={<BattlePage />} />
            <Route element={<AppShell />}>
              <Route index element={<ClassDashboard />} />
              <Route path="class" element={<ClassListPage />} />
              <Route path="class/:key" element={<StudentDetailPage />} />
              <Route path="receive" element={<ReceivePage />} />
              <Route path="guide" element={<TeacherGuidePage />} />
              <Route path="voices" element={<VoicesPage />} />
              <Route path="ai-studio" element={<AiStudioPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="about" element={<About />} />
              <Route path="more" element={<More />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Route>
        </Routes>
        </CoverFirst>
      </HashRouter>
      {showSplash && <Splash onDone={done} ownerName={PROJECT_INFO.owner} />}
    </>
  );
}

/** SECURE ME: every new visit opens on the cover (unless the setting is off). */
/** SECURE ME: every new visit opens on the cover (unless the setting is off). Decided before any page renders. */
function CoverFirst({ children }: { children: ReactNode }) {
  const location = useLocation();
  const { pathname } = location;
  const [pending, setPending] = useState(() => {
    if (!getPrefs().intro) return false;
    try {
      if (sessionStorage.getItem('secureme.cover')) return false;
      sessionStorage.setItem('secureme.cover', '1');
      return true;
    } catch {
      return false;
    }
  });
  const here = pathname === '/welcome' || pathname === '/start';
  useEffect(() => {
    if (pending && here) setPending(false);
  }, [pending, here]);
  if (pending && !here) return <Navigate key={location.key} to="/welcome" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <SettingsProvider>
      <ToastProvider>
        <Root />
      </ToastProvider>
    </SettingsProvider>
  );
}
