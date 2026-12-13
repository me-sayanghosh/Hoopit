import { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import BrandLogo from '../components/BrandLogo.jsx';
import { useToast } from '../hooks/useToast.js';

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
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.45 } });

      tl.from('.hero-heading-1', { y: 16, opacity: 0 })
        .from('.hero-heading-2', { y: 12, opacity: 0 }, '-=0.25')
        .from('.hero-sub', { y: 10, opacity: 0 }, '-=0.25')
        .from('.hero-cta', { y: 8, opacity: 0 }, '-=0.2');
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

        <section className="home-hero-section border-b border-slate-200 bg-white px-6 py-20 sm:py-28">
          <div className="home-hero-copy mx-auto max-w-2xl text-center">
            <h1 className="hero-heading-1 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl sm:leading-[1.08]">
              Shorten, organize, and track
            </h1>
            <h2 className="home-highlight-heading hero-heading-2 mt-2 text-4xl font-bold tracking-tight text-blue-600 sm:text-6xl sm:leading-[1.08]">
              every link in one place
            </h2>
            <p className="hero-sub mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-500">
              Create custom short links, group campaigns into folders, and monitor live click analytics without workspace clutter.
            </p>
            <div className="hero-cta mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/try-now"
                className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white no-underline transition-colors hover:bg-blue-700"
              >
                Try Now
              </Link>
              <Link
                to="/login"
                className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 no-underline transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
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
