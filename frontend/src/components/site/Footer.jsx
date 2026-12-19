import { Link } from "react-router-dom";
import { BrandLogo } from "./Logo";
import { useT, usePath } from "../../i18n";
import { SITE, waLink, telLink, mailLink } from "../../config/site";
import { TREATMENT_IDS } from "../../config/media";
import { BACKEND_ENABLED } from "../../lib/api";

const Row = ({ label, children, testId }) => (
  <li data-testid={testId}><span className="text-slate-300">{label}: </span><span className="text-white">{children}</span></li>
);

const A = ({ href, children, testId, ext }) =>
  href ? <a href={href} data-testid={testId} className="underline-offset-4 hover:underline" {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a> : <span data-testid={testId}>{children}</span>;

export const Footer = () => {
  const t = useT();
  const P = usePath();
  const f = t.footer;
  return (
    <footer className="relative bg-[var(--navy-deep)] text-white" data-testid="site-footer">
      <div className="h-1.5 bg-[var(--teal)]" />
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-10 pt-16 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="inline-block rounded-xl bg-white p-7"><BrandLogo link={false} testId="footer-logo" /></div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-slate-200">{f.about}</p>
        </div>
        <div className="lg:col-span-2">
          <p className="eyebrow text-[var(--teal-soft)]">{f.treatments}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-200">
            {TREATMENT_IDS.slice(0, 6).map((id) => (
              <li key={id}><Link className="hover:text-white" to={P(`/treatments/${id}`)} data-testid={`footer-treatment-${id}`}>{t.treatments[id].name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <p className="eyebrow text-[var(--teal-soft)]">{f.company}</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-200">
            <li><Link className="hover:text-white" to={P("/about")} data-testid="footer-about">{t.nav.about}</Link></li>
            <li><Link className="hover:text-white" to={P("/hospitals")} data-testid="footer-hospitals">{t.nav.hospitals}</Link></li>
            <li><Link className="hover:text-white" to={P("/doctors")} data-testid="footer-doctors">{t.nav.doctors}</Link></li>
            <li><Link className="hover:text-white" to={P("/costs")} data-testid="footer-costs">{t.nav.costs}</Link></li>
            <li><Link className="hover:text-white" to={P("/contact")} data-testid="footer-contact">{t.nav.contact}</Link></li>
            <li><Link className="hover:text-white" to={P("/privacy")} data-testid="footer-privacy">{f.privacy}</Link></li>
            <li><Link className="hover:text-white" to={P("/terms")} data-testid="footer-terms">{f.terms}</Link></li>
            {BACKEND_ENABLED && <li><Link className="hover:text-white" to="/admin" data-testid="footer-admin">{f.login}</Link></li>}
          </ul>
        </div>
        <div className="lg:col-span-4">
          <p className="eyebrow text-[var(--teal-soft)]">{f.contact}</p>
          <ul className="mt-4 space-y-2 text-sm">
            <Row label={f.licence} testId="footer-licence"><bdi>{SITE.licenceNo}</bdi></Row>
            <Row label={f.address} testId="footer-address">{SITE.address[t.lang]}</Row>
            <Row label={f.phone} testId="footer-phone"><A href={telLink()}><bdi>{SITE.phoneDisplay}</bdi></A></Row>
            <Row label={f.email} testId="footer-email"><A href={mailLink()}><bdi>{SITE.emailDisplay}</bdi></A></Row>
            <Row label={f.whatsapp} testId="footer-whatsapp"><A href={waLink(t.wa.message, t.prefix)} ext={SITE.whatsapp !== ""}><bdi>{SITE.whatsappDisplay}</bdi></A></Row>
            <Row label={f.hours} testId="footer-hours">{SITE.hours[t.lang]}</Row>
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/15 px-6 py-6 text-[13px] text-slate-200">
        <p className="font-semibold text-white" data-testid="footer-disclaimer">{f.disclaimer}</p>
        <p className="mt-2">© {new Date().getFullYear()} {SITE.name}. {f.rights}</p>
      </div>
    </footer>
  );
};
