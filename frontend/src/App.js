import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { Toaster } from "./components/ui/sonner";
import Layout from "./components/site/Layout";
import Home from "./pages/Home";
import Treatments from "./pages/Treatments";
import TreatmentDetail from "./pages/TreatmentDetail";
import Hospitals from "./pages/Hospitals";
import Doctors from "./pages/Doctors";
import Costs from "./pages/Costs";
import SearchPage from "./pages/Search";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import { AuthProvider } from "./lib/auth";
import { initAnalytics, trackPage } from "./lib/api";

let lenis = null;

const ScrollAndAnalytics = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    initAnalytics();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    let id;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenis = null; };
  }, []);
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    trackPage(pathname);
  }, [pathname]);
  return null;
};

const publicRoutes = [
  <Route key="home" index element={<Home />} />,
  <Route key="tr" path="treatments" element={<Treatments />} />,
  <Route key="trd" path="treatments/:id" element={<TreatmentDetail />} />,
  <Route key="hos" path="hospitals" element={<Hospitals />} />,
  <Route key="doc" path="doctors" element={<Doctors />} />,
  <Route key="costs" path="costs" element={<Costs />} />,
  <Route key="search" path="search" element={<SearchPage />} />,
  <Route key="how" path="how-it-works" element={<HowItWorks />} />,
  <Route key="about" path="about" element={<About />} />,
  <Route key="contact" path="contact" element={<Contact />} />,
  <Route key="privacy" path="privacy" element={<Legal kind="privacy" />} />,
  <Route key="terms" path="terms" element={<Legal kind="terms" />} />,
  <Route key="any" path="*" element={<Home />} />,
];

function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <BrowserRouter>
            <ScrollAndAnalytics />
            <Routes>
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/ar" element={<Layout lang="ar" />}>{publicRoutes}</Route>
              <Route path="/" element={<Layout lang="en" />}>{publicRoutes}</Route>
            </Routes>
            <Toaster position="top-center" />
          </BrowserRouter>
        </AuthProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}

export default App;
