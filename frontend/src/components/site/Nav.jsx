import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowUpRight, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "./Logo";
import { BTN_PRIMARY, LocationPill } from "./brand";
import { useT, usePath, otherLangPath } from "../../i18n";

const KEYS = [["treatments", "/treatments"], ["hospitals", "/hospitals"], ["doctors", "/doctors"], ["costs", "/costs"], ["how", "/how-it-works"], ["contact", "/contact"]];
const MOBILE_KEYS = [["home", "/"], ["search", "/search"], ...KEYS.slice(0, 5), ["about", "/about"], ["contact", "/contact"]];

const LangSwitch = ({ testId }) => {
  const t = useT();
  const { pathname } = useLocation();
  return (
    <Link to={otherLangPath(pathname)} data-testid={testId} aria-label={t.nav.switchLabel} hrefLang={t.lang === "ar" ? "en" : "ar"}
      className="inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--line)] px-3 text-sm font-semibold text-[var(--navy)] transition-colors hover:border-[var(--navy)]" dir="ltr">
      <span className={t.lang === "en" ? "text-[var(--teal-strong)]" : "text-[var(--ink-muted)]"}>EN</span>
      <span className="text-[var(--line)]">|</span>
      <span lang="ar" className={`font-arabic ${t.lang === "ar" ? "text-[var(--teal-strong)]" : "text-[var(--ink-muted)]"}`}>عربي</span>
    </Link>
  );
};

const Links = ({ prefix }) => {
  const t = useT();
  const P = usePath();
  return (
    <div className="hidden items-center gap-1 xl:flex">
      {KEYS.map(([k, to]) => (
        <NavLink key={k} to={P(to)} data-testid={`${prefix}-link-${k}`}
          className={({ isActive }) => `relative px-3 py-2 text-sm font-semibold transition-colors duration-300 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-[2px] after:bg-[var(--teal)] after:transition-transform after:duration-300 hover:text-[var(--teal-strong)] hover:after:scale-x-100 ${isActive ? "text-[var(--teal-strong)] after:scale-x-100" : "text-[var(--navy)] after:scale-x-0"}`}>
          {t.nav[k]}
        </NavLink>
      ))}
    </div>
  );
};

const Actions = ({ open, setOpen, prefix }) => {
  const t = useT();
  const P = usePath();
  return (
    <div className="flex items-center gap-2">
      <Link to={P("/search")} data-testid={`${prefix}-search`} aria-label={t.nav.search}
        className="hidden h-11 w-11 place-items-center rounded-xl border border-[var(--line)] text-[var(--navy)] transition-colors hover:border-[var(--navy)] sm:grid">
        <Search className="h-5 w-5" aria-hidden />
      </Link>
      <LangSwitch testId={`${prefix}-lang-switch`} />
      <Link to={P("/contact")} data-testid={`${prefix}-cta-estimate`} className={`group hidden md:inline-flex ${BTN_PRIMARY}`}>
        {t.nav.cta} <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100" />
      </Link>
      <button data-testid={`${prefix}-mobile-toggle`} onClick={() => setOpen((o) => !o)} aria-label={t.nav.menu} aria-expanded={open}
        className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--navy)] text-white xl:hidden">
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
    </div>
  );
};

export const Nav = () => {
  const t = useT();
  const P = usePath();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 200);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  return (
    <>
      <header className="relative z-40 border-b border-[var(--line)] bg-white" data-testid="site-header">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:py-6">
          <BrandLogo to={P("/")} testId="nav-logo-link" />
          <Links prefix="nav" />
          <Actions open={open} setOpen={setOpen} prefix="nav" />
        </nav>
      </header>
      <div className={`fixed inset-x-0 top-0 z-50 border-b border-[var(--line)] bg-white/95 shadow-[var(--shadow-card)] backdrop-blur-xl transition-transform duration-500 ${stuck ? "translate-y-0" : "-translate-y-full"}`} data-testid="sticky-bar" aria-hidden={!stuck}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <LocationPill soft className="hidden sm:inline-flex">{t.pill}</LocationPill>
          <Links prefix="sticky" />
          <Actions open={open} setOpen={setOpen} prefix="sticky" />
        </nav>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-x-3 top-20 z-[55] rounded-2xl bg-[var(--navy)] p-6 shadow-[var(--shadow-raised)] xl:hidden" data-testid="nav-mobile-menu">
            {MOBILE_KEYS.map(([k, to]) => (
              <Link key={k} to={P(to)} data-testid={`mobile-link-${k}`} className="font-display block border-b border-white/15 py-3 text-xl text-white">
                {t.nav[k]}
              </Link>
            ))}
            <Link to={P("/contact")} data-testid="mobile-cta-estimate" className="mt-5 flex items-center justify-center rounded-xl bg-white py-3.5 text-sm font-semibold text-[var(--navy)]">{t.nav.cta}</Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
