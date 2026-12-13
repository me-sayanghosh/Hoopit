import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import StickyNote from '../components/HeroStickyNote.jsx';
import { ClockIcon, QRCard } from '../components/HeroExtras.jsx';
import BrandLogo from '../components/BrandLogo.jsx';
import { useToast } from '../hooks/useToast.js';

const CheckIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect width="28" height="28" rx="7" fill="#2563EB" />
    <path d="M8 14.5l4.5 4.5 7.5-9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LocationTypeCard = ({ title = 'Find where?' }) => (
  <div className="flex w-[220px] items-center gap-3 rounded-2xl bg-white p-4 text-[13px] shadow-[0_6px_20px_rgba(0,0,0,0.06)]">
    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl shadow-[0_6px_18px_rgba(0,0,0,0.04)]">
      <svg width="56" height="56" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M32 6C23 6 16 13.5 16 22.5 16 36 32 54 32 54s16-18 16-31.5C48 13.5 41 6 32 6z" fill="#EF4444" />
        <circle cx="32" cy="22.5" r="6.5" fill="#fff" />
        <g stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="46" cy="46" r="7" />
          <line x1="51" y1="51" x2="58" y2="58" />
        </g>
      </svg>
    </div>

    <div className="flex-1">
      <div className="mb-1.5 text-[15px] font-extrabold text-[#111]">{title}</div>
      <div className="text-[13px] text-gray-500">Locate visitors and map activity quickly.</div>
    </div>
  </div>
);

const FEATURE_CARDS = [
  { title: 'Custom short links', desc: 'Create clean, memorable URLs for campaigns and sharing.' },
  { title: 'Folders & tags', desc: 'Organize all links with fast filters and structured views.' },
  { title: 'Real-time analytics', desc: 'Track clicks, growth, top links, and location insights.' },
  { title: 'Instant QR codes', desc: 'Generate downloadable QR codes for every shortened link.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const homeRef = useRef(null);

  useEffect(() => {
    if (location.state?.loggedOut) {
      showToast('Successfully logged out', 'success');
      navigate('/', { replace: true, state: {} });
    }
  }, [location.state, navigate, showToast]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } });

      tl.from('.home-nav', { y: -40, opacity: 0, duration: 0.8 })
        .from('.hero-heading-1', { y: 60, opacity: 0, duration: 0.8 }, '-=0.5')
        .from('.hero-heading-2', { scale: 0.8, opacity: 0, ease: 'back.out(1.7)', duration: 0.8 }, '-=0.4')
        .from('.hero-sub', { y: 30, opacity: 0, duration: 0.6 }, '-=0.4')
        .from('.hero-cta', { scale: 0.8, opacity: 0, ease: 'back.out(2)', duration: 0.6 }, '-=0.4')
        .from('.float-item-left-top', { x: -80, opacity: 0, ease: 'back.out(1.5)', duration: 1 }, '-=0.8')
        .from('.float-item-right-top', { x: 80, opacity: 0, ease: 'back.out(1.5)', duration: 1 }, '-=0.8')
        .from('.float-item-right-bottom', { y: 80, opacity: 0, ease: 'back.out(1.5)', duration: 1 }, '-=0.8')
        .from('.feature-card', { y: 40, opacity: 0, stagger: 0.15, duration: 0.6 }, '-=0.6');
    }, homeRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={homeRef} className="min-h-screen bg-[#fafafa] font-sans text-slate-900">
      <nav
        className={`home-nav fixed left-0 right-0 top-0 z-[100] h-14 px-6 backdrop-blur-md transition-colors duration-150 sm:px-8 ${
          scrolled ? 'border-b border-slate-200 bg-white/95' : 'border-b border-slate-200/70 bg-white/90'
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-6xl items-center">
          <BrandLogo />
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-xs font-medium text-slate-600 no-underline transition-colors hover:text-slate-900 sm:text-sm">
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-900 no-underline transition-colors hover:bg-slate-50 sm:text-sm"
            >
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      <div className="relative z-10">
        <div className="h-14" />

        <section className="home-hero-section relative flex min-h-[calc(100vh-64px)] flex-col items-center justify-center overflow-hidden px-12 pb-20 pt-15">
          <div className="float-item-left-top home-float-slow absolute left-[6%] top-[10%] hidden md:block">
            <div className="flex flex-col gap-2.5">
              <StickyNote>Save drafts, organize into folders, and share clean links in seconds.</StickyNote>
              <div className="mt-2">
                <CheckIcon />
              </div>
            </div>
          </div>

          <div className="float-item-right-top home-float-fast absolute right-[5%] top-[8%] z-20 hidden items-start gap-3 md:flex">
            <ClockIcon />
            <QRCard />
          </div>

          <div className="float-item-right-bottom home-float-gentle absolute bottom-[8%] right-[5%] hidden md:block">
            <LocationTypeCard />
          </div>

          <div className="home-hero-copy z-10 max-w-[700px] text-center">
            <h1 className="hero-heading-1 mb-1 text-[clamp(48px,7vw,76px)] font-extrabold leading-[1.08] tracking-[-2px] text-[#111]">
              Paste, Short, and track
            </h1>
            <h1 className="home-highlight-heading hero-heading-2 mb-7 text-[clamp(48px,7vw,76px)] font-extrabold leading-[1.08] tracking-[-2px] text-white">
              <span className="paper-highlight-red">all in one place</span>
            </h1>
            <p className="hero-sub mb-9 text-base leading-relaxed text-[#666]">
              Create branded short links, organize into folders, and track every click in real time.
            </p>
            <div className="hero-cta relative z-50 flex flex-wrap items-center justify-center gap-4">
              <Link to="/try-now" className="primary-btn">
                Try Now
              </Link>
              <Link to="/login" className="secondary-btn">
                Log in
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-6 pb-6 pt-18">
          <div className="mb-8 text-center">
            <h2 className="m-0 text-[clamp(30px,4vw,42px)] font-bold leading-[1.1] tracking-[-1px]">
              Built for fast link workflows
            </h2>
            <p className="mt-3 text-base text-gray-500">
              Short links, folders, tags, and click analytics in one clean workspace.
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            {FEATURE_CARDS.map((item) => (
              <div
                key={item.title}
                className="feature-card rounded-2xl border border-gray-200 bg-white p-[18px] shadow-[0_4px_18px_rgba(0,0,0,0.06)]"
              >
                <div className="mb-2 text-[17px] font-bold text-gray-900">{item.title}</div>
                <div className="text-sm leading-relaxed text-gray-500">{item.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-6 pb-[90px] pt-9 text-center">
          <div className="rounded-[18px] bg-gray-900 px-5 py-[34px] text-white">
            <h3 className="m-0 text-[clamp(24px,3.5vw,34px)] font-bold leading-[1.15]">
              Start shortening and tracking today
            </h3>
            <p className="mb-[22px] mt-2.5 text-gray-300">
              Create your account and launch your first branded link in seconds.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/register"
                className="rounded-full bg-[#2563EB] px-[22px] py-2.5 font-bold text-white no-underline hover:bg-[#1d4ed8]"
              >
                Create account
              </Link>
              <Link
                to="/login"
                className="rounded-full bg-white px-[22px] py-2.5 font-bold text-gray-900 no-underline hover:bg-gray-100"
              >
                I already have an account
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
