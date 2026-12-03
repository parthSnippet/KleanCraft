import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  CreditCard,
  FileText,
  KeyRound,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../../data/mockData';
import { AuthSession, ServiceCategory, ServiceItem } from '../../types';
import { formatInr } from '../../utils/formatters';
import { ImgWithFallback } from '../common/ImgWithFallback';
import { PublicNavbar } from './PublicNavbar';

interface PublicHomepageProps {
  services: ServiceItem[];
  session: AuthSession | null;
  onNavigate: (path: string, hash?: string) => void;
  onBookService: (serviceId?: string) => void;
  onSignOut: () => void;
}

const SERVICE_FILTERS: { id: 'all' | ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'home_deep', label: 'Home Deep Cleaning' },
  { id: 'sofa_mattress', label: 'Sofa & Mattress' },
  { id: 'car_bike', label: 'Car & Bike Spa' },
];

const WHY_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Background-Verified Staff',
    description:
      'Every cleaner passes Aadhaar and police verification before visiting your home—never unvetted gig workers.',
  },
  {
    icon: KeyRound,
    title: '4-Digit Start Code',
    description:
      'Work only begins when you share your personal 4-digit booking code with the cleaner at your door.',
  },
  {
    icon: FileText,
    title: 'Clear Upfront Pricing',
    description:
      'See exact service charges, any area visit fee, and taxes upfront before confirming—zero surprise add-ons.',
  },
  {
    icon: MapPin,
    title: 'Dedicated Mumbai Teams',
    description:
      'Local crews stationed across Andheri, Bandra, Juhu, Powai, South Mumbai, Thane, and Navi Mumbai.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Pick your service & Mumbai area',
    description:
      'Enter your pin code to see open time slots, upfront pricing, and optional add-ons like chimney or fridge cleaning.',
  },
  {
    step: '02',
    title: 'Share your 4-digit code at arrival',
    description:
      'See your assigned cleaner’s verified profile before they arrive, then share your safety code to begin the clean.',
  },
  {
    step: '03',
    title: 'Review photos & pay your way',
    description:
      'Inspect Before & After photos of your space, pay online or via UPI/cash after service, and download your invoice.',
  },
];

const QUICK_ANSWERS = [
  {
    question: 'Do I need to provide cleaning supplies?',
    answer:
      'No. Our team arrives with commercial scrubbers, HEPA vacuums, steam machines, and surface-safe cleaning solutions.',
  },
  {
    question: 'Can I pay after the cleaning is finished?',
    answer:
      'Yes. Choose Pay After Cleaning at checkout and settle via UPI QR code or cash once you have inspected the work.',
  },
  {
    question: 'How do I know who is entering my home?',
    answer:
      'As soon as your booking is assigned, you can view your cleaner’s name, ID, Aadhaar, and police verification status.',
  },
];

