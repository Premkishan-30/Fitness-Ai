import { Activity } from 'lucide-react';
import { useSmoothScroll } from '../smoothScrollContext';
import { BRAND } from '../brand.js';

export default function Footer({ onOpenAuth, onNavigate }) {
  const { scrollTo } = useSmoothScroll();

  const scrollToTop = (e) => {
    e.preventDefault();
    scrollTo(0);
  };

  const handleLinkClick = (event, href) => {
    if (href.startsWith('/')) {
      event.preventDefault();
      onNavigate?.(href);
      return;
    }
    const element = document.querySelector(href);
    if (!element) return;
    event.preventDefault();
    scrollTo(element);
  };

  const footerSections = [
    {
      title: 'Platform',
      links: [
        { name: 'Unified Overview', href: '#platform' },
        { name: 'Feature Rail', href: '#rail' },
        { name: 'Performance Dashboard', href: '#dashboard' },
        { name: 'Scripted Coach Preview', href: '#coach' },
        { name: 'Sample Source Previews', href: '#integrations' },
        { name: 'How It Works', href: '#how-it-works' },
        { name: `${BRAND.name} Journal`, href: '/blog' },
      ],
    },
    {
      title: 'Biometric Modules',
      links: [
        { name: 'Sleep Sample Views', href: '#rail' },
        { name: 'Recovery Sample Views', href: '#rail' },
        { name: 'Activity Sample Views', href: '#rail' },
        { name: 'Nutrition & Hydration Preview', href: '#rail' },
        { name: 'Biomarker Sample Views', href: '#rail' },
        { name: 'Long-Term Trend Preview', href: '#rail' },
      ],
    },
    {
      title: 'Science & Trust',
      links: [
        { name: 'Sample values & context', href: '#platform' },
        { name: 'Wellness concepts preview', href: '#platform' },
        { name: 'Preview: security details coming soon', href: '#platform' },
        { name: 'Data & privacy details (preview)', href: '#platform' },
      ],
    },
    {
      title: 'Company & Legal',
      links: [
        { name: 'Privacy Policy', comingSoon: true },
        { name: 'Terms of Service', comingSoon: true },
        { name: 'Security Whitepaper', comingSoon: true },
        { name: 'Contact Support', comingSoon: true },
        { name: 'Media Inquiries', comingSoon: true },
      ],
    },
  ];

  return (
    <footer className="site-footer bg-dark text-light-bg border-t border-slate-200 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12 border-b border-slate-200">
          {/* Brand Info (Col 2) */}
          <div className="lg:col-span-2 space-y-4">
            <a
              href="#"
              onClick={scrollToTop}
              className="flex items-center gap-3 group focus:outline-none"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-slate-900 flex items-center">
                {BRAND.name}
              </span>
            </a>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm font-normal">
              A product preview for bringing sleep, recovery, activity, and sample health records
              into one view. No live device or health data is connected in this demo.
            </p>

            {/* Pipeline Status Indicator */}
            <div className="flex flex-col gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Preview build</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="self-start text-xs font-semibold text-white hover:text-light underline underline-offset-4"
              >
                Request early access
              </button>
            </div>
          </div>

          {/* Links Columns (4 Cols) */}
          {footerSections.map((sec, idx) => (
            <div key={idx} className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                {sec.title}
              </h4>
              <ul className="space-y-2 text-xs">
                {sec.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    {link.comingSoon ? (
                      <span
                        aria-disabled="true"
                        className="text-slate-500 flex items-center justify-between gap-2 py-0.5 opacity-80"
                      >
                        <span>{link.name}</span>
                        <span className="text-[12px] uppercase tracking-wider opacity-75">Coming soon</span>
                      </span>
                    ) : (
                      <a
                        href={link.href}
                        onClick={(event) => handleLinkClick(event, link.href)}
                        className="text-slate-500 hover:text-blue-600 transition-colors block py-0.5"
                      >
                        {link.name}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Legal & Medical Disclaimers */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>

          <p className="text-center md:text-right max-w-xl text-xs text-slate-400 leading-normal">
            <span className="font-bold text-slate-600">Medical Notice:</span> {BRAND.name} is a
            wellness intelligence platform. All telemetry data and AI conversations are for
            demonstration and informational guidance only and do not replace professional medical
            diagnosis, treatment, or consultation.
          </p>
        </div>
      </div>
    </footer>
  );
}