export const PublicHomepage: React.FC<PublicHomepageProps> = ({
  services,
  session,
  onNavigate,
  onBookService,
  onSignOut,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');

  const visibleServices = useMemo(() => services.filter((s) => s.visible), [services]);
  const filteredServices = useMemo(() => {
    if (activeCategory === 'all') return visibleServices;
    return visibleServices.filter((s) => s.category === activeCategory);
  }, [visibleServices, activeCategory]);

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar
        currentPath="/"
        session={session}
        onNavigate={onNavigate}
        onSignOut={onSignOut}
      />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-teal-700">
                    Trusted Home &amp; Office Cleaning Across Mumbai
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-slate-900 leading-[1.1] text-balance">
                    Professional Home Services. Simplified.
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                    Book vetted cleaners for your home, sofa, car, or office in under a minute—with
                    upfront prices, a safety start code at your door, and pay-after-service options.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onBookService()}
                    className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
                  >
                    <span>Book a Service</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToServices}
                    className="min-h-[48px] inline-flex items-center px-5 py-3 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Explore Services
                  </button>
                  {!session && (
                    <button
                      type="button"
                      onClick={() => onNavigate('/signin')}
                      className="min-h-[48px] inline-flex items-center px-3 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap"
                    >
                      Sign In
                    </button>
                  )}
                </div>

                <div className="pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">Supplies Included</p>
                    <p className="mt-0.5 text-slate-500">Machines &amp; safe solutions brought by us</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Safety Start Code</p>
                    <p className="mt-0.5 text-slate-500">4-digit OTP verified at your door</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">Flexible Payment</p>
                    <p className="mt-0.5 text-slate-500">Pay online or after the clean</p>
                  </div>
                </div>
              </div>

              {/* Clean architectural hero image with solid high-contrast caption bar */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                  <div className="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] overflow-hidden">
                    <ImgWithFallback
                      src={IMAGE_ASSETS.heroLivingRoom}
                      alt="Spotless Mumbai apartment living room cleaned by KleanCraft professionals"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-100">
                      Serving Mumbai Suburbs, South Mumbai, Thane &amp; Navi Mumbai
                    </span>
                    <span className="font-mono text-teal-300 tabular-nums">
                      Transparent GST Billing
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Our Services (Service Discovery) */}
        <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-teal-700">Our Services</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 text-balance">
                Clear packages for Mumbai homes, vehicles, and workplaces
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Select any service below to check availability in your pin code and book your preferred time window.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {SERVICE_FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    activeCategory === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((srv) => (
              <article
                key={srv.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 w-full bg-slate-100 overflow-hidden">
                    <ImgWithFallback
                      src={srv.image}
                      alt={srv.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{srv.unitLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{srv.durationMins} mins</span>
                    </div>
                    <h3 className="text-base font-display font-semibold text-slate-900 mt-1.5">
                      {srv.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-slate-500 block">Starting at</span>
                    <span className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                      {formatInr(srv.basePrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookService(srv.id)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}

            {/* Office & Commercial Cleaning Card */}
            <article className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-teal-700 flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                  <span>Offices &amp; Shops</span>
                  <span aria-hidden="true">·</span>
                  <span>Priced by Sq.Ft.</span>
                </div>
                <h3 className="text-base font-display font-semibold text-slate-900 mt-1.5">
                  Office &amp; Commercial Cleaning
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Calculate instant pricing per sq.ft. for offices, clinics, and retail spaces, or
                  request an on-site inspection for spaces above 5,000 sq.ft.
                </p>
              </div>

              <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-500 block">Standard Rate</span>
                  <span className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                    ₹18 / sq.ft.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/book', 'commercial-estimator')}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap"
                >
                  <span>Estimate Cost</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          </div>
        </section>

        {/* 3. Why Choose KleanCraft? */}
        <section id="why-kleancraft" className="bg-white border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-teal-700">Why Choose KleanCraft?</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 text-balance">
                Built around home safety, clear prices, and accountable crews
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {WHY_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                  >
                    <Icon className="w-5 h-5 text-teal-700" />
                    <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-teal-700">How It Works</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 text-balance">
              From booking to a spotless home in three simple steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
              >
                <span className="text-xs font-mono font-semibold text-teal-700 tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="text-lg font-display font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Service Quality and Reliability (Before & After Proof) */}
        <section className="bg-white border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium text-teal-700">
                  Service Quality &amp; Reliability
                </p>
                <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 text-balance">
                  Room-by-room checklists with real Before &amp; After photos
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Every cleaner follows a structured checklist tailored to your service and captures
                  Before and After photos on-site so you can see the difference immediately.
                </p>
                <ul className="space-y-2.5 text-sm text-slate-700 pt-1">
                  <li className="flex items-center gap-2.5">
                    <Camera className="w-4 h-4 text-teal-700 shrink-0" />
                    <span>Photo proof saved directly inside your booking history</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                    <span>Surface-safe solutions for marble, fabric upholstery, and kitchens</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="h-52">
                    <ImgWithFallback
                      src={IMAGE_ASSETS.proofBefore}
                      alt="Kitchen hob and tiled backsplash before deep degreasing"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">Before Service</p>
                    <p className="text-xs text-slate-500 mt-0.5">Grease buildup on hob &amp; tiles</p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  <div className="h-52">
                    <ImgWithFallback
                      src={IMAGE_ASSETS.proofAfter}
                      alt="Kitchen hob and tiled backsplash after KleanCraft degreasing"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-slate-100">
                    <p className="text-xs font-semibold text-emerald-700">After Service</p>
                    <p className="text-xs text-slate-500 mt-0.5">Degreased &amp; sanitized finish</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Customer Benefits & Quick Answers (About Us) */}
        <section id="about-us" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-teal-700">Customer Benefits</p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 mt-1 text-balance">
              Made to be effortless for Mumbai households and offices
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Manage single cleanings, recurring Care Plans, and official tax invoices from one
              simple account linked to your mobile number.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <CreditCard className="w-5 h-5 text-teal-700" />
              <h3 className="text-base font-semibold text-slate-900">Pay Online or After Service</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Pay securely via UPI or Card when booking, or pay by UPI QR code or cash once your
                cleaning is complete.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <FileText className="w-5 h-5 text-teal-700" />
              <h3 className="text-base font-semibold text-slate-900">Instant Tax Invoices</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Download clear itemized invoices with CGST and SGST details directly from your
                bookings page anytime.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <CheckCircle2 className="w-5 h-5 text-teal-700" />
              <h3 className="text-base font-semibold text-slate-900">1-Click Repeat &amp; Care Plans</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Re-book your past cleaning in one tap or choose a quarterly Care Plan with zero area
                visit fees.
              </p>
            </div>
          </div>

          {/* Common Customer Questions */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <h3 className="text-lg font-display font-semibold text-slate-900">
              Common Questions Before Booking
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {QUICK_ANSWERS.map((qa) => (
                <div key={qa.question} className="space-y-1.5">
                  <p className="text-sm font-semibold text-slate-900">{qa.question}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{qa.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Booking CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-balance">
                Ready to schedule your Mumbai cleaning service?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Check open slots in your pin code and receive your 4-digit safety start code in
                under a minute.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onBookService()}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <span>Book a Service</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/signin')}
                className="min-h-[46px] inline-flex items-center px-5 py-3 text-sm font-medium text-white border border-slate-600 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 8. Footer */}
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-sm font-display font-bold text-slate-900">KleanCraft Mumbai</p>
            <p className="text-xs text-slate-500 mt-1">
              Mumbai Suburbs · South Mumbai · Thane · Navi Mumbai · GSTIN 27AABCK9482M1Z5
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="hover:text-slate-900"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', 'services')}
              className="hover:text-slate-900"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/book')}
              className="hover:text-slate-900"
            >
              Book a Service
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/signin')}
              className="hover:text-slate-900"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
